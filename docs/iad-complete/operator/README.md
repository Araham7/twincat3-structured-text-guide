# The operator of the running IAD

A worker with helmet and safety vest, made from open data. The page needs only `../IAD/operator-data.js`; these scripts make it.

```mermaid
flowchart LR
  B[MakeHuman body, clothes, skin: CC0] --> M[make-operator.py]
  V[Vest and helmet: made here] --> M
  M --> G[grip.py: finger angles for the 39 mm handle]
  G --> D[operator-data.js]
  D --> R[run-operator.js: walking, reaching, gripping]
```

| Data | License | Where from |
|---|---|---|
| Body `hm08`, morph targets, weights | CC0 | Python package `anny` 0.6.2, folder `anny/data/mpfb2` |
| Clothes `male_worksuit01`, `shoes03`, hair `short04`, eyebrows, eyes, skins | CC0, MakeHuman system assets | npm package `makehuman-data` 0.0.2, folder `public/data` |
| Vest, helmet | MIT, this project | `make-operator.py` |

```sh
pip install numpy scipy pillow && pip download --no-deps anny==0.6.2 && unzip anny-*.whl -d anny
npm pack makehuman-data@0.0.2 && tar xzf makehuman-data-0.0.2.tgz
MPFB_DATA=anny/anny/data/mpfb2 MAKEHUMAN_DATA=package/public/data python3 make-operator.py ../IAD/operator-data.js
```

`grip.json` holds the found finger angles. Delete it to search them again (about 3 minutes), for example after a change of the handle.

**Checked:** in the closed hand the skin is pressed in by 2.3 mm at most. While reaching and letting go no finger bone goes into the handle (heights 600 to 1890 mm). Standing feet do not slide.
