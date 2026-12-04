## merge

```mermaid
flowchart TD
  START(((start))) --> s_ci_entry
  s_ci_entry["ci-entry<br/><small>read-ci-status</small>"]
  s_preflight["preflight<br/><small>check-readiness</small>"]
  s_check["check<br/><small>run-validation</small>"]
  s_ci_gate["ci-gate<br/><small>read-ci-status</small>"]
  s_fix[["fix<br/><small>agent</small>"]]
  s_validate["validate<br/><small>run-validation</small>"]
  s_review_fix[["review-fix<br/><small>agent</small>"]]
  s_push_fix["push-fix<br/><small>commit-and-push</small>"]
  s_report_fix["report-fix<br/><small>post-comment</small>"]
  s_report_fix_review["report-fix-review<br/><small>post-comment</small>"]
  s_sync["sync<br/><small>update-from-base</small>"]
  s_confirm_ci["confirm-ci<br/><small>read-ci-status</small>"]
  s_resolve[["resolve<br/><small>agent</small>"]]
  s_review_resolve[["review-resolve<br/><small>agent</small>"]]
  s_push_merge["push-merge<br/><small>commit-and-push</small>"]
  s_report_merge["report-merge<br/><small>post-comment</small>"]
  s_report_merge_review["report-merge-review<br/><small>post-comment</small>"]
  s_explain_fix_blocked["explain-fix-blocked<br/><small>post-comment</small>"]
  s_explain_resolve_blocked["explain-resolve-blocked<br/><small>post-comment</small>"]
  s_ai_handoff[["ai-handoff<br/><small>agent</small>"]]
  s_post_note["post-note<br/><small>post-comment</small>"]
  s_ci_entry -.->|"error"| end_failed
  s_ci_entry -.->|"limit-exceeded"| end_unfinished
  s_ci_entry -->|"red / none"| s_preflight
  s_ci_entry -->|"green"| end_completed
  s_ci_entry -->|"pending"| end_unfinished
  s_preflight -.->|"error"| end_failed
  s_preflight -.->|"limit-exceeded"| end_unfinished
  s_preflight -->|"ready"| s_check
  s_preflight -->|"not-ready"| end_blocked
  s_check -.->|"error"| end_failed
  s_check -.->|"limit-exceeded"| end_unfinished
  s_check -->|"passed"| s_ci_gate
  s_check -->|"failed"| s_fix
  s_ci_gate -.->|"error"| end_failed
  s_ci_gate -.->|"limit-exceeded"| end_unfinished
  s_ci_gate -->|"red"| s_fix
  s_ci_gate -->|"green / pending / none"| s_sync
  s_fix -.->|"error"| end_failed
  s_fix ==>|"limit-exceeded / soft-context-threshold"| s_ai_handoff
  s_fix -->|"done"| s_validate
  s_fix -->|"blocked"| s_explain_fix_blocked
  s_fix -->|"hard-context-threshold"| end_unfinished
  s_validate -.->|"error"| end_failed
  s_validate -.->|"limit-exceeded"| end_unfinished
  s_validate -->|"passed"| s_review_fix
  s_validate -->|"failed"| s_fix
  s_review_fix -.->|"error"| end_failed
  s_review_fix -.->|"limit-exceeded"| end_unfinished
  s_review_fix -->|"approved"| s_push_fix
  s_review_fix -->|"rejected"| s_fix
  s_review_fix -->|"hard-context-threshold"| end_unfinished
  s_push_fix -.->|"error"| end_failed
  s_push_fix -.->|"limit-exceeded"| end_unfinished
  s_push_fix -->|"pushed / no-changes"| s_report_fix
  s_push_fix -->|"stale-head / requirement-unmet"| end_failed
  s_report_fix -.->|"error"| end_failed
  s_report_fix -.->|"limit-exceeded"| end_unfinished
  s_report_fix -->|"posted"| s_report_fix_review
  s_report_fix_review -.->|"error"| end_failed
  s_report_fix_review -.->|"limit-exceeded"| end_unfinished
  s_report_fix_review -->|"posted"| s_sync
  s_sync -.->|"error"| end_failed
  s_sync -.->|"limit-exceeded"| end_unfinished
  s_sync -->|"up-to-date / merged"| s_confirm_ci
  s_sync -->|"conflicted"| s_resolve
  s_confirm_ci -.->|"error"| end_failed
  s_confirm_ci -.->|"limit-exceeded"| end_unfinished
  s_confirm_ci -->|"green"| end_completed
  s_confirm_ci -->|"red"| end_blocked
  s_confirm_ci -->|"pending / none"| end_unfinished
  s_resolve -.->|"error"| end_failed
  s_resolve ==>|"limit-exceeded / soft-context-threshold"| s_ai_handoff
  s_resolve -->|"resolved"| s_review_resolve
  s_resolve -->|"blocked"| s_explain_resolve_blocked
  s_resolve -->|"hard-context-threshold"| end_unfinished
  s_review_resolve -.->|"error"| end_failed
  s_review_resolve -.->|"limit-exceeded"| end_unfinished
  s_review_resolve -->|"approved"| s_push_merge
  s_review_resolve -->|"rejected"| s_resolve
  s_review_resolve -->|"hard-context-threshold"| end_unfinished
  s_push_merge -.->|"error"| end_failed
  s_push_merge -.->|"limit-exceeded"| end_unfinished
  s_push_merge -->|"pushed"| s_report_merge
  s_push_merge -->|"no-changes"| s_check
  s_push_merge -->|"stale-head"| end_failed
  s_report_merge -.->|"error"| end_failed
  s_report_merge -.->|"limit-exceeded"| end_unfinished
  s_report_merge -->|"posted"| s_report_merge_review
  s_report_merge_review -.->|"error"| end_failed
  s_report_merge_review -.->|"limit-exceeded"| end_unfinished
  s_report_merge_review -->|"posted"| s_check
  s_explain_fix_blocked -.->|"error"| end_failed
  s_explain_fix_blocked -.->|"limit-exceeded"| end_unfinished
  s_explain_fix_blocked -->|"posted"| end_blocked
  s_explain_resolve_blocked -.->|"error"| end_failed
  s_explain_resolve_blocked -.->|"limit-exceeded"| end_unfinished
  s_explain_resolve_blocked -->|"posted"| end_blocked
  s_ai_handoff -->|"error / hard-context-threshold"| end_unfinished
  s_ai_handoff -.->|"limit-exceeded"| end_unfinished
  s_ai_handoff -->|"handoff"| s_post_note
  s_post_note -.->|"error"| end_failed
  s_post_note -.->|"limit-exceeded"| end_unfinished
  s_post_note -->|"posted"| end_unfinished
  end_blocked([blocked])
  style end_blocked fill:#fff3cd,stroke:#d39e00,color:#1f2328
  end_completed([completed])
  style end_completed fill:#d4edda,stroke:#28a745,color:#1f2328
  end_failed([failed])
  style end_failed fill:#f8d7da,stroke:#dc3545,color:#1f2328
  end_unfinished([unfinished])
  style end_unfinished fill:#d1ecf1,stroke:#17a2b8,color:#1f2328
```

