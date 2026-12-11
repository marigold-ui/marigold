---
'@marigold/docs': patch
---

docs(DST-2012): redesign the general and security examples

The general example splits into three panels that are saved one at a time: Organisation, Address and invoicing, and Regional defaults. The data region is shown but cannot be changed. In the security example, two-factor authentication is a status row whose "Disable" button asks for confirmation, and turning it back on asks for a code from the authenticator app. All panels have the same width. Each session shows its IP address and when it was last active, "Revoke" signs one device out with a few seconds to undo it, and "Sign out all other devices" asks first.
