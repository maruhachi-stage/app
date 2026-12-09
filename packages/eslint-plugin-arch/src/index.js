import apiNoDomainDependsInfra from './rules/api-no-domain-depends-infra.js'
import apiNoApplicationDependsInfraImpl from './rules/api-no-application-depends-infra-impl.js'
import apiNoDtoInRepository from './rules/api-no-dto-in-repository.js'
import apiControllerOnlyValid from './rules/api-controller-only-valid.js'
import apiNoStringErrorMatch from './rules/api-no-string-error-match.js'
import apiNoDirectDbInPresentation from './rules/api-no-direct-db-in-presentation.js'
import webNoPagesDirectHttp from './rules/web-no-pages-direct-http.js'
import webNoHooksDirectHttp from './rules/web-no-hooks-direct-http.js'
import webNoModelReactImport from './rules/web-no-model-react-import.js'
import webNoCrossFeatureInternal from './rules/web-no-cross-feature-internal.js'
import webNoFeatureRootCode from './rules/web-no-feature-root-code.js'
import webHooksFileNaming from './rules/web-hooks-file-naming.js'
import webMappersPure from './rules/web-mappers-pure.js'
import webNoDtoOutsideMappers from './rules/web-no-dto-outside-mappers.js'
import webNoRoutesLogic from './rules/web-no-routes-logic.js'
import webComponentsTsxOnly from './rules/web-components-tsx-only.js'
import webComponentsUiOnly from './rules/web-components-ui-only.js'
import webNoBarrelFile from './rules/web-no-barrel-file.js'
import webNoArbitrarySpacing from './rules/web-no-arbitrary-spacing.js'
import webNoDirectMockInPage from './rules/web-no-direct-mock-in-page.js'
import webNoUiDependsFeature from './rules/web-no-ui-depends-feature.js'
import webNoAppHooks from './rules/web-no-app-hooks.js'
import webNoAppTypes from './rules/web-no-app-types.js'
import webNoAppUtils from './rules/web-no-app-utils.js'
import webNoLibBloat from './rules/web-no-lib-bloat.js'
import webNoConfigBloat from './rules/web-no-config-bloat.js'
import commonNoDeepRelative from './rules/common-no-deep-relative.js'
import commonRequireImportType from './rules/common-require-import-type.js'
import commonNoAsAny from './rules/common-no-as-any.js'

export const rules = {
  'api-no-domain-depends-infra': apiNoDomainDependsInfra,
  'api-no-application-depends-infra-impl': apiNoApplicationDependsInfraImpl,
  'api-no-dto-in-repository': apiNoDtoInRepository,
  'api-controller-only-valid': apiControllerOnlyValid,
  'api-no-string-error-match': apiNoStringErrorMatch,
  'api-no-direct-db-in-presentation': apiNoDirectDbInPresentation,
  'web-no-pages-direct-http': webNoPagesDirectHttp,
  'web-no-hooks-direct-http': webNoHooksDirectHttp,
  'web-no-model-react-import': webNoModelReactImport,
  'web-no-cross-feature-internal': webNoCrossFeatureInternal,
  'web-no-feature-root-code': webNoFeatureRootCode,
  'web-hooks-file-naming': webHooksFileNaming,
  'web-mappers-pure': webMappersPure,
  'web-no-dto-outside-mappers': webNoDtoOutsideMappers,
  'web-no-routes-logic': webNoRoutesLogic,
  'web-components-tsx-only': webComponentsTsxOnly,
  'web-components-ui-only': webComponentsUiOnly,
  'web-no-barrel-file': webNoBarrelFile,
  'web-no-arbitrary-spacing': webNoArbitrarySpacing,
  'web-no-direct-mock-in-page': webNoDirectMockInPage,
  'web-no-ui-depends-feature': webNoUiDependsFeature,
  'web-no-app-hooks': webNoAppHooks,
  'web-no-app-types': webNoAppTypes,
  'web-no-app-utils': webNoAppUtils,
  'web-no-lib-bloat': webNoLibBloat,
  'web-no-config-bloat': webNoConfigBloat,
  'common-no-deep-relative': commonNoDeepRelative,
  'common-require-import-type': commonRequireImportType,
  'common-no-as-any': commonNoAsAny,
}

const plugin = { rules, configs: {} }

const recommendedRules = Object.fromEntries(
  Object.keys(rules).map((name) => [`arch/${name}`, 'error']),
)

// 肥大化はAIが最も増やしやすい負債。ルール本体ではなく recommended で標準の上限を配る
const sizeLimits = {
  'max-lines': ['error', { max: 200, skipBlankLines: true, skipComments: true }],
  'max-lines-per-function': ['error', { max: 80, skipBlankLines: true, skipComments: true }],
  complexity: ['error', 10],
}

plugin.configs.recommended = {
  plugins: { arch: plugin },
  rules: { ...recommendedRules, ...sizeLimits },
}

export const configs = plugin.configs
export default plugin
