# Heizöl to MQTT

![Heizöl to MQTT icon](./icon.png)

Home Assistant app for publishing heating-oil price data through MQTT Discovery.

Adapted from and inspired by the original ioBroker adapter:
[TA2k/ioBroker.heizoel](https://github.com/TA2k/ioBroker.heizoel)

## Entities

For every enabled source and configured amount, the app creates:

- `{source} {amount}l Preis pro 100l`
- `{source} {amount}l Gesamtpreis`
- `{source} {amount}l Händler`
- `{source} {amount}l Lieferdauer`
- `{source} {amount}l Angebote`
- `{source} {amount}l Anbieter 01` through `{source} {amount}l Anbieter 06`
- `{source} {amount}l Anbieter 01 Gesamtpreis` through `{source} {amount}l Anbieter 06 Gesamtpreis`
- `{source} {amount}l Anbieter 01 Preis pro Liter` through `{source} {amount}l Anbieter 06 Preis pro Liter`
- `{source} {amount}l Anbieter 01 Preis pro 100l` through `{source} {amount}l Anbieter 06 Preis pro 100l`

Each offer also exposes delivery, rating and rank as attributes.

It also creates:

- `Heizöl Verbindung`
- `Heizöl letzte Aktualisierung`

## Sources

- Esyoil
- Heizöl24 DE
- Heizöl24 AT

The price lookups are valid for Germany and Austria only.

## Lovelace Example

A Mushroom provider card example is available in [`../examples/mushroom-provider-card.yaml`](../examples/mushroom-provider-card.yaml).

![Heizöl to MQTT Mushroom provider card](../examples/heizoel-to-mqtt.png)

Editable icon sources live in [`../assets`](../assets).

## Configuration Mask

The visible configuration keys follow the original ioBroker adapter masks:

- `plz`
- `amount`
- `interval`
- `esyActive`
- `deliveryTimes`
- `payment_type`
- `prod`
- `unloading_points`
- `hose`
- `short_vehicle`
- `hoDe`
- `hoAt`
- `hoApplyOptions`

Home Assistant shows translated configuration labels when the active UI language is German or English.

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

Only use German or Austrian postal codes that match the selected providers.

## Notes

The external endpoints are public website endpoints, not official stable APIs. They may change without notice.

The configured postal code and request parameters are sent to the enabled providers.
