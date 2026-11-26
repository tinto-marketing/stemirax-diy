import os, shutil, zipfile
SITE="/home/claude/stemirax-diy"; PK="pkg"
shutil.rmtree(PK, ignore_errors=True); os.makedirs(f"{PK}/source"); os.makedirs(f"{PK}/img")
shutil.copytree(f"{SITE}/stl", f"{PK}/stl")
for f in ("stemirax_diy.py","trace2d.py","check_interference.py"): shutil.copy(f, f"{PK}/source/{f}")
shutil.copy("README_zip.md", f"{PK}/README.md"); shutil.copy(f"{SITE}/stemirax.glb", f"{PK}/assembly.glb")
for f in ("hero.jpg","back.jpg","open.jpg","exploded.jpg"): shutil.copy(f"{SITE}/img/{f}", f"{PK}/img/{f}")
z=f"{SITE}/stemirax_diy_completo.zip"
if os.path.exists(z): os.remove(z)
with zipfile.ZipFile(z,"w",zipfile.ZIP_DEFLATED,compresslevel=9) as zf:
    for root,_,files in os.walk(PK):
        for f in sorted(files):
            p=os.path.join(root,f); zf.write(p, os.path.relpath(p,PK))
shutil.copy("stemirax_diy.py", f"{SITE}/stemirax_diy.py.txt")
print("zip", round(os.path.getsize(z)/1e6,2), "MB", len(zipfile.ZipFile(z).namelist()), "files")
