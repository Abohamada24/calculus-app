Keys the reader cannot output as a bank symbol (checked by inventory_drift.js; list in inventory_known_unreadable.txt).
- ^ and _ : structural. 2D layout turns raised/lowered glyphs into ^( ) and _( ). Expected.
% ; and the infinity sign were gaps and now have bank classes (tools/gen_scanbank_add.py) plus layout rules in scan2d.js (see tests/newkeys_suite.py).
Any NEW keypad char not in the bank or this list fails the test.
