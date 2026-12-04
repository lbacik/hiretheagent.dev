## triage

```mermaid
flowchart TD
  START(((start))) --> s_triage
  s_triage[["triage<br/><small>agent</small>"]]
  s_post_brief["post-brief<br/><small>post-comment</small>"]
  s_push_brief["push-brief<br/><small>commit-and-push</small>"]
  s_open_brief_pr["open-brief-pr<br/><small>open-pull-request</small>"]
  s_post_notes["post-notes<br/><small>post-comment</small>"]
  s_push_notes["push-notes<br/><small>commit-and-push</small>"]
  s_open_notes_pr["open-notes-pr<br/><small>open-pull-request</small>"]
  s_post_recommendation["post-recommendation<br/><small>post-comment</small>"]
  s_push_recommendation["push-recommendation<br/><small>commit-and-push</small>"]
  s_open_recommendation_pr["open-recommendation-pr<br/><small>open-pull-request</small>"]
  s_hard_handoff["hard-handoff<br/><small>commit-and-push</small>"]
  s_triage -.->|"error / limit-exceeded"| s_hard_handoff
  s_triage -->|"ready"| s_post_brief
  s_triage -->|"blocked"| s_post_notes
  s_triage -->|"human"| s_post_recommendation
  s_post_brief -.->|"error / limit-exceeded"| s_hard_handoff
  s_post_brief -->|"posted"| s_push_brief
  s_push_brief -.->|"error / limit-exceeded"| s_hard_handoff
  s_push_brief -->|"pushed"| s_open_brief_pr
  s_push_brief -->|"no-changes"| end_completed
  s_open_brief_pr -.->|"error / limit-exceeded"| s_hard_handoff
  s_open_brief_pr -->|"opened / already-open"| end_completed
  s_open_brief_pr -->|"unavailable-revision"| end_unfinished
  s_post_notes -.->|"error / limit-exceeded"| s_hard_handoff
  s_post_notes -->|"posted"| s_push_notes
  s_push_notes -.->|"error / limit-exceeded"| s_hard_handoff
  s_push_notes -->|"pushed"| s_open_notes_pr
  s_push_notes -->|"no-changes"| end_blocked
  s_open_notes_pr -.->|"error / limit-exceeded"| s_hard_handoff
  s_open_notes_pr -->|"opened / already-open"| end_blocked
  s_open_notes_pr -->|"unavailable-revision"| end_unfinished
  s_post_recommendation -.->|"error / limit-exceeded"| s_hard_handoff
  s_post_recommendation -->|"posted"| s_push_recommendation
  s_push_recommendation -.->|"error / limit-exceeded"| s_hard_handoff
  s_push_recommendation -->|"pushed"| s_open_recommendation_pr
  s_push_recommendation -->|"no-changes"| end_unfinished
  s_open_recommendation_pr -.->|"error / limit-exceeded"| s_hard_handoff
  s_open_recommendation_pr -->|"opened / already-open / unavailable-revision"| end_unfinished
  s_hard_handoff -->|"error / limit-exceeded"| end_failed
  s_hard_handoff -->|"pushed / no-changes"| end_unfinished
  end_blocked([blocked])
  style end_blocked fill:#fff3cd,stroke:#d39e00,color:#1f2328
  end_completed([completed])
  style end_completed fill:#d4edda,stroke:#28a745,color:#1f2328
  end_failed([failed])
  style end_failed fill:#f8d7da,stroke:#dc3545,color:#1f2328
  end_unfinished([unfinished])
  style end_unfinished fill:#d1ecf1,stroke:#17a2b8,color:#1f2328
```

