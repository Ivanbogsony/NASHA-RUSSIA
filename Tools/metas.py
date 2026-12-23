from pathlib import Path
import hashlib,os
os.chdir(Path(__file__).resolve().parents[1])
for p in sorted(Path('Assets').rglob('*')):
    if p.suffix=='.meta':continue
    dest=Path(str(p)+'.meta')
    if dest.exists():continue
    guid={'Game.cs':'217c8041053411051d750879abac7001','Start.unity':'217c8041053411051d750879abac7002'}.get(p.name,hashlib.sha256(p.as_posix().encode()).hexdigest()[:32])
    text=f'fileFormatVersion: 2\nguid: {guid}\n'
    if p.is_dir():text+='folderAsset: yes\n'
    importer={'.cs':'MonoImporter','.json':'TextScriptImporter','.bytes':'TextScriptImporter','.shader':'ShaderImporter','.ttf':'TrueTypeFontImporter','.mp3':'AudioImporter'}.get(p.suffix,'DefaultImporter')
    text+=importer+':\n  externalObjects: {}\n'
    if p.suffix=='.cs':text+='  serializedVersion: 2\n  defaultReferences: []\n  executionOrder: 0\n  icon: {instanceID: 0}\n'
    if p.suffix=='.ttf':text+='  serializedVersion: 4\n  fontSize: 18\n  characterSpacing: 0\n  characterPadding: 1\n  includeFontData: 1\n  fontNames: []\n  fallbackFontReferences: []\n  customCharacters: \n  fontRenderingMode: 0\n  ascentCalculationMode: 1\n  legacyBoundsCalculation: 0\n  shouldRoundAdvanceValue: 1\n'
    text+='  userData: \n  assetBundleName: \n  assetBundleVariant: \n'
    dest.write_text(text)
