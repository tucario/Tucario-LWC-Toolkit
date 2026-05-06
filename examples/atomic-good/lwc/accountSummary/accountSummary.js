// Contract: renders the account summary surface. Owns the account record.
// Orchestrates children. Handles save and navigation. Does not render details
// of header / contacts / form — children own that.

import { LightningElement, api, wire } from 'lwc';
import { getRecord, updateRecord, getFieldValue } from 'lightning/uiRecordApi';
import { NavigationMixin } from 'lightning/navigation';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import ACCOUNT_NAME from '@salesforce/schema/Account.Name';
import ACCOUNT_INDUSTRY from '@salesforce/schema/Account.Industry';
import ACCOUNT_OWNER from '@salesforce/schema/Account.Owner.Name';
import ACCOUNT_PHONE from '@salesforce/schema/Account.Phone';
import ACCOUNT_WEBSITE from '@salesforce/schema/Account.Website';

export default class AccountSummary extends NavigationMixin(LightningElement) {
  @api recordId;
  editing = false;
  saving = false;

  @wire(getRecord, {
    recordId: '$recordId',
    fields: [ACCOUNT_NAME, ACCOUNT_INDUSTRY, ACCOUNT_OWNER, ACCOUNT_PHONE, ACCOUNT_WEBSITE]
  })
  account;

  get headerData() {
    if (!this.account.data) return undefined;
    return {
      name: getFieldValue(this.account.data, ACCOUNT_NAME),
      industry: getFieldValue(this.account.data, ACCOUNT_INDUSTRY),
      owner: getFieldValue(this.account.data, ACCOUNT_OWNER)
    };
  }

  get editInitialValues() {
    if (!this.account.data) return undefined;
    return {
      name: getFieldValue(this.account.data, ACCOUNT_NAME),
      industry: getFieldValue(this.account.data, ACCOUNT_INDUSTRY),
      phone: getFieldValue(this.account.data, ACCOUNT_PHONE),
      website: getFieldValue(this.account.data, ACCOUNT_WEBSITE)
    };
  }

  handleEdit() {
    this.editing = true;
  }

  handleCancelEdit() {
    this.editing = false;
  }

  async handleSave(event) {
    this.saving = true;
    try {
      await updateRecord({ fields: { Id: this.recordId, ...event.detail } });
      this.editing = false;
      this.dispatchEvent(
        new ShowToastEvent({ title: 'Saved', variant: 'success' })
      );
    } catch (err) {
      this.dispatchEvent(
        new ShowToastEvent({
          title: 'Save failed',
          message: err?.body?.message || 'Unknown error',
          variant: 'error'
        })
      );
    } finally {
      this.saving = false;
    }
  }

  handleContactSelect(event) {
    this[NavigationMixin.Navigate]({
      type: 'standard__recordPage',
      attributes: {
        recordId: event.detail.contactId,
        objectApiName: 'Contact',
        actionName: 'view'
      }
    });
  }
}
