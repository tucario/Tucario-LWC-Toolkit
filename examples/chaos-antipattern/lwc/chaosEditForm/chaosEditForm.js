// ANTIPATTERN — slide 5 / chaos.
// chaosEditForm has its OWN copy of the account (third source of truth), persists via
// updateRecord, then publishes via window.dispatchEvent so siblings can re-fetch.
// In Locker, the window event won't reach cross-namespace listeners — silent breakage.
// Has an @api method `openEditMode` because chaosHeader reaches in via querySelector.

import { LightningElement, api, wire, track } from 'lwc';
import { getRecord, updateRecord } from 'lightning/uiRecordApi';
import { setAccount } from 'c/chaosShared';
import ACCOUNT_NAME from '@salesforce/schema/Account.Name';
import ACCOUNT_INDUSTRY from '@salesforce/schema/Account.Industry';

export default class ChaosEditForm extends LightningElement {
  @api recordId;
  @track open = false;
  @track name;
  @track industry;
  @track saving = false;

  @wire(getRecord, { recordId: '$recordId', fields: [ACCOUNT_NAME, ACCOUNT_INDUSTRY] })
  wiredAccount({ data }) {
    if (data) {
      this.name = data.fields.Name.value;
      this.industry = data.fields.Industry.value;
    }
  }

  // @api method exists because chaosHeader does document.querySelector + .openEditMode().
  // This is a tight coupling masquerading as an API.
  @api
  openEditMode() {
    this.open = true;
  }

  handleClose() {
    this.open = false;
  }

  handleNameChange(e) {
    this.name = e.target.value;
  }
  handleIndustryChange(e) {
    this.industry = e.target.value;
  }

  async handleSave() {
    this.saving = true;
    try {
      const updated = await updateRecord({
        fields: { Id: this.recordId, Name: this.name, Industry: this.industry }
      });
      // Push to the shared cache so others can read.
      setAccount(this.recordId, updated);
      // Also broadcast on window in case anyone wasn't watching the cache. Belt + suspenders.
      window.dispatchEvent(
        new CustomEvent('account-updated', {
          detail: { accountId: this.recordId, data: updated }
        })
      );
      this.open = false;
    } catch (e) {
      console.error(e);
    } finally {
      this.saving = false;
    }
  }
}
