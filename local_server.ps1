# BPB5 ローカル管理サーバー（ワンボタンで js/data.js を直接上書き保存）
$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$rootDir = [System.IO.Path]::GetFullPath($PSScriptRoot)
$port = 8765
$baseUrl = "http://127.0.0.1:$port/"

# すでにこのBPB5ローカル管理サーバーが起動中ならそのままブラウザだけ開く
try {
    $ping = Invoke-RestMethod -Uri "${baseUrl}api/ping" -TimeoutSec 2 -ErrorAction Stop
    if ($ping -and $ping.app -eq "bpb5-admin") {
        Write-Host "BPB5 ローカル管理サーバーはすでに起動しています。ブラウザで管理画面を開きます..." -ForegroundColor Green
        Start-Process "${baseUrl}admin.html"
        exit 0
    }
} catch {
    # 未起動のためこのまま起動する
}

# 空きポートを確保（8765が使用中なら 8766〜8780 を探す）
$listener = $null
for ($p = $port; $p -le 8780; $p++) {
    $tryUrl = "http://127.0.0.1:$p/"
    $tmp = New-Object System.Net.HttpListener
    $tmp.Prefixes.Add($tryUrl)
    try {
        $tmp.Start()
        $listener = $tmp
        $port = $p
        $baseUrl = $tryUrl
        break
    } catch {
        try { $tmp.Close() } catch {}
    }
}

if ($null -eq $listener) {
    Write-Host "ローカルサーバーの起動に失敗しました（ポート8765〜8780が使用中です）。" -ForegroundColor Red
    Read-Host "Enterキーで閉じます"
    exit 1
}

$mimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".svg"  = "image/svg+xml"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".ico"  = "image/x-icon"
}

function Send-Bytes($response, [int]$statusCode, [string]$contentType, [byte[]]$bytes) {
    $response.StatusCode = $statusCode
    $response.ContentType = $contentType
    $response.Headers["Cache-Control"] = "no-store, no-cache, must-revalidate"
    $response.ContentLength64 = $bytes.Length
    $response.OutputStream.Write($bytes, 0, $bytes.Length)
    $response.OutputStream.Close()
}

function Send-Json($response, [int]$statusCode, $obj) {
    $json = $obj | ConvertTo-Json -Compress
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
    Send-Bytes $response $statusCode "application/json; charset=utf-8" $bytes
}

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  BPB5 ローカル管理サーバーを起動しました" -ForegroundColor Green
Write-Host "  管理画面URL : ${baseUrl}admin.html" -ForegroundColor Yellow
Write-Host "  閲覧画面URL : ${baseUrl}index.html" -ForegroundColor Yellow
Write-Host "  ※ このウィンドウを開いている間、ワンボタンで js/data.js を直接保存できます。" -ForegroundColor Gray
Write-Host "  ※ 終了する場合はこのウィンドウを閉じるか Ctrl+C を押してください。" -ForegroundColor Gray
Write-Host "============================================================" -ForegroundColor Cyan

# 自動で管理画面を開く（テスト時は環境変数 BPB5_NO_BROWSER=1 で抑止可能）
if ($env:BPB5_NO_BROWSER -ne "1") {
    Start-Process "${baseUrl}admin.html"
}

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $req = $context.Request
        $res = $context.Response

        try {
            $path = $req.Url.AbsolutePath

            # 1. 接続確認API
            if ($req.HttpMethod -eq "GET" -and $path -eq "/api/ping") {
                Send-Json $res 200 @{ ok = $true; app = "bpb5-admin"; root = $rootDir }
                continue
            }

            # 2. ワンボタン data.js 直接保存API
            if ($req.HttpMethod -eq "POST" -and $path -eq "/api/save-datajs") {
                $reader = New-Object System.IO.StreamReader($req.InputStream, [System.Text.Encoding]::UTF8)
                $bodyText = $reader.ReadToEnd()
                $reader.Close()

                if ([string]::IsNullOrWhiteSpace($bodyText) -or (-not $bodyText.Contains("PORTAL_DATA"))) {
                    Send-Json $res 400 @{ ok = $false; error = "Invalid data.js content" }
                    continue
                }

                $jsDir = Join-Path $rootDir "js"
                if (-not (Test-Path $jsDir)) {
                    New-Item -ItemType Directory -Path $jsDir | Out-Null
                }
                $targetPath = Join-Path $jsDir "data.js"
                [System.IO.File]::WriteAllText($targetPath, $bodyText, $utf8NoBom)

                $timestamp = Get-Date -Format "HH:mm:ss"
                Write-Host "[$timestamp] js/data.js を上書き保存しました！" -ForegroundColor Green
                Send-Json $res 200 @{ ok = $true; savedAt = $timestamp; path = "js/data.js" }
                continue
            }

            # 3. 静的ファイル配信
            if ($req.HttpMethod -eq "GET") {
                $relPath = $path.TrimStart("/")
                if ([string]::IsNullOrEmpty($relPath)) { $relPath = "index.html" }
                $relPath = $relPath -replace "/", "\"
                $fullPath = [System.IO.Path]::GetFullPath((Join-Path $rootDir $relPath))

                if (-not $fullPath.StartsWith($rootDir, [System.StringComparison]::OrdinalIgnoreCase)) {
                    Send-Json $res 403 @{ ok = $false; error = "Forbidden" }
                    continue
                }

                if (Test-Path $fullPath -PathType Leaf) {
                    $ext = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
                    $ctype = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
                    $bytes = [System.IO.File]::ReadAllBytes($fullPath)
                    Send-Bytes $res 200 $ctype $bytes
                } else {
                    $notFound = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
                    Send-Bytes $res 404 "text/plain; charset=utf-8" $notFound
                }
                continue
            }

            Send-Json $res 405 @{ ok = $false; error = "Method Not Allowed" }
        } catch {
            Write-Host "エラー: $($_.Exception.Message)" -ForegroundColor Red
            try { Send-Json $res 500 @{ ok = $false; error = $_.Exception.Message } } catch {}
        }
    }
} finally {
    try { $listener.Stop(); $listener.Close() } catch {}
}