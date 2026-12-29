// Compile the Windows shell resources from the same icon as the Linux launcher.
const fs=require('node:fs'),{NtExecutable,NtExecutableResource}=require('pe-library');
const {Resource,Data}=require('resedit');
const pkg=require('../package.json');
const file=NtExecutable.from(fs.readFileSync(process.argv[2]),{ignoreCert:true});
const res=NtExecutableResource.from(file);
const icon=Data.IconFile.from(fs.readFileSync('assets/magi.ico'));
const groups=Resource.IconGroupEntry.fromEntries(res.entries);
if(!groups.length)throw Error('Missing application icon');
for (const {id,lang} of groups)Resource.IconGroupEntry.replaceIconsForResource(res.entries,id,lang,icon.icons.map(x=>x.data));
const vi=Resource.VersionInfo.fromEntries(res.entries)[0];
const ver=pkg.version.split('.').map(Number);
vi.setFileVersion(...ver,0,1033);
vi.setProductVersion(...ver,0,1033);
vi.setStringValues({lang:1033,codepage:1200},{
  FileDescription:pkg.productName,ProductName:pkg.productName,
  OriginalFilename:pkg.productName+'.exe',InternalName:pkg.name,CompanyName:pkg.author,
  LegalCopyright:'ASUKA MAGI contributors. See bundled licenses.'
});
vi.outputToResourceEntries(res.entries);
res.outputResource(file);
fs.writeFileSync(process.argv[3],Buffer.from(file.generate()));
