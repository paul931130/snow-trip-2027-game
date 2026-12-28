# 關西機場場景的 Blender 建模

產生 `src/assets/kansai/`，遊戲由 `src/world/kansaiModel.js` 載入。只在要改模型時才需要跑，平常 `npm run build` 不會用到。

```bash
python3 -m venv .venv && .venv/bin/pip install bpy==5.3.1   # Blender 的 Python 套件，免裝桌面版
python3 prepare.py work                       # 一般 Python（numpy、Pillow）：配置、看板圖集
.venv/bin/python bake.py work render 12 station jrgate   # 選用：Cycles 預覽，視角在 views.json
.venv/bin/python bake.py work env 32          # 金屬倒影用的環景
.venv/bin/python bake.py work bake 40         # 烘光影，4 核心約 10 分鐘
python3 pack.py work ../../src/assets/kansai  # 寫出 GLB 與 WebP
```

- `scene.py`：所有東西放在哪裡。座標和 `src/world/kansai.js` 的碰撞一致，改位置時兩邊要一起改。
- `textures.py`：建材貼圖和看板，全部用程式畫，沒有使用照片或商標圖檔。看板字型是 IPA Pゴシック與 Inter（畫成圖片）。
- `kit.py`：幾何工具。
- 照片只當參考，來源列在 `docs/superpowers/specs/2026-12-27-kix-arrivals-realism-design.md`。
