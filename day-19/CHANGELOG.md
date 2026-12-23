# Systèmes de Noël

## [0.3.0] - 2026-12-19

### Features
- feat(sleigh): optimisation du moteur de chargement #181 (651c5c1)
- feat(sleigh): réduction du chaos systémique #185 (c0fdf45)
- feat(business): gestion des cadeaux manquants #188 (3dbb28f)
- feat(sleigh): refonte de la composition du pipeline #193 (f50c941)

### Fixes
- fix(sleigh): isolation des effets de bord #183 (055cc6b)
- fix(sleigh): ajout d'une protection contre Vecna #184 (beaabf4)
- fix(factory): amélioration de la traçabilité système #195 (2e2911c)
- fix(inventory): isolation des effets de bord #197 (5762d63)
- fix(inventory): correction des états invalides #204 (23be6a5)
- fix(sleigh): gestion des cadeaux manquants #206 (a52fdc8)
- fix(business): isolation des effets de bord #209 (614c3cc)

### Refactor
- refactor(business): correction d'une dérive temporelle #190 (da27663)
- refactor(factory): ajout des métriques de surveillance #199 (668547b)
- refactor(sleigh): optimisation du moteur de chargement #200 (a3323df)

### Tests
- test(business): optimisation du moteur de chargement #192 (cf596b9)
- test(sleigh): alignement avec les invariants métier #194 (88e6da9)
- test(business): correction des états invalides #196 (8910a1b)
- test(sleigh): ajout d'une protection contre Vecna #205 (df7f186)

### Docs
- docs(factory): nettoyage du code legacy #182 (8cc95c9)
- docs(sleigh): alignement avec les invariants métier #189 (f696977)
- docs(business): isolation des effets de bord #191 (8d0682a)
- docs(business): optimisation du moteur de chargement #198 (9475c36)
- docs(factory): renforcement de la validation #207 (bb560f7)

### Chore
- chore(sleigh): stabilisation de la cohérence temporelle #186 (f38c298)
- chore(factory): ajout des scénarios d'échec #187 (e57b726)
- chore(inventory): ajout du chargement des cadeaux #201 (44bafba)
- chore(factory): amélioration de la traçabilité système #202 (e8dec44)
- chore(inventory): sécurisation de la timeline #203 (ac9d646)
- chore(factory): amélioration de la traçabilité système #208 (9c82c55)
- chore(sleigh): gestion des cadeaux manquants #210 (2a718e3)
- chore(inventory): ajout du chargement des cadeaux #211 (bea9fc8)

## [0.2.0] - 2026-12-19

### Features
- feat(business): réduction du chaos systémique #142 (3a34a7c)
- feat(business): nettoyage du code legacy #147 (0efbada)
- feat(sleigh): ajout du chargement des cadeaux #157 (f8f87d7)

### Fixes
- fix(sleigh): ajout de logs structurés #145 (bc7f3f8)
- fix(factory): suppression du flux basé sur exceptions #152 (2cb90f7)
- fix(factory): stabilisation de la cohérence temporelle #155 (df775d6)
- fix(inventory): suppression du flux basé sur exceptions #159 (c1ec926)
- fix(factory): amélioration de la traçabilité système #161 (5fd9be4)
- fix(factory): stabilisation de la cohérence temporelle #175 (c708473)
- fix(inventory): amélioration de la traçabilité système #176 (65c734a)
- fix(inventory): prévention de la propagation de null #177 (c9bb9f2)

### Refactor
- refactor(factory): ajout d'une protection contre Vecna #141 (12abf5b)
- refactor(inventory): réduction du chaos systémique #143 (a3a67a8)
- refactor(factory): documentation des mutations du système #156 (008887f)
- refactor(inventory): correction d'une dérive temporelle #162 (886dd4f)
- refactor(factory): gestion des cadeaux manquants #171 (7c52ff6)
- refactor(inventory): gestion des cadeaux manquants #174 (ef51e6a)
- refactor(sleigh): introduction d'un modèle d'erreur explicite #180 (0821309)

### Tests
- test(factory): correction des états invalides #144 (6116390)
- test(sleigh): correction des états invalides #149 (7948bc8)
- test(factory): correction d'une dérive temporelle #150 (bdfa408)
- test(factory): correction des états invalides #153 (3dd8915)
- test(inventory): documentation des mutations du système #154 (9734ca8)
- test(business): isolation des effets de bord #167 (21a0b41)
- test(inventory): refonte de la composition du pipeline #168 (b62125e)
- test(factory): prévention de la propagation de null #170 (afe86c1)
- test(business): documentation des mutations du système #172 (e239422)
- test(factory): amélioration de la lisibilité du flux #178 (d807b28)

### Docs
- docs(factory): ajout des métriques de surveillance #148 (3e20d3d)
- docs(inventory): ajout de logs structurés #158 (105d84b)
- docs(sleigh): ajout d'une protection contre Vecna #163 (9cb2bb3)
- docs(inventory): refonte de la composition du pipeline #165 (ee4af41)
- docs(inventory): gestion des cadeaux manquants #166 (f2bb1d5)
- docs(business): refonte de la composition du pipeline #169 (cfc647f)

### Chore
- chore(business): optimisation du moteur de chargement #146 (36c820c)
- chore(inventory): simplification de l'orchestration #151 (0f3aa3c)
- chore(sleigh): optimisation du moteur de chargement #160 (d5ea4dd)
- chore(sleigh): correction des états invalides #164 (851c94d)
- chore(factory): simplification de l'orchestration #173 (82b9694)
- chore(inventory): optimisation du moteur de chargement #179 (8bcdb92)

## [0.1.0] - 2026-12-10

### Features
- feat(business): ajout du chargement des cadeaux #111 (e991ecd)
- feat(business): isolation des effets de bord #112 (84cd751)
- feat(inventory): documentation des mutations du système #114 (e1fe25d)
- feat(inventory): introduction d'un modèle d'erreur explicite #133 (e73a35e)
- feat(sleigh): isolation des effets de bord #139 (6cca010)

### Fixes
- fix(inventory): nettoyage du code legacy #117 (6216c88)
- fix(sleigh): amélioration de la lisibilité du flux #129 (eff899f)
- fix(factory): ajout d'une protection contre Vecna #130 (403fe5d)
- fix(factory): introduction d'un modèle d'erreur explicite #136 (035f33e)
- fix(business): amélioration de la traçabilité système #137 (395fa8b)

### Refactor
- refactor(inventory): renforcement de la validation #104 (dbbb95d)
- refactor(sleigh): ajout du chargement des cadeaux #105 (5fedc00)
- refactor(factory): ajout du chargement des cadeaux #109 (400f0ac)
- refactor(business): introduction d'un modèle d'erreur explicite #110 (77bfada)
- refactor(factory): renforcement de la validation #113 (510c8af)
- refactor(sleigh): optimisation du moteur de chargement #115 (a370a17)
- refactor(factory): nettoyage du code legacy #118 (b897345)
- refactor(business): correction d'une dérive temporelle #125 (f8c3236)

### Tests
- test(factory): nettoyage du code legacy #102 (06ec40f)
- test(sleigh): ajout d'une protection contre Vecna #107 (8e58ab0)
- test(business): amélioration de la lisibilité du flux #120 (062aa28)
- test(factory): suppression du flux basé sur exceptions #124 (f81aef3)
- test(inventory): simplification de l'orchestration #127 (c89b923)
- test(business): correction d'une dérive temporelle #131 (b82594d)
- test(sleigh): nettoyage du code legacy #132 (9573436)
- test(inventory): correction des états invalides #135 (26e5e39)
- test(sleigh): sécurisation de la timeline #138 (892f409)

### Docs
- docs(factory): ajout des scénarios d'échec #101 (1ffadd9)
- docs(inventory): nettoyage du code legacy #103 (ac06182)
- docs(factory): introduction d'un modèle d'erreur explicite #121 (515370f)
- docs(sleigh): renforcement de la validation #122 (d3257a2)
- docs(sleigh): sécurisation de la timeline #123 (a2f8d5f)
- docs(factory): amélioration de la traçabilité système #128 (b167aea)
- docs(sleigh): optimisation du moteur de chargement #140 (f83ebce)

### Chore
- chore(origin): création du christmas-system #000 (b0d5540)
- chore(business): ajout des métriques de surveillance #106 (03fcc20)
- chore(factory): documentation des mutations du système #108 (667634e)
- chore(sleigh): introduction d'un modèle d'erreur explicite #116 (b750301)
- chore(factory): alignement avec les invariants métier #119 (970b679)
- chore(inventory): réduction du chaos systémique #126 (bc8d514)
- chore(sleigh): ajout du chargement des cadeaux #134 (334385b)
