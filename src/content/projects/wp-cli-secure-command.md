---
name: wp-cli-secure-command
order: 1
kind: WP-CLI package · open source
summary: WP-CLI package that hardens a WordPress install
description: >-
  Hardens a WordPress install from the command line. One WP-CLI package deploys the common
  security rules for Apache, LiteSpeed and nginx, so nobody has to hand-edit server configs
  to get the basics right.
tags: [WP-CLI, WordPress, Apache, LiteSpeed, nginx]
url: https://github.com/igorhrcek/wp-cli-secure-command
install: wp package install git@github.com:igorhrcek/wp-cli-secure-command.git
commands:
  - { cmd: wp secure all, desc: deploy every rule at once }
  - { cmd: wp secure flush, desc: remove all rules }
  - { cmd: wp secure add-security-headers, desc: "HSTS, Referrer-Policy, X-Content-Type-Options, X-Frame-Options" }
  - { cmd: "wp secure block-access <what>", desc: "sensitive files and directories, xmlrpc, htaccess" }
  - { cmd: wp secure block-author-scanning, desc: stop a common brute-force reconnaissance trick }
  - { cmd: "wp secure block-php-execution <where>", desc: "plugins, uploads, themes, wp-includes" }
  - { cmd: wp secure disable-directory-browsing, desc: no more directory listings }
  - { cmd: wp secure disable-file-editor, desc: turn off the built-in file editor }
  - { cmd: wp secure fix-permissions, desc: "files to 0644, directories to 0755" }
  - { cmd: wp secure integrity-scan, desc: check files against WordPress.org checksums }
---
