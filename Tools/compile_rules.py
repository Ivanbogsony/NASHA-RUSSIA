"""Генератор автономной версии простого подмножества C# для игровых правил."""
from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
src=root/'Assets/Scripts/Core'
def block(name,mark):
    return (src/(name+'.cs')).read_text(encoding="utf-8").split('// @'+mark)[1].split('// @end')[0].strip()
def compile_logic():
    classes=block('Records','records').replace('[Serializable]','').replace('public class','class')
    classes=re.sub(r'public [\w<>]+ (\w+) = ',r'\1 = ',classes)
    classes=re.sub(r'new List<\w+>\(\)','[]',classes)
    logic='\n'.join(block(name,'logic') for name in ('Market','Deals','Dialogue','Workshop','District','Travel'))
    logic=re.sub(r'public static \w+ (\w+)\(([^)]*)\)',lambda m:'function '+m[1]+'('+','.join(t.strip().split()[-1] for t in m[2].split(','))+')',logic)
    result=classes+'\n'+logic
    result=re.sub(r'\b(int|bool|string|float|var) (\w+)\b',r'let \2',result)
    result=re.sub(r'(\d+\.\d+)f\b',r'\1',result)
    result=re.sub(r'foreach \(let (\w+) in ',r'for (const \1 of ',result)
    for x,y in {'.Contains(':'.includes(','.Add(':'.push(','.Count':'.length','.Length':'.length','Math.Min':'Math.min','Math.Abs':'Math.abs','Math.Max':'Math.max','.ToCharArray()':'','.ToLowerInvariant()':'.toLowerCase()','.Trim()':'.trim()','.IndexOf(':'.indexOf(','.Replace(':'.replaceAll(','return n / d;':'return Math.trunc(n / d);'}.items():result=result.replace(x,y)
    result=re.sub(r'\.RemoveAt\((\w+)\)',r'.splice(\1,1)',result)
    assert 'RemoveAt' not in result
    assert 'public ' not in result and 'foreach' not in result,[l for l in result.splitlines() if 'public ' in l or 'foreach' in l]
    result="const Root=Math.sqrt, Sin=Math.sin, Cos=Math.cos, TravelUnits=f=>Math.round(f*100);\n"+result
    return '// Generated from Assets/Scripts/Core. Edit the C# source.\n'+result+'\n'
if __name__=='__main__': (root/'Offline/core.js').write_text(compile_logic(),encoding='utf8')
