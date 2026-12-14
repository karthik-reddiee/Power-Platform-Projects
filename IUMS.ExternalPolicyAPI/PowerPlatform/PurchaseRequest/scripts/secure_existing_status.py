"""One-time supported SDK metadata update; no .NET code is deployed as runtime logic."""
from pathlib import Path
import tempfile,subprocess
root=Path(__file__).resolve().parent/'templates'
with tempfile.TemporaryDirectory(prefix='pr-column-security-') as tmp:
 work=Path(tmp)
 for source,destination in [('ColumnSecurity.cs.txt','Program.cs'),('ColumnSecurity.csproj.txt','SecureColumn.csproj')]:
  (work/destination).write_text((root/source).read_text())
 subprocess.run(['dotnet','run','--project',str(work/'SecureColumn.csproj')],check=True)
