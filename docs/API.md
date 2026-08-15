# API Documentation

## Webhooks

### Midtrans Webhook
- **Path**: `POST /api/webhooks/midtrans`
- **Description**: Receives transaction status notifications from Midtrans.
- **Payload**: Standard Midtrans notification JSON.
- **Signature Verification**: Validates signature using SHA512 key hash.

## Client API / Sync Fallback

### Sync Order Status
- **Path**: Next.js Server Action (`syncOrderStatus`)
- **Description**: Fallback sync function triggered by customer success page or manual polling to sync status with Midtrans API in localhost development.
