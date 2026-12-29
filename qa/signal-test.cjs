'use strict';
const assert = require('node:assert/strict');
const signals = require('../core/asuka-signals.cjs');
const epoch = Date.UTC(2026,10,14,12,0,0);
const message = (type, extra={}) => ({type:'event_msg',payload:{type,...extra}});
const response = (type, extra={}) => ({type:'response_item',payload:{type,...extra}});
const user = s => message('user_message',{message:s});
const call = (name,cmd='',id='c1') => response('function_call',{name,call_id:id,arguments:JSON.stringify({cmd})});
const output = (value,id='c1') => response('function_call_output',{call_id:id,output:value});
const item = (type,extra={}) => message('item_completed',{item:{type,id:'c1',...extra}});
const format = records => records.map((e,i)=>JSON.stringify({...e,timestamp:new Date(epoch+i*1000).toISOString()})).join('\n');
const read = (...rows) => signals(format(rows));
let cases = 0;
const check = (actual,expect) => {
  for (const [k,v] of Object.entries(expect)) assert.equal(actual[k],v,JSON.stringify(actual));
  assert.deepEqual(Object.keys(actual).sort(),['at','kind','task','taskAt','waiting']);
  cases++;
};

check(signals('garbage\n{"incomplete":'), {kind:'',at:0,task:'',taskAt:0,waiting:false});
check(signals(null),{kind:'',waiting:false});
const prompt = user('# Files mentioned by the user:\n绘画.png\n## My request:\n怎么回事？');
check(read(prompt),{task:'question',kind:'start',taskAt:epoch});
for (const [task,q] of Object.entries({
  debug:'帮我调试这个程序，启动就崩溃了', review:'please review these changes',
  creative:'做一个大头明日香头像', search:'搜一下最新资料', test:'验证一下数值结果',
  build:'帮我安装工具包', praise:'谢谢，做得不错！',question:'这里为什么要并行？',break:'先暂停工作'
})) check(read(item('UserMessage',{content:[{text:q}]})),{kind:'start',task});

check(read(user('测试'),message('agent_message',{message:'public update'}),message('token_count'),response('reasoning',{summary:'hidden'})),{kind:'say',at:epoch+1000,taskAt:epoch,task:'test'});
check(read(message('task_started'),item('AgentMessage',{content:[{text:'hi'}]})),{kind:'say'});
check(read(prompt,response('message',{role:'assistant',channel:'analysis',content:'private'})),{kind:'start'});
check(read(user('谢谢'),response('message',{role:'user',content:'<environment_context>demo</environment_context>'})),{task:'praise'});
check(read(item('CommandExecution',{command:['bash','-lc','pytest -q'],exit_code:0})),{kind:'test'});
check(read(item('CommandExecution',{command:['npm','test'],exit_code:1})),{kind:'error'});
check(read(item('FileChange',{status:'failed'})),{kind:'error'});
check(read(item('FileChange',{status:'completed'})),{kind:'write'});
check(read(item('McpToolCall',{tool:'read_file',result:{isError:true}})),{kind:'error'});
check(read(item('McpToolCall',{tool:'read_file',result:{isError:false}})),{kind:'read'});
check(read(item('ImageView')),{kind:'read'});
check(read(item('Extension',{kind:'image_gen.imagegen'})),{kind:'draw'});
check(read(item('Extension',{kind:'web.search_query'})),{kind:'search'});
check(read(item('Extension',{kind:'image_gen.imagegen',failure:'timeout'})),{kind:'error'});
check(read(message('patch_apply_end',{success:false})),{kind:'error'});
check(read(message('turn_aborted')),{kind:'stop'});
check(read(message('turn_started'),message('task_complete')),{kind:'done'});
check(read(response('custom_tool_call',{name:'apply_patch',input:'hello'})),{kind:'write'});
check(read(response('local_shell_call',{action:{command:['bash','-lc','rg word docs/']}})),{kind:'search'});
for (const [name,cmd,kind] of [
  ['exec_command','cat NOTES.md','read'],['exec_command','npm run test','test'],
  ['exec_command','node build.js','run'],['spawn_agent','','delegate'],
  ['update_plan','','plan'],['exec_command','sed -i s/foo/bar/ NOTES.md','write'],
  ['exec_command','rg testdata','search'],['image_gen__imagegen','','draw']
]) check(read(call(name,cmd),output('ok')), {kind,at:epoch+1000});
for (const o of [{success:false},'{"metadata":{"exit_code":1}}','Process exited with code 1\nOutput:\nproblem','Exit code: 2']) {
  check(read(call('exec_command','node build.js'),output(o)),{kind:'error'});
}
check(read(call('exec_command','pytest'),item('CommandExecution',{exit_code:3}),output('done')),{kind:'error'});
check(read(call('exec_command','pytest'),output('Process exited with code 0\nOutput:\nError code 7')),{kind:'test'});
const ask = call('request_user_input'), asyncAsk=call('request_user_input_async');
check(read(ask),{kind:'ask',waiting:true});
check(read(ask,output('answer','c2')),{waiting:true});
check(read(ask,output('answer')),{kind:'start',waiting:false});
check(read(ask,user('感谢')),{kind:'start',waiting:false,task:'praise'});
check(read(ask,message('task_complete')),{kind:'done',waiting:false});
check(read(ask,message('turn_aborted')),{kind:'stop',waiting:false});
check(read(asyncAsk,output('Question sent.'),call('exec_command','rg testdata','c2')),{kind:'search',waiting:true});
check(read(asyncAsk,output('{"answers":[{"answer":"hello"}]}')),{kind:'start',waiting:false});
const reply = id=>user('<send_user_message_question_reply>'+JSON.stringify([{questionItemId:JSON.stringify(['request_user_input_async',id,0]),answer:'OK'}])+'</send_user_message_question_reply>');
check(read(user('写一个程序'),asyncAsk,reply('c1')),{kind:'start',waiting:false,task:'build',taskAt:epoch});
check(read(asyncAsk,call('request_user_input_async','','c2'),reply('c1')),{kind:'start',waiting:true});
check(read(user('测试一下'),call('exec_command','node build.js'),output({success:false}),user('好的，先休息')),{kind:'start',task:'break',taskAt:epoch+3000});
check(read(user('# Files mentioned by the user:\n报错.md\n## My request: 这是什么: testdata')),{task:'question'});
check(read(user('# Files mentioned by the user:\n报错.md')),{task:'',taskAt:0});
check(read(call('send_message_to_user_async')),{kind:'say',waiting:false});
check(signals('partial}\n'+format([item('CommandExecution',{command:'pytest'})])+'\n{"bad":'),{kind:'test'});
const long = format([user('写一个程序 secret'),response('reasoning',{summary:'x'.repeat(140000)}),item('AgentMessage',{content:[{text:'secret'}]})]);
check(signals(long),{kind:'say',task:'',taskAt:0,at:epoch+2000});
assert(!JSON.stringify(signals(long)).includes('secret'));
const sample = format(Array.from({length:700},(_,i)=>i%2?call('exec_command','pytest'):output('done'))).slice(-131072);
const count=100,t0=performance.now();
for (let i=0;i<count;i++)signals(sample);
console.log(cases+' offline cases passed. Dense synthetic tail '+Buffer.byteLength(sample)+' B, mean '+((performance.now()-t0)/count).toFixed(2)+' ms.');
