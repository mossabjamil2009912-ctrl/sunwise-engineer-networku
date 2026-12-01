# Main-project public synchronization contract

This app reads `GET https://conversation-compass-customer-trails.lovable.app/api/public/acts-bridge` on every catalog/customer-flow page open. The endpoint already returns `kwh_price`, `items`, `presets`, and `updated_at`.

To activate formula and customer-flow synchronization, the **main project** must add two public fields to that same GET response. Do not expose passwords, customer records, admin-only settings, bot secrets, or service-role credentials.

## `formulas`

A JSON object accepted by the existing `mergeFormulas` function. It may contain a partial set of formula values; this app validates and merges it with the reference defaults before calculating.

```json
{
  "formulas": {
    "sun": 5,
    "days": 26,
    "dod": 0.9,
    "mode": "eq"
  }
}
```

In the main project, read its current public-safe formula settings, parse the stored JSON, and return the merged formula object as `formulas`.

## `flow`

A versioned object containing only steps and options that the main project intentionally publishes for the residential/commercial customer wizard.

```json
{
  "flow": {
    "version": 1,
    "steps": [
      {
        "id": "method",
        "title": "ما متوسط استهلاكك للطاقة؟",
        "description": "اختر طريقة التقدير المناسبة",
        "order": 1,
        "next": "value",
        "options": [
          { "id": "bill", "title": "فاتورة شهرية (ريال)", "order": 1 },
          { "id": "kwh", "title": "استهلاك (كيلووات)", "order": 2 },
          { "id": "diesel", "hidden": true }
        ]
      }
    ]
  }
}
```

Supported stage ids, in their default order:

```text
method → value → voltage → inv-mode → load → brand → inverter → night → storage → extras → result → purchase
```

Each step supports `title`, `description`, `hidden`, `order`, `next`, and `options`. Each option supports `id`, `title`, `desc`, `hidden`, and `order`. Business option ids must remain stable; labels may change freely. The `result` step cannot be hidden, duplicate steps/options are rejected, and a step cannot point to itself.

The main project's path editor should save its public customer-flow configuration in a dedicated setting and return it here. Existing WhatsApp-bot text should not be exposed or reused unless it is intentionally mapped to this public customer-flow contract.
