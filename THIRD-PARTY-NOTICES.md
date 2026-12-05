# Third-party notices — Phase 3

## TinyMCE Community Edition 8.11.1

The admin editor loads TinyMCE Community Edition 8.11.1 from the pinned jsDelivr package URL:

`https://cdn.jsdelivr.net/npm/tinymce@8.11.1/tinymce.min.js`

TinyMCE Community Edition is distributed under GPL version 2 or later (GPLv2+). The self-hosted Community Edition requires `license_key: 'gpl'` in the editor configuration. Review the applicable license terms before distributing or operating this CMS in a context where GPL obligations are material. A commercial TinyMCE license may be required for a proprietary distribution that cannot comply with GPL terms.

Project documentation: https://www.tiny.cloud/get-tiny/self-hosted/

No TinyMCE package has been added to `package.json`; the editor is loaded from the pinned CDN distribution. This introduces a runtime CDN availability dependency.
