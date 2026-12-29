'use strict';

// Read only the bounded JSONL tail already in memory. The five returned fields
// never contain transcript text, filenames, output, arguments, or tool IDs.
const textOf = v => typeof v === 'string' ? v : Array.isArray(v) ?
  v.map(p => typeof p === 'string' ? p : typeof p?.text === 'string' ? p.text : '').join('\n') : '';
const timestamp = v => typeof v === 'number' && Number.isFinite(v) ?
  Math.round(v < 1e11 ? v * 1000 : v) : typeof v === 'string' ? Date.parse(v) || 0 : 0;
function object(v) {
  if (v && typeof v === 'object') return v;
  if (typeof v === 'string' && v.length <= 16384 && /^\s*[\[{]/.test(v)) {
    try { return JSON.parse(v); } catch {}
  }
  return {};
}
function intent(s) {
  // Specific requests take priority over "can you" or "thanks" in the same message.
  if (/(?:^|[，。！,!\s])(?:先|可以|请)?(?:暂停|休息|歇会|停一停|别跑了|睡觉|晚安|下班|先停|去睡|pause\b|stop\b|take a break|good ?night)/i.test(s)) return 'break';
  if (/报错|崩溃|不工作|无法|打不开|没反应|不对劲|跑不通|修复|修一下|排错|故障|排查|出错|调试|失败|\b(?:debug|fix|bug|broken|crash|failing|error|troubleshoot)\b/i.test(s)) return 'debug';
  if (/审稿|评审|审核|仔细检查|核查|复查|审查|核对|评估|分析代码|检查一下|\b(?:review|inspect|audit|critique|verify)\b/i.test(s)) return 'review';
  if (/插画|画像|绘画|画图|画一|生成图|绘制|渲染|动画|美化|配色|表情|桌宠|头像|海报|人像|立绘|配饰|换装|设计图|\b(?:draw|illustration|artwork|avatar|animate|animation|sprite|portrait|sketch)\b/i.test(s)) return 'creative';
  if (/查找|搜一下|搜集|搜寻|搜一搜|检索|查一下|调研|帮我找|搜索|查资料|文献|上网|找一找|\b(?:search|lookup|research|look up|find sources)\b/i.test(s)) return 'search';
  if (/测试|验证|评测|打分|跑分|单测|基准|\b(?:test|tests|testing|benchmark|pytest|evaluate|validate)\b/i.test(s)) return 'test';
  if (/实现|创建|写一|做一|制作|搭建|增加|添加|扩展|编译|构建|重构|安装|部署|开发|改成|编写|\b(?:implement|build|install|deploy|code|write|create|develop|refactor|add)\b/i.test(s)) return 'build';
  if (/谢谢|感谢|厉害|好棒|真棒|太棒|太好了|挺好|不错|干得好|漂亮|可爱|辛苦|喜欢|赞[！!。]?$|\b(?:thanks?|thank you|great|nice|well done|awesome|love it|good job)\b/i.test(s)) return 'praise';
  return /[？?]|怎么|为什么|为何|什么|是否|多少|哪[个里种些]|如何|可以吗|能不能|解释|意思|[吗么呢][。！!~ ]?$|\b(?:why|what|when|where|how|explain)\b/i.test(s) ? 'question' : '';
}
function action(name, command) {
  const n = String(name || '').slice(0, 256).toLowerCase();
  if (/request_user_input|askuserquestion/.test(n)) return 'ask';
  if (/send_message_to_user/.test(n)) return 'say';
  if (/update_plan|todowrite|plan_update/.test(n)) return 'plan';
  if (/spawn_agent|collab|delegate|send_message|followup_task|wait_agent/.test(n)) return 'delegate';
  if (/image_gen|imagegen|generate_image|render_image|text_to_image/.test(n)) return 'draw';
  if (/search|web[._]|browse|fetch|grep|find_files/.test(n)) return 'search';
  if (/patch|filechange|write_file|edit_file|replace|^write$|^edit$/.test(n)) return 'write';
  if (/read|imageview|view_image|list_dir|list_files|open_file/.test(n)) return 'read';
  if (/test|benchmark/.test(n)) return 'test';
  const cmd = (Array.isArray(command) ? command.filter(x => typeof x === 'string').join(' ') : textOf(command)).slice(0, 2048);
  if (/\b(?:pytest|unittest|vitest|jest|ctest|mocha|cargo test|go test|npm (?:run )?test|pnpm test|yarn test|node --test|run_tests)\b/i.test(cmd)) return 'test';
  if (/\b(?:apply_patch|writeFileSync|writeFile|write_text|write_bytes|tee|sed -i)\b|(?:^|\s)(?:cat|printf|echo) [^\n]*\s?>{1,2}\s*[^&\s]/.test(cmd)) return 'write';
  if (/\b(?:rg|grep|find|curl|wget|web__run)\b/.test(cmd)) return 'search';
  if (/\b(?:cat|head|tail|sed|ls|less|stat|wc|readFileSync|read_text|view_image)\b/.test(cmd)) return 'read';
  return 'run';
}
function failed(x) {
  return !!(x && (x.isError === true || x.success === false || x.result?.isError || x.failure ||
    x.status === 'failed' || x.status === 'error' || x.error || x.tests?.fail > 0 ||
    [x.exit_code, x.exitCode, x.metadata?.exit_code].some(n => typeof n === 'number' && n !== 0)));
}
const items = {
  UserMessage:'user', AgentMessage:'say', CommandExecution:'run', FileChange:'write',
  ImageView:'read', WebSearch:'search', ImageGeneration:'draw', PlanUpdate:'plan',
  CollabAgentToolCall:'delegate', McpToolCall:'tool', DynamicToolCall:'tool',
  RequestUserInput:'ask', UserInputRequest:'ask', Extension:'extension'
};
module.exports = function signals(text) {
  const out = {kind:'', at:0, task:'', taskAt:0, waiting:false};
  if (typeof text !== 'string') return out;
  const calls = new Map(), pending = new Map();
  let ts = 0;
  function mark(kind) {out.kind = kind; out.at = ts;}
  function reset(kind) {calls.clear(); pending.clear(); mark(kind);}
  function user(s) {
    if (!s || /^ *(?:# AGENTS\.md instructions|<environment_context>|<permissions instructions>|<app-context>|<subagent_notification>)/i.test(s)) return;
    if (s.includes('<send_user_message_question_reply>')) {
      // A reply closes the question but need not reclassify the original task.
      const answers = object(s.replace(/<\/?send_user_message_question_reply>/g, '').trim());
      const before = pending.size;
      if (Array.isArray(answers)) for (const a of answers) {
        const key = object(a?.questionItemId);
        if (Array.isArray(key) && typeof key[1] === 'string') pending.delete(key[1]);
      }
      if (before === 1) pending.clear();
      mark('start'); return;
    }
    const files = s.indexOf('# Files mentioned by the user:');
    if (files !== -1) {
      const request = s.slice(files).split(/## My request[^\n:]*:[ \t]*\n?/i);
      s = s.slice(0, files) + ' ' + (request[1] || '');
    }
    s = s.trim(); if (!s) return;
    reset('start'); out.task = intent(s.slice(0,2048)); out.taskAt = ts;
  }
  function call(id, name, cmd, kind = action(name,cmd)) {
    if (id) calls.set(id,kind);
    if (kind === 'ask') pending.set(id,/async/i.test(name));
    mark(kind);
  }
  function result(id, raw, error) {
    const v = object(raw);
    const bad = error || failed(v) || (typeof raw === 'string' &&
      /(?:^|\n)(?:Exit code:\s*|Process exited with code\s+|status:\s*exit status:\s*)-?[1-9]\d*\b/i.test(raw));
    if (pending.has(id)) {
      // An asynchronous tool can acknowledge delivery before the reply arrives.
      if (!bad && pending.get(id) && !v.answers && !v.answer && !v.cancelled) return;
      pending.delete(id); mark(bad ? 'error' : 'start');
    } else if (bad) mark('error');
    else if (calls.has(id)) mark(calls.get(id));
    calls.delete(id);
  }
  for (const line of text.slice(-131072).split('\n')) {
    if (!line.includes('"event_msg"') && !line.includes('"response_item"')) continue;
    let r; try {r = JSON.parse(line);} catch {continue;} // A tail often starts inside a record.
    const p = r?.payload;
    if (!p || typeof p !== 'object') continue;
    ts = timestamp(r.timestamp) || timestamp(p.timestamp) || 0;
    const id = String(p.call_id || p.id || '').slice(0,256);
    if (r.type === 'event_msg') {
      switch(p.type) {
        case 'task_started': case 'turn_started': reset('start'); break;
        case 'task_complete': case 'turn_complete': reset('done'); break;
        case 'turn_aborted': case 'task_aborted': reset('stop'); break;
        case 'error': case 'stream_error': mark('error'); break;
        case 'user_message': user(textOf(p.message)); break;
        case 'agent_message': if (textOf(p.message)) mark('say'); break;
        case 'exec_command_begin': case 'exec_command_end': mark(failed(p)?'error':action('shell',p.command)); break;
        case 'patch_apply_begin': case 'patch_apply_end': mark(failed(p)?'error':'write'); break;
        case 'web_search_begin': case 'web_search_end': mark('search'); break;
        case 'request_user_input': call(id, p.type); break;
        case 'item_started': case 'item_completed': {
          const it=p.item; if (!it || !Object.hasOwn(items,it.type)) break;
          const op=items[it.type], key=String(it.call_id || it.id || id).slice(0,256);
          const name=typeof it.tool==='string' ? it.tool : it.name || it.kind || it.type;
          if (op==='user') user(textOf(it.content || it.text));
          else if (op==='say') mark('say');
          else if (failed(it)) {pending.delete(key);calls.delete(key);mark('error');}
          else if (op==='extension' && !/^(?:web|image_gen)\./.test(name)) break;
          else if (op==='tool' || op==='extension' || op==='run' || op==='ask') {
            const a=object(it.arguments), kind=op==='ask' ? 'ask' : action(name,it.command || a.command || a.cmd);
            if (kind==='ask' && p.type==='item_completed' && (it.result || it.answers)) {
              if (pending.has(key)) result(key,it.result || {answers:it.answers},false);
              else mark('start');
            }
            else call(key, name, null, kind);
          } else mark(op);
          break;
        }
      }
    } else if (r.type === 'response_item') {
      switch(p.type) {
        case 'message':
          if (p.role==='assistant' && p.channel!=='analysis' && textOf(p.content)) mark('say');
          else if (p.role==='user') user(textOf(p.content));
          break;
        case 'function_call': case 'custom_tool_call': case 'local_shell_call': {
          const args=object(p.arguments || p.action);
          call(id, p.name || p.type, args.cmd || args.command || p.input); break;
        }
        case 'function_call_output': case 'custom_tool_call_output': case 'local_shell_call_output':
          result(id,p.output,failed(p)); break;
        case 'web_search_call': mark(failed(p)?'error':'search'); break;
        case 'image_generation_call': mark(failed(p)?'error':'draw'); break;
      }
    }
  }
  out.waiting = pending.size > 0;
  return out;
};
