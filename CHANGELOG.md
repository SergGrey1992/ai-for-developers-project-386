# Changelog

## 0.1.0 (2026-12-10)


### Features

* API слотов и правила времени ([#10](https://github.com/SergGrey1992/ai-for-developers-project-386/issues/10)) ([acc083c](https://github.com/SergGrey1992/ai-for-developers-project-386/commit/acc083cd0708cba2b843a858e815961f0515c2c2))
* GET /meetings — предстоящие встречи владельца ([#12](https://github.com/SergGrey1992/ai-for-developers-project-386/issues/12)) ([ee39a2b](https://github.com/SergGrey1992/ai-for-developers-project-386/commit/ee39a2bfa5d4b41187b01b0f58b333534103dfb8))
* POST /meetings — запись гостя на слот на сервере ([#11](https://github.com/SergGrey1992/ai-for-developers-project-386/issues/11)) ([d071061](https://github.com/SergGrey1992/ai-for-developers-project-386/commit/d0710619428f626f271aeb8923e4e44c975b5fd4))
* запись гостя на слот ([#11](https://github.com/SergGrey1992/ai-for-developers-project-386/issues/11)) ([22ce921](https://github.com/SergGrey1992/ai-for-developers-project-386/commit/22ce92184d5a2a9b4a14b3a2beebb22fa27f82be))
* запуск в Docker и конфигурация Render MCP ([1f91ee9](https://github.com/SergGrey1992/ai-for-developers-project-386/commit/1f91ee9da7979a144794d9617482089e2f2a746e))
* описать типы встреч в TypeSpec-контракте ([#8](https://github.com/SergGrey1992/ai-for-developers-project-386/issues/8)) ([e127db9](https://github.com/SergGrey1992/ai-for-developers-project-386/commit/e127db9a8282875eaced94bffc8b776a791b5ec9))
* основная функциональность «Календаря звонков» ([#7](https://github.com/SergGrey1992/ai-for-developers-project-386/issues/7)) ([2d23d72](https://github.com/SergGrey1992/ai-for-developers-project-386/commit/2d23d72836b76bc7e119686662ffba0a39a4af2b))
* основная функциональность «Календаря звонков» ([#7](https://github.com/SergGrey1992/ai-for-developers-project-386/issues/7)) ([2d23d72](https://github.com/SergGrey1992/ai-for-developers-project-386/commit/2d23d72836b76bc7e119686662ffba0a39a4af2b))
* предстоящие встречи владельца ([#12](https://github.com/SergGrey1992/ai-for-developers-project-386/issues/12)) ([3d67949](https://github.com/SergGrey1992/ai-for-developers-project-386/commit/3d67949ebd3eb7e3706eb8adab15aaca2be7b72e))
* реализовать API типов встреч с in-memory хранилищем ([#8](https://github.com/SergGrey1992/ai-for-developers-project-386/issues/8)) ([8c2ee0d](https://github.com/SergGrey1992/ai-for-developers-project-386/commit/8c2ee0d88013e706b362a7ea59986d0dab389a23))
* слоты и окно записи на /booking ([#10](https://github.com/SergGrey1992/ai-for-developers-project-386/issues/10)) ([0b509cc](https://github.com/SergGrey1992/ai-for-developers-project-386/commit/0b509cc1c3907f93be78d74981cc2e7c8f320f0f))
* список предстоящих встреч на странице владельца ([#12](https://github.com/SergGrey1992/ai-for-developers-project-386/issues/12)) ([feed62c](https://github.com/SergGrey1992/ai-for-developers-project-386/commit/feed62c6776b345c2e725fe0b88c5356b6aadf08))
* страница владельца /owner на сгенерированном SDK ([#8](https://github.com/SergGrey1992/ai-for-developers-project-386/issues/8)) ([c488e77](https://github.com/SergGrey1992/ai-for-developers-project-386/commit/c488e77fd799079456d51d45bc062b5bfc82521b))
* страница записи со слотами и датами ([#10](https://github.com/SergGrey1992/ai-for-developers-project-386/issues/10)) ([20ed887](https://github.com/SergGrey1992/ai-for-developers-project-386/commit/20ed8873c3d5378a3708b3307418a3430331aadb))
* типы встреч через контракт, API и /owner ([#8](https://github.com/SergGrey1992/ai-for-developers-project-386/issues/8)) ([391ded3](https://github.com/SergGrey1992/ai-for-developers-project-386/commit/391ded3d5718bc97ca6adb93e6a2dde49cb489e5))
* форма записи гостя и карточка успеха на /booking ([#11](https://github.com/SergGrey1992/ai-for-developers-project-386/issues/11)) ([4fc0c95](https://github.com/SergGrey1992/ai-for-developers-project-386/commit/4fc0c95afcaf203b4c7b05efc8047da0a5bcaf7f))


### Bug Fixes

* e2e ждёт слоты выбранной даты и не зависит от времени суток ([#14](https://github.com/SergGrey1992/ai-for-developers-project-386/issues/14)) ([bca4aff](https://github.com/SergGrey1992/ai-for-developers-project-386/commit/bca4aff974562e36f8dd948bedb633120e879bc5))
* исправления по код-ревью спецификации [#7](https://github.com/SergGrey1992/ai-for-developers-project-386/issues/7) ([#11](https://github.com/SergGrey1992/ai-for-developers-project-386/issues/11)) ([c53ade1](https://github.com/SergGrey1992/ai-for-developers-project-386/commit/c53ade160f17e37aaab98f5d645262e352019fd4))
* не скрывать ошибку загрузки типов после создания типа ([#12](https://github.com/SergGrey1992/ai-for-developers-project-386/issues/12)) ([62e48bf](https://github.com/SergGrey1992/ai-for-developers-project-386/commit/62e48bf0c3a2de965860fac1b21a765ad6ab056e))
* тип встречи выбирает гость, ошибки startAt и meetingTypeId у формы ([#11](https://github.com/SergGrey1992/ai-for-developers-project-386/issues/11)) ([d02837a](https://github.com/SergGrey1992/ai-for-developers-project-386/commit/d02837af96a2ad30a7273d652f48ef9bdc091432))
