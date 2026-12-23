# Loom Garments

[Live demo](https://loomgms.vercel.app/) · [Employee portal](https://loomgms.vercel.app/login)

Loom is a front-end practice project for a fictional garment manufacturer in Dhaka. The public website introduces the products and manufacturing process. The employee portal demonstrates how different team members can work with the same sample data.

Built with HTML, CSS and vanilla JavaScript. No build step or package installation is required.

## Run locally

Open `index.html` and select **Login**. For consistent storage between pages, serve the project folder with VS Code Live Server or run the following command if Python is installed.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://127.0.0.1:8000/) and use one of the fictional accounts below.

## Demo accounts

| Role | Employee ID | Demo password | What to explore |
| --- | --- | --- | --- |
| Employee | EMP001 | Staff123 | Check attendance and pay, request leave |
| HR Manager | HR001 | Hr12345 | Review leave requests and update attendance or pay |
| Production Manager | PM001 | Prod123 | Add orders, record output and update inventory |
| Admin | ADM001 | Admin123 | Explore all seven sections |

## Try a leave request

1. Sign in as Employee and open **Leave**. Submit a sample request.
2. Sign out and sign in as HR Manager in the same browser at the same address.
3. Open **Leave** and approve or decline the request.
4. Sign back in as Employee to see the updated status.

## Files

| File | Purpose |
| --- | --- |
| `index.html`, `home.css` | Public home page and layout |
| `login.html`, `style.css` | Employee sign-in form and portal layout |
| `script.js` | Demo accounts, menus, forms and browser storage |
| `sewing.png`, `shirts.png` | Garment photography used by the pages |

## Demo limits

The accounts are visible in the JavaScript source. Sign-in and role selection simulate a workflow entirely in the browser. There is no server-side authentication, password recovery service or shared database. Use fictional data only.

Changes are stored under `loomGMS1` in localStorage when available. They do not sync between devices. To reset the demo, delete that key in the site's browser storage and reload the page. The contact address is a placeholder.
