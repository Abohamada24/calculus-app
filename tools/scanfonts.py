# -*- coding: utf-8 -*-
"""Font families for scan training/testing. Each family: (name, upright path, italic path or None). italic='MATH' means Latin Modern Math italic code points."""
import glob, os
T = '/usr/share/texmf/fonts/opentype/public/'
U = '/usr/share/fonts/opentype/urw-base35/'
TT = '/usr/share/fonts/truetype/'
LIB = '/usr/share/fonts/opentype/linux-libertine/'
def ok(p): return p is None or p == 'MATH' or os.path.exists(p)
def fams(lst): return [f for f in lst if ok(f[1]) and ok(f[2])]
# train: upright text families
TRAIN_UP = fams([
 ('dejavu-sans', TT+'dejavu/DejaVuSans.ttf', None), ('dejavu-serif', TT+'dejavu/DejaVuSerif.ttf', None),
 ('lib-serif', TT+'liberation/LiberationSerif-Regular.ttf', None), ('noto-sans', TT+'noto/NotoSans-Regular.ttf', None),
 ('noto-serif', TT+'noto/NotoSerif-Regular.ttf', None), ('ubuntu', TT+'ubuntu/Ubuntu-R.ttf', None),
 ('gentium', TT+'gentium/Gentium-R.ttf', None), ('libertine', LIB+'LinLibertine_R.otf', None),
 ('lm-roman', T+'lm/lmroman10-regular.otf', None), ('lm-roman12', T+'lm/lmroman12-regular.otf', None), ('lm-mono', T+'lm/lmmono10-regular.otf', None),
 ('lm-sans', T+'lm/lmsans10-regular.otf', None),
 ('gyre-heros', T+'tex-gyre/texgyreheros-regular.otf', None), ('gyre-termes', T+'tex-gyre/texgyretermes-regular.otf', None),
 ('gyre-pagella', T+'tex-gyre/texgyrepagella-regular.otf', None), ('gyre-schola', T+'tex-gyre/texgyreschola-regular.otf', None),
 ('gyre-adventor', T+'tex-gyre/texgyreadventor-regular.otf', None), ('gyre-cursor', T+'tex-gyre/texgyrecursor-regular.otf', None),
 ('droid', TT+'droid/DroidSans.ttf', None), ('caladea', TT+'crosextra/Caladea-Regular.ttf', None), ('quicksand', TT+'quicksand/Quicksand-Regular.ttf', None),
 ('nimbus-sans', U+'NimbusSans-Regular.otf', None), ('nimbus-roman', U+'NimbusRoman-Regular.otf', None), ('nimbus-mono', U+'NimbusMonoPS-Regular.otf', None),
 ('c059', U+'C059-Roman.otf', None), ('p052', U+'P052-Roman.otf', None), ('bookman', U+'URWBookman-Light.otf', None), ('gothic', U+'URWGothic-Book.otf', None),
 ('dejavu-mono', TT+'dejavu/DejaVuSansMono.ttf', None),
])
# train: math style (italic variables, upright digits/operators)
TRAIN_MATH = fams([
 ('lm-math-it', T+'lm/lmroman10-regular.otf', T+'lm/lmroman10-italic.otf'), ('lm12-it', T+'lm/lmroman12-regular.otf', T+'lm/lmroman12-italic.otf'),
 ('termes-it', T+'tex-gyre/texgyretermes-regular.otf', T+'tex-gyre/texgyretermes-italic.otf'),
 ('pagella-it', T+'tex-gyre/texgyrepagella-regular.otf', T+'tex-gyre/texgyrepagella-italic.otf'),
 ('schola-it', T+'tex-gyre/texgyreschola-regular.otf', T+'tex-gyre/texgyreschola-italic.otf'),
 ('noto-serif-it', TT+'noto/NotoSerif-Regular.ttf', TT+'noto/NotoSerif-Italic.ttf'),
 ('dejavu-serif-it', TT+'dejavu/DejaVuSerif.ttf', TT+'dejavu/DejaVuSerif-Italic.ttf'),
 ('lib-serif-it', TT+'liberation/LiberationSerif-Regular.ttf', TT+'liberation/LiberationSerif-Italic.ttf'),
 ('c059-it', U+'C059-Roman.otf', U+'C059-Italic.otf'), ('p052-it', U+'P052-Roman.otf', U+'P052-Italic.otf'),
 ('nimbus-roman-it', U+'NimbusRoman-Regular.otf', U+'NimbusRoman-Italic.otf'),
 ('gentium-it', TT+'gentium/Gentium-R.ttf', TT+'gentium/Gentium-I.ttf'), ('caladea-it', TT+'crosextra/Caladea-Regular.ttf', TT+'crosextra/Caladea-Italic.ttf'),
 ('bookman-it', U+'URWBookman-Light.otf', U+'URWBookman-LightItalic.otf'), ('libertine-it', LIB+'LinLibertine_R.otf', LIB+'LinLibertine_RI.otf'),
 ('nimbus-sans-it', U+'NimbusSans-Regular.otf', U+'NimbusSans-Italic.otf'), ('heros-it', T+'tex-gyre/texgyreheros-regular.otf', T+'tex-gyre/texgyreheros-italic.otf'),
 ('dejavu-sans-obl', TT+'dejavu/DejaVuSans.ttf', TT+'dejavu/DejaVuSans-Oblique.ttf'),
])
# Bold print is trained separately from the held-out regular-font checks.
TRAIN_BOLD = fams([
 ('lib-serif-bold', TT+'liberation/LiberationSerif-Bold.ttf', TT+'liberation/LiberationSerif-BoldItalic.ttf'),
 ('termes-bold', T+'tex-gyre/texgyretermes-bold.otf', T+'tex-gyre/texgyretermes-bolditalic.otf'),
 ('noto-serif-bold', TT+'noto/NotoSerif-Bold.ttf', TT+'noto/NotoSerif-BoldItalic.ttf'),
 ('lm-bold', T+'lm/lmroman10-bold.otf', T+'lm/lmroman10-bolditalic.otf'),
])
# Held-out images; DejaVu Sans family overlaps training and is marked in reports.
TEST = {
 'sans': fams([('carlito', TT+'crosextra/Carlito-Regular.ttf', None), ('lib-sans', TT+'liberation/LiberationSans-Regular.ttf', None), ('dejavu-sans-t', TT+'dejavu/DejaVuSans.ttf', None)]),
 'serif': fams([('bonum', T+'tex-gyre/texgyrebonum-regular.otf', None), ('gentium-alt', TT+'gentium/GentiumAlt-R.ttf', None), ('gentium-basic', TT+'gentium-basic/GenBkBasR.ttf', None)]),
 'mono': fams([('lib-mono', TT+'liberation/LiberationMono-Regular.ttf', None), ('noto-mono', TT+'noto/NotoMono-Regular.ttf', None)]),
 'math-italic': fams([('lm-math', T+'lm-math/latinmodern-math.otf', 'MATH'), ('bonum-it', T+'tex-gyre/texgyrebonum-regular.otf', T+'tex-gyre/texgyrebonum-italic.otf'),
                      ('carlito-it', TT+'crosextra/Carlito-Regular.ttf', TT+'crosextra/Carlito-Italic.ttf'), ('lib-sans-it', TT+'liberation/LiberationSans-Regular.ttf', TT+'liberation/LiberationSans-Italic.ttf')]),
 'script': fams([('chancery', U+'Z003-MediumItalic.otf', None), ('chorus', T+'tex-gyre/texgyrechorus-mediumitalic.otf', None)]),
}
