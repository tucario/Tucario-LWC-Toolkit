// ANTIPATTERN — slide 5 / chaos.
// chaosContacts also re-fetches the account record (it doesn't need it, but the dev
// added it "just in case") AND its own contacts list AND listens for window events.
// On save in a sibling, this component re-fetches both lists. Sometimes the order
// of events matters; sometimes it doesn't. There is no contract.

import { LightningElement, api, wire, track } from 'lwc';
import { getRecord } from 'lightning/uiRecordApi';
import getRelatedContacts from '@salesforce/apex/AccountMonolithController.getRelatedContacts';
import ACCOUNT_NAME from '@salesforce/schema/Account.Name';

export default class ChaosContacts extends LightningElement {
  @api recordId;
  @track contacts = [];
  @track loading = true;
  @track accountName;

  // Re-fetches the account just to display its name in a heading. Could have been a prop.
  @wire(getRecord, { recordId: '$recordId', fields: [ACCOUNT_NAME] })
  wiredAccount({ data }) {
    if (data) {
      this.accountName = data.fields.Name.value;
    }
  }

  connectedCallback() {
    this.fetchContacts();
    window.addEventListener('account-updated', this.handleAccountUpdated);
  }

  disconnectedCallback() {
    window.removeEventListener('account-updated', this.handleAccountUpdated);
  }

  handleAccountUpdated = () => {
    // Re-fetch on every account change, regardless of whether the change matters here.
    this.fetchContacts();
  };

  async fetchContacts() {
    this.loading = true;
    try {
      this.contacts = await getRelatedContacts({ accountId: this.recordId });
    } catch (e) {
      // Swallow. Logged via console because nobody decided where errors live.
      console.error(e);
    } finally {
      this.loading = false;
    }
  }
}
