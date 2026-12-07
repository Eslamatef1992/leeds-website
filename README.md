# Leeds Ceramic Website

Public website for **www.leedskw.com** (React + Vite + three.js / react-three-fiber).

- 3D hero with floating porcelain slabs that react to the pointer
- Collection with search bar and filters (effect, size, colour, finish, slip resistance, series)
- Product page with an interactive 3D tile viewer and an "on the floor" room preview, specs, sizes/colours of the series, downloads and enquiry form
- Downloads page, About, Contact (form saves to the admin panel's Messages)
- Products without photos get a generated surface texture from their effect and colour; once a cover image is uploaded in the admin it is used everywhere, including in 3D

```bash
cp .env.example .env.production   # VITE_API_URL=https://back.leedskw.com
npm install
npm run dev      # http://localhost:5173
npm run build    # static files in dist/
```
