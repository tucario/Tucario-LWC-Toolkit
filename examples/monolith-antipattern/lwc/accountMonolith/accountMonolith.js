// ANTIPATTERN — slide 4 / monolith.
// This component does everything. Do not copy.
//
// What's wrong (run /decide on this and you'll see):
// - Communication: N/A — no other components exist; decision avoided.
// - State: no strategy; @wire AND imperative AND @track all coexist for the same data.
// - Responsibility: header + contacts list + edit form + navigation + validation + error handling.
//
// Try writing a one-sentence contract for this component. You can't.

import { LightningElement, api, track, wire } from 'lwc';
import { getRecord, updateRecord } from 'lightning/uiRecordApi';
import { NavigationMixin } from 'lightning/navigation';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import getRelatedContacts from '@salesforce/apex/AccountMonolithController.getRelatedContacts';
import deleteContact from '@salesforce/apex/AccountMonolithController.deleteContact';
import ACCOUNT_NAME from '@salesforce/schema/Account.Name';
import ACCOUNT_INDUSTRY from '@salesforce/schema/Account.Industry';
import ACCOUNT_OWNER from '@salesforce/schema/Account.Owner.Name';
import ACCOUNT_PHONE from '@salesforce/schema/Account.Phone';
import ACCOUNT_WEBSITE from '@salesforce/schema/Account.Website';

export default class AccountMonolith extends NavigationMixin(LightningElement) {
  @api recordId;

  @track account;
  @track contacts = [];
  @track contactsLoading = true;
  @track contactsError;
  @track editMode = false;
  @track editName = '';
  @track editIndustry = '';
  @track editPhone = '';
  @track editWebsite = '';
  @track saving = false;
  @track saveError;
  @track validationErrors = {};
  @track lastSavedAt;
  @track showAdvanced = false;
  @track searchTerm = '';
  @track sortBy = 'Name';
  @track sortDirection = 'asc';

  @wire(getRecord, {
    recordId: '$recordId',
    fields: [
      ACCOUNT_NAME,
      ACCOUNT_INDUSTRY,
      ACCOUNT_OWNER,
      ACCOUNT_PHONE,
      ACCOUNT_WEBSITE
    ]
  })
  wiredAccount({ data, error }) {
    if (data) {
      this.account = data;
      this.editName = data.fields.Name.value;
      this.editIndustry = data.fields.Industry.value;
      this.editPhone = data.fields.Phone.value;
      this.editWebsite = data.fields.Website.value;
      this.fetchContacts();
    } else if (error) {
      this.dispatchEvent(
        new ShowToastEvent({
          title: 'Error loading account',
          message: error.body.message,
          variant: 'error'
        })
      );
    }
  }

  async fetchContacts() {
    this.contactsLoading = true;
    try {
      const result = await getRelatedContacts({ accountId: this.recordId });
      this.contacts = result;
      this.contactsError = undefined;
    } catch (err) {
      this.contactsError = err.body ? err.body.message : 'Unknown error';
    } finally {
      this.contactsLoading = false;
    }
  }

  get filteredContacts() {
    let list = this.contacts;
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      list = list.filter((c) => (c.Name || '').toLowerCase().includes(term));
    }
    list = [...list].sort((a, b) => {
      const av = a[this.sortBy] || '';
      const bv = b[this.sortBy] || '';
      const cmp = av.localeCompare(bv);
      return this.sortDirection === 'asc' ? cmp : -cmp;
    });
    return list;
  }

  handleSearchChange(event) {
    this.searchTerm = event.target.value;
  }

  handleSortChange(event) {
    this.sortBy = event.target.dataset.field;
    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
  }

  handleEnterEdit() {
    this.editMode = true;
  }

  handleCancelEdit() {
    this.editMode = false;
    this.validationErrors = {};
  }

  handleNameChange(event) {
    this.editName = event.target.value;
  }

  handleIndustryChange(event) {
    this.editIndustry = event.target.value;
  }

  handlePhoneChange(event) {
    this.editPhone = event.target.value;
  }

  handleWebsiteChange(event) {
    this.editWebsite = event.target.value;
  }

  validate() {
    const errors = {};
    if (!this.editName) errors.name = 'Name required';
    if (this.editPhone && !/^[+0-9\s().-]{6,}$/.test(this.editPhone)) {
      errors.phone = 'Phone format invalid';
    }
    if (this.editWebsite && !/^https?:\/\//.test(this.editWebsite)) {
      errors.website = 'Website must start with http(s)://';
    }
    this.validationErrors = errors;
    return Object.keys(errors).length === 0;
  }

  async handleSave() {
    if (!this.validate()) return;
    this.saving = true;
    this.saveError = undefined;
    try {
      await updateRecord({
        fields: {
          Id: this.recordId,
          Name: this.editName,
          Industry: this.editIndustry,
          Phone: this.editPhone,
          Website: this.editWebsite
        }
      });
      this.editMode = false;
      this.lastSavedAt = new Date().toISOString();
      this.dispatchEvent(
        new ShowToastEvent({
          title: 'Saved',
          message: 'Account updated.',
          variant: 'success'
        })
      );
    } catch (err) {
      this.saveError = err.body ? err.body.message : 'Save failed';
    } finally {
      this.saving = false;
    }
  }

  async handleDeleteContact(event) {
    const contactId = event.target.dataset.id;
    try {
      await deleteContact({ contactId });
      this.contacts = this.contacts.filter((c) => c.Id !== contactId);
    } catch (err) {
      this.dispatchEvent(
        new ShowToastEvent({
          title: 'Delete failed',
          message: err.body ? err.body.message : 'Unknown error',
          variant: 'error'
        })
      );
    }
  }

  handleNavigateToContact(event) {
    const contactId = event.target.dataset.id;
    this[NavigationMixin.Navigate]({
      type: 'standard__recordPage',
      attributes: { recordId: contactId, objectApiName: 'Contact', actionName: 'view' }
    });
  }

  handleToggleAdvanced() {
    this.showAdvanced = !this.showAdvanced;
  }
}
