# Farm Upgrade

A static, private-by-encryption gift page. The repository and the landing page are public. The voucher itself is AES-256-GCM encrypted with a 256-bit key derived using domain-separated SHA-256 from a randomly chosen 16-character Crockford Base32 access code (80 bits of entropy) in the URL fragment. Anyone holding that exact link can decrypt it. Keep the link private. This is not server-side authentication; the encrypted envelope is public.

## Update the gift

1. Download this repository locally (Code → Download ZIP), or clone it.
2. Open a terminal in the extracted directory and run `node update-voucher.mjs` (Node.js 18+). Enter the private 16-character access code from the printed voucher, the exact product name, and the real product key locally when prompted. Input is hidden, and the helper confirms it can decrypt the existing envelope before replacing it.
3. Upload **only** the resulting encrypted `voucher.json` through the repository's existing file editor or via a normal Git commit. Never commit the access code, full private link, product key, screenshots, or plaintext voucher data. Never put secrets into GitHub issues, commit messages, or workflow logs.
4. GitHub Pages republishes the updated envelope. The existing printed QR and access key remain valid. Open the private link and refresh the status to verify.
5. The official download portal is https://eshop.giants-software.com/ .

No external scripts, tracking, cookies, or storage. The access code remains in the URL fragment, and is only used locally by Web Crypto. Browser history and the clipboard can retain keys, so avoid shared computers and do not forward private links. Anyone with the printed QR can view the voucher; a leaked QR cannot be remotely revoked without rotating the access key and reprinting.

