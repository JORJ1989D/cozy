# Opens Cozy from this folder. Nothing is installed, nothing is sent anywhere, and only this computer can see it.
# Produced by Jack Orville Rose Jr
$ErrorActionPreference = 'Stop'
$src = @'
using System; using System.IO; using System.Net; using System.Net.Sockets; using System.Text; using System.Threading; using System.Collections.Generic; using System.Globalization;
public static class CozyServer {
  static string root;
  static Dictionary<string,string> T = new Dictionary<string,string>(StringComparer.OrdinalIgnoreCase) { {".html","text/html; charset=utf-8"},{".js","text/javascript"},{".mjs","text/javascript"},{".css","text/css"},{".json","application/json"},{".webmanifest","application/manifest+json"},{".webp","image/webp"},{".jpg","image/jpeg"},{".png","image/png"},{".svg","image/svg+xml"},{".ico","image/x-icon"},{".mp3","audio/mpeg"},{".ogg","audio/ogg"},{".wav","audio/wav"},{".mp4","video/mp4"},{".wasm","application/wasm"},{".woff2","font/woff2"},{".woff","font/woff"},{".glb","model/gltf-binary"},{".txt","text/plain; charset=utf-8"} };
  public static int Start(string dir) { root = Path.GetFullPath(dir).TrimEnd(Path.DirectorySeparatorChar) + Path.DirectorySeparatorChar; TcpListener l = null; int port = 8620; for (; port < 8640; port++) { try { l = new TcpListener(IPAddress.Loopback, port); l.Start(200); break; } catch (SocketException) { l = null; } } if (l == null) throw new Exception("No free port."); Thread t = new Thread(delegate() { while (true) { TcpClient c = l.AcceptTcpClient(); Thread w = new Thread(delegate() { try { Serve(c); } catch (Exception) { } finally { c.Close(); } }); w.IsBackground = true; w.Start(); } }); t.IsBackground = true; t.Start(); return port; }
  static string Line(Stream s) { StringBuilder b = new StringBuilder(); int c; while ((c = s.ReadByte()) >= 0 && c != 10) if (c != 13) { b.Append((char)c); if (b.Length > 16000) return null; } return c < 0 && b.Length == 0 ? null : b.ToString(); }
  static void Head(Stream s, string h) { byte[] b = Encoding.ASCII.GetBytes(h + "\r\n"); s.Write(b, 0, b.Length); }
  static void Serve(TcpClient c) {
    c.NoDelay = true; c.ReceiveTimeout = 60000; Stream net = c.GetStream(); BufferedStream s = new BufferedStream(net, 8192);
    while (true) {
      string req = Line(s); if (string.IsNullOrEmpty(req)) return; string range = null, h; while (!string.IsNullOrEmpty(h = Line(s))) if (h.StartsWith("Range:", StringComparison.OrdinalIgnoreCase)) range = h.Substring(6).Trim();
      string[] p = req.Split(' '); if (p.Length < 2 || (p[0] != "GET" && p[0] != "HEAD")) { Head(net, "HTTP/1.1 405 Method Not Allowed\r\nContent-Length: 0\r\n"); continue; }
      string u = Uri.UnescapeDataString(p[1].Split('?', '#')[0]).TrimStart('/'); string f = Path.GetFullPath(Path.Combine(root, u.Replace('/', Path.DirectorySeparatorChar))); if (Directory.Exists(f)) f = Path.Combine(f, "index.html");
      if (!f.StartsWith(root, StringComparison.OrdinalIgnoreCase) || !File.Exists(f)) { Head(net, "HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\n"); continue; }
      string type; if (!T.TryGetValue(Path.GetExtension(f), out type)) type = "application/octet-stream";
      using (FileStream i = new FileStream(f, FileMode.Open, FileAccess.Read, FileShare.ReadWrite)) {
        long n = i.Length, a = 0, z = n - 1; bool part = false;
        if (range != null && range.StartsWith("bytes=") && n > 0) { string[] r = range.Substring(6).Split(',')[0].Split('-'); long x; if (r[0] != "" && long.TryParse(r[0], out x)) { a = x; if (r.Length > 1 && long.TryParse(r[1], out x)) z = Math.Min(x, n - 1); part = true; } else if (r.Length > 1 && long.TryParse(r[1], out x)) { a = Math.Max(0, n - x); part = true; } if (a > z) { Head(net, "HTTP/1.1 416 Range Not Satisfiable\r\nContent-Range: bytes */" + n + "\r\nContent-Length: 0\r\n"); continue; } }
        long left = n == 0 ? 0 : z - a + 1; Head(net, "HTTP/1.1 " + (part ? "206 Partial Content" : "200 OK") + "\r\nContent-Type: " + type + "\r\nContent-Length: " + left + "\r\nAccept-Ranges: bytes\r\nCache-Control: no-cache\r\n" + (part ? "Content-Range: bytes " + a + "-" + z + "/" + n + "\r\n" : ""));
        if (p[0] == "HEAD") continue; i.Position = a; byte[] b = new byte[65536]; while (left > 0) { int k = i.Read(b, 0, (int)Math.Min(b.Length, left)); if (k <= 0) break; net.Write(b, 0, k); left -= k; }
      } } } }
'@
Add-Type -TypeDefinition $src
$port = [CozyServer]::Start((Split-Path -Parent $PSScriptRoot))
$url = "http://localhost:$port/"
Write-Host ""; Write-Host "  Cozy is open at $url"; Write-Host "  Keep this window open while you play. Close it to stop."; Write-Host ""
if (-not $env:COZY_NO_BROWSER) { Start-Process $url }
while ($true) { Start-Sleep -Seconds 3600 }
