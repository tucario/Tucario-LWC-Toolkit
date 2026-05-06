// Contract: renders the account header. Stateless. Emits `edit` when the user clicks edit.
//
// Public API:
// - @api data: { name: string, industry: string, owner: string }
// - emits CustomEvent('edit') with no detail

import { LightningElement, api } from 'lwc';

export default class AccountSummaryHeader extends LightningElement {
  @api data;

  handleEditClick() {
    this.dispatchEvent(new CustomEvent('edit'));
  }
}
