## implement

```mermaid
flowchart TD
  START(((start))) --> s_preflight
  s_preflight["preflight<br/><small>check-readiness</small>"]
  s_implement[["implement<br/><small>agent</small>"]]
  s_validate["validate<br/><small>run-validation</small>"]
  s_push["push<br/><small>commit-and-push</small>"]
  s_open_pr["open-pr<br/><small>open-pull-request</small>"]
  s_auto_merge["auto-merge<br/><small>enable-auto-merge</small>"]
  s_explain_blocked["explain-blocked<br/><small>post-comment</small>"]
  s_ai_handoff[["ai-handoff<br/><small>agent</small>"]]
  s_handoff_push["handoff-push<br/><small>commit-and-push</small>"]
  s_hard_handoff["hard-handoff<br/><small>commit-and-push</small>"]
  s_preflight -.->|"error / limit-exceeded"| s_hard_handoff
  s_preflight -->|"ready"| s_implement
  s_preflight -->|"not-ready"| end_blocked
  s_implement -.->|"error"| s_hard_handoff
  s_implement ==>|"limit-exceeded / soft-context-threshold"| s_ai_handoff
  s_implement -->|"done"| s_validate
  s_implement -->|"blocked"| s_explain_blocked
  s_implement -->|"hard-context-threshold"| s_hard_handoff
  s_validate -.->|"error / limit-exceeded"| s_hard_handoff
  s_validate -->|"passed"| s_push
  s_validate -->|"failed"| s_implement
  s_push -.->|"error / limit-exceeded"| s_hard_handoff
  s_push -->|"pushed / no-changes-with-handoff"| s_open_pr
  s_push -->|"no-changes / unavailable-revision"| end_blocked
  s_open_pr -.->|"error / limit-exceeded"| s_hard_handoff
  s_open_pr -->|"opened / already-open"| s_auto_merge
  s_open_pr -->|"requirement-unmet"| s_hard_handoff
  s_open_pr -->|"unavailable-revision"| end_blocked
  s_auto_merge -.->|"error / limit-exceeded"| s_hard_handoff
  s_auto_merge -->|"enabled / already-enabled / unavailable"| end_completed
  s_auto_merge -->|"requirement-unmet"| s_hard_handoff
  s_explain_blocked -.->|"error / limit-exceeded"| s_hard_handoff
  s_explain_blocked -->|"posted"| end_blocked
  s_ai_handoff -.->|"error / limit-exceeded"| s_hard_handoff
  s_ai_handoff -->|"handoff"| s_handoff_push
  s_ai_handoff -->|"hard-context-threshold"| s_hard_handoff
  s_handoff_push -.->|"error / limit-exceeded"| s_hard_handoff
  s_handoff_push -->|"pushed ⇢ handoff:ai-assisted / no-changes ⇢ handoff:ai-assisted"| end_unfinished
  s_hard_handoff -->|"error / limit-exceeded"| end_failed
  s_hard_handoff -->|"pushed ⇢ handoff:hard / no-changes ⇢ handoff:hard"| end_unfinished
  end_blocked([blocked])
  style end_blocked fill:#fff3cd,stroke:#d39e00,color:#1f2328
  end_completed([completed])
  style end_completed fill:#d4edda,stroke:#28a745,color:#1f2328
  end_failed([failed])
  style end_failed fill:#f8d7da,stroke:#dc3545,color:#1f2328
  end_unfinished([unfinished])
  style end_unfinished fill:#d1ecf1,stroke:#17a2b8,color:#1f2328
```

