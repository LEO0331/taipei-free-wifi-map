-------------------------- MODULE Release --------------------------
EXTENDS Naturals
VARIABLES active, staged, waiting, oldClient
vars == <<active, staged, waiting, oldClient>>
Init == /\ active = 0 /\ staged = 0 /\ ~waiting /\ oldClient
Stage == /\ active = 0 /\ ~waiting /\ staged < 2
         /\ staged' = staged + 1
         /\ UNCHANGED <<active, waiting, oldClient>>
Fail == /\ active = 0 /\ ~waiting /\ staged' = 0
        /\ UNCHANGED <<active, waiting, oldClient>>
Verify == /\ active = 0 /\ staged = 2 /\ waiting'
          /\ UNCHANGED <<active, staged, oldClient>>
Close == /\ active = 0 /\ oldClient /\ ~oldClient'
         /\ UNCHANGED <<active, staged, waiting>>
Activate == /\ active = 0 /\ waiting /\ ~oldClient
            /\ active' = 1 /\ ~waiting'
            /\ UNCHANGED <<staged, oldClient>>
Next == Stage \/ Fail \/ Verify \/ Close \/ Activate
Spec == Init /\ [][Next]_vars
TypeOK == /\ active \in {0,1} /\ staged \in {0,1,2}
          /\ waiting \in BOOLEAN /\ oldClient \in BOOLEAN
Safety == /\ (waiting => staged = 2)
          /\ (active = 1 => (staged = 2 /\ ~oldClient))
====================================================================
