// Contract: renders the account edit form. Stateless across mounts (resets to
// initialValues on each mount). Emits `save` with payload on submit, `cancel`
// on dismiss. Performs validation before emitting `save`.
//
// Public API:
// - @api initialValues: { name, industry, phone, website }
// - @api saving: boolean (controls Save button disabled state)
// - emits CustomEvent('save', { detail: { Name, Industry, Phone, Website } })
// - emits CustomEvent('cancel') with no detail

import { LightningElement, api, track } from 'lwc';

export default class AccountSummaryEditForm extends LightningElement {
  @api saving = false;

  @track values = {};
  @track errors = {};

  _initialized = false;

  @api
  set initialValues(v) {
    if (v && !this._initialized) {
      this.values = { ...v };
      this._initialized = true;
    }
  }
  get initialValues() {
    return this.values;
  }

  handleNameChange(e) {
    this.values = { ...this.values, name: e.target.value };
  }
  handleIndustryChange(e) {
    this.values = { ...this.values, industry: e.target.value };
  }
  handlePhoneChange(e) {
    this.values = { ...this.values, phone: e.target.value };
  }
  handleWebsiteChange(e) {
    this.values = { ...this.values, website: e.target.value };
  }

  validate() {
    const errors = {};
    if (!this.values.name) errors.name = 'Name is required';
    if (this.values.phone && !/^[+0-9\s().-]{6,}$/.test(this.values.phone)) {
      errors.phone = 'Phone format invalid';
    }
    if (this.values.website && !/^https?:\/\//.test(this.values.website)) {
      errors.website = 'Website must start with http(s)://';
    }
    this.errors = errors;
    return Object.keys(errors).length === 0;
  }

  handleSave() {
    if (!this.validate()) return;
    this.dispatchEvent(
      new CustomEvent('save', {
        detail: {
          Name: this.values.name,
          Industry: this.values.industry,
          Phone: this.values.phone,
          Website: this.values.website
        }
      })
    );
  }

  handleCancel() {
    this.dispatchEvent(new CustomEvent('cancel'));
  }
}
