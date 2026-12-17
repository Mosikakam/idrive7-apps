# Driver Profiles 0.2.2

Imported without changes to the six application source files from [AQ_MGU](https://github.com/tiraUnderCode23/AQ_MGU/tree/abb478abc1a187c2b26f7d8bd76ebb769b241b71/apps/_sources/sergey-olefir-f30-cluster/apps/driver_profiles), upstream [sergey-olefir/f30-cluster](https://github.com/sergey-olefir/f30-cluster). MIT license and original bimmer-lab copyright are retained in LICENSE.

## MGU Store

Repository: `https://github.com/Mosikakam/idrive7-apps`, branch `main`. iDrive 7 only. The existing kit builds the application; its SOME/IP runtime has been extended with the upstream getter required by Driver Profiles. No BMW SDK binaries are distributed here.

## Custom avatars

Open the profile, choose Avatar and check the data-folder path shown by the app. Copy JPG files into that folder's `avatars/` directory, then select Read the folder again. Default limit: 48 KB per JPG (not a verified vehicle limit). Keep the engine off and transmission in P. The app asks for confirmation before writing. No personal photographs are included.

Vehicle compatibility and installation have not been tested for this import. Do not delete existing profiles to test an avatar.

## Version 0.2.3: phone upload (experimental)

No USB or SSH required if the BMW Wi-Fi hotspot permits local connections. On Avatar choose Upload from phone, connect the iPhone to the car's Wi-Fi and open `http://172.16.222.97:8471` in Safari. Enter the temporary code shown on iDrive and choose one picture at a time. The page can crop and compress larger photos locally to 256 × 256 JPEG. Small JPGs are sent unchanged. The folder is created automatically. Choose the saved picture on iDrive and confirm as before. The page stops after five minutes, when stopped explicitly, or when leaving the Avatar screen. It accepts uploads only, never profile operations. HTTP is not encrypted; use only the trusted local car hotspot. Six files maximum, no overwrite. No personal photographs are committed. This is separate from Store Phone access on 8470; it does not change firewall or networking settings. Availability of 8471 for an ordinary OAP app must be checked on the actual head unit. Phone hotspot/uplink routing is not supported by this implementation.
