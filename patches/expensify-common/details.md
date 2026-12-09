# `expensify-common` patches

### [expensify-common+2.0.234+001+preserve-linked-image-url.patch](expensify-common+2.0.234+001+preserve-linked-image-url.patch)

- Reason: Keep the outer link out of the image URL when parsing linked images with a query or fragment. Swallowing the link delimiters can lead to unclosed tags in the live composer parser.
- E/App issue: https://github.com/Expensify/App/issues/109368
