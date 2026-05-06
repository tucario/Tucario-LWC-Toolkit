// Contract: renders the related contacts list for an account. Owns its own
// data via @wire. Emits `contactselect` when the user clicks a contact row.
//
// Public API:
// - @api accountId: Id (input)
// - emits CustomEvent('contactselect', { detail: { contactId: Id } })
//
// State decision: this slice (contacts) has a different lifecycle from the
// account record itself, so this component owns its own wire. The parent
// owns the account; this component owns the contacts. Two slices, two owners.

import { LightningElement, api, wire } from 'lwc';
import getRelatedContacts from '@salesforce/apex/AccountSummaryController.getRelatedContacts';

export default class AccountSummaryContacts extends LightningElement {
  @api accountId;

  @wire(getRelatedContacts, { accountId: '$accountId' })
  contacts;

  get isLoading() {
    return !this.contacts.data && !this.contacts.error;
  }

  get isEmpty() {
    return this.contacts.data && this.contacts.data.length === 0;
  }

  handleContactClick(event) {
    const contactId = event.currentTarget.dataset.id;
    this.dispatchEvent(
      new CustomEvent('contactselect', { detail: { contactId } })
    );
  }
}
