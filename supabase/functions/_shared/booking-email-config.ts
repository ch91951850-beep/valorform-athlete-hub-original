// The one place to change booking email addresses.
// BOOKING_FROM is the sender clients see on booking emails. Once the business
// mailbox on the own domain exists, change it here and redeploy the booking
// functions; nothing else has to change.
export const BOOKING_FROM = "Valorform <booking@valorform.com>";
/** Address clients reach when they reply to a booking email. */
export const BOOKING_REPLY_TO = "inquiry@valorform.com";
