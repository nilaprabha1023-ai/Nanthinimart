# Nanthini Mart

Indian grocery storefront with search, categories, sale prices and a shopping cart.

## Run locally

From this folder, run

```sh
python3 server.py
```

Open http://localhost:8000. The server creates `store.sqlite3` and saves demo orders there. Open the cart and choose **Save demo order** to test.

## Project files

- `index.html` — page structure
- `styles.css` — appearance
- `products.js` — catalog and sale selections
- `app.js` — search, cart and order submission
- `server.py` — local catalog endpoint and SQLite order storage
- `rice-field.svg` — local homepage illustration

The account dialog is a placeholder. Login and customer profiles are not connected. Orders contain product quantities and totals only. This local demo has no payments or fulfilment and is not a production deployment. An online database and managed identity service remain to be connected.
