function SponsorDialog() {
  this.link        = document.querySelector(".sponsor-link");
  this.dialog      = document.querySelector(".sponsor-dialog");
  this.closeButton = document.querySelector(".sponsor-dialog-close");

  if (!this.link || !this.dialog) return;

  this.link.addEventListener("click", this.open.bind(this));
  this.dialog.addEventListener("click", this.onDialogClick.bind(this));

  if (this.closeButton) {
    this.closeButton.addEventListener("click", this.close.bind(this));
  }
}

SponsorDialog.prototype.open = function (event) {
  event.preventDefault();

  if (typeof this.dialog.showModal === "function") {
    this.dialog.showModal();
  } else {
    // Fallback for browsers without the <dialog> API: show it non-modally.
    this.dialog.setAttribute("open", "");
  }
};

// A click on the <dialog> itself, rather than on its contents, is a backdrop
// click and should dismiss the dialog.
SponsorDialog.prototype.onDialogClick = function (event) {
  if (event.target === this.dialog) {
    this.close();
  }
};

SponsorDialog.prototype.close = function () {
  if (typeof this.dialog.close === "function") {
    this.dialog.close();
  } else {
    this.dialog.removeAttribute("open");
  }
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = SponsorDialog;
}
