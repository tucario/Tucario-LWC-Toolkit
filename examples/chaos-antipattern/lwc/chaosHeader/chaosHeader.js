// ANTIPATTERN — slide 5 / chaos.
// chaosHeader fetches its own account AND listens for window events from siblings.
// Two sources of truth (the wire AND the window event AND the shared cache).
// Reaches across into a sibling via document.querySelector. Locker breaks this silently.

import { LightningElement, api, wire, track } from 'lwc';
import { getRecord } from 'lightning/uiRecordApi';
import ACCOUNT_NAME from '@salesforce/schema/Account.Name';
import ACCOUNT_INDUSTRY from '@salesforce/schema/Account.Industry';
import { setAccount } from 'c/chaosShared';

export default class ChaosHeader extends LightningElement {
  @api recordId;
  @track localCopy;

  // Source of truth #1: wire adapter
  @wire(getRecord, { recordId: '$recordId', fields: [ACCOUNT_NAME, ACCOUNT_INDUSTRY] })
  wiredAccount({ data }) {
    if (data) {
      this.localCopy = data;
      // Source of truth #2: shared cache (fights with #1 if updated elsewhere)
      setAccount(this.recordId, data);
    }
  }

  connectedCallback() {
    // Source of truth #3: window event from siblings
    window.addEventListener('account-updated', this.handleAccountUpdated);
  }

  disconnectedCallback() {
    window.removeEventListener('account-updated', this.handleAccountUpdated);
  }

  handleAccountUpdated = (e) => {
    if (e.detail.accountId === this.recordId) {
      this.localCopy = e.detail.data;
    }
  };

  handleEditClick() {
    // Reach across to a sibling. Coupling is invisible from the markup.
    const editForm = document.querySelector('c-chaos-edit-form');
    if (editForm) {
      editForm.openEditMode();
    }
  }
}
