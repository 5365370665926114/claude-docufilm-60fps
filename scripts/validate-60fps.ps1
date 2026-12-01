[CmdletBinding()]
param([Parameter(Mandatory=$true)][string]$VideoPath)
$ErrorActionPreference = 'Stop'
$resolved = Resolve-Path $VideoPath -ErrorAction Stop
$json = ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,width,height,r_frame_rate,avg_frame_rate,pix_fmt -of json $resolved
if ($LASTEXITCODE -ne 0) { throw 'ffprobe failed.' }
$data = $json | ConvertFrom-Json
$v = $data.streams | Select-Object -First 1
if (-not $v) { throw 'No video stream found.' }
Write-Host "Video: $resolved"
Write-Host "Codec=$($v.codec_name) Size=$($v.width)x$($v.height) FPS=$($v.avg_frame_rate) PixelFormat=$($v.pix_fmt)"
if ($v.width -ne 1920 -or $v.height -ne 1080) { throw 'Expected 1920x1080.' }
if ($v.avg_frame_rate -ne '60/1' -or $v.r_frame_rate -ne '60/1') { throw 'Expected constant 60 FPS. Check the renderer output.' }
if ($v.codec_name -ne 'h264') { Write-Warning "Codec is $($v.codec_name), not H.264. Check delivery requirements." }
Write-Host 'PASS: 1920x1080, 60 FPS.' -ForegroundColor Green
