/* põe o ícone e o nome no exe sem precisar de Windows nem wine */
const fs=require('fs'),path=require('path');
exports.default=async c=>{if(c.electronPlatformName!=='win32')return;const R=await import('resedit'),f=path.join(c.appOutDir,c.packager.appInfo.productFilename+'.exe');
 const exe=R.NtExecutable.from(fs.readFileSync(f)),res=R.NtExecutableResource.from(exe),ico=R.Data.IconFile.from(fs.readFileSync(path.join(__dirname,'icon.ico')));
 const g=R.Resource.IconGroupEntry.fromEntries(res.entries)[0];R.Resource.IconGroupEntry.replaceIconsForResource(res.entries,g.id,g.lang,ico.icons.map(i=>i.data));
 const v=R.Resource.VersionInfo.fromEntries(res.entries)[0];if(v){v.setStringValues(v.getAllLanguagesForStringValues()[0],{ProductName:'Pincel Low Poly',FileDescription:'Pincel Low Poly'});v.outputToResourceEntries(res.entries)}
 res.outputResource(exe);fs.writeFileSync(f,Buffer.from(exe.generate()))};
