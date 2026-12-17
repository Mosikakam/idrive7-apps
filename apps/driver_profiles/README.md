# Driver Profiles 0.2.4

Originally imported from the six application source files from [AQ_MGU](https://github.com/tiraUnderCode23/AQ_MGU/tree/abb478abc1a187c2b26f7d8bd76ebb769b241b71/apps/_sources/sergey-olefir-f30-cluster/apps/driver_profiles), upstream [sergey-olefir/f30-cluster](https://github.com/sergey-olefir/f30-cluster). MIT license and original bimmer-lab copyright are retained in LICENSE.

## MGU Store

Repository: `https://github.com/Mosikakam/idrive7-apps`, branch `main`. iDrive 7 only. The existing kit builds the application; its SOME/IP runtime has been extended with the upstream getter required by Driver Profiles. No BMW SDK binaries are distributed here.

## Custom avatars

Open the profile, choose Avatar and check the data-folder path shown by the app. Copy JPG files into that folder's `avatars/` directory, then select Read the folder again. Default limit: 48 KB per JPG (not a verified vehicle limit). Keep the engine off and transmission in P. The app asks for confirmation before writing. Two owner-approved avatar images are included in this public repository.

Vehicle compatibility and installation have not been tested for this import. Do not delete existing profiles to test an avatar.

## Version 0.2.4: two offline avatars

The two approved 256 × 256 JPGs are embedded unchanged in `bundled-avatars.js`. On startup the app creates its avatars directory and copies `driver1.jpg` and `driver2.jpg` there if those names are not already present. SHA-256 and size are checked before copying. Existing files are never overwritten or deleted. No USB, phone, web server, SSH or internet is needed after the app is installed. The experimental phone uploader from 0.2.3 has been removed. Select the profile and one of the files under Avatar, then confirm as before. Original BMW presets remain available. No profile is changed automatically. Actual display of custom pictures by the head unit has not been verified.
