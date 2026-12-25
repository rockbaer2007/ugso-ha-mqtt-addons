# Configuration

Example:

```yaml
plz: "10115"
amount: "1000,2000,3000"
interval: 60
esyActive: true
deliveryTimes: ohne
payment_type: "EC-Karte"
prod: Normal Schwefelarm
unloading_points: 1
hose: 40m
short_vehicle: mit Anhänger möglich
hoDe: true
hoAt: false
hoApplyOptions: false
log_response_details: false
```

`interval` is in minutes and has a minimum of `30`.

`amount` accepts a comma-separated list of liter amounts.

The app is intended for Germany and Austria only. Use German or Austrian postal codes that match the selected providers.

`deliveryTimes` uses the same visible values as the ioBroker mask: `ohne`, `7:00 - 12:00 Uhr`, `12:00 - 17:00 Uhr`, `2 Wochentage (Express)`, `3 - 5 Wochentage (Mo.-Fr.)` and `6 - 10 Wochentage (Mo.-Fr.)`.

`prod` uses the visible oil product names from the ioBroker mask: `Normal Schwefelarm`, `Premium Schwefelarm`, `Klimaneutral Premium`, `Klimaneutral Normal`, `Bio 10`, `Bio 15` and `Bio 10 Premium`.

`payment_type` uses the visible payment names from the ioBroker mask: `EC-Karte`, `Barzahlung`, `Ratenkauf`, `Rechnung`, `Lastschrift` and `Vorkasse`.

`hose` offers the values `40m`, `60m` and `80m`. Existing saved values with a space, such as `40 m`, are accepted so Home Assistant can save older configurations. `short_vehicle` is shown as `Tankwagen` and accepts `mit Anhänger möglich` or `ohne Anhänger`.

In the German Home Assistant UI, `esyActive` is shown as `EasyOil aktivieren`. `hoDe` and `hoAt` are shown as `Heizöl24 Deutschland aktivieren` and `Heizöl24 Österreich aktivieren`.

The visible configuration keys follow the original ioBroker adapter masks. Older `0.1.0` names for postal code, amount, product and delivery time are still accepted as fallback, but provider toggles use `esyActive`, `hoDe` and `hoAt`.

By default Heizöl24 uses postal code, amount and unloading points only, like the original adapter note says, and returns its standard search (all payment methods, truck with trailer, 40m hose, maximum delivery period). Enable `hoApplyOptions` (shown as `Filter auch für Heizöl24 übernehmen`) to send the delivery, payment, product, hose and vehicle options to Heizöl24 as well. The app then reads Heizöl24's filter IDs from its calculator setup, so the same options also work for Heizöl24 Austria.

Mapping used for Heizöl24 when `hoApplyOptions` is enabled:

| App option | Heizöl24 filter |
|---|---|
| `deliveryTimes: ohne` | maximum delivery period, all day |
| `7:00 - 12:00 Uhr` / `12:00 - 17:00 Uhr` | mornings (7-12) / afternoons (12-16) |
| `2 Wochentage (Express)` | Express 48 h |
| `3 - 5` / `6 - 10 Wochentage` | short delivery (3-10 working days) |
| `payment_type` | same payment method; `Ratenkauf` = monthly payment |
| `short_vehicle` | `mit Anhänger möglich` = with trailer, `ohne Anhänger` = without trailer |
| `hose` | 40m / 60m / 80m |
| `prod` | Normal = Standard, Premium = Super, Bio 10/15/10 Premium = Bio 10, Klimaneutral = CO2 compensation |

Heizöl24 does not combine every filter (for example Express with prepayment); such combinations can return no offers.

`log_response_details` writes raw provider responses to the app log. Enable it only for troubleshooting because responses may contain regional offer details.

## Offer Entities

For each enabled source and amount, the app publishes up to 6 offer groups. Each group has four entities:

- `{source} {amount}l Anbieter 01`
- `{source} {amount}l Anbieter 01 Gesamtpreis`
- `{source} {amount}l Anbieter 01 Preis pro Liter`
- `{source} {amount}l Anbieter 01 Preis pro 100l`

The provider entity state is the provider name. Price entities use numeric states. Attributes contain rank, delivery days, delivery date, rating and currency.

## Attribution

This app is adapted from and inspired by the original ioBroker adapter:
[TA2k/ioBroker.heizoel](https://github.com/TA2k/ioBroker.heizoel)
