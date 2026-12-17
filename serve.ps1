# Tiny dev server: every request for / rebuilds the page from src, so a browser reload shows the latest code.
param([int]$Port = 8123)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
. (Join-Path $root 'build.ps1')
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "serving http://localhost:$Port/"
while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  try {
    $path = $ctx.Request.Url.AbsolutePath
    if ($path -eq '/' -or $path -eq '/index.html') {
      $bytes = [Text.Encoding]::UTF8.GetBytes((Get-CinderHtml $root))
      $ctx.Response.ContentType = 'text/html; charset=utf-8'
    } elseif ($path -eq '/bot.js') {
      $bytes = [IO.File]::ReadAllBytes((Join-Path $root 'test\bot.js'))
      $ctx.Response.ContentType = 'text/javascript; charset=utf-8'
    } else {
      $ctx.Response.StatusCode = 404
      $bytes = [Text.Encoding]::UTF8.GetBytes('not found')
    }
    $ctx.Response.Headers.Add('Cache-Control', 'no-store')
    $ctx.Response.ContentLength64 = $bytes.Length
    $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
  } catch { Write-Host "error: $_" } finally { try { $ctx.Response.Close() } catch {} }
}
