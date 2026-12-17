# Stitches src/*.js + src/style.css + src/shell.html into one self-contained index.html
function Get-CinderHtml([string]$Root) {
  $utf8 = New-Object System.Text.UTF8Encoding($false)
  $shell = [IO.File]::ReadAllText((Join-Path $Root 'src\shell.html'), $utf8)
  $css = [IO.File]::ReadAllText((Join-Path $Root 'src\style.css'), $utf8)
  $sb = New-Object System.Text.StringBuilder
  foreach ($f in (Get-ChildItem (Join-Path $Root 'src') -Filter '*.js' | Sort-Object Name)) {
    [void]$sb.Append("//@@ " + $f.Name + "`n")
    [void]$sb.Append([IO.File]::ReadAllText($f.FullName, $utf8))
    [void]$sb.Append("`n")
  }
  return $shell.Replace('/*CSS*/', $css).Replace('/*JS*/', $sb.ToString())
}
if ($MyInvocation.InvocationName -ne '.') {
  $root = Split-Path -Parent $MyInvocation.MyCommand.Path
  $out = Join-Path $root 'index.html'
  $html = Get-CinderHtml $root
  [IO.File]::WriteAllText($out, $html, (New-Object System.Text.UTF8Encoding($false)))
  "built $out ({0:N0} KB)" -f ((Get-Item $out).Length / 1KB)
}
