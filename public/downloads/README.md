# CampusInk Windows Installer Directory

Place the signed standalone Windows desktop installer here as:

`CampusInk-Setup.exe`

Then update `src/config/downloads.ts`:
- Set `isAvailable: true`
- Populate `version`, `fileSize`, `releaseDate`, and `sha256Checksum`

No placeholder executable is included in this repository.
