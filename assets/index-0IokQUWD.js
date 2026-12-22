var e=(e,t)=>()=>(t||(e((t={exports:{}}).exports,t,t.exports),e=null),t.exports);(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var t=e((e=>{var t=Symbol.for(`react.transitional.element`),n=Symbol.for(`react.portal`),r=Symbol.for(`react.fragment`),i=Symbol.for(`react.strict_mode`),a=Symbol.for(`react.profiler`),o=Symbol.for(`react.consumer`),s=Symbol.for(`react.context`),c=Symbol.for(`react.forward_ref`),l=Symbol.for(`react.suspense`),u=Symbol.for(`react.memo`),d=Symbol.for(`react.lazy`),f=Symbol.for(`react.activity`),p=Symbol.for(`react.view_transition`),m=Symbol.iterator,h={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},g=Object.assign,_={};function v(e,t,n){this.props=e,this.context=t,this.refs=_,this.updater=n||h}v.prototype.isReactComponent={},v.prototype.setState=function(e,t){if(typeof e!=`object`&&typeof e!=`function`&&e!=null)throw Error(`takes an object of state variables to update or a function which returns an object of state variables.`);this.updater.enqueueSetState(this,e,t,`setState`)},v.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,`forceUpdate`)};function y(){}y.prototype=v.prototype;function b(e,t,n){this.props=e,this.context=t,this.refs=_,this.updater=n||h}var x=b.prototype=new y;x.constructor=b,g(x,v.prototype),x.isPureReactComponent=!0;var ee=Array.isArray;function te(){}var S={H:null,A:null,T:null,S:null},ne=Object.prototype.hasOwnProperty;function C(e,n,r){var i=r.ref;return{$$typeof:t,type:e,key:n,ref:i===void 0?null:i,props:r}}function re(e){return typeof e==`object`&&!!e&&e.$$typeof===t}var ie=/\/+/g;function ae(e,t){return typeof e==`object`&&e&&e.key!=null?function(e){var t={"=":`=0`,":":`=2`};return`$`+e.replace(/[=:]/g,function(e){return t[e]})}(``+e.key):t.toString(36)}function oe(e){switch(e.status){case`fulfilled`:return e.value;case`rejected`:throw e.reason;default:switch(typeof e.status==`string`?e.then(te,te):(e.status=`pending`,e.then(function(t){e.status===`pending`&&(e.status=`fulfilled`,e.value=t)},function(t){e.status===`pending`&&(e.status=`rejected`,e.reason=t)})),e.status){case`fulfilled`:return e.value;case`rejected`:throw e.reason}}throw e}function se(e,r,i,a,o){var s=typeof e;(s===`undefined`||s===`boolean`)&&(e=null);var c=!1;if(e===null)c=!0;else switch(s){case`bigint`:case`string`:case`number`:c=!0;break;case`object`:switch(e.$$typeof){case t:case n:c=!0;break;case d:return c=e._init,se(c(e._payload),r,i,a,o)}}if(c)return o=o(e),c=a===``?`.`+ae(e,0):a,ee(o)?(i=``,c!=null&&(i=c.replace(ie,`$&/`)+`/`),se(o,r,i,``,function(e){return e})):o!=null&&(re(o)&&(o=function(e,t){return C(e.type,t,e.props)}(o,i+(o.key==null||e&&e.key===o.key?``:(``+o.key).replace(ie,`$&/`)+`/`)+c)),r.push(o)),1;c=0;var l=a===``?`.`:a+`:`;if(ee(e))for(var u=0;u<e.length;u++)a=e[u],s=l+ae(a,u),c+=se(a,r,i,s,o);else if(typeof(u=function(e){return typeof e!=`object`||!e?null:typeof(e=m&&e[m]||e[`@@iterator`])==`function`?e:null}(e))==`function`)for(e=u.call(e),u=0;!(a=e.next()).done;)a=a.value,s=l+ae(a,u++),c+=se(a,r,i,s,o);else if(s===`object`){if(typeof e.then==`function`)return se(oe(e),r,i,a,o);throw r=String(e),Error(`Objects are not valid as a React child (found: `+(r===`[object Object]`?`object with keys {`+Object.keys(e).join(`, `)+`}`:r)+`). If you meant to render a collection of children, use an array instead.`)}return c}function w(e,t,n){if(e==null)return e;var r=[],i=0;return se(e,r,``,``,function(e){return t.call(n,e,i++)}),r}function ce(e){if(e._status===-1){var t=(0,e._result)();t.then(function(n){(e._status===0||e._status===-1)&&(e._status=1,e._result=n,t.status===void 0&&(t.status=`fulfilled`,t.value=n))},function(n){(e._status===0||e._status===-1)&&(e._status=2,e._result=n,t.status===void 0&&(t.status=`rejected`,t.reason=n))}),e._status===-1&&(e._status=0,e._result=t)}if(e._status===1)return e._result.default;throw e._result}var le=typeof reportError==`function`?reportError:function(e){if(typeof window==`object`&&typeof window.ErrorEvent==`function`){var t=new window.ErrorEvent(`error`,{bubbles:!0,cancelable:!0,message:typeof e==`object`&&e&&typeof e.message==`string`?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process==`object`&&typeof process.emit==`function`){process.emit(`uncaughtException`,e);return}console.error(e)};function ue(e){var t=S.T,n={};n.types=t===null?null:t.types,S.T=n;try{var r=e(),i=S.S;i!==null&&i(n,r),typeof r==`object`&&r&&typeof r.then==`function`&&r.then(te,le)}catch(e){le(e)}finally{t!==null&&n.types!==null&&(t.types=n.types),S.T=t}}function de(e){var t=S.T;if(t!==null){var n=t.types;n===null?t.types=[e]:n.indexOf(e)===-1&&n.push(e)}else ue(de.bind(null,e))}var fe={map:w,forEach:function(e,t,n){w(e,function(){t.apply(this,arguments)},n)},count:function(e){var t=0;return w(e,function(){t++}),t},toArray:function(e){return w(e,function(e){return e})||[]},only:function(e){if(!re(e))throw Error(`React.Children.only expected to receive a single React element child.`);return e}};e.Activity=f,e.Children=fe,e.Component=v,e.Fragment=r,e.Profiler=a,e.PureComponent=b,e.StrictMode=i,e.Suspense=l,e.ViewTransition=p,e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=S,e.__COMPILER_RUNTIME={__proto__:null,c:function(e){return S.H.useMemoCache(e)}},e.addTransitionType=de,e.cache=function(e){return function(){return e.apply(null,arguments)}},e.cacheSignal=function(){return null},e.cloneElement=function(e,t,n){if(e==null)throw Error(`The argument must be a React element, but you passed `+e+`.`);var r=g({},e.props),i=e.key;if(t!=null)for(a in t.key!==void 0&&(i=``+t.key),t)!ne.call(t,a)||a===`key`||a===`__self`||a===`__source`||a===`ref`&&t.ref===void 0||(r[a]=t[a]);var a=arguments.length-2;if(a===1)r.children=n;else if(1<a){for(var o=Array(a),s=0;s<a;s++)o[s]=arguments[s+2];r.children=o}return C(e.type,i,r)},e.createContext=function(e){return e={$$typeof:s,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null},e.Provider=e,e.Consumer={$$typeof:o,_context:e},e},e.createElement=function(e,t,n){var r,i={},a=null;if(t!=null)for(r in t.key!==void 0&&(a=``+t.key),t)ne.call(t,r)&&r!==`key`&&r!==`__self`&&r!==`__source`&&(i[r]=t[r]);var o=arguments.length-2;if(o===1)i.children=n;else if(1<o){for(var s=Array(o),c=0;c<o;c++)s[c]=arguments[c+2];i.children=s}if(e&&e.defaultProps)for(r in o=e.defaultProps)i[r]===void 0&&(i[r]=o[r]);return C(e,a,i)},e.createRef=function(){return{current:null}},e.forwardRef=function(e){return{$$typeof:c,render:e}},e.isValidElement=re,e.lazy=function(e){return{$$typeof:d,_payload:{_status:-1,_result:e},_init:ce}},e.memo=function(e,t){return{$$typeof:u,type:e,compare:t===void 0?null:t}},e.startTransition=ue,e.unstable_useCacheRefresh=function(){return S.H.useCacheRefresh()},e.use=function(e){return S.H.use(e)},e.useActionState=function(e,t,n){return S.H.useActionState(e,t,n)},e.useCallback=function(e,t){return S.H.useCallback(e,t)},e.useContext=function(e){return S.H.useContext(e)},e.useDebugValue=function(){},e.useDeferredValue=function(e,t){return S.H.useDeferredValue(e,t)},e.useEffect=function(e,t){return S.H.useEffect(e,t)},e.useEffectEvent=function(e){return S.H.useEffectEvent(e)},e.useId=function(){return S.H.useId()},e.useImperativeHandle=function(e,t,n){return S.H.useImperativeHandle(e,t,n)},e.useInsertionEffect=function(e,t){return S.H.useInsertionEffect(e,t)},e.useLayoutEffect=function(e,t){return S.H.useLayoutEffect(e,t)},e.useMemo=function(e,t){return S.H.useMemo(e,t)},e.useOptimistic=function(e,t){return S.H.useOptimistic(e,t)},e.useReducer=function(e,t,n){return S.H.useReducer(e,t,n)},e.useRef=function(e){return S.H.useRef(e)},e.useState=function(e){return S.H.useState(e)},e.useSyncExternalStore=function(e,t,n){return S.H.useSyncExternalStore(e,t,n)},e.useTransition=function(){return S.H.useTransition()},e.version=`19.3.1`})),n=e(((e,n)=>{n.exports=t()})),r=e((e=>{function t(e,t){var n=e.length;for(e.push(t);0<n;){var r=n-1>>>1,a=e[r];if(0<i(a,t))e[r]=t,e[n]=a,n=r;else break}}function n(e){return e.length===0?null:e[0]}function r(e){if(e.length===0)return null;var t=e[0],n=e.pop();if(n!==t){e[0]=n;for(var r=0,a=e.length,o=a>>>1;r<o;){var s=2*(r+1)-1,c=e[s],l=s+1,u=e[l];if(0>i(c,n))l<a&&0>i(u,c)?(e[r]=u,e[l]=n,r=l):(e[r]=c,e[s]=n,r=s);else if(l<a&&0>i(u,n))e[r]=u,e[l]=n,r=l;else break}}return t}function i(e,t){var n=e.sortIndex-t.sortIndex;return n===0?e.id-t.id:n}if(e.unstable_now=void 0,typeof performance==`object`&&typeof performance.now==`function`){var a=performance;e.unstable_now=function(){return a.now()}}else{var o=Date,s=o.now();e.unstable_now=function(){return o.now()-s}}var c=[],l=[],u=1,d=null,f=3,p=!1,m=!1,h=!1,g=!1,_=typeof setTimeout==`function`?setTimeout:null,v=typeof clearTimeout==`function`?clearTimeout:null,y=typeof setImmediate<`u`?setImmediate:null;function b(e){for(var i=n(l);i!==null;){if(i.callback===null)r(l);else if(i.startTime<=e)r(l),i.sortIndex=i.expirationTime,t(c,i);else break;i=n(l)}}function x(e){if(h=!1,b(e),!m){if(n(c)!==null)m=!0,ee||(ee=!0,ie());else{var t=n(l);t!==null&&se(x,t.startTime-e)}}}var ee=!1,te=-1,S=5,ne=-1;function C(){return g?!0:!(e.unstable_now()-ne<S)}function re(){if(g=!1,ee){var t=e.unstable_now();ne=t;var i=!0;try{e:{m=!1,h&&(h=!1,v(te),te=-1),p=!0;var a=f;try{t:{for(b(t),d=n(c);d!==null&&!(d.expirationTime>t&&C());){var o=d.callback;if(typeof o==`function`){d.callback=null,f=d.priorityLevel;var s=o(d.expirationTime<=t);if(t=e.unstable_now(),typeof s==`function`){d.callback=s,b(t),i=!0;break t}d===n(c)&&r(c),b(t)}else r(c);d=n(c)}if(d!==null)i=!0;else{var u=n(l);u!==null&&se(x,u.startTime-t),i=!1}}break e}finally{d=null,f=a,p=!1}i=void 0}}finally{i?ie():ee=!1}}}var ie;if(typeof y==`function`)ie=function(){y(re)};else if(typeof MessageChannel<`u`){var ae=new MessageChannel,oe=ae.port2;ae.port1.onmessage=re,ie=function(){oe.postMessage(null)}}else ie=function(){_(re,0)};function se(t,n){te=_(function(){t(e.unstable_now())},n)}e.unstable_IdlePriority=5,e.unstable_ImmediatePriority=1,e.unstable_LowPriority=4,e.unstable_NormalPriority=3,e.unstable_Profiling=null,e.unstable_UserBlockingPriority=2,e.unstable_cancelCallback=function(e){e.callback=null},e.unstable_forceFrameRate=function(e){0>e||125<e?console.error(`forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported`):S=0<e?Math.floor(1e3/e):5},e.unstable_getCurrentPriorityLevel=function(){return f},e.unstable_next=function(e){switch(f){case 1:case 2:case 3:var t=3;break;default:t=f}var n=f;f=t;try{return e()}finally{f=n}},e.unstable_requestPaint=function(){g=!0},e.unstable_runWithPriority=function(e,t){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var n=f;f=e;try{return t()}finally{f=n}},e.unstable_scheduleCallback=function(r,i,a){var o=e.unstable_now();switch(typeof a==`object`&&a?(a=a.delay,a=typeof a==`number`&&0<a?o+a:o):a=o,r){case 1:var s=-1;break;case 2:s=250;break;case 5:s=0x3fffffff;break;case 4:s=1e4;break;default:s=5e3}return s=a+s,r={id:u++,callback:i,priorityLevel:r,startTime:a,expirationTime:s,sortIndex:-1},a>o?(r.sortIndex=a,t(l,r),n(c)===null&&r===n(l)&&(h?(v(te),te=-1):h=!0,se(x,a-o))):(r.sortIndex=s,t(c,r),m||p||(m=!0,ee||(ee=!0,ie()))),r},e.unstable_shouldYield=C,e.unstable_wrapCallback=function(e){var t=f;return function(){var n=f;f=t;try{return e.apply(this,arguments)}finally{f=n}}}})),i=e(((e,t)=>{t.exports=r()})),a=e((e=>{var t=n();function r(e){var t=`https://react.dev/errors/`+e;if(1<arguments.length){t+=`?args[]=`+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+=`&args[]=`+encodeURIComponent(arguments[n])}return`Minified React error #`+e+`; visit `+t+` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`}function i(){}var a={d:{f:i,r:function(){throw Error(r(522))},D:i,C:i,L:i,m:i,X:i,S:i,M:i},p:0,findDOMNode:null},o=Symbol.for(`react.portal`),s=Symbol.for(`react.recoverable`),c=Symbol.for(`react.optimistic_key`),l=t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function u(e,t){if(e===`font`)return``;if(typeof t==`string`)return t===`use-credentials`?t:``}e.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=a,e.browser=function(e){return{$$typeof:s,_reason:e}},e.createPortal=function(e,t){var n=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)throw Error(r(299));return function(e,t,n){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:o,key:r==null?null:r===c?c:``+r,children:e,containerInfo:t,implementation:n}}(e,t,null,n)},e.flushSync=function(e){var t=l.T,n=a.p;try{if(l.T=null,a.p=2,e)return e()}finally{l.T=t,a.p=n,a.d.f()}},e.preconnect=function(e,t){typeof e==`string`&&(t?(t=t.crossOrigin,t=typeof t==`string`?t===`use-credentials`?t:``:void 0):t=null,a.d.C(e,t))},e.prefetchDNS=function(e){typeof e==`string`&&a.d.D(e)},e.preinit=function(e,t){if(typeof e==`string`&&t&&typeof t.as==`string`){var n=t.as,r=u(n,t.crossOrigin),i=typeof t.integrity==`string`?t.integrity:void 0,o=typeof t.fetchPriority==`string`?t.fetchPriority:void 0;n===`style`?a.d.S(e,typeof t.precedence==`string`?t.precedence:void 0,{crossOrigin:r,integrity:i,fetchPriority:o}):n===`script`&&a.d.X(e,{crossOrigin:r,integrity:i,fetchPriority:o,nonce:typeof t.nonce==`string`?t.nonce:void 0})}},e.preinitModule=function(e,t){if(typeof e==`string`){if(typeof t==`object`&&t){if(t.as==null||t.as===`script`){var n=u(t.as,t.crossOrigin);a.d.M(e,{crossOrigin:n,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0,fetchPriority:typeof t.fetchPriority==`string`?t.fetchPriority:void 0})}}else t??a.d.M(e)}},e.preload=function(e,t){if(typeof e==`string`&&typeof t==`object`&&t&&typeof t.as==`string`){var n=t.as,r=u(n,t.crossOrigin);a.d.L(e,n,{crossOrigin:r,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0,type:typeof t.type==`string`?t.type:void 0,fetchPriority:typeof t.fetchPriority==`string`?t.fetchPriority:void 0,referrerPolicy:typeof t.referrerPolicy==`string`?t.referrerPolicy:void 0,imageSrcSet:typeof t.imageSrcSet==`string`?t.imageSrcSet:void 0,imageSizes:typeof t.imageSizes==`string`?t.imageSizes:void 0,media:typeof t.media==`string`?t.media:void 0})}},e.preloadModule=function(e,t){if(typeof e==`string`){if(t){var n=u(t.as,t.crossOrigin);a.d.m(e,{as:typeof t.as==`string`&&t.as!==`script`?t.as:void 0,crossOrigin:n,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0,fetchPriority:typeof t.fetchPriority==`string`?t.fetchPriority:void 0})}else a.d.m(e)}},e.requestFormReset=function(e){a.d.r(e)},e.unstable_batchedUpdates=function(e,t){return e(t)},e.useFormState=function(e,t,n){return l.H.useFormState(e,t,n)},e.useFormStatus=function(){return l.H.useHostTransitionStatus()},e.version=`19.3.1`})),o=e(((e,t)=>{function n(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE==`function`)try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n)}catch(e){console.error(e)}}n(),t.exports=a()})),s=e((e=>{var t=i(),r=n(),a=o();function s(e){var t=`https://react.dev/errors/`+e;if(1<arguments.length){t+=`?args[]=`+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+=`&args[]=`+encodeURIComponent(arguments[n])}return`Minified React error #`+e+`; visit `+t+` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`}function c(e){for(var t=e,n=t;n&&!n.alternate;)(t=n).flags&4098&&(e=t.return),n=t.return;for(;t.return;)t=t.return;return t.tag===3?e:null}function l(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate)!==null&&(t=e.memoizedState),t!==null)return t.dehydrated}return null}function u(e){if(e.tag===31){var t=e.memoizedState;if(t===null&&(e=e.alternate)!==null&&(t=e.memoizedState),t!==null)return t.dehydrated}return null}function d(e){if(c(e)!==e)throw Error(s(188))}function f(e){var t=e.alternate;if(!t){if((t=c(e))===null)throw Error(s(188));return t===e?e:null}for(var n=e,r=t;;){var i=n.return;if(i===null)break;var a=i.alternate;if(a===null){if((r=i.return)!==null){n=r;continue}break}if(i.child===a.child){for(a=i.child;a;){if(a===n)return d(i),e;if(a===r)return d(i),t;a=a.sibling}throw Error(s(188))}if(n.return!==r.return)n=i,r=a;else{for(var o=!1,l=i.child;l;){if(l===n){o=!0,n=i,r=a;break}if(l===r){o=!0,r=i,n=a;break}l=l.sibling}if(!o){for(l=a.child;l;){if(l===n){o=!0,n=a,r=i;break}if(l===r){o=!0,r=a,n=i;break}l=l.sibling}if(!o)throw Error(s(189))}}if(n.alternate!==r)throw Error(s(190))}if(n.tag!==3)throw Error(s(188));return n.stateNode.current===n?e:t}function p(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e;for(e=e.child;e!==null;){if((t=p(e))!==null)return t;e=e.sibling}return null}function m(e,t,n,r,i,a){for(;e!==null;){if((e.tag===5||e.tag===27||e.tag===6)&&n(e,r,i,a)||(e.tag!==22||e.memoizedState===null)&&(t||e.tag!==5&&e.tag!==27)&&m(e.child,t,n,r,i,a))return!0;e=e.sibling}return!1}function h(e){for(e=e.return;e!==null;){if(e.tag===3||e.tag===5||e.tag===27)return e;e=e.return}return null}function g(e){var t=!1;for(e=e.return;e!==null&&(e.tag===4&&(t=!0),e.tag!==3&&e.tag!==5&&e.tag!==27);)e=e.return;return t}function _(e){var t=[null,null],n=h(e);return n===null||v(t,e,n.child,{foundSelf:!1}),t}function v(e,t,n,r){for(;n!==null;){if(n===t)r.foundSelf=!0;else if(n.tag===5||n.tag===27||n.tag===6){if(r.foundSelf)return e[1]=n,!0;e[0]=n}else if((n.tag!==22||n.memoizedState===null)&&v(e,t,n.child,r))return!0;n=n.sibling}return!1}function y(e){switch(e.tag){case 5:case 27:case 6:return e.stateNode;case 3:return e.stateNode.containerInfo;default:throw Error(s(559))}}var b=null,x=null;function ee(e,t,n){return e===n||e===t&&(b=e,!0)}function te(e,t,n){return e===n?(x=e,!1):e===t&&(x!==null&&(b=e),!0)}function S(e){if(e===null)return null;do e=e===null?null:e.return;while(e&&e.tag!==5&&e.tag!==27&&e.tag!==3);return e||null}function ne(e,t,n){for(var r=0,i=e;i;i=n(i))r++;i=0;for(var a=t;a;a=n(a))i++;for(;0<r-i;)e=n(e),r--;for(;0<i-r;)t=n(t),i--;for(;r--;){if(e===t||t!==null&&e===t.alternate)return e;e=n(e),t=n(t)}return null}var C=Object.assign,re=Symbol.for(`react.element`),ie=Symbol.for(`react.transitional.element`),ae=Symbol.for(`react.portal`),oe=Symbol.for(`react.fragment`),se=Symbol.for(`react.strict_mode`),w=Symbol.for(`react.profiler`),ce=Symbol.for(`react.consumer`),le=Symbol.for(`react.context`),ue=Symbol.for(`react.forward_ref`),de=Symbol.for(`react.suspense`),fe=Symbol.for(`react.suspense_list`),pe=Symbol.for(`react.memo`),me=Symbol.for(`react.lazy`),he=Symbol.for(`react.activity`),ge=Symbol.for(`react.legacy_hidden`),_e=Symbol.for(`react.memo_cache_sentinel`),ve=Symbol.for(`react.view_transition`),ye=Symbol.for(`react.recoverable`),be=Symbol.iterator;function T(e){return typeof e!=`object`||!e?null:typeof(e=be&&e[be]||e[`@@iterator`])==`function`?e:null}var xe=Symbol.for(`react.client.reference`);function Se(e){if(e==null)return null;if(typeof e==`function`)return e.$$typeof===xe?null:e.displayName||e.name||null;if(typeof e==`string`)return e;switch(e){case oe:return`Fragment`;case w:return`Profiler`;case se:return`StrictMode`;case de:return`Suspense`;case fe:return`SuspenseList`;case he:return`Activity`;case ve:return`ViewTransition`}if(typeof e==`object`)switch(e.$$typeof){case ae:return`Portal`;case le:return e.displayName||`Context`;case ce:return(e._context.displayName||`Context`)+`.Consumer`;case ue:var t=e.render;return e=e.displayName,e||=(e=t.displayName||t.name||``)===``?`ForwardRef`:`ForwardRef(`+e+`)`;case pe:return(t=e.displayName||null)===null?Se(e.type)||`Memo`:t;case me:t=e._payload,e=e._init;try{return Se(e(t))}catch{}}return null}var Ce=Array.isArray,E=r.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,D=a.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,we={pending:!1,data:null,method:null,action:null},Te=[],Ee=-1;function et(e){return{current:e}}function tt(e){0>Ee||(e.current=Te[Ee],Te[Ee]=null,Ee--)}function O(e,t){Ee++,Te[Ee]=e.current,e.current=t}var nt=et(null),rt=et(null),it=et(null),at=et(null);function ot(e,t){switch(O(it,t),O(rt,e),O(nt,null),t.nodeType){case 9:case 11:e=(e=t.documentElement)&&(e=e.namespaceURI)?ab(e):0;break;default:if(e=t.tagName,t=t.namespaceURI)t=ab(t),e=ob(t,e);else switch(e){case`svg`:e=1;break;case`math`:e=2;break;default:e=0}}tt(nt),O(nt,e)}function st(){tt(nt),tt(rt),tt(it)}function ct(e){var t=e.memoizedState;t!==null&&(_5._currentValue=t.memoizedState,O(at,e)),t=nt.current;var n=ob(t,e.type);t!==n&&(O(rt,e),O(nt,n))}function lt(e){rt.current===e&&(tt(nt),tt(rt)),at.current===e&&(tt(at),_5._currentValue=we)}var ut,dt;function ft(e){if(ut===void 0)try{throw Error()}catch(e){var t=e.stack.trim().match(/\n( *(at )?)/);ut=t&&t[1]||``,dt=-1<e.stack.indexOf(`
    at`)?` (<anonymous>)`:-1<e.stack.indexOf(`@`)?`@unknown:0:0`:``}return`
`+ut+e+dt}var pt=!1;function mt(e,t){if(!e||pt)return``;pt=!0;var n=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var r={DetermineComponentFrameRoot:function(){try{if(t){var n=function(){throw Error()};if(Object.defineProperty(n.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==`object`&&Reflect.construct){try{Reflect.construct(n,[])}catch(e){var r=e}Reflect.construct(e,[],n)}else{try{n.call()}catch(e){r=e}n=!1;try{var i=Object.getOwnPropertyDescriptor(e.prototype,`props`);Object.defineProperty(e.prototype,"props",{configurable:!0,set:function(){throw Error()}}),n=!0,new e}finally{n&&(i===void 0?delete e.prototype.props:Object.defineProperty(e.prototype,"props",i))}}}else{try{throw Error()}catch(e){r=e}(n=e())&&typeof n.catch==`function`&&n.catch(function(){})}}catch(e){if(e&&r&&typeof e.stack==`string`)return[e.stack,r.stack]}return[null,null]}};r.DetermineComponentFrameRoot.displayName=`DetermineComponentFrameRoot`;var i=Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot,`name`);i&&i.configurable&&Object.defineProperty(r.DetermineComponentFrameRoot,"name",{value:`DetermineComponentFrameRoot`});var a=r.DetermineComponentFrameRoot(),o=a[0],s=a[1];if(o&&s){var c=o.split(`
`),l=s.split(`
`);for(i=r=0;r<c.length&&!c[r].includes(`DetermineComponentFrameRoot`);)r++;for(;i<l.length&&!l[i].includes(`DetermineComponentFrameRoot`);)i++;if(r===c.length||i===l.length)for(r=c.length-1,i=l.length-1;1<=r&&0<=i&&c[r]!==l[i];)i--;for(;1<=r&&0<=i;r--,i--)if(c[r]!==l[i]){if(r!==1||i!==1)do if(r--,i--,0>i||c[r]!==l[i]){var u=`
`+c[r].replace(` at new `,` at `);return e.displayName&&u.includes(`<anonymous>`)&&(u=u.replace(`<anonymous>`,e.displayName)),u}while(1<=r&&0<=i);break}}}finally{pt=!1,Error.prepareStackTrace=n}return(n=e?e.displayName||e.name:``)?ft(n):``}function k(e,t){switch(e.tag){case 26:case 27:case 5:return ft(e.type);case 16:return ft(`Lazy`);case 13:return e.child!==t&&t!==null?ft(`Suspense Fallback`):ft(`Suspense`);case 19:return ft(`SuspenseList`);case 0:case 15:return mt(e.type,!1);case 11:return mt(e.type.render,!1);case 1:return mt(e.type,!0);case 31:return ft(`Activity`);case 30:return ft(`ViewTransition`);default:return``}}function ht(e){try{var t=``,n=null;do t+=k(e,n),n=e,e=e.return;while(e);return t}catch(e){return`
Error generating stack: `+e.message+`
`+e.stack}}var gt=Object.prototype.hasOwnProperty,_t=t.unstable_scheduleCallback,vt=t.unstable_cancelCallback,yt=t.unstable_shouldYield,bt=t.unstable_requestPaint,xt=t.unstable_now,St=t.unstable_getCurrentPriorityLevel,Ct=t.unstable_ImmediatePriority,wt=t.unstable_UserBlockingPriority,Tt=t.unstable_NormalPriority,Et=t.unstable_LowPriority,en=t.unstable_IdlePriority,tn=t.log,nn=t.unstable_setDisableYieldValue,rn=null,an=null;function on(e){if(typeof tn==`function`&&nn(e),an&&typeof an.setStrictMode==`function`)try{an.setStrictMode(rn,e)}catch{}}var sn=Math.clz32?Math.clz32:function(e){return(e>>>=0)==0?32:31-(cn(e)/ln|0)|0},cn=Math.log,ln=Math.LN2,un=256,dn=262144,fn=4194304;function pn(e){var t=e&42;if(t!==0)return t;switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return e&-e;case 262144:case 524288:case 1048576:case 2097152:return e&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return e&62914560;case 67108864:return 67108864;case 0x8000000:return 0x8000000;case 268435456:return 268435456;case 536870912:return 536870912;case 0x40000000:return 0;default:return e}}function mn(e,t,n){var r=e.pendingLanes;if(r===0)return 0;var i=0,a=e.suspendedLanes,o=e.pingedLanes;e=e.warmLanes;var s=r&0x7ffffff;return s===0?(s=r&~a)===0?o===0?n||(n=r&~e)!==0&&(i=pn(n)):i=pn(o):i=pn(s):(r=s&~a)===0?(o&=s)===0?n||(n=s&~e)!==0&&(i=pn(n)):i=pn(o):i=pn(r),i===0?0:t!==0&&t!==i&&(t&a)===0&&(a=i&-i,n=t&-t,a>=n||a===32&&n&4194048)?t:i}function hn(e,t){return(e.pendingLanes&~(e.suspendedLanes&~e.pingedLanes)&t)===0}function gn(e,t){t&8&&(t|=t&32);var n=e.entangledLanes;if(n!==0)for(e=e.entanglements,n&=t;0<n;){var r=31-sn(n),i=1<<r;t|=e[r],n&=~i}return t}function _n(e,t){switch(e){case 1:case 2:case 4:case 8:case 64:return t+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5e3;default:return-1}}function vn(){var e=fn;return!((fn<<=1)&62914560)&&(fn=4194304),e}function yn(e){for(var t=[],n=0;31>n;n++)t.push(e);return t}function bn(e,t){e.pendingLanes|=t,t!==268435456&&(e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0)}function xn(e,t,n,r,i,a){var o=e.pendingLanes;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0,e.expiredLanes&=n,e.entangledLanes&=n,e.errorRecoveryDisabledLanes&=n,e.shellSuspendCounter=0;var s=e.entanglements,c=e.expirationTimes,l=e.hiddenUpdates;for(n=o&~n;0<n;){var u=31-sn(n),d=1<<u;s[u]=0,c[u]=-1;var f=l[u];if(f!==null)for(l[u]=null,u=0;u<f.length;u++){var p=f[u];p!==null&&(p.lane&=-536870913)}n&=~d}r!==0&&Sn(e,r,0),a!==0&&i===0&&e.tag!==0&&(e.suspendedLanes|=a&~(o&~t))}function Sn(e,t,n){e.pendingLanes|=t,e.suspendedLanes&=~t;var r=31-sn(t);e.entangledLanes|=t,e.entanglements[r]=e.entanglements[r]|0x40000000|n&261930}function A(e,t){var n=e.entangledLanes|=t;for(e=e.entanglements;n;){var r=31-sn(n),i=1<<r;i&t|e[r]&t&&(e[r]|=t),n&=~i}}function Cn(e,t){var n=t&-t;return((n=n&42?1:wn(n))&(e.suspendedLanes|t))===0?n:0}function wn(e){switch(e){case 2:e=1;break;case 8:e=4;break;case 32:e=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:e=128;break;case 268435456:e=0x8000000;break;default:e=0}return e}function Tn(e){return e&=-e,2<e?8<e?e&0x7ffffff?32:268435456:8:2}function En(){var e=D.p;return e===0?(e=window.event)===void 0?32:a7(e.type):e}function er(e,t){var n=D.p;try{return D.p=e,t()}finally{D.p=n}}var tr=Math.random().toString(36).slice(2),nr=`__reactFiber$`+tr,rr=`__reactProps$`+tr,ir=`__reactContainer$`+tr,ar=`__reactEvents$`+tr,or=`__reactListeners$`+tr,sr=`__reactHandles$`+tr,cr=`__reactResources$`+tr,lr=`__reactMarker$`+tr,ur=`__reactLoad$`+tr;function dr(e){delete e[nr],delete e[rr],delete e[or],delete e[sr]}function j(e){var t;if(t=e[nr])return t;for(var n=e.parentNode;n;){if(t=n[ir]||n[nr]){if(n=t.alternate,t.child!==null||n!==null&&n.child!==null)for(e=ox(e);e!==null;){if(n=e[nr])return n;e=ox(e)}return t}e=n,n=e.parentNode}return null}function M(e){if(e=e[nr]||e[ir]){var t=e.tag;if(t===5||t===6||t===13||t===31||t===26||t===27||t===3)return e}return null}function fr(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e.stateNode;throw Error(s(33))}function pr(e){var t=e[cr];return t||=e[cr]={hoistableStyles:new Map,hoistableScripts:new Map}}function mr(e){e[lr]=!0}function hr(e){e[ur]=void 0}var gr=new Set,_r={};function vr(e,t){yr(e,t),yr(e+`Capture`,t)}function yr(e,t){for(_r[e]=t,e=0;e<t.length;e++)gr.add(t[e])}var br=RegExp(`^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$`),xr={},Sr={};function Cr(e){return gt.call(Sr,e)?!0:gt.call(xr,e)?!1:br.test(e)?Sr[e]=!0:(xr[e]=!0,!1)}var N=!1;function wr(){var e=N;return N=!1,e}function Tr(e,t,n){if(Cr(t)){if(n===null)e.removeAttribute(t);else{switch(typeof n){case`undefined`:case`function`:case`symbol`:e.removeAttribute(t);return;case`boolean`:var r=t.toLowerCase().slice(0,5);if(r!==`data-`&&r!==`aria-`){e.removeAttribute(t);return}}e.setAttribute(t,n)}}}function Er(e,t,n){if(n===null)e.removeAttribute(t);else{switch(typeof n){case`undefined`:case`function`:case`symbol`:case`boolean`:e.removeAttribute(t);return}e.setAttribute(t,n)}}function ei(e,t,n,r){if(r===null)e.removeAttribute(n);else{switch(typeof r){case`undefined`:case`function`:case`symbol`:case`boolean`:e.removeAttribute(n);return}e.setAttributeNS(t,n,r)}}function ti(e){switch(typeof e){case`bigint`:case`boolean`:case`number`:case`string`:case`undefined`:case`object`:return e;default:return``}}function ni(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()===`input`&&(t===`checkbox`||t===`radio`)}function ri(e,t,n){var r=Object.getOwnPropertyDescriptor(e.constructor.prototype,t);if(!e.hasOwnProperty(t)&&r!==void 0&&typeof r.get==`function`&&typeof r.set==`function`){var i=r.get,a=r.set;return Object.defineProperty(e,t,{configurable:!0,get:function(){return i.call(this)},set:function(e){n=``+e,a.call(this,e)}}),Object.defineProperty(e,t,{enumerable:r.enumerable}),{getValue:function(){return n},setValue:function(e){n=``+e},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function ii(e){if(!e._valueTracker){var t=ni(e)?`checked`:`value`;e._valueTracker=ri(e,t,``+e[t])}}function ai(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var n=t.getValue(),r=``;return e&&(r=ni(e)?e.checked?`true`:`false`:e.value),(e=r)!==n&&(t.setValue(e),!0)}var oi=/[\n"\\]/g;function si(e){return e.replace(oi,function(e){return`\\`+e.charCodeAt(0).toString(16)+` `})}function ci(e,t,n,r,i,a,o,s){e.name=``,o!=null&&typeof o!=`function`&&typeof o!=`symbol`&&typeof o!=`boolean`?e.type=o:e.removeAttribute(`type`),t==null?o!==`submit`&&o!==`reset`||e.removeAttribute(`value`):o===`number`?(t===0&&e.value===``||e.value!=t)&&(e.value=``+ti(t)):e.value!==``+ti(t)&&(e.value=``+ti(t)),t==null?n==null?r!=null&&e.removeAttribute(`value`):ui(e,ti(n)):o===`number`&&e.value==t?ui(e,ti(e.value)):ui(e,ti(t)),i==null&&a!=null&&(e.defaultChecked=!!a),i!=null&&(e.checked=i&&typeof i!=`function`&&typeof i!=`symbol`),s!=null&&typeof s!=`function`&&typeof s!=`symbol`&&typeof s!=`boolean`?e.name=``+ti(s):e.removeAttribute(`name`)}function li(e,t,n,r,i,a,o,s){if(a!=null&&typeof a!=`function`&&typeof a!=`symbol`&&typeof a!=`boolean`&&(e.type=a),t!=null||n!=null){if(!(a!==`submit`&&a!==`reset`||t!=null)){ii(e);return}n=n==null?``:``+ti(n),t=t==null?n:``+ti(t),s||t===e.value||(e.value=t),e.defaultValue=t}r??=i,r=typeof r!=`function`&&typeof r!=`symbol`&&!!r,e.checked=s?e.checked:!!r,e.defaultChecked=!!r,o!=null&&typeof o!=`function`&&typeof o!=`symbol`&&typeof o!=`boolean`&&(e.name=o),ii(e)}function ui(e,t){e.defaultValue!==``+t&&(e.defaultValue=``+t)}function di(e,t,n,r){if(e=e.options,t){t={};for(var i=0;i<n.length;i++)t[`$`+n[i]]=!0;for(n=0;n<e.length;n++)i=t.hasOwnProperty(`$`+e[n].value),e[n].selected!==i&&(e[n].selected=i),i&&r&&(e[n].defaultSelected=!0)}else{for(n=``+ti(n),t=null,i=0;i<e.length;i++){if(e[i].value===n){e[i].selected=!0,r&&(e[i].defaultSelected=!0);return}t!==null||e[i].disabled||(t=e[i])}t!==null&&(t.selected=!0)}}function fi(e,t,n){t!=null&&((t=``+ti(t))!==e.value&&(e.value=t),n==null)?e.defaultValue!==t&&(e.defaultValue=t):e.defaultValue=n==null?``:``+ti(n)}function pi(e,t,n,r){if(t==null){if(r!=null){if(n!=null)throw Error(s(92));if(Ce(r)){if(1<r.length)throw Error(s(93));r=r[0]}n=r}t=n??=``}n=ti(t),e.defaultValue=n,(r=e.textContent)===n&&r!==``&&r!==null&&(e.value=r),ii(e)}function mi(e,t){if(t){var n=e.firstChild;if(n&&n===e.lastChild&&n.nodeType===3){n.nodeValue=t;return}}e.textContent=t}var hi=new Set(`animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp`.split(` `));function gi(e,t,n){var r=t.indexOf(`--`)===0;n==null||typeof n==`boolean`||n===``?r?e.setProperty(t,``):t===`float`?e.cssFloat=``:e[t]=``:r?e.setProperty(t,n):typeof n!=`number`||n===0||hi.has(t)?t===`float`?e.cssFloat=n:e[t]=(``+n).trim():e[t]=n+`px`}function _i(e,t,n){if(t!=null&&typeof t!=`object`)throw Error(s(62));if(e=e.style,n!=null){for(var r in n)!n.hasOwnProperty(r)||t!=null&&t.hasOwnProperty(r)||(r.indexOf(`--`)===0?e.setProperty(r,``):r===`float`?e.cssFloat=``:e[r]=``,N=!0);for(var i in t)r=t[i],t.hasOwnProperty(i)&&n[i]!==r&&(gi(e,i,r),N=!0)}else for(var a in t)t.hasOwnProperty(a)&&gi(e,a,t[a])}function vi(e){if(e.indexOf(`-`)===-1)return!1;switch(e){case`annotation-xml`:case`color-profile`:case`font-face`:case`font-face-src`:case`font-face-uri`:case`font-face-format`:case`font-face-name`:case`missing-glyph`:return!1;default:return!0}}var yi=new Map([[`acceptCharset`,`accept-charset`],[`htmlFor`,`for`],[`httpEquiv`,`http-equiv`],[`crossOrigin`,`crossorigin`],[`accentHeight`,`accent-height`],[`alignmentBaseline`,`alignment-baseline`],[`arabicForm`,`arabic-form`],[`baselineShift`,`baseline-shift`],[`capHeight`,`cap-height`],[`clipPath`,`clip-path`],[`clipRule`,`clip-rule`],[`colorInterpolation`,`color-interpolation`],[`colorInterpolationFilters`,`color-interpolation-filters`],[`colorProfile`,`color-profile`],[`colorRendering`,`color-rendering`],[`dominantBaseline`,`dominant-baseline`],[`enableBackground`,`enable-background`],[`fillOpacity`,`fill-opacity`],[`fillRule`,`fill-rule`],[`floodColor`,`flood-color`],[`floodOpacity`,`flood-opacity`],[`fontFamily`,`font-family`],[`fontSize`,`font-size`],[`fontSizeAdjust`,`font-size-adjust`],[`fontStretch`,`font-stretch`],[`fontStyle`,`font-style`],[`fontVariant`,`font-variant`],[`fontWeight`,`font-weight`],[`glyphName`,`glyph-name`],[`glyphOrientationHorizontal`,`glyph-orientation-horizontal`],[`glyphOrientationVertical`,`glyph-orientation-vertical`],[`horizAdvX`,`horiz-adv-x`],[`horizOriginX`,`horiz-origin-x`],[`imageRendering`,`image-rendering`],[`letterSpacing`,`letter-spacing`],[`lightingColor`,`lighting-color`],[`markerEnd`,`marker-end`],[`markerMid`,`marker-mid`],[`markerStart`,`marker-start`],[`maskType`,`mask-type`],[`overlinePosition`,`overline-position`],[`overlineThickness`,`overline-thickness`],[`paintOrder`,`paint-order`],[`panose-1`,`panose-1`],[`pointerEvents`,`pointer-events`],[`renderingIntent`,`rendering-intent`],[`shapeRendering`,`shape-rendering`],[`stopColor`,`stop-color`],[`stopOpacity`,`stop-opacity`],[`strikethroughPosition`,`strikethrough-position`],[`strikethroughThickness`,`strikethrough-thickness`],[`strokeDasharray`,`stroke-dasharray`],[`strokeDashoffset`,`stroke-dashoffset`],[`strokeLinecap`,`stroke-linecap`],[`strokeLinejoin`,`stroke-linejoin`],[`strokeMiterlimit`,`stroke-miterlimit`],[`strokeOpacity`,`stroke-opacity`],[`strokeWidth`,`stroke-width`],[`textAnchor`,`text-anchor`],[`textDecoration`,`text-decoration`],[`textRendering`,`text-rendering`],[`transformOrigin`,`transform-origin`],[`underlinePosition`,`underline-position`],[`underlineThickness`,`underline-thickness`],[`unicodeBidi`,`unicode-bidi`],[`unicodeRange`,`unicode-range`],[`unitsPerEm`,`units-per-em`],[`vAlphabetic`,`v-alphabetic`],[`vHanging`,`v-hanging`],[`vIdeographic`,`v-ideographic`],[`vMathematical`,`v-mathematical`],[`vectorEffect`,`vector-effect`],[`vertAdvY`,`vert-adv-y`],[`vertOriginX`,`vert-origin-x`],[`vertOriginY`,`vert-origin-y`],[`wordSpacing`,`word-spacing`],[`writingMode`,`writing-mode`],[`xmlnsXlink`,`xmlns:xlink`],[`xHeight`,`x-height`]]),bi=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function xi(e){return bi.test(``+e)?`javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')`:e}function Si(){}var Ci=null;function wi(e){return(e=e.target||e.srcElement||window).correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var Ti=null,P=null;function Ei(e){var t=M(e);if(t&&(e=t.stateNode)){var n=e[rr]||null;switch(e=t.stateNode,t.type){case`input`:if(ci(e,n.value,n.defaultValue,n.defaultValue,n.checked,n.defaultChecked,n.type,n.name),t=n.name,n.type===`radio`&&t!=null){for(n=e;n.parentNode;)n=n.parentNode;for(n=n.querySelectorAll(`input[name="`+si(``+t)+`"][type="radio"]`),t=0;t<n.length;t++){var r=n[t];if(r!==e&&r.form===e.form){var i=r[rr]||null;if(!i)throw Error(s(90));ci(r,i.value,i.defaultValue,i.defaultValue,i.checked,i.defaultChecked,i.type,i.name)}}for(t=0;t<n.length;t++)(r=n[t]).form===e.form&&ai(r)}break;case`textarea`:fi(e,n.value,n.defaultValue);break;case`select`:(t=n.value)!=null&&di(e,!!n.multiple,t,!1)}}}var ea=!1;function ta(e,t,n){if(ea)return e(t,n);ea=!0;try{return e(t)}finally{if(ea=!1,(Ti!==null||P!==null)&&(u4(),Ti&&(t=Ti,e=P,P=Ti=null,Ei(t),e)))for(t=0;t<e.length;t++)Ei(e[t])}}function na(e,t){var n=e.stateNode;if(n===null)return null;var r=n[rr]||null;if(r===null)return null;switch(n=r[t],t){case`onClick`:case`onClickCapture`:case`onDoubleClick`:case`onDoubleClickCapture`:case`onMouseDown`:case`onMouseDownCapture`:case`onMouseMove`:case`onMouseMoveCapture`:case`onMouseUp`:case`onMouseUpCapture`:case`onMouseEnter`:(r=!r.disabled)||(e=e.type,r=e!==`button`&&e!==`input`&&e!==`select`&&e!==`textarea`),e=!r;break;default:e=!1}if(e)return null;if(n&&typeof n!=`function`)throw Error(s(231,t,typeof n));return n}var ra=typeof window<`u`&&window.document!==void 0&&window.document.createElement!==void 0,ia=!1;if(ra)try{var aa={};Object.defineProperty(aa,"passive",{get:function(){ia=!0}}),window.addEventListener(`test`,aa,aa),window.removeEventListener(`test`,aa,aa)}catch{ia=!1}var oa=null,sa=null,ca=null;function la(){if(ca)return ca;var e,t=sa,n=t.length,r,i=`value`in oa?oa.value:oa.textContent,a=i.length;for(e=0;e<n&&t[e]===i[e];e++);var o=n-e;for(r=1;r<=o&&t[n-r]===i[a-r];r++);return ca=i.slice(e,1<r?1-r:void 0)}function ua(e){var t=e.keyCode;return`charCode`in e?(e=e.charCode)===0&&t===13&&(e=13):e=t,e===10&&(e=13),32<=e||e===13?e:0}function da(){return!0}function fa(){return!1}function pa(e){function t(t,n,r,i,a){for(var o in this._reactName=t,this._targetInst=r,this.type=n,this.nativeEvent=i,this.target=a,this.currentTarget=null,e)e.hasOwnProperty(o)&&(t=e[o],this[o]=t?t(i):i[o]);return this.isDefaultPrevented=(i.defaultPrevented==null?!1===i.returnValue:i.defaultPrevented)?da:fa,this.isPropagationStopped=fa,this}return C(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var e=this.nativeEvent;e&&(e.preventDefault?e.preventDefault():typeof e.returnValue!=`unknown`&&(e.returnValue=!1),this.isDefaultPrevented=da)},stopPropagation:function(){var e=this.nativeEvent;e&&(e.stopPropagation?e.stopPropagation():typeof e.cancelBubble!=`unknown`&&(e.cancelBubble=!0),this.isPropagationStopped=da)},persist:function(){},isPersistent:da}),t}var ma={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},ha=pa(ma),ga=C({},ma,{view:0,detail:0}),_a=pa(ga),va,ya,ba,xa=C({},ga,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:ao,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return`movementX`in e?e.movementX:(e!==ba&&(ba&&e.type===`mousemove`?(va=e.screenX-ba.screenX,ya=e.screenY-ba.screenY):ya=va=0,ba=e),va)},movementY:function(e){return`movementY`in e?e.movementY:ya}}),Sa=pa(xa),Ca=pa(C({},xa,{dataTransfer:0})),wa=pa(C({},ga,{relatedTarget:0})),Ta=pa(C({},ma,{animationName:0,elapsedTime:0,pseudoElement:0})),Ea=pa(C({},ma,{clipboardData:function(e){return`clipboardData`in e?e.clipboardData:window.clipboardData}})),eo=pa(C({},ma,{data:0})),to={Esc:`Escape`,Spacebar:` `,Left:`ArrowLeft`,Up:`ArrowUp`,Right:`ArrowRight`,Down:`ArrowDown`,Del:`Delete`,Win:`OS`,Menu:`ContextMenu`,Apps:`ContextMenu`,Scroll:`ScrollLock`,MozPrintableKey:`Unidentified`},no={8:`Backspace`,9:`Tab`,12:`Clear`,13:`Enter`,16:`Shift`,17:`Control`,18:`Alt`,19:`Pause`,20:`CapsLock`,27:`Escape`,32:` `,33:`PageUp`,34:`PageDown`,35:`End`,36:`Home`,37:`ArrowLeft`,38:`ArrowUp`,39:`ArrowRight`,40:`ArrowDown`,45:`Insert`,46:`Delete`,112:`F1`,113:`F2`,114:`F3`,115:`F4`,116:`F5`,117:`F6`,118:`F7`,119:`F8`,120:`F9`,121:`F10`,122:`F11`,123:`F12`,144:`NumLock`,145:`ScrollLock`,224:`Meta`},ro={Alt:`altKey`,Control:`ctrlKey`,Meta:`metaKey`,Shift:`shiftKey`};function io(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=ro[e])?!!t[e]:!1}function ao(){return io}var oo=pa(C({},ga,{key:function(e){if(e.key){var t=to[e.key]||e.key;if(t!==`Unidentified`)return t}return e.type===`keypress`?(e=ua(e))===13?`Enter`:String.fromCharCode(e):e.type===`keydown`||e.type===`keyup`?no[e.keyCode]||`Unidentified`:``},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:ao,charCode:function(e){return e.type===`keypress`?ua(e):0},keyCode:function(e){return e.type===`keydown`||e.type===`keyup`?e.keyCode:0},which:function(e){return e.type===`keypress`?ua(e):e.type===`keydown`||e.type===`keyup`?e.keyCode:0}})),so=pa(C({},xa,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0})),co=pa(C({},ma,{submitter:0})),lo=pa(C({},ga,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:ao})),uo=pa(C({},ma,{propertyName:0,elapsedTime:0,pseudoElement:0})),fo=pa(C({},xa,{deltaX:function(e){return`deltaX`in e?e.deltaX:`wheelDeltaX`in e?-e.wheelDeltaX:0},deltaY:function(e){return`deltaY`in e?e.deltaY:`wheelDeltaY`in e?-e.wheelDeltaY:`wheelDelta`in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0})),po=pa(C({},ma,{newState:0,oldState:0,source:0})),mo=[9,13,27,32],ho=ra&&`CompositionEvent`in window,go=null;ra&&`documentMode`in document&&(go=document.documentMode);var _o=ra&&`TextEvent`in window&&!go,vo=ra&&(!ho||go&&8<go&&11>=go),yo=` `,bo=!1;function xo(e,t){switch(e){case`keyup`:return mo.indexOf(t.keyCode)!==-1;case`keydown`:return t.keyCode!==229;case`keypress`:case`mousedown`:case`focusout`:return!0;default:return!1}}function So(e){return typeof(e=e.detail)==`object`&&`data`in e?e.data:null}var Co=!1;function wo(e,t){switch(e){case`compositionend`:return So(t);case`keypress`:return t.which===32?(bo=!0,yo):null;case`textInput`:return(e=t.data)===yo&&bo?null:e;default:return null}}function To(e,t){if(Co)return e===`compositionend`||!ho&&xo(e,t)?(e=la(),ca=sa=oa=null,Co=!1,e):null;switch(e){case`paste`:return null;case`keypress`:if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case`compositionend`:return vo&&t.locale!==`ko`?null:t.data;default:return null}}var Eo={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function es(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t===`input`?!!Eo[e.type]:t===`textarea`}function ts(e,t,n,r){Ti?P?P.push(r):P=[r]:Ti=r,t=g6(t,`onChange`),0<t.length&&(n=new ha(`onChange`,`change`,null,n,r),e.push({event:n,listeners:t}))}var ns=null,rs=null;function is(e){l6(e,0)}function as(e){if(ai(fr(e)))return e}function os(e,t){if(e===`change`)return t}var ss=!1;if(ra){var cs;if(ra){var ls=`oninput`in document;if(!ls){var us=document.createElement(`div`);us.setAttribute(`oninput`,`return;`),ls=typeof us.oninput==`function`}cs=ls}else cs=!1;ss=cs&&(!document.documentMode||9<document.documentMode)}function ds(){ns&&(ns.detachEvent(`onpropertychange`,fs),rs=ns=null)}function fs(e){if(e.propertyName===`value`&&as(rs)){var t=[];ts(t,rs,e,wi(e)),ta(is,t)}}function ps(e,t,n){e===`focusin`?(ds(),ns=t,rs=n,ns.attachEvent(`onpropertychange`,fs)):e===`focusout`&&ds()}function ms(e){if(e===`selectionchange`||e===`keyup`||e===`keydown`)return as(rs)}function hs(e,t){if(e===`click`)return as(t)}function gs(e,t){if(e===`input`||e===`change`)return as(t)}var _s=typeof Object.is==`function`?Object.is:function(e,t){return e===t&&(e!==0||1/e==1/t)||e!==e&&t!==t};function vs(e,t){if(_s(e,t))return!0;if(typeof e!=`object`||!e||typeof t!=`object`||!t)return!1;var n=Object.keys(e),r=Object.keys(t);if(n.length!==r.length)return!1;for(r=0;r<n.length;r++){var i=n[r];if(!gt.call(t,i)||!_s(e[i],t[i]))return!1}return!0}function ys(e){if((e||=typeof document<`u`?document:void 0)===void 0)return null;try{return e.activeElement||e.body}catch{return e.body}}function bs(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function xs(e,t){var n=bs(e);e=0;for(var r;n;){if(n.nodeType===3){if(r=e+n.textContent.length,e<=t&&r>=t)return{node:n,offset:t-e};e=r}e:{for(;n;){if(n.nextSibling){n=n.nextSibling;break e}n=n.parentNode}n=void 0}n=bs(n)}}function Ss(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?Ss(e,t.parentNode):`contains`in e?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function Cs(e){e=e!=null&&e.ownerDocument!=null&&e.ownerDocument.defaultView!=null?e.ownerDocument.defaultView:window;for(var t=ys(e.document);t instanceof e.HTMLIFrameElement;){try{var n=typeof t.contentWindow.location.href==`string`}catch{n=!1}if(n)e=t.contentWindow;else break;t=ys(e.document)}return t}function ws(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t===`input`&&(e.type===`text`||e.type===`search`||e.type===`tel`||e.type===`url`||e.type===`password`)||t===`textarea`||e.contentEditable===`true`)}var Ts=ra&&`documentMode`in document&&11>=document.documentMode,Es=null,ec=null,tc=null,nc=!1;function rc(e,t,n){var r=n.window===n?n.document:n.nodeType===9?n:n.ownerDocument;nc||Es==null||Es!==ys(r)||(r=Es,`selectionStart`in r&&ws(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),tc&&vs(tc,r)||(tc=r,r=g6(ec,`onSelect`),0<r.length&&(t=new ha(`onSelect`,`select`,null,t,n),e.push({event:t,listeners:r}),t.target=Es)))}function ic(e,t){var n={};return n[e.toLowerCase()]=t.toLowerCase(),n[`Webkit`+e]=`webkit`+t,n[`Moz`+e]=`moz`+t,n}var ac={animationend:ic(`Animation`,`AnimationEnd`),animationiteration:ic(`Animation`,`AnimationIteration`),animationstart:ic(`Animation`,`AnimationStart`),transitionrun:ic(`Transition`,`TransitionRun`),transitionstart:ic(`Transition`,`TransitionStart`),transitioncancel:ic(`Transition`,`TransitionCancel`),transitionend:ic(`Transition`,`TransitionEnd`)},oc={},sc={};ra&&(sc=document.createElement(`div`).style,`AnimationEvent`in window||(delete ac.animationend.animation,delete ac.animationiteration.animation,delete ac.animationstart.animation),`TransitionEvent`in window||delete ac.transitionend.transition);function cc(e){if(oc[e])return oc[e];if(!ac[e])return e;var t=ac[e],n;for(n in t)if(t.hasOwnProperty(n)&&n in sc)return oc[e]=t[n];return e}var lc=cc(`animationend`),uc=cc(`animationiteration`),dc=cc(`animationstart`),fc=cc(`transitionrun`),pc=cc(`transitionstart`),mc=cc(`transitioncancel`),hc=cc(`transitionend`),gc=new Map,_c=`abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel`.split(` `);_c.push(`scrollEnd`);function vc(e,t){gc.set(e,t),vr(t,[e])}var yc=0;function bc(e,t){if(e.name!=null&&e.name!==`auto`)return e.name;if(t.autoName!==null)return t.autoName;e=v2.identifierPrefix;var n=yc++;return e=`_`+e+`t_`+n.toString(32)+`_`,t.autoName=e}function xc(e){if(e==null||typeof e==`string`)return e;var t=null,n=E2;if(n!==null)for(var r=0;r<n.length;r++){var i=e[n[r]];if(i!=null){if(i===`none`)return`none`;t=t==null?i:t+(` `+i)}}return t??e.default}function Sc(e,t){return e=xc(e),(t=xc(t))==null?e===`auto`?null:e:t===`auto`?null:t}var Cc=typeof reportError==`function`?reportError:function(e){if(typeof window==`object`&&typeof window.ErrorEvent==`function`){var t=new window.ErrorEvent(`error`,{bubbles:!0,cancelable:!0,message:typeof e==`object`&&e&&typeof e.message==`string`?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process==`object`&&typeof process.emit==`function`){process.emit(`uncaughtException`,e);return}console.error(e)},wc=[],Tc=0,Ec=0;function el(){for(var e=Tc,t=Ec=Tc=0;t<e;){var n=wc[t];wc[t++]=null;var r=wc[t];wc[t++]=null;var i=wc[t];wc[t++]=null;var a=wc[t];if(wc[t++]=null,r!==null&&i!==null){var o=r.pending;o===null?i.next=i:(i.next=o.next,o.next=i),r.pending=i}a!==0&&il(n,i,a)}}function tl(e,t,n,r){wc[Tc++]=e,wc[Tc++]=t,wc[Tc++]=n,wc[Tc++]=r,Ec|=r,e.lanes|=r,(e=e.alternate)!==null&&(e.lanes|=r)}function nl(e,t,n,r){return tl(e,t,n,r),al(e)}function rl(e,t){return tl(e,null,null,t),al(e)}function il(e,t,n){e.lanes|=n;var r=e.alternate;r!==null&&(r.lanes|=n);for(var i=!1,a=e.return;a!==null;)a.childLanes|=n,(r=a.alternate)!==null&&(r.childLanes|=n),a.tag===22&&((e=a.stateNode)===null||e._visibility&1||(i=!0)),e=a,a=a.return;return e.tag===3?(a=e.stateNode,i&&t!==null&&(i=31-sn(n),e=a.hiddenUpdates,(r=e[i])===null?e[i]=[t]:r.push(t),t.lane=n|536870912),a):null}function al(e){if(50<e4)throw e4=0,t4=null,Error(s(185));for(var t=e.return;t!==null;)e=t,t=e.return;return e.tag===3?e.stateNode:null}var ol={};function sl(e,t,n,r){this.tag=e,this.key=n,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function cl(e,t,n,r){return new sl(e,t,n,r)}function ll(e){return!(!(e=e.prototype)||!e.isReactComponent)}function ul(e,t){var n=e.alternate;return n===null?(n=cl(e.tag,t,e.key,e.mode),n.elementType=e.elementType,n.type=e.type,n.stateNode=e.stateNode,n.alternate=e,e.alternate=n):(n.pendingProps=t,n.type=e.type,n.flags=0,n.subtreeFlags=0,n.deletions=null),n.flags=e.flags&0x47f00000,n.childLanes=e.childLanes,n.lanes=e.lanes,n.child=e.child,n.memoizedProps=e.memoizedProps,n.memoizedState=e.memoizedState,n.updateQueue=e.updateQueue,t=e.dependencies,n.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},n.sibling=e.sibling,n.index=e.index,n.ref=e.ref,n.refCleanup=e.refCleanup,n}function dl(e,t){e.flags&=0x47f00002;var n=e.alternate;return n===null?(e.childLanes=0,e.lanes=t,e.child=null,e.subtreeFlags=0,e.memoizedProps=null,e.memoizedState=null,e.updateQueue=null,e.dependencies=null,e.stateNode=null):(e.childLanes=n.childLanes,e.lanes=n.lanes,e.child=n.child,e.subtreeFlags=0,e.deletions=null,e.memoizedProps=n.memoizedProps,e.memoizedState=n.memoizedState,e.updateQueue=n.updateQueue,e.type=n.type,t=n.dependencies,e.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext}),e}function fl(e,t,n,r,i,a){var o=0;if(typeof(r=e)==`function`)ll(r)&&(o=1);else if(typeof r==`string`)o=r5(e,n,nt.current)?26:e===`html`||e===`head`||e===`body`?27:5;else e:switch(r){case he:return e=cl(31,n,t,i),e.elementType=he,e.lanes=a,e;case oe:return pl(n.children,i,a,t);case se:o=8,i|=24;break;case w:return e=cl(12,n,t,i|2),e.elementType=w,e.lanes=a,e;case de:return e=cl(13,n,t,i),e.elementType=de,e.lanes=a,e;case fe:return e=cl(19,n,t,i),e.elementType=fe,e.lanes=a,e;case ge:case ve:return e=i|32,e=cl(30,n,t,e),e.elementType=ve,e.lanes=a,e.stateNode={autoName:null,paired:null,clones:null,ref:null},e;default:if(typeof r==`object`&&r)switch(r.$$typeof){case le:o=10;break e;case ce:o=9;break e;case ue:o=11;break e;case pe:o=14;break e;case me:o=16,r=null;break e}o=29,n=Error(s(130,e===null?`null`:typeof e,``)),r=null}return t=cl(o,n,t,i),t.elementType=e,t.type=r,t.lanes=a,t}function pl(e,t,n,r){return e=cl(7,e,r,t),e.lanes=n,e}function ml(e,t,n){return e=cl(6,e,null,t),e.lanes=n,e}function hl(e){var t=cl(18,null,null,0);return t.stateNode=e,t}function gl(e,t,n){return t=cl(4,e.children===null?[]:e.children,e.key,t),t.lanes=n,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}var _l=new WeakMap;function vl(e,t){if(typeof e==`object`&&e){var n=_l.get(e);return n===void 0?(t={value:e,source:t,stack:ht(t)},_l.set(e,t),t):n}return{value:e,source:t,stack:ht(t)}}var yl=[],bl=0,xl=null,Sl=0,Cl=[],wl=0,Tl=null,El=1,eu=``;function tu(e,t){yl[bl++]=Sl,yl[bl++]=xl,xl=e,Sl=t}function nu(e,t,n){Cl[wl++]=El,Cl[wl++]=eu,Cl[wl++]=Tl,Tl=e;var r=El;e=eu;var i=32-sn(r)-1;r&=~(1<<i),n+=1;var a=32-sn(t)+i;if(30<a){var o=i-i%5;a=(r&(1<<o)-1).toString(32),r>>=o,i-=o,El=1<<32-sn(t)+i|n<<i|r,eu=a+e}else El=1<<a|n<<i|r,eu=e}function ru(e){e.return!==null&&(tu(e,1),nu(e,1,0))}function iu(e){for(;e===xl;)xl=yl[--bl],yl[bl]=null,Sl=yl[--bl],yl[bl]=null;for(;e===Tl;)Tl=Cl[--wl],Cl[wl]=null,eu=Cl[--wl],Cl[wl]=null,El=Cl[--wl],Cl[wl]=null}function au(e,t){Cl[wl++]=El,Cl[wl++]=eu,Cl[wl++]=Tl,El=t.id,eu=t.overflow,Tl=e}var ou=null,F=null,I=!1,su=null,cu=!1,lu=Error(s(519));function uu(e){throw gu(vl(Error(s(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?`text`:`HTML`,``)),e)),lu}function du(e){var t=e.stateNode,n=e.type,r=e.memoizedProps;switch(t[nr]=e,t[rr]=r,n){case`dialog`:Z(`cancel`,t),Z(`close`,t);break;case`iframe`:case`object`:case`embed`:Z(`load`,t);break;case`video`:case`audio`:for(n=0;n<s6.length;n++)Z(s6[n],t);break;case`source`:Z(`error`,t);break;case`img`:case`image`:case`link`:Z(`error`,t),Z(`load`,t);break;case`details`:Z(`toggle`,t);break;case`input`:Z(`invalid`,t),li(t,r.value,r.defaultValue,r.checked,r.defaultChecked,r.type,r.name,!0);break;case`select`:Z(`invalid`,t);break;case`textarea`:Z(`invalid`,t),pi(t,r.value,r.defaultValue,r.children)}typeof(n=r.children)!=`string`&&typeof n!=`number`&&typeof n!=`bigint`||t.textContent===``+n||!0===r.suppressHydrationWarning||S6(t.textContent,n)?(r.popover!=null&&(Z(`beforetoggle`,t),Z(`toggle`,t)),r.onScroll!=null&&Z(`scroll`,t),r.onScrollEnd!=null&&Z(`scrollend`,t),r.onClick!=null&&(t.onclick=Si),t=!0):t=!1,t||uu(e,!0)}function fu(e){for(ou=e.return;ou;)switch(ou.tag){case 5:case 31:case 13:cu=!1;return;case 27:case 3:cu=!0;return;default:ou=ou.return}}function pu(e){if(e!==ou)return!1;if(!I)return fu(e),I=!0,!1;var t=e.tag,n;if((n=t!==3&&t!==27)&&((n=t===5)&&(n=e.type,n=n===`form`||n===`button`||cb(e.type,e.memoizedProps)),n=!n),n&&F&&uu(e),fu(e),t===13){if(e=e.memoizedState,!(e=e===null?null:e.dehydrated))throw Error(s(317));F=ax(e)}else if(t===31){if(e=e.memoizedState,!(e=e===null?null:e.dehydrated))throw Error(s(317));F=ax(e)}else t===27?(t=F,gb(e.type)?(e=ix,ix=null,F=e):F=t):F=ou?rx(e.stateNode.nextSibling):null;return!0}function mu(){F=ou=null,I=!1}function hu(){var e=su;return e!==null&&(d2===null?d2=e:d2.push.apply(d2,e),su=null),e}function gu(e){su===null?su=[e]:su.push(e)}var _u=et(null),vu=null,yu=null;function bu(e,t,n){O(_u,t._currentValue),t._currentValue=n}function xu(e){e._currentValue=_u.current,tt(_u)}function Su(e,t,n){for(;e!==null;){var r=e.alternate;if((e.childLanes&t)===t?r!==null&&(r.childLanes&t)!==t&&(r.childLanes|=t):(e.childLanes|=t,r!==null&&(r.childLanes|=t)),e===n)break;e=e.return}}function Cu(e,t,n,r){var i=e.child;for(i!==null&&(i.return=e);i!==null;){var a=i.dependencies;if(a!==null){var o=i.child;a=a.firstContext;e:for(;a!==null;){var c=a;a=i;for(var l=0;l<t.length;l++)if(c.context===t[l]){a.lanes|=n,(c=a.alternate)!==null&&(c.lanes|=n),Su(a.return,n,e),r||(o=null);break e}a=c.next}}else if(i.tag===18){if((o=i.return)===null)throw Error(s(341));o.lanes|=n,(a=o.alternate)!==null&&(a.lanes|=n),Su(o,n,e),o=null}else i.tag===13&&i.memoizedState!==null&&i.memoizedState.dehydrated===null?(i.lanes|=n,(o=i.alternate)!==null&&(o.lanes|=n),Su(i.return,n,e),o=i.child,o=o===null?null:o.sibling):o=i.child;if(o!==null)o.return=i;else for(o=i;o!==null;){if(o===e){o=null;break}if((i=o.sibling)!==null){i.return=o.return,o=i;break}o=o.return}i=o}}function wu(e,t,n,r){e=null;for(var i=t,a=!1;i!==null;){if(!a){if(i.flags&524288)a=!0;else if(i.flags&262144)break}if(i.tag===10){var o=i.alternate;if(o===null)throw Error(s(387));if((o=o.memoizedProps)!==null){var c=i.type;_s(i.pendingProps.value,o.value)||(e===null?e=[c]:e.push(c))}}else if(i===at.current){if((o=i.alternate)===null)throw Error(s(387));o.memoizedState.memoizedState!==i.memoizedState.memoizedState&&(e===null?e=[_5]:e.push(_5))}i=i.return}return e!==null&&Cu(t,e,n,r),t.flags|=262144,e!==null}function Tu(e){for(e=e.firstContext;e!==null;){if(!_s(e.context._currentValue,e.memoizedValue))return!0;e=e.next}return!1}function Eu(e){vu=e,yu=null,(e=e.dependencies)!==null&&(e.firstContext=null)}function ed(e){return nd(vu,e)}function td(e,t){return vu===null&&Eu(e),nd(e,t)}function nd(e,t){var n=t._currentValue;if(t={context:t,memoizedValue:n,next:null},yu===null){if(e===null)throw Error(s(308));yu=t,e.dependencies={lanes:0,firstContext:t},e.flags|=524288}else yu=yu.next=t;return n}var rd=typeof AbortController<`u`?AbortController:function(){var e=[],t=this.signal={aborted:!1,addEventListener:function(t,n){e.push(n)}};this.abort=function(){t.aborted=!0,e.forEach(function(e){return e()})}},id=t.unstable_scheduleCallback,ad=t.unstable_NormalPriority,od={$$typeof:le,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function sd(){return{controller:new rd,data:new Map,refCount:0}}function cd(e){e.refCount--,e.refCount===0&&id(ad,function(){e.controller.abort()})}function ld(e,t){if(e.pendingLanes&4194048){var n=e.transitionTypes;for(n===null&&(n=e.transitionTypes=[]),e=0;e<t.length;e++){var r=t[e];n.indexOf(r)===-1&&n.push(r)}}}var ud=null,dd=null,fd=0,pd=0,md=null;function hd(e,t){if(dd===null){var n=dd=[];fd=0,pd=n6(),md={status:`pending`,value:void 0,then:function(e){n.push(e)}}}return fd++,t.then(gd,gd),t}function gd(){if(--fd===0&&(ud=null,dd!==null)){md!==null&&(md.status=`fulfilled`);var e=dd;dd=null,pd=0,md=null;for(var t=0;t<e.length;t++)(0,e[t])()}}function _d(e,t){var n=[],r={status:`pending`,value:null,reason:null,then:function(e){n.push(e)}};return e.then(function(){r.status=`fulfilled`,r.value=t;for(var e=0;e<n.length;e++)(0,n[e])(t)},function(e){for(r.status=`rejected`,r.reason=e,e=0;e<n.length;e++)(0,n[e])(void 0)}),r}var vd=E.S;E.S=function(e,t){if(m2=xt(),typeof t==`object`&&t&&typeof t.then==`function`&&hd(e,t),ud!==null)for(var n=g3;n!==null;)ld(n,ud),n=n.next;if((n=e.types)!==null){for(var r=g3;r!==null;)ld(r,n),r=r.next;if(pd!==0){(r=ud)===null&&(r=ud=[]);for(var i=0;i<n.length;i++){var a=n[i];r.indexOf(a)===-1&&r.push(a)}}}vd!==null&&vd(e,t)};var yd=et(null);function bd(){var e=yd.current;return e===null?W.pooledCache:e}function xd(e,t){t===null?O(yd,yd.current):O(yd,t.pool)}function Sd(){var e=bd();return e===null?null:{parent:od._currentValue,pool:e}}var Cd=Error(s(460)),wd=Error(s(474)),Td=Error(s(542)),Ed={then:function(){}};function ef(e){return(e=e.status)===`fulfilled`||e===`rejected`}function tf(e,t,n){switch((n=e[n])===void 0?e.push(t):n!==t&&(t.then(Si,Si),t=n),t.status){case`fulfilled`:return t.value;case`rejected`:throw e=t.reason,of(e),e===void 0&&!(`reason`in t)?Error(s(600)):e;default:if(typeof t.status==`string`)t.then(Si,Si);else{if((e=W)!==null&&100<e.shellSuspendCounter)throw Error(s(482));e=t,e.status=`pending`,e.then(function(e){if(t.status===`pending`){var n=t;n.status=`fulfilled`,n.value=e}},function(e){if(t.status===`pending`){var n=t;n.status=`rejected`,n.reason=e}})}switch(t.status){case`fulfilled`:return t.value;case`rejected`:throw e=t.reason,of(e),e}throw rf=t,Cd}}function nf(e){try{return(0,e._init)(e._payload)}catch(e){throw typeof e==`object`&&e&&typeof e.then==`function`?(rf=e,Cd):e}}var rf=null;function af(){if(rf===null)throw Error(s(459));var e=rf;return rf=null,e}function of(e){if(e===Cd||e===Td)throw Error(s(483))}var sf=null,cf=0;function lf(e){var t=cf;return cf+=1,sf===null&&(sf=[]),tf(sf,e,t)}function uf(e,t){t=t.props.ref,e.ref=t===void 0?null:t}function df(e,t){throw t.$$typeof===re?Error(s(525)):(e=Object.prototype.toString.call(t),Error(s(31,e===`[object Object]`?`object with keys {`+Object.keys(t).join(`, `)+`}`:e)))}function ff(e){function t(t,n){if(e){var r=t.deletions;r===null?(t.deletions=[n],t.flags|=16):r.push(n)}}function n(n,r){if(!e)return null;for(;r!==null;)t(n,r),r=r.sibling;return null}function r(e){for(var t=new Map;e!==null;)e.key===null?t.set(e.index,e):t.set(e.key,e),e=e.sibling;return t}function i(e,t){return e=ul(e,t),e.index=0,e.sibling=null,e}function a(t,n,r){return t.index=r,e?(r=t.alternate)===null?(t.flags|=0x8000002,n):(r=r.index)<n?(t.flags|=2,n):r:(t.flags|=1048576,n)}function o(t){return e&&t.alternate===null&&(t.flags|=0x8000002),t}function c(e,t,n,r){return t===null||t.tag!==6?(t=ml(n,e.mode,r),t.return=e,t):(t=i(t,n),t.return=e,t)}function l(e,t,n,r){var a=n.type;return a===oe?(e=d(e,t,n.props.children,r,n.key),uf(e,n),e):t!==null&&(t.elementType===a||typeof a==`object`&&a&&a.$$typeof===me&&nf(a)===t.type)?(t=i(t,n.props),uf(t,n),t.return=e,t):(t=fl(n.type,n.key,n.props,null,e.mode,r),uf(t,n),t.return=e,t)}function u(e,t,n,r){return t===null||t.tag!==4||t.stateNode.containerInfo!==n.containerInfo||t.stateNode.implementation!==n.implementation?(t=gl(n,e.mode,r),t.return=e,t):(t=i(t,n.children||[]),t.return=e,t)}function d(e,t,n,r,a){return t===null||t.tag!==7?(t=pl(n,e.mode,r,a),t.return=e,t):(t=i(t,n),t.return=e,t)}function f(e,t,n){if(typeof t==`string`&&t!==``||typeof t==`number`||typeof t==`bigint`)return t=ml(``+t,e.mode,n),t.return=e,t;if(typeof t==`object`&&t){switch(t.$$typeof){case ie:return n=fl(t.type,t.key,t.props,null,e.mode,n),uf(n,t),n.return=e,n;case ae:return t=gl(t,e.mode,n),t.return=e,t;case me:return t=nf(t),f(e,t,n)}if(Ce(t)||T(t))return t=pl(t,e.mode,n,null),t.return=e,t;if(typeof t.then==`function`)return f(e,lf(t),n);if(t.$$typeof===le)return f(e,td(e,t),n);df(e,t)}return null}function p(e,t,n,r){var i=t===null?null:t.key;if(typeof n==`string`&&n!==``||typeof n==`number`||typeof n==`bigint`)return i===null?c(e,t,``+n,r):null;if(typeof n==`object`&&n){switch(n.$$typeof){case ie:return n.key===i?l(e,t,n,r):null;case ae:return n.key===i?u(e,t,n,r):null;case me:return n=nf(n),p(e,t,n,r)}if(Ce(n)||T(n))return i===null?d(e,t,n,r,null):null;if(typeof n.then==`function`)return p(e,t,lf(n),r);if(n.$$typeof===le)return p(e,t,td(e,n),r);df(e,n)}return null}function m(e,t,n,r,i){if(typeof r==`string`&&r!==``||typeof r==`number`||typeof r==`bigint`)return e=e.get(n)||null,c(t,e,``+r,i);if(typeof r==`object`&&r){switch(r.$$typeof){case ie:return e=e.get(r.key===null?n:r.key)||null,l(t,e,r,i);case ae:return e=e.get(r.key===null?n:r.key)||null,u(t,e,r,i);case me:return r=nf(r),m(e,t,n,r,i)}if(Ce(r)||T(r))return e=e.get(n)||null,d(t,e,r,i,null);if(typeof r.then==`function`)return m(e,t,n,lf(r),i);if(r.$$typeof===le)return m(e,t,n,td(t,r),i);df(t,r)}return null}function h(i,o,s,c){for(var l=null,u=null,d=o,h=o=0,g=null;d!==null&&h<s.length;h++){d.index>h?(g=d,d=null):g=d.sibling;var _=p(i,d,s[h],c);if(_===null){d===null&&(d=g);break}e&&d&&_.alternate===null&&t(i,d),o=a(_,o,h),u===null?l=_:u.sibling=_,u=_,d=g}if(h===s.length)return n(i,d),I&&tu(i,h),l;if(d===null){for(;h<s.length;h++)(d=f(i,s[h],c))!==null&&(o=a(d,o,h),u===null?l=d:u.sibling=d,u=d);return I&&tu(i,h),l}for(d=r(d);h<s.length;h++)(g=m(d,i,h,s[h],c))!==null&&(e&&(_=g.alternate)!==null&&d.delete(_.key===null?h:_.key),o=a(g,o,h),u===null?l=g:u.sibling=g,u=g);return e&&d.forEach(function(e){return t(i,e)}),I&&tu(i,h),l}function g(i,o,c,l){if(c==null)throw Error(s(151));for(var u=null,d=null,h=o,g=o=0,_=null,v=c.next();h!==null&&!v.done;g++,v=c.next()){h.index>g?(_=h,h=null):_=h.sibling;var y=p(i,h,v.value,l);if(y===null){h===null&&(h=_);break}e&&h&&y.alternate===null&&t(i,h),o=a(y,o,g),d===null?u=y:d.sibling=y,d=y,h=_}if(v.done)return n(i,h),I&&tu(i,g),u;if(h===null){for(;!v.done;g++,v=c.next())(v=f(i,v.value,l))!==null&&(o=a(v,o,g),d===null?u=v:d.sibling=v,d=v);return I&&tu(i,g),u}for(h=r(h);!v.done;g++,v=c.next())(v=m(h,i,g,v.value,l))!==null&&(e&&(_=v.alternate)!==null&&h.delete(_.key===null?g:_.key),o=a(v,o,g),d===null?u=v:d.sibling=v,d=v);return e&&h.forEach(function(e){return t(i,e)}),I&&tu(i,g),u}function _(e,r,a,c){if(typeof a==`object`&&a&&a.type===oe&&a.key===null&&a.props.ref===void 0&&(a=a.props.children),typeof a==`object`&&a){switch(a.$$typeof){case ie:e:{for(var l=a.key;r!==null;){if(r.key===l){if((l=a.type)===oe){if(r.tag===7){n(e,r.sibling),c=i(r,a.props.children),uf(c,a),c.return=e,e=c;break e}}else if(r.elementType===l||typeof l==`object`&&l&&l.$$typeof===me&&nf(l)===r.type){n(e,r.sibling),c=i(r,a.props),uf(c,a),c.return=e,e=c;break e}n(e,r);break}t(e,r),r=r.sibling}a.type===oe?(c=pl(a.props.children,e.mode,c,a.key),uf(c,a),c.return=e,e=c):(c=fl(a.type,a.key,a.props,null,e.mode,c),uf(c,a),c.return=e,e=c)}return o(e);case ae:e:{for(l=a.key;r!==null;){if(r.key===l){if(r.tag===4&&r.stateNode.containerInfo===a.containerInfo&&r.stateNode.implementation===a.implementation){n(e,r.sibling),c=i(r,a.children||[]),c.return=e,e=c;break e}n(e,r);break}t(e,r),r=r.sibling}c=gl(a,e.mode,c),c.return=e,e=c}return o(e);case me:return a=nf(a),_(e,r,a,c)}if(Ce(a))return h(e,r,a,c);if(T(a)){if(typeof(l=T(a))!=`function`)throw Error(s(150));return a=l.call(a),g(e,r,a,c)}if(typeof a.then==`function`)return _(e,r,lf(a),c);if(a.$$typeof===le)return _(e,r,td(e,a),c);df(e,a)}return typeof a==`string`&&a!==``||typeof a==`number`||typeof a==`bigint`?(a=``+a,r!==null&&r.tag===6?(n(e,r.sibling),c=i(r,a),c.return=e,e=c):(n(e,r),c=ml(a,e.mode,c),c.return=e,e=c),o(e)):n(e,r)}return function(e,t,n,r){try{cf=0;var i=_(e,t,n,r);return sf=null,i}catch(t){if(t===Cd||t===Td)throw t;var a=cl(29,t,null,e.mode);return a.lanes=r,a.return=e,a}}}var pf=ff(!0),mf=ff(!1),hf=!1;function gf(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function _f(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,callbacks:null})}function vf(e){return{lane:e,tag:0,payload:null,callback:null,next:null}}function yf(e,t,n){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,U&2){var i=r.pending;return i===null?t.next=t:(t.next=i.next,i.next=t),r.pending=t,t=al(e),il(e,null,n),t}return tl(e,r,t,n),al(e)}function bf(e,t,n){if((t=t.updateQueue)!==null&&(t=t.shared,n&4194048)){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,A(e,n)}}function xf(e,t){var n=e.updateQueue,r=e.alternate;if(r!==null&&(r=r.updateQueue,n===r)){var i=null,a=null;if((n=n.firstBaseUpdate)!==null){do{var o={lane:n.lane,tag:n.tag,payload:n.payload,callback:null,next:null};a===null?i=a=o:a=a.next=o,n=n.next}while(n!==null);a===null?i=a=t:a=a.next=t}else i=a=t;n={baseState:r.baseState,firstBaseUpdate:i,lastBaseUpdate:a,shared:r.shared,callbacks:r.callbacks},e.updateQueue=n}else(e=n.lastBaseUpdate)===null?n.firstBaseUpdate=t:e.next=t,n.lastBaseUpdate=t}var Sf=!1;function Cf(){if(Sf){var e=md;if(e!==null)throw e}}function wf(e,t,n,r){Sf=!1;var i=e.updateQueue;hf=!1;var a=i.firstBaseUpdate,o=i.lastBaseUpdate,s=i.shared.pending;if(s!==null){i.shared.pending=null;var c=s,l=c.next;c.next=null,o===null?a=l:o.next=l,o=c;var u=e.alternate;u!==null&&(u=u.updateQueue,(s=u.lastBaseUpdate)!==o&&(s===null?u.firstBaseUpdate=l:s.next=l,u.lastBaseUpdate=c))}if(a!==null){var d=i.baseState;o=0,u=l=c=null,s=a;do{var f=s.lane&-536870913,p=f!==s.lane;if(p?(K&f)===f:(r&f)===f){f!==0&&f===pd&&(Sf=!0),u!==null&&(u=u.next={lane:0,tag:s.tag,payload:s.payload,callback:null,next:null});e:{var m=e,h=s;f=t;var g=n;switch(h.tag){case 1:if(typeof(m=h.payload)==`function`){d=m.call(g,d,f);break e}d=m;break e;case 3:m.flags=m.flags&-65537|128;case 0:if(m=h.payload,(f=typeof m==`function`?m.call(g,d,f):m)==null)break e;d=C({},d,f);break e;case 2:hf=!0}}(f=s.callback)!==null&&(e.flags|=64,p&&(e.flags|=8192),(p=i.callbacks)===null?i.callbacks=[f]:p.push(f))}else p={lane:f,tag:s.tag,payload:s.payload,callback:s.callback,next:null},u===null?(l=u=p,c=d):u=u.next=p,o|=f;if((s=s.next)===null){if((s=i.shared.pending)===null)break;p=s,s=p.next,p.next=null,i.lastBaseUpdate=p,i.shared.pending=null}}while(1);u===null&&(c=d),i.baseState=c,i.firstBaseUpdate=l,i.lastBaseUpdate=u,a===null&&(i.shared.lanes=0),a2|=o,e.lanes=o,e.memoizedState=d}}function Tf(e,t){if(typeof e!=`function`)throw Error(s(191,e));e.call(t)}function Ef(e,t){var n=e.callbacks;if(n!==null)for(e.callbacks=null,e=0;e<n.length;e++)Tf(n[e],t)}var ep=et(null),tp=et(0);function np(e,t){e=i2,O(tp,e),O(ep,t),i2=e|t.baseLanes}function rp(){O(tp,i2),O(ep,ep.current)}function ip(){i2=tp.current,tt(ep),tt(tp)}var ap=et(null),op=null;function sp(e){var t=e.alternate;O(fp,fp.current&1),O(ap,e),op===null&&(t===null||ep.current!==null||t.memoizedState!==null)&&(op=e)}function cp(e){O(fp,fp.current),O(ap,e),op===null&&(op=e)}function lp(e){e.tag===22?(O(fp,fp.current),O(ap,e),op===null&&(op=e)):up()}function up(){O(fp,fp.current),O(ap,ap.current)}function dp(e){tt(ap),op===e&&(op=null),tt(fp)}var fp=et(0);function pp(e,t){O(ap,ap.current),O(fp,t)}function mp(e){tt(fp),tt(ap),op===e&&(op=null)}function hp(e){for(var t=e;t!==null;){if(t.tag===13){var n=t.memoizedState;if(n!==null&&((n=n.dehydrated)===null||ex(n)||tx(n)))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!==`independent`){if(t.flags&128)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var gp=0,L=null,R=null,_p=null,vp=!1,yp=!1,bp=!1,xp=0,Sp=0,Cp=null,wp=0;function z(){throw Error(s(321))}function Tp(e,t){if(t===null)return!1;for(var n=0;n<t.length&&n<e.length;n++)if(!_s(e[n],t[n]))return!1;return!0}function Ep(e,t,n,r,i,a){return gp=a,L=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,E.H=e===null||e.memoizedState===null?gg:_g,bp=!1,a=n(r,i),bp=!1,yp&&(a=tm(t,n,r,i)),em(e),a}function em(e){E.H=hg;var t=R!==null&&R.next!==null;if(gp=0,_p=R=L=null,vp=!1,Sp=0,Cp=null,t)throw Error(s(300));e===null||s_||(e=e.dependencies)!==null&&Tu(e)&&(s_=!0)}function tm(e,t,n,r){L=e;var i=0;do{if(yp&&(Cp=null),Sp=0,yp=!1,25<=i)throw Error(s(301));if(i+=1,_p=R=null,e.updateQueue!=null){var a=e.updateQueue;a.lastEffect=null,a.events=null,a.stores=null,a.memoCache!=null&&(a.memoCache.index=0)}E.H=vg,a=t(n,r)}while(yp);return a}function nm(){var e=E.H,t=e.useState()[0];return t=typeof t.then==`function`?lm(t):t,e=e.useState()[0],(R===null?null:R.memoizedState)!==e&&(L.flags|=1024),t}function rm(){var e=xp!==0;return xp=0,e}function im(e,t,n){t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~n}function am(e){if(vp){for(e=e.memoizedState;e!==null;){var t=e.queue;t!==null&&(t.pending=null),e=e.next}vp=!1}gp=0,_p=R=L=null,yp=!1,Sp=xp=0,Cp=null}function om(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return _p===null?L.memoizedState=_p=e:_p=_p.next=e,_p}function sm(){if(R===null){var e=L.alternate;e=e===null?null:e.memoizedState}else e=R.next;var t=_p===null?L.memoizedState:_p.next;if(t!==null)_p=t,R=e;else{if(e===null)throw L.alternate===null?Error(s(467)):Error(s(310));R=e,e={memoizedState:R.memoizedState,baseState:R.baseState,baseQueue:R.baseQueue,queue:R.queue,next:null},_p===null?L.memoizedState=_p=e:_p=_p.next=e}return _p}function cm(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function lm(e){var t=Sp;return Sp+=1,Cp===null&&(Cp=[]),e=tf(Cp,e,t),t=L,(_p===null?t.memoizedState:_p.next)===null&&(t=t.alternate,E.H=t===null||t.memoizedState===null?gg:_g),e}function um(e){if(typeof e==`object`&&e){if(typeof e.then==`function`)return lm(e);if(e.$$typeof===ye)return;if(e.$$typeof===le)return ed(e)}throw Error(s(438,String(e)))}function dm(e){var t=null,n=L.updateQueue;if(n!==null&&(t=n.memoCache),t==null){var r=L.alternate;r!==null&&(r=r.updateQueue)!==null&&(r=r.memoCache)!=null&&(t={data:r.data.map(function(e){return e.slice()}),index:0})}if(t??={data:[],index:0},n===null&&(n=cm(),L.updateQueue=n),n.memoCache=t,(n=t.data[t.index])===void 0)for(n=t.data[t.index]=Array(e),r=0;r<e;r++)n[r]=_e;return t.index++,n}function fm(e,t){return typeof t==`function`?t(e):t}function pm(e){return mm(sm(),R,e)}function mm(e,t,n){var r=e.queue;if(r===null)throw Error(s(311));r.lastRenderedReducer=n;var i=e.baseQueue,a=r.pending;if(a!==null){if(i!==null){var o=i.next;i.next=a.next,a.next=o}t.baseQueue=i=a,r.pending=null}if(a=e.baseState,i===null)e.memoizedState=a;else{t=i.next;var c=o=null,l=null,u=t,d=!1;do{var f=u.lane&-536870913;if(f===u.lane?(gp&f)===f:(K&f)===f){var p=u.revertLane;if(p===0)l!==null&&(l=l.next={lane:0,revertLane:0,gesture:null,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null}),f===pd&&(d=!0);else if((gp&p)===p){u=u.next,p===pd&&(d=!0);continue}else f={lane:0,revertLane:u.revertLane,gesture:null,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null},l===null?(c=l=f,o=a):l=l.next=f,L.lanes|=p,a2|=p;f=u.action,bp&&n(a,f),a=u.hasEagerState?u.eagerState:n(a,f)}else p={lane:f,revertLane:u.revertLane,gesture:u.gesture,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null},l===null?(c=l=p,o=a):l=l.next=p,L.lanes|=f,a2|=f;u=u.next}while(u!==null&&u!==t);if(l===null?o=a:l.next=c,!_s(a,e.memoizedState)&&(s_=!0,d&&(n=md)!==null))throw n;e.memoizedState=a,e.baseState=o,e.baseQueue=l,r.lastRenderedState=a}return i===null&&(r.lanes=0),[e.memoizedState,r.dispatch]}function hm(e){var t=sm(),n=t.queue;if(n===null)throw Error(s(311));n.lastRenderedReducer=e;var r=n.dispatch,i=n.pending,a=t.memoizedState;if(i!==null){n.pending=null;var o=i=i.next;do a=e(a,o.action),o=o.next;while(o!==i);_s(a,t.memoizedState)||(s_=!0),t.memoizedState=a,t.baseQueue===null&&(t.baseState=a),n.lastRenderedState=a}return[a,r]}function gm(e,t,n){var r=L,i=sm(),a=I;if(a){if(n===void 0)throw Error(s(407));n=n()}else n=t();var o=!_s((R||i).memoizedState,n);if(o&&(i.memoizedState=n,s_=!0),i=i.queue,mh(ym.bind(null,r,i,e),[e]),e=i.getSnapshot!==t||o||_p!==null&&!!(_p.memoizedState.tag&1),lh(e?9:8,{destroy:void 0},vm.bind(null,r,i,n,t),null),e){if(r.flags|=2048,W===null)throw Error(s(349));a||gp&127||_m(r,t,n)}return n}function _m(e,t,n){e.flags|=16384,e={getSnapshot:t,value:n},(t=L.updateQueue)===null?(t=cm(),L.updateQueue=t,t.stores=[e]):(n=t.stores)===null?t.stores=[e]:n.push(e)}function vm(e,t,n,r){t.value=n,t.getSnapshot=r,bm(t)&&xm(e)}function ym(e,t,n){return n(function(){bm(t)&&xm(e)})}function bm(e){var t=e.getSnapshot;e=e.value;try{var n=t();return!_s(e,n)}catch{return!0}}function xm(e){var t=rl(e,2);t!==null&&a4(t,e,2)}function Sm(e){var t=om();if(typeof e==`function`){var n=e;if(e=n(),bp){on(!0);try{n()}finally{on(!1)}}}return t.memoizedState=t.baseState=e,t.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:fm,lastRenderedState:e},t}function Cm(e,t,n,r){return e.baseState=n,mm(e,R,typeof r==`function`?r:fm)}function wm(e,t,n,r,i){if(fg(e))throw Error(s(485));if((e=t.action)!==null){var a={payload:i,action:e,next:null,isTransition:!0,status:`pending`,value:null,reason:null,listeners:[],then:function(e){a.listeners.push(e)}};E.T===null?a.isTransition=!1:n(!0),r(a),(n=t.pending)===null?(a.next=t.pending=a,Tm(t,a)):(a.next=n.next,t.pending=n.next=a)}}function Tm(e,t){var n=t.action,r=t.payload,i=e.state;if(t.isTransition){var a=E.T,o={};o.types=a===null?null:a.types,E.T=o;try{var s=n(i,r),c=E.S;c!==null&&c(o,s),Em(e,t,s)}catch(n){th(e,t,n)}finally{a!==null&&o.types!==null&&(a.types=o.types),E.T=a}}else try{a=n(i,r),Em(e,t,a)}catch(n){th(e,t,n)}}function Em(e,t,n){typeof n==`object`&&n&&typeof n.then==`function`?n.then(function(n){eh(e,t,n)},function(n){return th(e,t,n)}):eh(e,t,n)}function eh(e,t,n){t.status=`fulfilled`,t.value=n,nh(t),e.state=n,(t=e.pending)!==null&&((n=t.next)===t?e.pending=null:(n=n.next,t.next=n,Tm(e,n)))}function th(e,t,n){var r=e.pending;if(e.pending=null,r!==null){r=r.next;do t.status=`rejected`,t.reason=n,nh(t),t=t.next;while(t!==r)}e.action=null}function nh(e){e=e.listeners;for(var t=0;t<e.length;t++)(0,e[t])()}function rh(e,t){return t}function ih(e,t){if(I){var n=W.formState;if(n!==null){e:{var r=L;if(I){if(F){t:{for(var i=F,a=cu;i.nodeType!==8;)if(!a||(i=rx(i.nextSibling))===null){i=null;break t}a=i.data,i=a===`F!`||a===`F`?i:null}if(i){F=rx(i.nextSibling),r=i.data===`F!`;break e}}uu(r)}r=!1}r&&(t=n[0])}}return n=om(),n.memoizedState=n.baseState=t,r={pending:null,lanes:0,dispatch:null,lastRenderedReducer:rh,lastRenderedState:t},n.queue=r,n=lg.bind(null,L,r),r.dispatch=n,r=Sm(!1),a=dg.bind(null,L,!1,r.queue),r=om(),i={state:t,dispatch:null,action:e,pending:null},r.queue=i,n=wm.bind(null,L,i,a,n),i.dispatch=n,r.memoizedState=e,[t,n,!1]}function ah(e){return oh(sm(),R,e)}function oh(e,t,n){if(t=mm(e,t,rh)[0],e=pm(fm)[0],typeof t==`object`&&t&&typeof t.then==`function`)try{var r=lm(t)}catch(e){throw e===Cd?Td:e}else r=t;t=sm();var i=t.queue,a=i.dispatch;return n!==t.memoizedState&&(L.flags|=2048,lh(9,{destroy:void 0},sh.bind(null,i,n),null)),[r,a,e]}function sh(e,t){e.action=t}function ch(e){var t=sm(),n=R;if(n!==null)return oh(t,n,e);sm(),t=t.memoizedState,n=sm();var r=n.queue.dispatch;return n.memoizedState=e,[t,r,!1]}function lh(e,t,n,r){return e={tag:e,create:n,deps:r,inst:t,next:null},(t=L.updateQueue)===null&&(t=cm(),L.updateQueue=t),(n=t.lastEffect)===null?t.lastEffect=e.next=e:(r=n.next,n.next=e,e.next=r,t.lastEffect=e),e}function uh(){return sm().memoizedState}function dh(e,t,n,r){var i=om();L.flags|=e,i.memoizedState=lh(1|t,{destroy:void 0},n,r===void 0?null:r)}function fh(e,t,n,r){var i=sm();r=r===void 0?null:r;var a=i.memoizedState.inst;R!==null&&r!==null&&Tp(r,R.memoizedState.deps)?i.memoizedState=lh(t,a,n,r):(L.flags|=e,i.memoizedState=lh(1|t,a,n,r))}function ph(e,t){dh(8390656,8,e,t)}function mh(e,t){fh(2048,8,e,t)}function hh(e){L.flags|=4;var t=L.updateQueue;if(t===null)t=cm(),L.updateQueue=t,t.events=[e];else{var n=t.events;n===null?t.events=[e]:n.push(e)}}function gh(e){var t=sm().memoizedState;return hh({ref:t,nextImpl:e}),function(){if(U&2)throw Error(s(440));return t.impl.apply(void 0,arguments)}}function _h(e,t){return fh(4,2,e,t)}function vh(e,t){return fh(4,4,e,t)}function yh(e,t){if(typeof t==`function`){e=e();var n=t(e);return function(){typeof n==`function`?n():t(null)}}if(t!=null)return e=e(),t.current=e,function(){t.current=null}}function bh(e,t,n){n=n==null?null:n.concat([e]),fh(4,4,yh.bind(null,t,e),n)}function xh(){}function Sh(e,t){var n=sm();t=t===void 0?null:t;var r=n.memoizedState;return t!==null&&Tp(t,r[1])?r[0]:(n.memoizedState=[e,t],e)}function Ch(e,t){var n=sm();t=t===void 0?null:t;var r=n.memoizedState;if(t!==null&&Tp(t,r[1]))return r[0];if(r=e(),bp){on(!0);try{e()}finally{on(!1)}}return n.memoizedState=[r,t],r}function wh(e,t,n){return n===void 0||gp&0x40000000&&!(K&261930)?e.memoizedState=t:(e.memoizedState=n,e=r4(),L.lanes|=e,a2|=e,n)}function Th(e,t,n,r){return _s(n,t)?n:ep.current===null?!(gp&106)||gp&0x40000000&&!(K&261930)?(s_=!0,e.memoizedState=n):(e=r4(),L.lanes|=e,a2|=e,t):(e=wh(e,n,r),_s(e,t)||(s_=!0),e)}function Eh(e,t,n,r,i){var a=D.p;D.p=a!==0&&8>a?a:8;var o=E.T,s={};s.types=o===null?null:o.types,E.T=s,dg(e,!1,t,n);try{var c=i(),l=E.S;l!==null&&l(s,c),typeof c==`object`&&c&&typeof c.then==`function`?ug(e,t,_d(c,r),n4(e)):ug(e,t,r,n4(e))}catch(n){ug(e,t,{then:function(){},status:`rejected`,reason:n},n4())}finally{D.p=a,o!==null&&s.types!==null&&(o.types=s.types),E.T=o}}function eg(){}function tg(e,t,n,r){if(e.tag!==5)throw Error(s(476));Eh(e,ng(e).queue,t,we,n===null?eg:function(){return rg(e),n(r)})}function ng(e){var t=e.memoizedState;if(t!==null)return t;t={memoizedState:we,baseState:we,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:fm,lastRenderedState:we},next:null};var n={};return t.next={memoizedState:n,baseState:n,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:fm,lastRenderedState:n},next:null},e.memoizedState=t,(e=e.alternate)!==null&&(e.memoizedState=t),t}function rg(e){var t=ng(e);t.next===null&&(t=e.alternate.memoizedState),ug(e,t.next.queue,{},n4())}function ig(){return ed(_5)}function ag(){return sm().memoizedState}function og(){return sm().memoizedState}function sg(e){for(var t=e.return;t!==null;){switch(t.tag){case 24:case 3:var n=n4();e=vf(n);var r=yf(t,e,n);r!==null&&(a4(r,t,n),bf(r,t,n)),t={cache:sd()},e.payload=t;return}t=t.return}}function cg(e,t,n){var r=n4();n={lane:r,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null},fg(e)?pg(t,n):(n=nl(e,t,n,r))!==null&&(a4(n,e,r),mg(n,t,r))}function lg(e,t,n){ug(e,t,n,n4())}function ug(e,t,n,r){var i={lane:r,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null};if(fg(e))pg(t,i);else{var a=e.alternate;if(e.lanes===0&&(a===null||a.lanes===0)&&(a=t.lastRenderedReducer)!==null)try{var o=t.lastRenderedState,s=a(o,n);if(i.hasEagerState=!0,i.eagerState=s,_s(s,o))return tl(e,t,i,0),W===null&&el(),!1}catch{}if((n=nl(e,t,i,r))!==null)return a4(n,e,r),mg(n,t,r),!0}return!1}function dg(e,t,n,r){if(r={lane:2,revertLane:n6(),gesture:null,action:r,hasEagerState:!1,eagerState:null,next:null},fg(e)){if(t)throw Error(s(479))}else(t=nl(e,n,r,2))!==null&&a4(t,e,2)}function fg(e){var t=e.alternate;return e===L||t!==null&&t===L}function pg(e,t){yp=vp=!0;var n=e.pending;n===null?t.next=t:(t.next=n.next,n.next=t),e.pending=t}function mg(e,t,n){if(n&4194048){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,A(e,n)}}var hg={readContext:ed,use:um,useCallback:z,useContext:z,useEffect:z,useImperativeHandle:z,useLayoutEffect:z,useInsertionEffect:z,useMemo:z,useReducer:z,useRef:z,useState:z,useDebugValue:z,useDeferredValue:z,useTransition:z,useSyncExternalStore:z,useId:z,useHostTransitionStatus:z,useFormState:z,useActionState:z,useOptimistic:z,useMemoCache:z,useCacheRefresh:z,useEffectEvent:z},gg={readContext:ed,use:um,useCallback:function(e,t){return om().memoizedState=[e,t===void 0?null:t],e},useContext:ed,useEffect:ph,useImperativeHandle:function(e,t,n){n=n==null?null:n.concat([e]),dh(4194308,4,yh.bind(null,t,e),n)},useLayoutEffect:function(e,t){return dh(4194308,4,e,t)},useInsertionEffect:function(e,t){dh(4,2,e,t)},useMemo:function(e,t){var n=om();t=t===void 0?null:t;var r=e();if(bp){on(!0);try{e()}finally{on(!1)}}return n.memoizedState=[r,t],r},useReducer:function(e,t,n){var r=om();if(n!==void 0){var i=n(t);if(bp){on(!0);try{n(t)}finally{on(!1)}}}else i=t;return r.memoizedState=r.baseState=i,e={pending:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:i},r.queue=e,e=e.dispatch=cg.bind(null,L,e),[r.memoizedState,e]},useRef:function(e){var t=om();return e={current:e},t.memoizedState=e},useState:function(e){e=Sm(e);var t=e.queue,n=lg.bind(null,L,t);return t.dispatch=n,[e.memoizedState,n]},useDebugValue:xh,useDeferredValue:function(e,t){return wh(om(),e,t)},useTransition:function(){var e=Sm(!1);return e=Eh.bind(null,L,e.queue,!0,!1),om().memoizedState=e,[!1,e]},useSyncExternalStore:function(e,t,n){var r=L,i=om();if(I){if(n===void 0)throw Error(s(407));n=n()}else{if(n=t(),W===null)throw Error(s(349));K&127||_m(r,t,n)}i.memoizedState=n;var a={value:n,getSnapshot:t};return i.queue=a,ph(ym.bind(null,r,a,e),[e]),r.flags|=2048,lh(9,{destroy:void 0},vm.bind(null,r,a,n,t),null),n},useId:function(){var e=om(),t=W.identifierPrefix;if(I){var n=eu,r=El;n=(r&~(1<<32-sn(r)-1)).toString(32)+n,t=`_`+t+`R_`+n,n=xp++,0<n&&(t+=`H`+n.toString(32)),t+=`_`}else n=wp++,t=`_`+t+`r_`+n.toString(32)+`_`;return e.memoizedState=t},useHostTransitionStatus:ig,useFormState:ih,useActionState:ih,useOptimistic:function(e){var t=om();t.memoizedState=t.baseState=e;var n={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return t.queue=n,t=dg.bind(null,L,!0,n),n.dispatch=t,[e,t]},useMemoCache:dm,useCacheRefresh:function(){return om().memoizedState=sg.bind(null,L)},useEffectEvent:function(e){var t=om(),n={impl:e};return t.memoizedState=n,function(){if(U&2)throw Error(s(440));return n.impl.apply(void 0,arguments)}}},_g={readContext:ed,use:um,useCallback:Sh,useContext:ed,useEffect:mh,useImperativeHandle:bh,useInsertionEffect:_h,useLayoutEffect:vh,useMemo:Ch,useReducer:pm,useRef:uh,useState:function(){return pm(fm)},useDebugValue:xh,useDeferredValue:function(e,t){return Th(sm(),R.memoizedState,e,t)},useTransition:function(){var e=pm(fm)[0],t=sm().memoizedState;return[typeof e==`boolean`?e:lm(e),t]},useSyncExternalStore:gm,useId:ag,useHostTransitionStatus:ig,useFormState:ah,useActionState:ah,useOptimistic:function(e,t){return Cm(sm(),R,e,t)},useMemoCache:dm,useCacheRefresh:og,useEffectEvent:gh},vg={readContext:ed,use:um,useCallback:Sh,useContext:ed,useEffect:mh,useImperativeHandle:bh,useInsertionEffect:_h,useLayoutEffect:vh,useMemo:Ch,useReducer:hm,useRef:uh,useState:function(){return hm(fm)},useDebugValue:xh,useDeferredValue:function(e,t){var n=sm();return R===null?wh(n,e,t):Th(n,R.memoizedState,e,t)},useTransition:function(){var e=hm(fm)[0],t=sm().memoizedState;return[typeof e==`boolean`?e:lm(e),t]},useSyncExternalStore:gm,useId:ag,useHostTransitionStatus:ig,useFormState:ch,useActionState:ch,useOptimistic:function(e,t){var n=sm();return R===null?(n.baseState=e,[e,n.queue.dispatch]):Cm(n,R,e,t)},useMemoCache:dm,useCacheRefresh:og,useEffectEvent:gh};function yg(e,t,n,r){t=e.memoizedState,n=n(r,t),n=n==null?t:C({},t,n),e.memoizedState=n,e.lanes===0&&(e.updateQueue.baseState=n)}var bg={enqueueSetState:function(e,t,n){e=e._reactInternals;var r=n4(),i=vf(r);i.payload=t,n!=null&&(i.callback=n),(t=yf(e,i,r))!==null&&(a4(t,e,r),bf(t,e,r))},enqueueReplaceState:function(e,t,n){e=e._reactInternals;var r=n4(),i=vf(r);i.tag=1,i.payload=t,n!=null&&(i.callback=n),(t=yf(e,i,r))!==null&&(a4(t,e,r),bf(t,e,r))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var n=n4(),r=vf(n);r.tag=2,t!=null&&(r.callback=t),(t=yf(e,r,n))!==null&&(a4(t,e,n),bf(t,e,n))}};function xg(e,t,n,r,i,a,o){return typeof(e=e.stateNode).shouldComponentUpdate==`function`?e.shouldComponentUpdate(r,a,o):t.prototype&&t.prototype.isPureReactComponent?!vs(n,r)||!vs(i,a):!0}function Sg(e,t,n,r){e=t.state,typeof t.componentWillReceiveProps==`function`&&t.componentWillReceiveProps(n,r),typeof t.UNSAFE_componentWillReceiveProps==`function`&&t.UNSAFE_componentWillReceiveProps(n,r),t.state!==e&&bg.enqueueReplaceState(t,t.state,null)}function Cg(e,t){var n=t;if(`ref`in t)for(var r in n={},t)r!==`ref`&&(n[r]=t[r]);if(e=e.defaultProps)for(var i in n===t&&(n=C({},n)),e)n[i]===void 0&&(n[i]=e[i]);return n}function wg(e){Cc(e)}function Tg(e){console.error(e)}function Eg(e){Cc(e)}function e_(e,t){try{(0,e.onUncaughtError)(t.value,{componentStack:t.stack})}catch(e){setTimeout(function(){throw e})}}function t_(e,t,n){try{(0,e.onCaughtError)(n.value,{componentStack:n.stack,errorBoundary:t.tag===1?t.stateNode:null})}catch(e){setTimeout(function(){throw e})}}function n_(e,t,n){return n=vf(n),n.tag=3,n.payload={element:null},n.callback=function(){e_(e,t)},n}function r_(e){return e=vf(e),e.tag=3,e}function i_(e,t,n,r){var i=n.type.getDerivedStateFromError;if(typeof i==`function`){var a=r.value;e.payload=function(){return i(a)},e.callback=function(){t_(t,n,r)}}var o=n.stateNode;o!==null&&typeof o.componentDidCatch==`function`&&(e.callback=function(){t_(t,n,r),typeof i!=`function`&&(_2===null?_2=new Set([this]):_2.add(this));var e=r.stack;this.componentDidCatch(r.value,{componentStack:e===null?``:e})})}function a_(e,t,n,r,i){if(n.flags|=32768,typeof r==`object`&&r&&typeof r.then==`function`){if((t=n.alternate)!==null&&wu(t,n,i,!0),(n=ap.current)!==null){switch(n.tag){case 31:case 13:case 19:return op===null?_4():n.alternate===null&&J===0&&(J=3),n.flags&=-257,n.flags|=65536,n.lanes=i,r===Ed?n.flags|=16384:((t=n.updateQueue)===null?n.updateQueue=new Set([r]):t.add(r),d3(e,r,i)),!1;case 22:return n.flags|=65536,r===Ed?n.flags|=16384:((t=n.updateQueue)===null?(t={transitions:null,markerInstances:null,retryQueue:new Set([r])},n.updateQueue=t):(n=t.retryQueue)===null?t.retryQueue=new Set([r]):n.add(r),d3(e,r,i)),!1}throw Error(s(435,n.tag))}return d3(e,r,i),_4(),!1}if(I)return(t=ap.current)===null?(r!==lu&&(t=Error(s(423),{cause:r}),gu(vl(t,n))),e=e.current.alternate,e.flags|=65536,i&=-i,e.lanes|=i,r=vl(r,n),i=n_(e.stateNode,r,i),xf(e,i),J!==4&&(J=2)):(!(t.flags&65536)&&(t.flags|=256),t.flags|=65536,t.lanes=i,r!==lu&&(e=Error(s(422),{cause:r}),gu(vl(e,n)))),!1;var a=Error(s(520),{cause:r});if(a=vl(a,n),u2===null?u2=[a]:u2.push(a),J!==4&&(J=2),t===null)return!0;r=vl(r,n),n=t;do{switch(n.tag){case 3:return n.flags|=65536,e=i&-i,n.lanes|=e,e=n_(n.stateNode,r,e),xf(n,e),!1;case 1:if(t=n.type,a=n.stateNode,!(n.flags&128)&&(typeof t.getDerivedStateFromError==`function`||a!==null&&typeof a.componentDidCatch==`function`&&(_2===null||!_2.has(a))))return n.flags|=65536,i&=-i,n.lanes|=i,i=r_(i),i_(i,e,n,r),xf(n,i),!1;break;case 22:if(n.memoizedState!==null)return n.flags|=65536,!1}n=n.return}while(n!==null);return!1}var o_=Error(s(461)),s_=!1;function c_(e,t,n,r){t.child=e===null?mf(t,null,n,r):pf(t,e.child,n,r)}function l_(e,t,n,r,i){n=n.render;var a=t.ref;if(`ref`in r){var o={};for(var s in r)s!==`ref`&&(o[s]=r[s])}else o=r;return Eu(t),r=Ep(e,t,n,o,a,i),s=rm(),e!==null&&!s_?(im(e,t,i),u1(e,t,i)):(I&&s&&ru(t),t.flags|=1,c_(e,t,r,i),t.child)}function u_(e,t,n,r,i){if(e===null){var a=n.type;return typeof a==`function`&&!ll(a)&&a.defaultProps===void 0&&n.compare===null?(t.tag=15,t.type=a,d_(e,t,a,r,i)):(e=fl(n.type,null,r,t,t.mode,i),e.ref=t.ref,e.return=t,t.child=e)}if(a=e.child,!d1(e,i)){var o=a.memoizedProps;if(n=n.compare,n=n===null?vs:n,n(o,r)&&e.ref===t.ref)return u1(e,t,i)}return t.flags|=1,e=ul(a,r),e.ref=t.ref,e.return=t,t.child=e}function d_(e,t,n,r,i){if(e!==null){var a=e.memoizedProps;if(vs(a,r)&&e.ref===t.ref){if(s_=!1,t.pendingProps=r=a,d1(e,i))e.flags&131072&&(s_=!0);else return t.lanes=e.lanes,u1(e,t,i)}}return y_(e,t,n,r,i)}function f_(e,t,n,r){var i=r.children,a=e===null?null:e.memoizedState;if(e===null&&t.stateNode===null&&(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),r.mode===`hidden`){if(t.flags&128){if(a=a===null?n:a.baseLanes|n,e!==null){for(r=t.child=e.child,i=0;r!==null;)i=i|r.lanes|r.childLanes,r=r.sibling;r=i&~a}else r=0,t.child=null;return m_(e,t,a,n,r)}if(n&536870912)t.memoizedState={baseLanes:0,cachePool:null},e!==null&&xd(t,a===null?null:a.cachePool),a===null?rp():np(t,a),lp(t);else return r=t.lanes=536870912,m_(e,t,a===null?n:a.baseLanes|n,n,r)}else a===null?(e!==null&&xd(t,null),rp(),up()):(xd(t,a.cachePool),np(t,a),up(),t.memoizedState=null);return c_(e,t,i,n),t.child}function p_(e,t){return e!==null&&e.tag===22||t.stateNode!==null||(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),t.sibling}function m_(e,t,n,r,i){var a=bd();return a=a===null?null:{parent:od._currentValue,pool:a},t.memoizedState={baseLanes:n,cachePool:a},e!==null&&xd(t,null),rp(),lp(t),e!==null&&wu(e,t,r,!0),t.childLanes=i,null}function h_(e,t){return t=t1({mode:t.mode,children:t.children},e.mode),t.ref=e.ref,e.child=t,t.return=e,t}function g_(e,t,n){return pf(t,e.child,null,n),e=h_(t,t.pendingProps),e.flags|=2,dp(t),t.memoizedState=null,e}function __(e,t,n){var r=t.pendingProps,i=!!(t.flags&128);if(t.flags&=-129,e===null){if(I){if(r.mode===`hidden`)return e=h_(t,r),t.lanes=536870912,e.memoizedState={baseLanes:0,cachePool:null},p_(null,e);if(cp(t),(e=F)?(e=E8(e,cu),(e=e!==null&&e.data===`&`?e:null)!==null&&(t.memoizedState={dehydrated:e,treeContext:Tl===null?null:{id:El,overflow:eu},retryLane:536870912,hydrationErrors:null},n=hl(e),n.return=t,t.child=n,ou=t,F=null)):e=null,e===null)throw uu(t);return t.lanes=536870912,null}return h_(t,r)}var a=e.memoizedState;if(a!==null){var o=a.dehydrated;if(cp(t),i){if(t.flags&256)t.flags&=-257,t=g_(e,t,n);else if(t.memoizedState!==null)t.child=e.child,t.flags|=128,t=null;else throw Error(s(558))}else if(s_||wu(e,t,n,!1),i=(n&e.childLanes)!==0,s_||i){if(ep.current===null){if((r=W)!==null&&(o=Cn(r,n))!==0&&o!==a.retryLane)throw a.retryLane=o,rl(e,o),a4(r,e,o),o_;_4()}t=g_(e,t,n)}else e=a.treeContext,F=rx(o.nextSibling),ou=t,I=!0,su=null,cu=!1,e!==null&&au(t,e),t=h_(t,r),t.flags|=0x8001000;return t}return e=ul(e.child,{mode:r.mode,children:r.children}),e.ref=t.ref,t.child=e,e.return=t,e}function v_(e,t){var n=t.ref;if(n===null)e!==null&&e.ref!==null&&(t.flags|=4194816);else{if(typeof n!=`function`&&typeof n!=`object`)throw Error(s(284));(e===null||e.ref!==n)&&(t.flags|=4194816)}}function y_(e,t,n,r,i){return Eu(t),n=Ep(e,t,n,r,void 0,i),r=rm(),e!==null&&!s_?(im(e,t,i),u1(e,t,i)):(I&&r&&ru(t),t.flags|=1,c_(e,t,n,i),t.child)}function b_(e,t,n,r,i,a){return Eu(t),t.updateQueue=null,n=tm(t,r,n,i),em(e),r=rm(),e!==null&&!s_?(im(e,t,a),u1(e,t,a)):(I&&r&&ru(t),t.flags|=1,c_(e,t,n,a),t.child)}function x_(e,t,n,r,i){if(Eu(t),t.stateNode===null){var a=ol,o=n.contextType;typeof o==`object`&&o&&(a=ed(o)),a=new n(r,a),t.memoizedState=a.state!==null&&a.state!==void 0?a.state:null,a.updater=bg,t.stateNode=a,a._reactInternals=t,a=t.stateNode,a.props=r,a.state=t.memoizedState,a.refs={},gf(t),o=n.contextType,a.context=typeof o==`object`&&o?ed(o):ol,a.state=t.memoizedState,typeof(o=n.getDerivedStateFromProps)==`function`&&(yg(t,n,o,r),a.state=t.memoizedState),typeof n.getDerivedStateFromProps==`function`||typeof a.getSnapshotBeforeUpdate==`function`||typeof a.UNSAFE_componentWillMount!=`function`&&typeof a.componentWillMount!=`function`||(o=a.state,typeof a.componentWillMount==`function`&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount==`function`&&a.UNSAFE_componentWillMount(),o!==a.state&&bg.enqueueReplaceState(a,a.state,null),wf(t,r,a,i),Cf(),a.state=t.memoizedState),typeof a.componentDidMount==`function`&&(t.flags|=4194308),r=!0}else if(e===null){a=t.stateNode;var s=t.memoizedProps,c=Cg(n,s);a.props=c;var l=a.context,u=n.contextType;o=ol,typeof u==`object`&&u&&(o=ed(u));var d=n.getDerivedStateFromProps;u=typeof d==`function`||typeof a.getSnapshotBeforeUpdate==`function`,s=t.pendingProps!==s,u||typeof a.UNSAFE_componentWillReceiveProps!=`function`&&typeof a.componentWillReceiveProps!=`function`||(s||l!==o)&&Sg(t,a,r,o),hf=!1;var f=t.memoizedState;a.state=f,wf(t,r,a,i),Cf(),l=t.memoizedState,s||f!==l||hf?(typeof d==`function`&&(yg(t,n,d,r),l=t.memoizedState),(c=hf||xg(t,n,c,r,f,l,o))?(u||typeof a.UNSAFE_componentWillMount!=`function`&&typeof a.componentWillMount!=`function`||(typeof a.componentWillMount==`function`&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount==`function`&&a.UNSAFE_componentWillMount()),typeof a.componentDidMount==`function`&&(t.flags|=4194308)):(typeof a.componentDidMount==`function`&&(t.flags|=4194308),t.memoizedProps=r,t.memoizedState=l),a.props=r,a.state=l,a.context=o,r=c):(typeof a.componentDidMount==`function`&&(t.flags|=4194308),r=!1)}else{a=t.stateNode,_f(e,t),o=t.memoizedProps,u=Cg(n,o),a.props=u,d=t.pendingProps,f=a.context,l=n.contextType,c=ol,typeof l==`object`&&l&&(c=ed(l)),s=n.getDerivedStateFromProps,(l=typeof s==`function`||typeof a.getSnapshotBeforeUpdate==`function`)||typeof a.UNSAFE_componentWillReceiveProps!=`function`&&typeof a.componentWillReceiveProps!=`function`||(o!==d||f!==c)&&Sg(t,a,r,c),hf=!1,f=t.memoizedState,a.state=f,wf(t,r,a,i),Cf();var p=t.memoizedState;o!==d||f!==p||hf||e!==null&&e.dependencies!==null&&Tu(e.dependencies)?(typeof s==`function`&&(yg(t,n,s,r),p=t.memoizedState),(u=hf||xg(t,n,u,r,f,p,c)||e!==null&&e.dependencies!==null&&Tu(e.dependencies))?(l||typeof a.UNSAFE_componentWillUpdate!=`function`&&typeof a.componentWillUpdate!=`function`||(typeof a.componentWillUpdate==`function`&&a.componentWillUpdate(r,p,c),typeof a.UNSAFE_componentWillUpdate==`function`&&a.UNSAFE_componentWillUpdate(r,p,c)),typeof a.componentDidUpdate==`function`&&(t.flags|=4),typeof a.getSnapshotBeforeUpdate==`function`&&(t.flags|=1024)):(typeof a.componentDidUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof a.getSnapshotBeforeUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),t.memoizedProps=r,t.memoizedState=p),a.props=r,a.state=p,a.context=c,r=u):(typeof a.componentDidUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof a.getSnapshotBeforeUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),r=!1)}return a=r,v_(e,t),r=!!(t.flags&128),a||r?(a=t.stateNode,n=r&&typeof n.getDerivedStateFromError!=`function`?null:a.render(),t.flags|=1,e!==null&&r?(t.child=pf(t,e.child,null,i),t.child=pf(t,null,n,i)):c_(e,t,n,i),t.memoizedState=a.state,e=t.child):e=u1(e,t,i),e}function S_(e,t,n,r){return mu(),t.flags|=256,c_(e,t,n,r),t.child}var C_={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function w_(e){return{baseLanes:e,cachePool:Sd()}}function T_(e,t,n){return e=e===null?0:e.childLanes&~n,t&&(e|=c2),e}function E_(e,t,n){var r=t.pendingProps,i=!1,a=!!(t.flags&128),o;if((o=a)||(o=e!==null&&e.memoizedState===null?!1:!!(fp.current&2)),o&&(i=!0,t.flags&=-129),o=!!(t.flags&32),t.flags&=-33,e===null){if(I){if(i?sp(t):up(),(e=F)?(e=E8(e,cu),(e=e!==null&&e.data!==`&`?e:null)!==null&&(t.memoizedState={dehydrated:e,treeContext:Tl===null?null:{id:El,overflow:eu},retryLane:536870912,hydrationErrors:null},n=hl(e),n.return=t,t.child=n,ou=t,F=null)):e=null,e===null)throw uu(t);return t.lanes=tx(e)?32:536870912,null}return a=r.children,r=r.fallback,i?(up(),i=t.mode,a=t1({mode:`hidden`,children:a},i),r=pl(r,i,n,null),a.return=t,r.return=t,a.sibling=r,t.child=a,r=t.child,r.memoizedState=w_(n),r.childLanes=T_(e,o,n),t.memoizedState=C_,p_(null,r)):(sp(t),e1(t,a))}var s=e.memoizedState;if(s!==null){var c=s.dehydrated;if(c!==null)return r1(e,t,a,o,r,c,s,n)}return i?(up(),i=r.fallback,a=t.mode,s=e.child,c=s.sibling,r=ul(s,{mode:`hidden`,children:r.children}),r.subtreeFlags=s.subtreeFlags&0x47f00000,c===null?(i=pl(i,a,n,null),i.flags|=2):i=ul(c,i),i.return=t,r.return=t,r.sibling=i,t.child=r,p_(null,r),r=t.child,(i=e.child.memoizedState)===null?i=w_(n):((a=i.cachePool)===null?a=Sd():(s=od._currentValue,a=a.parent===s?a:{parent:s,pool:s}),i={baseLanes:i.baseLanes|n,cachePool:a}),r.memoizedState=i,r.childLanes=T_(e,o,n),t.memoizedState=C_,p_(e.child,r)):(sp(t),n=e.child,e=n.sibling,n=ul(n,{mode:`visible`,children:r.children}),n.return=t,n.sibling=null,e!==null&&((o=t.deletions)===null?(t.deletions=[e],t.flags|=16):o.push(e)),t.child=n,t.memoizedState=null,n)}function e1(e,t){return t=t1({mode:`visible`,children:t},e.mode),t.return=e,e.child=t}function t1(e,t){return e=cl(22,e,null,t),e.lanes=0,e}function n1(e,t,n){return pf(t,e.child,null,n),e=e1(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function r1(e,t,n,r,i,a,o,c){if(n)return t.flags&256?(sp(t),t.flags&=-257,n1(e,t,c)):t.memoizedState===null?(up(),a=i.fallback,o=t.mode,i=t1({mode:`visible`,children:i.children},o),a=pl(a,o,c,null),a.flags|=2,i.return=t,a.return=t,i.sibling=a,t.child=i,pf(t,e.child,null,c),i=t.child,i.memoizedState=w_(c),i.childLanes=T_(e,r,c),t.memoizedState=C_,p_(null,i)):(up(),t.child=e.child,t.flags|=128,null);if(sp(t),tx(a)){if(r=a.nextSibling&&a.nextSibling.dataset)var l=r.dgst;return(r=l)!==``&&(i=Error(s(419)),i.stack=``,i.digest=r,gu({value:i,source:null,stack:null})),n1(e,t,c)}if(s_||wu(e,t,c,!1),r=(c&e.childLanes)!==0,s_||r){if(ep.current!==null)return n1(e,t,c);if((r=W)!==null&&(i=Cn(r,c))!==0&&i!==o.retryLane)throw o.retryLane=i,rl(e,i),a4(r,e,i),o_;return ex(a)||_4(),n1(e,t,c)}return ex(a)?(t.flags|=192,t.child=e.child,null):(e=o.treeContext,F=rx(a.nextSibling),ou=t,I=!0,su=null,cu=!1,e!==null&&au(t,e),t=e1(t,i.children),t.flags|=0x8001000,t)}function i1(e,t,n){e.lanes|=t;var r=e.alternate;r!==null&&(r.lanes|=t),Su(e.return,t,n)}function a1(e){for(var t=null;e!==null;){var n=e.alternate;n!==null&&hp(n)===null&&(t=e),e=e.sibling}return t}function o1(e,t,n,r,i,a){var o=e.memoizedState;o===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:r,tail:n,tailMode:i,treeForkCount:a}:(o.isBackwards=t,o.rendering=null,o.renderingStartTime=0,o.last=r,o.tail=n,o.tailMode=i,o.treeForkCount=a)}function s1(e){var t=e.child;for(e.child=null;t!==null;){var n=t.sibling;t.sibling=e.child,e.child=t,t=n}}function c1(e,t,n){var r=t.pendingProps,i=r.revealOrder,a=r.tail;r=r.children;var o=fp.current;if(t.flags&128)return pp(t,o),null;var s=!!(o&2);if(s?(o=o&1|2,t.flags|=128):o&=1,pp(t,o),i===`backwards`&&e!==null?(s1(e),c_(e,t,r,n),s1(e)):c_(e,t,r,n),r=I?Sl:0,!s&&e!==null&&e.flags&128)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&i1(e,n,t);else if(e.tag===19)i1(e,n,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}switch(i){case`backwards`:(n=a1(t.child))===null?(i=t.child,t.child=null):(i=n.sibling,n.sibling=null,s1(t)),o1(t,!0,i,null,a,r);break;case`unstable_legacy-backwards`:for(n=null,i=t.child,t.child=null;i!==null;){if((e=i.alternate)!==null&&hp(e)===null){t.child=i;break}e=i.sibling,i.sibling=n,n=i,i=e}o1(t,!0,n,null,a,r);break;case`together`:o1(t,!1,null,null,void 0,r);break;case`independent`:t.memoizedState=null;break;default:(n=a1(t.child))===null?(i=t.child,t.child=null):(i=n.sibling,n.sibling=null),o1(t,!1,i,n,a,r)}return t.child}function l1(e,t,n){var r=t.pendingProps;return bu(t,t.type,r.value),c_(e,t,r.children,n),t.child}function u1(e,t,n){if(e!==null&&(t.dependencies=e.dependencies),a2|=t.lanes,(n&t.childLanes)===0){if(e!==null){if(wu(e,t,n,!1),(n&t.childLanes)===0)return null}else return null}if(e!==null&&t.child!==e.child)throw Error(s(153));if(t.child!==null){for(e=t.child,n=ul(e,e.pendingProps),t.child=n,n.return=t;e.sibling!==null;)e=e.sibling,n=n.sibling=ul(e,e.pendingProps),n.return=t;n.sibling=null}return t.child}function d1(e,t){return(e.lanes&t)!==0||!!((e=e.dependencies)!==null&&Tu(e))}function f1(e,t,n){switch(t.tag){case 3:ot(t,t.stateNode.containerInfo),bu(t,od,e.memoizedState.cache),mu();break;case 27:case 5:ct(t);break;case 4:ot(t,t.stateNode.containerInfo);break;case 10:bu(t,t.type,t.memoizedProps.value);break;case 31:if(t.memoizedState!==null)return t.flags|=128,cp(t),null;break;case 13:var r=t.memoizedState;if(r!==null){if(r.dehydrated!==null)return sp(t),t.flags|=128,null;r=wu(e,t,n,!1);var i=t.child.childLanes;return r||(n&i)!==0?E_(e,t,n):(sp(t),(e=u1(e,t,n))===null?null:e.sibling)}sp(t);break;case 19:if(t.flags&128)return c1(e,t,n);if(i=!!(e.flags&128),r=(n&t.childLanes)!==0,r||=(wu(e,t,n,!1),(n&t.childLanes)!==0),i){if(r)return c1(e,t,n);t.flags|=128}if((i=t.memoizedState)!==null&&(i.rendering=null,i.tail=null,i.lastEffect=null),pp(t,fp.current),r)break;return null;case 22:return t.lanes=0,f_(e,t,n,t.pendingProps);case 24:bu(t,od,e.memoizedState.cache)}return u1(e,t,n)}function p1(e,t,n){if(e!==null){if(e.memoizedProps!==t.pendingProps)s_=!0;else{if(!d1(e,n)&&!(t.flags&128))return s_=!1,f1(e,t,n);s_=!!(e.flags&131072)}}else s_=!1,I&&t.flags&1048576&&nu(t,Sl,t.index);switch(t.lanes=0,t.tag){case 16:e:{var r=t.pendingProps;if(e=nf(t.elementType),t.type=e,typeof e==`function`)ll(e)?(r=Cg(e,r),t.tag=1,t=x_(null,t,e,r,n)):(t.tag=0,t=y_(null,t,e,r,n));else{if(e!=null){var i=e.$$typeof;if(i===ue){t.tag=11,t=l_(null,t,e,r,n);break e}if(i===pe){t.tag=14,t=u_(null,t,e,r,n);break e}if(i===le){t.tag=10,t.type=e,t=l1(null,t,n);break e}}throw t=Se(e)||e,Error(s(306,t,``))}}return t;case 0:return y_(e,t,t.type,t.pendingProps,n);case 1:return r=t.type,i=Cg(r,t.pendingProps),x_(e,t,r,i,n);case 3:e:{if(ot(t,t.stateNode.containerInfo),e===null)throw Error(s(387));r=t.pendingProps;var a=t.memoizedState;i=a.element,_f(e,t),wf(t,r,null,n);var o=t.memoizedState;if(r=o.cache,bu(t,od,r),r!==a.cache&&Cu(t,[od],n,!0),Cf(),r=o.element,a.isDehydrated){if(a={element:r,isDehydrated:!1,cache:o.cache},t.updateQueue.baseState=a,t.memoizedState=a,t.flags&256){t=S_(e,t,r,n);break e}if(r!==i){i=vl(Error(s(424)),t),gu(i),t=S_(e,t,r,n);break e}for(e=(e=t.stateNode.containerInfo).nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e,F=rx(e.firstChild),ou=t,I=!0,su=null,cu=!0,n=mf(t,null,r,n),t.child=n;n;)n.flags=n.flags&-3|0x8001000,n=n.sibling}else{if(mu(),r===i){t=u1(e,t,n);break e}c_(e,t,r,n)}t=t.child}return t;case 26:return v_(e,t),e===null?(n=_x(t.type,null,t.pendingProps,null))?t.memoizedState=n:I||(t.stateNode=sb(t.type,t.pendingProps,it.current,t)):t.memoizedState=_x(t.type,e.memoizedProps,t.pendingProps,e.memoizedState),null;case 27:return ct(t),e===null&&I&&(r=t.stateNode=cx(t.type,t.pendingProps,it.current),ou=t,cu=!0,i=F,gb(t.type)?(ix=i,F=rx(r.firstChild)):F=i),c_(e,t,t.pendingProps.children,n),v_(e,t),e===null&&(t.flags|=4194304),t.child;case 5:return e===null&&I&&((i=r=F)&&((r=w8(r,t.type,t.pendingProps,cu))===null?i=!1:(t.stateNode=r,ou=t,F=rx(r.firstChild),cu=!1,i=!0)),i||uu(t)),ct(t),i=t.type,a=t.pendingProps,o=e===null?null:e.memoizedProps,r=a.children,cb(i,a)?r=null:o!==null&&cb(i,o)&&(t.flags|=32),t.memoizedState!==null&&(i=Ep(e,t,nm,null,null,n),_5._currentValue=i),v_(e,t),c_(e,t,r,n),t.child;case 6:return e===null&&I&&((e=n=F)&&((n=T8(n,t.pendingProps,cu))===null?e=!1:(t.stateNode=n,ou=t,F=null,e=!0)),e||uu(t)),null;case 13:return E_(e,t,n);case 4:return ot(t,t.stateNode.containerInfo),r=t.pendingProps,e===null?t.child=pf(t,null,r,n):c_(e,t,r,n),t.child;case 11:return l_(e,t,t.type,t.pendingProps,n);case 7:return r=t.pendingProps,v_(e,t),c_(e,t,r,n),t.child;case 8:case 12:return c_(e,t,t.pendingProps.children,n),t.child;case 10:return l1(e,t,n);case 9:return i=t.type._context,r=t.pendingProps.children,Eu(t),i=ed(i),r=r(i),t.flags|=1,c_(e,t,r,n),t.child;case 14:return u_(e,t,t.type,t.pendingProps,n);case 15:return d_(e,t,t.type,t.pendingProps,n);case 19:return c1(e,t,n);case 31:return __(e,t,n);case 22:return f_(e,t,n,t.pendingProps);case 24:return Eu(t),r=ed(od),e===null?((i=bd())===null&&(i=W,a=sd(),i.pooledCache=a,a.refCount++,a!==null&&(i.pooledCacheLanes|=n),i=a),t.memoizedState={parent:r,cache:i},gf(t),bu(t,od,i)):((e.lanes&n)!==0&&(_f(e,t),wf(t,null,null,n),Cf()),i=e.memoizedState,a=t.memoizedState,i.parent===r?(r=a.cache,bu(t,od,r),r!==i.cache&&Cu(t,[od],n,!0)):(i={parent:r,cache:r},t.memoizedState=i,t.lanes===0&&(t.memoizedState=t.updateQueue.baseState=i),bu(t,od,r))),c_(e,t,t.pendingProps.children,n),t.child;case 30:return t.stateNode===null&&(t.stateNode={autoName:null,paired:null,clones:null,ref:null}),(r=t.pendingProps).name!=null&&r.name!==`auto`?t.flags|=e===null?18882560:18874368:I&&ru(t),e!==null&&e.memoizedProps.name!==r.name?t.flags|=4194816:v_(e,t),c_(e,t,r.children,n),t.child;case 29:throw t.pendingProps}throw Error(s(156,t.tag))}function m1(e){e.flags|=4}function h1(e,t,n,r,i){var a;if((a=!!(e.mode&32))&&(a=n===null?i5(t,r):i5(t,r)&&(r.src!==n.src||r.srcSet!==n.srcSet)),a){if(e.flags|=16777216,(i&335544128)===i){if(e.stateNode.complete)e.flags|=8192;else if(m4())e.flags|=8192;else throw rf=Ed,wd}}else e.flags&=-16777217}function g1(e,t){if(t.type!==`stylesheet`||t.state.loading&4)e.flags&=-16777217;else if(e.flags|=16777216,!a5(t)){if(m4())e.flags|=8192;else throw rf=Ed,wd}}function _1(e,t){t!==null&&(e.flags|=4),e.flags&16384&&(t=e.tag===22?536870912:vn(),e.lanes|=t,l2|=t)}function v1(e,t){if(!I)switch(e.tailMode){case`visible`:break;case`collapsed`:for(var n=e.tail,r=null;n!==null;)n.alternate!==null&&(r=n),n=n.sibling;r===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null;break;default:for(t=e.tail,n=null;t!==null;)t.alternate!==null&&(n=t),t=t.sibling;n===null?e.tail=null:n.sibling=null}}function B(e){var t=e.alternate!==null&&e.alternate.child===e.child,n=0,r=0;if(t)for(var i=e.child;i!==null;)n|=i.lanes|i.childLanes,r|=i.subtreeFlags&0x47f00000,r|=i.flags&0x47f00000,i.return=e,i=i.sibling;else for(i=e.child;i!==null;)n|=i.lanes|i.childLanes,r|=i.subtreeFlags,r|=i.flags,i.return=e,i=i.sibling;return e.subtreeFlags|=r,e.childLanes=n,t}function y1(e,t,n){var r=t.pendingProps;switch(iu(t),t.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:case 1:return B(t),null;case 3:return n=t.stateNode,r=null,e!==null&&(r=e.memoizedState.cache),t.memoizedState.cache!==r&&(t.flags|=2048),xu(od),st(),n.pendingContext&&(n.context=n.pendingContext,n.pendingContext=null),(e===null||e.child===null)&&(pu(t)?m1(t):e===null||e.memoizedState.isDehydrated&&!(t.flags&256)||(t.flags|=1024,hu())),B(t),null;case 26:var i=t.type,a=t.memoizedState;return e===null?(m1(t),a===null?(B(t),h1(t,i,null,r,n)):(B(t),g1(t,a))):a?a===e.memoizedState?(B(t),t.flags&=-16777217):(m1(t),B(t),g1(t,a)):((e=e.memoizedProps)!==r&&m1(t),B(t),h1(t,i,e,r,n)),null;case 27:if(lt(t),n=it.current,i=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==r&&m1(t);else{if(!r){if(t.stateNode===null)throw Error(s(166));return B(t),t.subtreeFlags&=-33554433,null}e=nt.current,pu(t)?du(t,e):(e=cx(i,r,n),t.stateNode=e,m1(t))}return B(t),t.subtreeFlags&=-33554433,null;case 5:if(lt(t),i=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==r&&m1(t);else{if(!r){if(t.stateNode===null)throw Error(s(166));return B(t),t.subtreeFlags&=-33554433,null}if(a=nt.current,pu(t))du(t,a);else{var o=ib(it.current);switch(a){case 1:a=o.createElementNS(`http://www.w3.org/2000/svg`,i);break;case 2:a=o.createElementNS(`http://www.w3.org/1998/Math/MathML`,i);break;default:switch(i){case`svg`:a=o.createElementNS(`http://www.w3.org/2000/svg`,i);break;case`math`:a=o.createElementNS(`http://www.w3.org/1998/Math/MathML`,i);break;case`script`:a=o.createElement(`div`),a.innerHTML=`<script><\/script>`,a=a.removeChild(a.firstChild);break;case`select`:a=typeof r.is==`string`?o.createElement(`select`,{is:r.is}):o.createElement(`select`),r.multiple?a.multiple=!0:r.size&&(a.size=r.size);break;default:a=typeof r.is==`string`?o.createElement(i,{is:r.is}):o.createElement(i)}}a[nr]=t,a[rr]=r;e:for(o=t.child;o!==null;){if(o.tag===5||o.tag===6)a.appendChild(o.stateNode);else if(o.tag!==4&&o.tag!==27&&o.child!==null){o.child.return=o,o=o.child;continue}if(o===t)break;for(;o.sibling===null;){if(o.return===null||o.return===t)break e;o=o.return}o.sibling.return=o.return,o=o.sibling}switch(t.stateNode=a,w6(a,i,r),i){case`button`:case`input`:case`select`:case`textarea`:r=!!r.autoFocus;break;case`img`:r=!0;break;default:r=!1}r&&m1(t)}}return B(t),t.subtreeFlags&=-33554433,h1(t,t.type,e===null?null:e.memoizedProps,t.pendingProps,n),null;case 6:if(e&&t.stateNode!=null)e.memoizedProps!==r&&m1(t);else{if(typeof r!=`string`&&t.stateNode===null)throw Error(s(166));if(e=it.current,pu(t)){if(e=t.stateNode,n=t.memoizedProps,r=null,(i=ou)!==null)switch(i.tag){case 27:case 5:r=i.memoizedProps}e[nr]=t,(e=!!(e.nodeValue===n||r!==null&&!0===r.suppressHydrationWarning||S6(e.nodeValue,n)))||uu(t,!0)}else e=ib(e).createTextNode(r),e[nr]=t,t.stateNode=e}return B(t),null;case 31:if(n=t.memoizedState,e===null||e.memoizedState!==null){if(r=pu(t),n!==null){if(e===null){if(!r)throw Error(s(318));if(e=t.memoizedState,!(e=e===null?null:e.dehydrated))throw Error(s(557));e[nr]=t}else mu(),!(t.flags&128)&&(t.memoizedState=null),t.flags|=4;B(t),e=!1}else n=hu(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=n),e=!0;if(!e)return t.flags&256?(dp(t),t):(dp(t),null);if(t.flags&128)throw Error(s(558))}return B(t),null;case 13:if(r=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(i=pu(t),r!==null&&r.dehydrated!==null){if(e===null){if(!i)throw Error(s(318));if(i=t.memoizedState,!(i=i===null?null:i.dehydrated))throw Error(s(317));i[nr]=t}else mu(),!(t.flags&128)&&(t.memoizedState=null),t.flags|=4;B(t),i=!1}else i=hu(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=i),i=!0;if(!i)return t.flags&256?(dp(t),t):(dp(t),null)}return dp(t),t.flags&128?(t.lanes=n,t):(n=r!==null,e=e!==null&&e.memoizedState!==null,n&&(r=t.child,i=null,r.alternate!==null&&r.alternate.memoizedState!==null&&r.alternate.memoizedState.cachePool!==null&&(i=r.alternate.memoizedState.cachePool.pool),a=null,r.memoizedState!==null&&r.memoizedState.cachePool!==null&&(a=r.memoizedState.cachePool.pool),a!==i&&(r.flags|=2048)),n!==e&&n&&(t.child.flags|=8192),_1(t,t.updateQueue),B(t),null);case 4:return st(),e===null&&f6(t.stateNode.containerInfo),t.flags|=67108864,B(t),null;case 10:return xu(t.type),B(t),null;case 19:if(mp(t),(r=t.memoizedState)===null)return B(t),null;if(i=!!(t.flags&128),(a=r.rendering)===null){if(i)v1(r,!1);else{if(J!==0||e!==null&&e.flags&128)for(e=t.child;e!==null;){if((a=hp(e))!==null){for(t.flags|=128,v1(r,!1),e=a.updateQueue,t.updateQueue=e,_1(t,e),t.subtreeFlags=0,e=n,n=t.child;n!==null;)dl(n,e),n=n.sibling;return pp(t,fp.current&1|2),I&&tu(t,r.treeForkCount),t.child}e=e.sibling}r.tail!==null&&xt()>h2&&(t.flags|=128,i=!0,v1(r,!1),t.lanes=4194304)}}else{if(!i){if((e=hp(a))!==null){if(t.flags|=128,i=!0,e=e.updateQueue,t.updateQueue=e,_1(t,e),v1(r,!0),r.tail===null&&r.tailMode!==`collapsed`&&r.tailMode!==`visible`&&!a.alternate&&!I)return B(t),null}else 2*xt()-r.renderingStartTime>h2&&n!==536870912&&(t.flags|=128,i=!0,v1(r,!1),t.lanes=4194304)}r.isBackwards?(a.sibling=t.child,t.child=a):((e=r.last)===null?t.child=a:e.sibling=a,r.last=a)}if(r.tail!==null){e=r.tail;e:{for(n=e;n!==null;){if(n.alternate!==null){n=!1;break e}n=n.sibling}n=!0}return r.rendering=e,r.tail=e.sibling,r.renderingStartTime=xt(),e.sibling=null,a=fp.current,a=i?a&1|2:a&1,r.tailMode===`visible`||r.tailMode===`collapsed`||!n||I?pp(t,a):(n=a,O(ap,t),O(fp,n),op===null&&(op=t)),I&&tu(t,r.treeForkCount),e}return B(t),null;case 22:case 23:return dp(t),ip(),r=t.memoizedState!==null,e===null?r&&(t.flags|=8192):e.memoizedState!==null!==r&&(t.flags|=8192),r?n&536870912&&!(t.flags&128)&&(B(t),t.subtreeFlags&6&&(t.flags|=8192)):B(t),(n=t.updateQueue)!==null&&_1(t,n.retryQueue),n=null,e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),r=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(r=t.memoizedState.cachePool.pool),r!==n&&(t.flags|=2048),e!==null&&tt(yd),null;case 24:return n=null,e!==null&&(n=e.memoizedState.cache),t.memoizedState.cache!==n&&(t.flags|=2048),xu(od),B(t),null;case 25:return null;case 30:return t.flags|=33554432,B(t),null}throw Error(s(156,t.tag))}function b1(e,t){switch(iu(t),t.tag){case 1:return(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 3:return xu(od),st(),(e=t.flags)&65536&&!(e&128)?(t.flags=e&-65537|128,t):null;case 26:case 27:case 5:return lt(t),null;case 31:if(t.memoizedState!==null){if(dp(t),t.alternate===null)throw Error(s(340));mu()}return(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 13:if(dp(t),(e=t.memoizedState)!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(s(340));mu()}return(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 19:return mp(t),(e=t.flags)&65536?(t.flags=e&-65537|128,(e=t.memoizedState)!==null&&(e.rendering=null,e.tail=null),t.flags|=4,t):null;case 4:return st(),null;case 10:return xu(t.type),null;case 22:case 23:return dp(t),ip(),e!==null&&tt(yd),(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 24:return xu(od),null;default:return null}}function x1(e,t){switch(iu(t),t.tag){case 3:xu(od),st();break;case 26:case 27:case 5:lt(t);break;case 4:st();break;case 31:t.memoizedState!==null&&dp(t);break;case 13:dp(t);break;case 19:mp(t);break;case 10:xu(t.type);break;case 22:case 23:dp(t),ip(),e!==null&&tt(yd);break;case 24:xu(od)}}function S1(e,t){try{var n=t.updateQueue,r=n===null?null:n.lastEffect;if(r!==null){var i=r.next;n=i;do{if((n.tag&e)===e){r=void 0;var a=n.create,o=n.inst;r=a(),o.destroy=r}n=n.next}while(n!==i)}}catch(e){X(t,t.return,e)}}function C1(e,t,n){try{var r=t.updateQueue,i=r===null?null:r.lastEffect;if(i!==null){var a=i.next;r=a;do{if((r.tag&e)===e){var o=r.inst,s=o.destroy;if(s!==void 0){o.destroy=void 0,i=t;var c=n,l=s;try{l()}catch(e){X(i,c,e)}}}r=r.next}while(r!==a)}}catch(e){X(t,t.return,e)}}function w1(e){var t=e.updateQueue;if(t!==null){var n=e.stateNode;try{Ef(t,n)}catch(t){X(e,e.return,t)}}}function T1(e,t,n){n.props=Cg(e.type,e.memoizedProps),n.state=e.memoizedState;try{n.componentWillUnmount()}catch(n){X(e,t,n)}}function E1(e,t){try{var n=e.ref;if(n!==null){switch(e.tag){case 26:case 27:case 5:var r=e.stateNode;break;case 30:var i=e.stateNode,a=bc(e.memoizedProps,i);(i.ref===null||i.ref.name!==a)&&(i.ref=t8(a)),r=i.ref;break;case 7:if(e.stateNode===null){var o=new n8(e);m(e.child,!1,y8,o,void 0,void 0),e.stateNode=o}r=e.stateNode;break;default:r=e.stateNode}typeof n==`function`?e.refCleanup=n(r):n.current=r}}catch(n){X(e,t,n)}}function e0(e,t){var n=e.ref,r=e.refCleanup;if(n!==null){if(typeof r==`function`)try{r()}catch(n){X(e,t,n)}finally{e.refCleanup=null,(e=e.alternate)!=null&&(e.refCleanup=null)}else if(typeof n==`function`)try{n(null)}catch(n){X(e,t,n)}else n.current=null}}function t0(e,t){if((e.tag===5||e.tag===27||e.tag===6)&&e.alternate===null&&t!==null)for(var n=0;n<t.length;n++)x8(e.stateNode,t[n])}function n0(e){for(var t=e.return;t!==null&&(a0(t)&&x8(e.stateNode,t.stateNode),!i0(t));)t=t.return}function r0(e){for(var t=e.return;t!==null&&(a0(t)&&S8(e.stateNode,t.stateNode),!i0(t));)t=t.return}function i0(e){return e.tag===5||e.tag===3||e.tag===27}function a0(e){return e&&e.tag===7&&e.stateNode!==null}function o0(e){var t=e.type,n=e.memoizedProps,r=e.stateNode;try{switch(t){case`button`:case`input`:case`select`:case`textarea`:n.autoFocus&&r.focus();break;case`img`:n.src?r.src=n.src:n.srcSet&&(r.srcset=n.srcSet)}}catch(t){X(e,e.return,t)}}function s0(e,t,n){try{var r=e.stateNode;E6(r,e.type,n,t),r[rr]=t}catch(t){X(e,e.return,t)}}function c0(e){return e.tag===5||e.tag===3||e.tag===26||e.tag===27&&gb(e.type)||e.tag===4}function l0(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||c0(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.tag===27&&gb(e.type)||e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function u0(e,t,n,r){var i=e.tag;if(i===5||i===6)i=e.stateNode,t?(n.nodeType===9?n.body:n.nodeName===`HTML`?n.ownerDocument.body:n).insertBefore(i,t):((t=n.nodeType===9?n.body:n.nodeName===`HTML`?n.ownerDocument.body:n).appendChild(i),(n=n._reactRootContainer)!=null||t.onclick!==null||(t.onclick=Si)),t0(e,r),N=!0;else if(i!==4&&(i===27&&(t0(e,r),r=null,gb(e.type)&&(n=e.stateNode,t=null)),(e=e.child)!==null))for(u0(e,t,n,r),e=e.sibling;e!==null;)u0(e,t,n,r),e=e.sibling}function d0(e,t,n,r){var i=e.tag;if(i===5||i===6)i=e.stateNode,t?n.insertBefore(i,t):n.appendChild(i),t0(e,r),N=!0;else if(i!==4&&(i===27&&(t0(e,r),r=null,gb(e.type)&&(n=e.stateNode)),(e=e.child)!==null))for(d0(e,t,n,r),e=e.sibling;e!==null;)d0(e,t,n,r),e=e.sibling}function f0(e){var t=e.stateNode,n=e.memoizedProps;try{for(var r=e.type,i=t.attributes;i.length;)t.removeAttributeNode(i[0]);w6(t,r,n),t[nr]=e,t[rr]=n}catch(t){X(e,e.return,t)}}var p0=!1,m0=null;function h0(e){(e.tag===30||e.subtreeFlags&33554432)&&(p0=!0)}var g0=null;function _0(){var e=g0;return g0=null,e}var v0=0;function y0(e,t,n,r,i){return v0=0,b0(e.child,t,n,r,i)}function b0(e,t,n,r,i){for(var a=!1;e!==null;){if(e.tag===5){var o=e.stateNode;if(r!==null){var s=Sb(o);r.push(s),s.view&&(a=!0)}else a||Sb(o).view&&(a=!0);p0=!0,yb(o,v0===0?t:t+`_`+v0,n),v0++}else e.tag===22&&e.memoizedState!==null||e.tag===30&&i||b0(e.child,t,n,r,i)&&(a=!0);e=e.sibling}return a}function x0(e,t){for(;e!==null;)e.tag===5?bb(e.stateNode,e.memoizedProps):e.tag===22&&e.memoizedState!==null||e.tag===30&&t||x0(e.child,t),e=e.sibling}function S0(e){if(e.subtreeFlags&18874368)for(e=e.child;e!==null;){if((e.tag!==22||e.memoizedState===null)&&(S0(e),e.tag===30&&e.flags&18874368&&e.stateNode.paired)){var t=e.memoizedProps;if(t.name==null||t.name===`auto`)throw Error(s(544));var n=t.name;(t=Sc(t.default,t.share))!==`none`&&(y0(e,n,t,null,!1)||x0(e.child,!1))}e=e.sibling}}function C0(e,t){if(e.tag===30){var n=e.stateNode,r=e.memoizedProps,i=bc(r,n),a=Sc(r.default,n.paired?r.share:r.enter);a===`none`?S0(e):y0(e,i,a,null,!1)?(S0(e),n.paired||t||i4(e,r.onEnter)):x0(e.child,!1)}else if(e.subtreeFlags&33554432)for(e=e.child;e!==null;)C0(e,t),e=e.sibling;else S0(e)}function w0(e){if(m0!==null&&m0.size!==0){var t=m0;if(e.subtreeFlags&18874368)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&e.flags&18874368){var n=e.memoizedProps,r=n.name;if(r!=null&&r!==`auto`){var i=t.get(r);if(i!==void 0){var a=Sc(n.default,n.share);if(a!==`none`&&(y0(e,r,a,null,!1)?(a=e.stateNode,i.paired=a,a.paired=i,i4(e,n.onShare)):x0(e.child,!1)),t.delete(r),t.size===0)break}}}w0(e)}e=e.sibling}}}function T0(e){if(e.tag===30){var t=e.memoizedProps,n=bc(t,e.stateNode),r=m0===null?void 0:m0.get(n),i=Sc(t.default,r===void 0?t.exit:t.share);i!==`none`&&(y0(e,n,i,null,!1)?r===void 0?i4(e,t.onExit):(i=e.stateNode,r.paired=i,i.paired=r,m0.delete(n),i4(e,t.onShare)):x0(e.child,!1)),m0!==null&&w0(e)}else if(e.subtreeFlags&33554432)for(e=e.child;e!==null;)T0(e),e=e.sibling;else m0!==null&&w0(e)}function E0(e){for(e=e.child;e!==null;){if(e.tag===30){var t=e.memoizedProps,n=bc(t,e.stateNode);t=Sc(t.default,t.update),e.flags&=-5,t!==`none`&&y0(e,n,t,e.memoizedState=[],!1)}else e.subtreeFlags&33554432&&E0(e);e=e.sibling}}function ev(e){if(e.subtreeFlags&18874368)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&e.flags&18874368){var t=e.stateNode;t.paired!==null&&(t.paired=null,x0(e.child,!1))}ev(e)}e=e.sibling}}function tv(e){if(e.tag===30)e.stateNode.paired=null,x0(e.child,!1),ev(e);else if(e.subtreeFlags&33554432)for(e=e.child;e!==null;)tv(e),e=e.sibling;else ev(e)}function nv(e){for(e=e.child;e!==null;)e.tag===30?x0(e.child,!1):e.subtreeFlags&33554432&&nv(e),e=e.sibling}function rv(e,t,n,r,i,a,o){for(var s=!1;t!==null;){if(t.tag===5){var c=t.stateNode;if(a!==null&&v0<a.length){var l=a[v0],u=Sb(c);(l.view||u.view)&&(s=!0);var d;if(d=!(e.flags&4)){if(u.clip)d=!0;else{d=l.rect;var f=u.rect;d=d.y!==f.y||d.x!==f.x||d.height!==f.height||d.width!==f.width}}d&&(e.flags|=4),u.abs?u=!l.abs:(l=l.rect,u=u.rect,u=l.height!==u.height||l.width!==u.width),u&&(e.flags|=32)}else e.flags|=32;e.flags&4&&yb(c,v0===0?n:n+`_`+v0,i),s&&e.flags&4||(g0===null&&(g0=[]),g0.push(c,v0===0?r:r+`_`+v0,t.memoizedProps)),v0++}else(t.tag!==22||t.memoizedState===null)&&(t.tag===30&&o?e.flags|=t.flags&32:rv(e,t.child,n,r,i,a,o)&&(s=!0));t=t.sibling}return s}function iv(e,t){for(e=e.child;e!==null;){if(e.tag===30){var n=e.memoizedProps,r=e.stateNode,i=bc(n,r),a=Sc(n.default,n.update);if(t){r=r.clones;var o=r===null?null:r.map(Cb)}else o=e.memoizedState,e.memoizedState=null;r=e;var s=e.child;v0=0,i=rv(r,s,i,i,a,o,!1),e.flags&4&&i&&(t||i4(e,n.onUpdate))}else e.subtreeFlags&33554432&&iv(e,t);e=e.sibling}}var av=!1,V=!1,ov=!1,sv=!1,cv=typeof WeakSet==`function`?WeakSet:Set,lv=null,uv=!1,dv=!1,fv=!1,pv=!1;function mv(e,t,n){if(e=e.containerInfo,nb=T5,e=Cs(e),ws(e)){if(`selectionStart`in e)var r={start:e.selectionStart,end:e.selectionEnd};else e:{r=(r=e.ownerDocument)&&r.defaultView||window;var i=r.getSelection&&r.getSelection();if(i&&i.rangeCount!==0){r=i.anchorNode;var a=i.anchorOffset,o=i.focusNode;i=i.focusOffset;try{r.nodeType,o.nodeType}catch{r=null;break e}var s=0,c=-1,l=-1,u=0,d=0,f=e,p=null;t:for(;;){for(var m;f!==r||a!==0&&f.nodeType!==3||(c=s+a),f!==o||i!==0&&f.nodeType!==3||(l=s+i),f.nodeType===3&&(s+=f.nodeValue.length),(m=f.firstChild)!==null;)p=f,f=m;for(;;){if(f===e)break t;if(p===r&&++u===a&&(c=s),p===o&&++d===i&&(l=s),(m=f.nextSibling)!==null)break;f=p,p=f.parentNode}f=m}r=c===-1||l===-1?null:{start:c,end:l}}else r=null}r||={start:0,end:0}}else r=null;for(rb={focusedElem:e,selectionRange:r},T5=!1,n=(n&335544064)===n,lv=t,t=n?9270:1024;lv!==null;){if(e=lv,n&&(r=e.deletions)!==null)for(a=0;a<r.length;a++)n&&T0(r[a]);if(e.alternate===null&&e.flags&2)n&&h0(e),hv(n);else{if(e.tag===22){if(r=e.alternate,e.memoizedState!==null){r!==null&&r.memoizedState===null&&n&&T0(r),hv(n);continue}if(r!==null&&r.memoizedState!==null){n&&h0(e),hv(n);continue}}r=e.child,(e.subtreeFlags&t)!==0&&r!==null?(r.return=e,lv=r):(n&&E0(e),hv(n))}}m0=null}function hv(e){for(;lv!==null;){var t=lv,n=e,r=t.alternate,i=t.flags;switch(t.tag){case 0:case 11:case 15:break;case 1:if(i&1024&&r!==null){n=void 0,i=r.memoizedProps,r=r.memoizedState;var a=t.stateNode;try{var o=Cg(t.type,i);n=a.getSnapshotBeforeUpdate(o,r),a.__reactInternalSnapshotBeforeUpdate=n}catch(e){X(t,t.return,e)}}break;case 3:if(i&1024){if(r=t.stateNode.containerInfo,(n=r.nodeType)===9)C8(r);else if(n===1)switch(r.nodeName){case`HEAD`:case`HTML`:case`BODY`:C8(r);break;default:r.textContent=``}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;case 30:n&&r!==null&&(n=bc(r.memoizedProps,r.stateNode),i=t.memoizedProps,(i=Sc(i.default,i.update))!==`none`&&y0(r,n,i,r.memoizedState=[],!0));break;default:if(i&1024)throw Error(s(163))}if((r=t.sibling)!==null){r.return=t.return,lv=r;break}lv=t.return}}function gv(e,t,n){var r=n.flags;switch(n.tag){case 0:case 11:case 15:cy(e,n),r&4&&S1(5,n);break;case 1:if(cy(e,n),r&4){if(e=n.stateNode,t===null)try{e.componentDidMount()}catch(e){X(n,n.return,e)}else{var i=Cg(n.type,t.memoizedProps);t=t.memoizedState;try{e.componentDidUpdate(i,t,e.__reactInternalSnapshotBeforeUpdate)}catch(e){X(n,n.return,e)}}}r&64&&w1(n),r&512&&E1(n,n.return);break;case 3:if(cy(e,n),r&64&&(e=n.updateQueue)!==null){if(t=null,n.child!==null)switch(n.child.tag){case 27:case 5:case 1:t=n.child.stateNode}try{Ef(e,t)}catch(e){X(n,n.return,e)}}break;case 27:t===null&&r&4&&f0(n);case 26:case 5:cy(e,n),t===null&&r&4&&o0(n),r&512&&E1(n,n.return);break;case 12:cy(e,n);break;case 31:cy(e,n),r&4&&wv(e,n);break;case 13:cy(e,n),r&4&&Tv(e,n),r&64&&(e=n.memoizedState)!==null&&(e=e.dehydrated)!==null&&(n=m3.bind(null,n),nx(e,n));break;case 22:if(!(r=n.memoizedState!==null||av)){var a=t!==null&&t.memoizedState!==null||V;t=av,i=V,av=r,(V=a)&&!i?(r=2,n.subtreeFlags&8772&&(r|=1),uy(e,n,r)):cy(e,n),av=t,V=i}break;case 30:cy(e,n),r&512&&E1(n,n.return);break;case 7:r&512&&E1(n,n.return);default:cy(e,n)}}function _v(e,t){for(e=e.child;e!==null;)vv(e,t),e=e.sibling}function vv(e,t){switch(e.tag){case 5:case 26:try{var n=e.stateNode;if(t){var r=n.style;typeof r.setProperty==`function`?r.setProperty(`display`,`none`,`important`):r.display=`none`}else{var i=e.stateNode,a=e.memoizedProps.style,o=a!=null&&a.hasOwnProperty(`display`)?a.display:null;i.style.display=o==null||typeof o==`boolean`?``:(``+o).trim()}}catch(t){X(e,e.return,t)}yv(e,t);break;case 6:try{e.stateNode.nodeValue=t?``:e.memoizedProps,N=!0}catch(t){X(e,e.return,t)}break;case 18:try{var s=e.stateNode;t?vb(s,!0):vb(e.stateNode,!1)}catch(t){X(e,e.return,t)}break;case 22:case 23:e.memoizedState===null&&_v(e,t);break;default:_v(e,t)}}function yv(e,t){if(e.subtreeFlags&67108864)for(e=e.child;e!==null;){e:{var n=e,r=t;switch(n.tag){case 4:vv(n,r);break e;case 22:n.memoizedState===null&&yv(n,r);break e;default:yv(n,r)}}e=e.sibling}}function bv(e){var t=e.alternate;t!==null&&(e.alternate=null,bv(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode)!==null&&dr(t),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}var H=null,xv=!1;function Sv(e,t,n){for(n=n.child;n!==null;)Cv(e,t,n),n=n.sibling}function Cv(e,t,n){if(an&&typeof an.onCommitFiberUnmount==`function`)try{an.onCommitFiberUnmount(rn,n)}catch{}switch(n.tag){case 26:V||e0(n,t),Sv(e,t,n),n.memoizedState?n.memoizedState.count--:n.stateNode&&!V&&(n=n.stateNode).parentNode.removeChild(n);break;case 27:V||e0(n,t),r0(n);var r=H,i=xv;gb(n.type)&&(H=n.stateNode,xv=!1),Sv(e,t,n),lx(n.stateNode,n.type,n.memoizedProps),H=r,xv=i;break;case 5:V||e0(n,t),r0(n);case 6:if(n.tag===6&&r0(n),r=H,i=xv,H=null,Sv(e,t,n),H=r,xv=i,H!==null){if(xv)try{(H.nodeType===9?H.body:H.nodeName===`HTML`?H.ownerDocument.body:H).removeChild(n.stateNode),N=!0}catch(e){X(n,t,e)}else try{H.removeChild(n.stateNode),N=!0}catch(e){X(n,t,e)}}break;case 18:H!==null&&(xv?(e=H,_b(e.nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e,n.stateNode),w7(e)):_b(H,n.stateNode));break;case 4:r=H,i=xv,H=n.stateNode.containerInfo,xv=!0,Sv(e,t,n),H=r,xv=i;break;case 0:case 11:case 14:case 15:C1(2,n,t),V||C1(4,n,t),Sv(e,t,n);break;case 1:V||(e0(n,t),typeof(r=n.stateNode).componentWillUnmount==`function`&&T1(n,t,r)),Sv(e,t,n);break;case 21:Sv(e,t,n);break;case 22:V=(r=V)||n.memoizedState!==null,Sv(e,t,n),V=r;break;case 30:e0(n,t),Sv(e,t,n);break;case 7:V||e0(n,t),Sv(e,t,n);break;default:Sv(e,t,n)}}function wv(e,t){if(t.memoizedState===null&&(e=t.alternate)!==null&&(e=e.memoizedState)!==null){e=e.dehydrated;try{w7(e)}catch(e){X(t,t.return,e)}}}function Tv(e,t){if(t.memoizedState===null&&(e=t.alternate)!==null&&(e=e.memoizedState)!==null&&(e=e.dehydrated)!==null)try{w7(e)}catch(e){X(t,t.return,e)}}function Ev(e){switch(e.tag){case 31:case 13:case 19:var t=e.stateNode;return t===null&&(t=e.stateNode=new cv),t;case 22:return e=e.stateNode,(t=e._retryCache)===null&&(t=e._retryCache=new cv),t;default:throw Error(s(435,e.tag))}}function ey(e,t){var n=Ev(e);t.forEach(function(t){if(!n.has(t)){n.add(t);var r=h3.bind(null,e,t);t.then(r,r)}})}function ty(e,t,n){var r=t.deletions;if(r!==null)for(var i=0;i<r.length;i++){var a=r[i],o=e,c=t,l=c;e:for(;l!==null;){switch(l.tag){case 27:if(gb(l.type)){H=l.stateNode,xv=!1;break e}break;case 5:H=l.stateNode,xv=!1;break e;case 3:case 4:H=l.stateNode.containerInfo,xv=!0;break e}l=l.return}if(H===null)throw Error(s(160));Cv(o,c,a),H=null,xv=!1,(o=a.alternate)!==null&&(o.return=null),a.return=null}if(t.subtreeFlags&13886)for(t=t.child;t!==null;)ry(t,e,n),t=t.sibling}var ny=null;function ry(e,t,n){var r=e.alternate,i=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:if(i&4&&(r=e.updateQueue,(r=r===null?null:r.events)!==null))for(var a=0;a<r.length;a++){var o=r[a];o.ref.impl=o.nextImpl}ty(t,e,n),iy(e),i&4&&(C1(3,e,e.return),S1(3,e),C1(5,e,e.return));break;case 1:ty(t,e,n),iy(e),i&512&&(V||r===null||e0(r,r.return)),i&64&&av&&(e=e.updateQueue)!==null&&(t=e.callbacks)!==null&&(n=e.shared.hiddenCallbacks,e.shared.hiddenCallbacks=n===null?t:n.concat(t));break;case 26:if(a=ny,ty(t,e,n),iy(e),i&512&&(V||r===null||e0(r,r.return)),i&4){if(i=r===null?null:r.memoizedState,n=e.memoizedState,r===null){if(n===null){if(e.stateNode===null){if(av)e.stateNode=sb(e.type,e.memoizedProps,t.containerInfo,e);else{e:{t=e.type,n=e.memoizedProps,i=a.ownerDocument||a;t:switch(t){case`title`:(!(r=i.getElementsByTagName(`title`)[0])||r[lr]||r[nr]||r.namespaceURI===`http://www.w3.org/2000/svg`||r.hasAttribute(`itemprop`))&&(r=i.createElement(t),i.head.insertBefore(r,i.querySelector(`head > title`))),w6(r,t,n),r[nr]=e,mr(r),t=r;break e;case`link`:if(a=t5(`link`,`href`,i).get(t+(n.href||``))){for(o=0;o<a.length;o++)if((r=a[o]).getAttribute(`href`)===(n.href==null||n.href===``?null:n.href)&&r.getAttribute(`rel`)===(n.rel==null?null:n.rel)&&r.getAttribute(`title`)===(n.title==null?null:n.title)&&r.getAttribute(`crossorigin`)===(n.crossOrigin==null?null:n.crossOrigin)){a.splice(o,1);break t}}r=i.createElement(t),w6(r,t,n),i.head.appendChild(r);break;case`meta`:if(a=t5(`meta`,`content`,i).get(t+(n.content||``))){for(o=0;o<a.length;o++)if((r=a[o]).getAttribute(`content`)===(n.content==null?null:``+n.content)&&r.getAttribute(`name`)===(n.name==null?null:n.name)&&r.getAttribute(`property`)===(n.property==null?null:n.property)&&r.getAttribute(`http-equiv`)===(n.httpEquiv==null?null:n.httpEquiv)&&r.getAttribute(`charset`)===(n.charSet==null?null:n.charSet)){a.splice(o,1);break t}}r=i.createElement(t),w6(r,t,n),i.head.appendChild(r);break;default:throw Error(s(468,t))}r[nr]=e,mr(r),t=r}e.stateNode=t}}else av||n5(a,e.type,e.stateNode)}else e.stateNode=Cx(a,n,e.memoizedProps)}else i===n?n===null&&e.stateNode!==null&&s0(e,e.memoizedProps,r.memoizedProps):(i===null?(t=r.stateNode)===null||V||t.parentNode.removeChild(t):i.count--,n===null?av||n5(a,e.type,e.stateNode):Cx(a,n,e.memoizedProps))}break;case 27:ty(t,e,n),iy(e),i&512&&(V||r===null||e0(r,r.return)),r!==null&&i&4&&s0(e,e.memoizedProps,r.memoizedProps);break;case 5:if(a=ov,ov=!1,ty(t,e,n),ov=a,iy(e),i&512&&(V||r===null||e0(r,r.return)),e.flags&32){t=e.stateNode;try{mi(t,``),N=!0}catch(t){X(e,e.return,t)}}i&4&&e.stateNode!=null&&(t=e.memoizedProps,s0(e,t,r===null?t:r.memoizedProps)),i&1024&&(sv=!0);break;case 6:if(ty(t,e,n),iy(e),i&4){if(e.stateNode===null)throw Error(s(162));t=e.memoizedProps,n=e.stateNode;try{n.nodeValue=t,N=!0}catch(t){X(e,e.return,t)}}break;case 3:if(N=!1,e5=null,a=ny,ny=px(t.containerInfo),ty(t,e,n),ny=a,iy(e),i&4&&r!==null&&r.memoizedState.isDehydrated)try{w7(t.containerInfo)}catch(t){X(e,e.return,t)}sv&&(sv=!1,ay(e)),N=!1;break;case 4:i=ov,ov=av,r=wr(),a=ny,ny=px(e.stateNode.containerInfo),ty(t,e,n),iy(e),ny=a,N&&dv&&(fv=!0),N=r,ov=i;break;case 12:ty(t,e,n),iy(e);break;case 31:ty(t,e,n),iy(e),i&4&&(t=e.updateQueue)!==null&&(e.updateQueue=null,ey(e,t));break;case 13:ty(t,e,n),iy(e),e.child.flags&8192&&e.memoizedState!==null!=(r!==null&&r.memoizedState!==null)&&(p2=xt()),i&4&&(t=e.updateQueue)!==null&&(e.updateQueue=null,ey(e,t));break;case 22:a=e.memoizedState!==null,o=r!==null&&r.memoizedState!==null;var c=av,l=V,u=ov;av=c||a,ov=u||a,V=l||o,ty(t,e,n),V=l,ov=u,av=c,iy(e),i&8192&&(t=e.stateNode,t._visibility=a?t._visibility&-2:t._visibility|1,!a||r===null||o||av||V||(t=o||V,n=av,r=V,av=a||av,V=t,ly(e,2),av=n,V=r),!a&&ov||_v(e,a)),i&4&&(t=e.updateQueue)!==null&&(n=t.retryQueue)!==null&&(t.retryQueue=null,ey(e,n));break;case 19:ty(t,e,n),iy(e),i&4&&(t=e.updateQueue)!==null&&(e.updateQueue=null,ey(e,t));break;case 30:i&512&&(V||r===null||e0(r,r.return)),i=wr(),a=dv,o=(n&335544064)===n,c=e.memoizedProps,dv=o&&Sc(c.default,c.update)!==`none`,ty(t,e,n),iy(e),o&&r!==null&&N&&(e.flags|=4),dv=a,N=i;break;case 21:break;case 7:i&512&&(V||r===null||e0(r,r.return)),r&&r.stateNode!==null&&(r.stateNode._fragmentFiber=e);default:ty(t,e,n),iy(e)}}function iy(e){var t=e.flags;if(t&2){try{for(var n,r=e.return;r!==null;){if(c0(r)){n=r;break}r=r.return}r=null;for(var i=e.return;i!==null;){if(a0(i)){var a=i.stateNode;r===null?r=[a]:r.push(a)}if(i0(i))break;i=i.return}var o=r;if(n==null)throw Error(s(160));switch(n.tag){case 27:var c=n.stateNode;d0(e,l0(e),c,o);break;case 5:var l=n.stateNode;n.flags&32&&(mi(l,``),n.flags&=-33),d0(e,l0(e),l,o);break;case 3:case 4:var u=n.stateNode.containerInfo;u0(e,l0(e),u,o);break;default:throw Error(s(161))}}catch(t){X(e,e.return,t)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function ay(e){if(e.subtreeFlags&1024)for(e=e.child;e!==null;){var t=e;ay(t),t.tag===5&&t.flags&1024&&(t=t.stateNode,T5=!0,t.reset(),T5=!1),e=e.sibling}}function oy(e,t){if(t.subtreeFlags&9270)for(t=t.child;t!==null;)sy(t,e),t=t.sibling;else iv(t,!1)}function sy(e,t){var n=e.alternate;if(n===null)C0(e,!1);else switch(e.tag){case 3:if(pv=uv=!1,_0(),oy(t,e),!uv&&!fv){if((e=g0)!==null)for(var r=0;r<e.length;r+=3){n=e[r];var i=e[r+1];bb(n,e[r+2]),(n=n.ownerDocument.documentElement)!==null&&n.animate({opacity:[0,0],pointerEvents:[`none`,`none`]},{duration:0,fill:`forwards`,pseudoElement:`::view-transition-group(`+i+`)`})}e=t.containerInfo,(e=e.nodeType===9?e.documentElement:e.ownerDocument.documentElement)!==null&&e.style.viewTransitionName===``&&(e.style.viewTransitionName=`none`,e.animate({opacity:[0,0],pointerEvents:[`none`,`none`]},{duration:0,fill:`forwards`,pseudoElement:`::view-transition-group(root)`}),e.animate({width:[0,0],height:[0,0]},{duration:0,fill:`forwards`,pseudoElement:`::view-transition`})),pv=!0}g0=null;break;case 5:oy(t,e);break;case 4:r=uv,uv=!1,oy(t,e),uv&&(fv=!0),uv=r;break;case 22:e.memoizedState===null&&(n.memoizedState===null?oy(t,e):C0(e,!1));break;case 30:r=uv,i=_0(),uv=!1,oy(t,e),uv&&(e.flags|=4);var a=e.memoizedProps,o=e.stateNode;t=bc(a,o),o=bc(n.memoizedProps,o);var s=Sc(a.default,a.update);s===`none`?t=!1:(a=n.memoizedState,n.memoizedState=null,n=e.child,v0=0,t=rv(e,n,t,o,s,a,!0),v0!==(a===null?0:a.length)&&(e.flags|=32)),e.flags&4&&t?(i4(e,e.memoizedProps.onUpdate),g0=i):i!==null&&(i.push.apply(i,g0),g0=i),uv=e.flags&32?!0:r;break;default:oy(t,e)}}function cy(e,t){if(t.subtreeFlags&8772)for(t=t.child;t!==null;)gv(e,t.alternate,t),t=t.sibling}function ly(e,t){for(e=e.child;e!==null;){var n=e,r=t;switch(n.tag){case 0:case 11:case 14:case 15:C1(4,n,n.return),ly(n,r);break;case 1:e0(n,n.return);var i=n.stateNode;typeof i.componentWillUnmount==`function`&&T1(n,n.return,i),ly(n,r);break;case 27:r&2&&lx(n.stateNode,n.type,n.memoizedProps);case 5:e0(n,n.return),n.tag!==5&&n.tag!==27||r0(n),ly(n,r);break;case 6:r0(n);break;case 26:e0(n,n.return),i=n.stateNode,n.memoizedState!==null||i===null||V||i.parentNode.removeChild(i),ly(n,r);break;case 22:n.memoizedState===null&&ly(n,r);break;case 30:e0(n,n.return),ly(n,r);break;case 7:e0(n,n.return);default:ly(n,r)}e=e.sibling}}function uy(e,t,n){for(n=t.subtreeFlags&8772?n:n&-2,t=t.child;t!==null;){var r=t.alternate,i=e,a=t,o=a.flags,s=!!(n&1);switch(a.tag){case 0:case 11:case 15:uy(i,a,n),S1(4,a);break;case 1:if(uy(i,a,n),r=a,typeof(i=r.stateNode).componentDidMount==`function`)try{i.componentDidMount()}catch(e){X(r,r.return,e)}if(r=a,(i=r.updateQueue)!==null){var c=r.stateNode;try{var l=i.shared.hiddenCallbacks;if(l!==null)for(i.shared.hiddenCallbacks=null,i=0;i<l.length;i++)Tf(l[i],c)}catch(e){X(r,r.return,e)}}s&&o&64&&w1(a),E1(a,a.return);break;case 27:n&2&&f0(a);case 5:a.tag!==5&&a.tag!==27||n0(a),uy(i,a,n),s&&r===null&&o&4&&o0(a),E1(a,a.return);break;case 6:n0(a);break;case 26:c=a.stateNode,a.memoizedState!==null||c===null||av||n5(px(c.ownerDocument),a.type,c),uy(i,a,n),s&&r===null&&o&4&&o0(a),E1(a,a.return);break;case 12:uy(i,a,n);break;case 31:uy(i,a,n),s&&o&4&&wv(i,a);break;case 13:uy(i,a,n),s&&o&4&&Tv(i,a);break;case 22:a.memoizedState===null&&uy(i,a,n),E1(a,a.return);break;case 30:uy(i,a,n),E1(a,a.return);break;case 7:E1(a,a.return);default:uy(i,a,n)}t=t.sibling}}function dy(e,t){var n=null;e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),e=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(e=t.memoizedState.cachePool.pool),e!==n&&(e!=null&&e.refCount++,n!=null&&cd(n))}function fy(e,t){e=null,t.alternate!==null&&(e=t.alternate.memoizedState.cache),(t=t.memoizedState.cache)!==e&&(t.refCount++,e!=null&&cd(e))}function py(e,t,n,r){var i=(n&335544064)===n;if(t.subtreeFlags&(i?10262:10256))for(t=t.child;t!==null;)my(e,t,n,r),t=t.sibling;else i&&nv(t)}function my(e,t,n,r){var i=(n&335544064)===n;i&&t.alternate===null&&t.return!==null&&t.return.alternate!==null&&tv(t);var a=t.flags;switch(t.tag){case 0:case 11:case 15:py(e,t,n,r),a&2048&&S1(9,t);break;case 1:py(e,t,n,r);break;case 3:py(e,t,n,r),i&&pv&&(e=e.containerInfo,(e=e.nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e).style.viewTransitionName===`root`&&(e.style.viewTransitionName=``),(e=e.ownerDocument.documentElement)!==null&&e.style.viewTransitionName===`none`&&(e.style.viewTransitionName=``)),a&2048&&(a=null,t.alternate!==null&&(a=t.alternate.memoizedState.cache),(t=t.memoizedState.cache)!==a&&(t.refCount++,a!=null&&cd(a)));break;case 12:if(a&2048){py(e,t,n,r),a=t.stateNode;try{var o=t.memoizedProps,s=o.id,c=o.onPostCommit;typeof c==`function`&&c(s,t.alternate===null?`mount`:`update`,a.passiveEffectDuration,-0)}catch(e){X(t,t.return,e)}}else py(e,t,n,r);break;case 31:case 13:py(e,t,n,r);break;case 23:break;case 22:o=t.stateNode,s=t.alternate,t.memoizedState===null?(i&&s!==null&&s.memoizedState!==null&&tv(t),o._visibility&2?py(e,t,n,r):(o._visibility|=2,hy(e,t,n,r,!!(t.subtreeFlags&10256)||!1))):(i&&s!==null&&s.memoizedState===null&&tv(s),o._visibility&2?py(e,t,n,r):gy(e,t)),a&2048&&dy(s,t);break;case 24:py(e,t,n,r),a&2048&&fy(t.alternate,t);break;case 30:i&&(a=t.alternate)!==null&&(x0(a.child,!0),x0(t.child,!0)),py(e,t,n,r);break;default:py(e,t,n,r)}}function hy(e,t,n,r,i){for(i&&=!!(t.subtreeFlags&10256)||!1,t=t.child;t!==null;){var a=e,o=t,s=n,c=r,l=o.flags;switch(o.tag){case 0:case 11:case 15:hy(a,o,s,c,i),S1(8,o);break;case 23:break;case 22:var u=o.stateNode;o.memoizedState===null?(u._visibility|=2,hy(a,o,s,c,i)):u._visibility&2?hy(a,o,s,c,i):gy(a,o),i&&l&2048&&dy(o.alternate,o);break;case 24:hy(a,o,s,c,i),i&&l&2048&&fy(o.alternate,o);break;default:hy(a,o,s,c,i)}t=t.sibling}}function gy(e,t){if(t.subtreeFlags&10256)for(t=t.child;t!==null;){var n=e,r=t,i=r.flags;switch(r.tag){case 22:gy(n,r),i&2048&&dy(r.alternate,r);break;case 24:gy(n,r),i&2048&&fy(r.alternate,r);break;default:gy(n,r)}t=t.sibling}}var _y=8192;function vy(e,t,n){if(e.subtreeFlags&_y)for(e=e.child;e!==null;)yy(e,t,n),e=e.sibling}function yy(e,t,n){switch(e.tag){case 26:vy(e,t,n),e.flags&_y&&(e.memoizedState===null?(e=e.stateNode,(t&335544128)===t&&s5(n,e)):c5(n,ny,e.memoizedState,e.memoizedProps));break;case 5:vy(e,t,n),e.flags&_y&&(e=e.stateNode,(t&335544128)===t&&s5(n,e));break;case 3:case 4:var r=ny;ny=px(e.stateNode.containerInfo),vy(e,t,n),ny=r;break;case 22:e.memoizedState===null&&((r=e.alternate)!==null&&r.memoizedState!==null?(r=_y,_y=16777216,vy(e,t,n),_y=r):vy(e,t,n));break;case 30:if((e.flags&_y)!==0&&(r=e.memoizedProps.name)!=null&&r!==`auto`){var i=e.stateNode;i.paired=null,m0===null&&(m0=new Map),m0.set(r,i)}vy(e,t,n);break;default:vy(e,t,n)}}function by(e){var t=e.alternate;if(t!==null&&(e=t.child)!==null){t.child=null;do t=e.sibling,e.sibling=null,e=t;while(e!==null)}}function xy(e){var t=e.deletions;if(e.flags&16){if(t!==null)for(var n=0;n<t.length;n++){var r=t[n];lv=r,wy(r,e)}by(e)}if(e.subtreeFlags&10256)for(e=e.child;e!==null;)Sy(e),e=e.sibling}function Sy(e){switch(e.tag){case 0:case 11:case 15:xy(e),e.flags&2048&&C1(9,e,e.return);break;case 3:case 12:xy(e);break;case 22:var t=e.stateNode;e.memoizedState!==null&&t._visibility&2&&(e.return===null||e.return.tag!==13)?(t._visibility&=-3,Cy(e)):xy(e);break;default:xy(e)}}function Cy(e){var t=e.deletions;if(e.flags&16){if(t!==null)for(var n=0;n<t.length;n++){var r=t[n];lv=r,wy(r,e)}by(e)}for(e=e.child;e!==null;){switch((t=e).tag){case 0:case 11:case 15:C1(8,t,t.return),Cy(t);break;case 22:(n=t.stateNode)._visibility&2&&(n._visibility&=-3,Cy(t));break;default:Cy(t)}e=e.sibling}}function wy(e,t){for(;lv!==null;){var n=lv;switch(n.tag){case 0:case 11:case 15:C1(8,n,t);break;case 23:case 22:if(n.memoizedState!==null&&n.memoizedState.cachePool!==null){var r=n.memoizedState.cachePool.pool;r!=null&&r.refCount++}break;case 24:cd(n.memoizedState.cache)}if((r=n.child)!==null)r.return=n,lv=r;else for(n=e;lv!==null;){r=lv;var i=r.sibling,a=r.return;if(bv(r),r===n){lv=null;break}if(i!==null){i.return=a,lv=i;break}lv=a}}}var Ty={getCacheForType:function(e){var t=ed(od),n=t.data.get(e);return n===void 0&&(n=e(),t.data.set(e,n)),n},cacheSignal:function(){return ed(od).controller.signal}},Ey=typeof WeakMap==`function`?WeakMap:Map,U=0,W=null,G=null,K=0,q=0,e2=null,t2=!1,n2=!1,r2=!1,i2=0,J=0,a2=0,o2=0,s2=0,c2=0,l2=0,u2=null,d2=null,f2=!1,p2=0,m2=0,h2=1/0,g2=null,_2=null,Y=0,v2=null,y2=null,b2=0,x2=0,S2=null,C2=null,w2=null,T2=null,E2=null,e4=0,t4=null;function n4(){return U&2&&K!==0?K&-K:E.T===null?En():n6()}function r4(){if(c2===0){if(!(K&536870912)||I){var e=dn;!((dn<<=1)&3932160)&&(dn=262144),c2=e}else c2=536870912}return(e=ap.current)!==null&&(e.flags|=32),c2}function i4(e,t){if(t!=null){var n=e.stateNode,r=n.ref;r===null&&(r=n.ref=t8(bc(e.memoizedProps,n))),T2===null&&(T2=[]),T2.push(t.bind(null,r))}}function a4(e,t,n){(e===W&&(q===2||q===9)||e.cancelPendingCommit!==null)&&(f4(e,0),l4(e,K,c2,!1)),bn(e,n),U&2&&e===W||(e===W&&(!(U&2)&&(o2|=n),J===4&&l4(e,K,c2,!1)),S3(e))}function o4(e,t,n){if(U&6)throw Error(s(327));var r=!n&&!(t&127)&&(t&e.expiredLanes)===0||hn(e,t),i=r?b4(e,t):v4(e,t,!0),a=r;do{if(i===0){n2&&!r&&l4(e,t,0,!1);break}if(n=e.current.alternate,a&&!c4(n))i=v4(e,t,!1),a=!1;else{if(i===2){if(a=t,e.errorRecoveryDisabledLanes&a)var o=0;else o=e.pendingLanes&-536870913,o=o===0?o&536870912?536870912:0:o;if(o!==0){t=o;e:{var c=e;i=u2;var l=c.current.memoizedState.isDehydrated;if(l&&(f4(c,o).flags|=256),(o=v4(c,o,!1))!==2&&o!==6){if(r2&&!l){c.errorRecoveryDisabledLanes|=a,o2|=a,i=4;break e}a=d2,d2=i,a!==null&&(d2===null?d2=a:d2.push.apply(d2,a))}i=o}if(a=!1,i!==2)continue}}if(i===1){f4(e,0),l4(e,t,0,!0);break}e:{switch(r=e,a=i){case 0:case 1:throw Error(s(345));case 4:if((t&4194048)!==t&&(t&62914560)!==t)break;case 6:l4(r,t,c2,!t2);break e;case 2:d2=null;break;case 3:case 5:break;default:throw Error(s(329))}if((t&62914560)===t&&(i=p2+300-xt(),10<i)){if(l4(r,t,c2,!t2),mn(r,0,!0)!==0)break e;b2=t,r.timeoutHandle=ub(s4.bind(null,r,n,d2,g2,f2,t,c2,o2,l2,t2,a,`Throttled`,-0,0),i);break e}s4(r,n,d2,g2,f2,t,c2,o2,l2,t2,a,null,-0,0)}break}}while(1);S3(e)}function s4(e,t,n,r,i,a,o,s,c,l,u,d,f,p){e.timeoutHandle=-1;var m=t.subtreeFlags,h=(a&335544064)===a;d=null,(h||m&8192||(m&16785408)==16785408)&&(d={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:Si},m0=null,yy(t,a,d),h&&(m=d,h=e.containerInfo,(h=(h.nodeType===9?h:h.ownerDocument).__reactViewTransition)!=null&&(m.count++,m.waitingForViewTransition=!0,m=f5.bind(m),h.finished.then(m,m))),m=(a&62914560)===a?p2-xt():(a&4194048)===a?m2-xt():0,(m=u5(d,m))!==null)?(b2=a,e.cancelPendingCommit=m(e3.bind(null,e,t,a,n,r,i,o,s,c,l,u,d,null,f,p)),l4(e,a,o,!l)):e3(e,t,a,n,r,i,o,s,c,l,u,d)}function c4(e){for(var t=e;;){var n=t.tag;if((n===0||n===11||n===15)&&t.flags&16384&&(n=t.updateQueue)!==null&&(n=n.stores)!==null)for(var r=0;r<n.length;r++){var i=n[r],a=i.getSnapshot;i=i.value;try{if(!_s(a(),i))return!1}catch{return!1}}if(n=t.child,t.subtreeFlags&16384&&n!==null)n.return=t,t=n;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function l4(e,t,n,r){t=gn(e,t),t&=~s2,t&=~o2,e.suspendedLanes|=t,e.pingedLanes&=~t,r&&(e.warmLanes|=t),r=e.expirationTimes;for(var i=t;0<i;){var a=31-sn(i),o=1<<a;r[a]=-1,i&=~o}n!==0&&Sn(e,n,t)}function u4(){return U&6?!0:(C3(0,!1),!1)}function d4(){if(G!==null){if(q===0)var e=G.return;else e=G,yu=vu=null,am(e),sf=null,cf=0,e=G;for(;e!==null;)x1(e.alternate,e),e=e.return;G=null}}function f4(e,t){var n=e.timeoutHandle;return n!==-1&&(e.timeoutHandle=-1,db(n)),(n=e.cancelPendingCommit)!==null&&(e.cancelPendingCommit=null,n()),b2=0,d4(),W=e,G=n=ul(e.current,null),K=t,q=0,e2=null,t2=!1,n2=hn(e,t),r2=!1,l2=c2=s2=o2=a2=J=0,d2=u2=null,f2=!1,i2=gn(e,t),el(),n}function p4(e,t){L=null,E.H=hg,t===Cd||t===Td?(t=af(),q=3):t===wd?(t=af(),q=4):q=t===o_?8:typeof t==`object`&&t&&typeof t.then==`function`?6:1,e2=t,G===null&&(J=1,e_(e,vl(t,e.current)))}function m4(){var e=ap.current;return e===null?!0:(K&4194048)===K?op===null:(K&62914560)===K||K&536870912?e===op:!1}function h4(){var e=E.H;return E.H=hg,e===null?hg:e}function g4(){var e=E.A;return E.A=Ty,e}function _4(){J=4,t2||(K&4194048)!==K&&ap.current!==null||(n2=!0),!(a2&0x7ffffff)&&!(o2&0x7ffffff)||W===null||l4(W,K,c2,!1)}function v4(e,t,n){var r=U;U|=2;var i=h4(),a=g4();(W!==e||K!==t)&&(g2=null,f4(e,t)),t=!1;var o=J;e:do try{if(q!==0&&G!==null){var s=G,c=e2;switch(q){case 8:d4(),o=6;break e;case 3:case 2:case 9:case 6:ap.current===null&&(t=!0);var l=q;if(q=0,e2=null,w4(e,s,c,l),n&&n2){o=0;break e}break;default:l=q,q=0,e2=null,w4(e,s,c,l)}}y4(),o=J;break}catch(t){p4(e,t)}while(1);return t&&e.shellSuspendCounter++,yu=vu=null,U=r,E.H=i,E.A=a,G===null&&(W=null,K=0,el()),o}function y4(){for(;G!==null;)S4(G)}function b4(e,t){var n=U;U|=2;var r=h4(),i=g4();W!==e||K!==t?(g2=null,h2=xt()+500,f4(e,t)):n2=hn(e,t);e:do try{if(q!==0&&G!==null){t=G;var a=e2;t:switch(q){case 1:q=0,e2=null,w4(e,t,a,1);break;case 2:case 9:if(ef(a)){q=0,e2=null,C4(t);break}t=function(){q!==2&&q!==9||W!==e||(q=7),S3(e)},a.then(t,t);break e;case 3:q=7;break e;case 4:q=5;break e;case 7:ef(a)?(q=0,e2=null,C4(t)):(q=0,e2=null,w4(e,t,a,7));break;case 5:var o=null;switch(G.tag){case 26:o=G.memoizedState;case 5:case 27:var c=G;if(o?a5(o):c.stateNode.complete){q=0,e2=null;var l=c.sibling;if(l!==null)G=l;else{var u=c.return;u===null?G=null:(G=u,T4(u))}break t}}q=0,e2=null,w4(e,t,a,5);break;case 6:q=0,e2=null,w4(e,t,a,6);break;case 8:d4(),J=6;break e;default:throw Error(s(462))}}x4();break}catch(t){p4(e,t)}while(1);return yu=vu=null,E.H=r,E.A=i,U=n,G===null?(W=null,K=0,el(),J):0}function x4(){for(;G!==null&&!yt();)S4(G)}function S4(e){var t=p1(e.alternate,e,i2);e.memoizedProps=e.pendingProps,t===null?T4(e):G=t}function C4(e){var t=e,n=t.alternate;switch(t.tag){case 15:case 0:t=b_(n,t,t.pendingProps,t.type,void 0,K);break;case 11:t=b_(n,t,t.pendingProps,t.type.render,t.ref,K);break;case 5:am(t);var r=t;r===ou&&(I?(fu(r),r.tag===5&&r.stateNode!=null&&(F=r.stateNode)):(fu(r),I=!0));default:x1(n,t),t=G=dl(t,i2),t=p1(n,t,i2)}e.memoizedProps=e.pendingProps,t===null?T4(e):G=t}function w4(e,t,n,r){yu=vu=null,am(t),sf=null,cf=0;var i=t.return;try{if(a_(e,i,t,n,K)){J=1,e_(e,vl(n,e.current)),G=null;return}}catch(t){if(i!==null)throw G=i,t;J=1,e_(e,vl(n,e.current)),G=null;return}t.flags&32768?(I||r===1?e=!0:n2||K&536870912?e=!1:(t2=e=!0,(r===2||r===9||r===3||r===6)&&(r=ap.current)!==null&&r.tag===13&&(r.flags|=16384)),E4(t,e)):T4(t)}function T4(e){var t=e;do{if(t.flags&32768){E4(t,t2);return}e=t.return;var n=y1(t.alternate,t,i2);if(n!==null){G=n;return}if((t=t.sibling)!==null){G=t;return}G=t=e}while(t!==null);J===0&&(J=5)}function E4(e,t){do{var n=b1(e.alternate,e);if(n!==null){n.flags&=32767,G=n;return}if((n=e.return)!==null&&(n.flags|=32768,n.subtreeFlags=0,n.deletions=null),!t&&(e=e.sibling)!==null){G=e;return}G=e=n}while(e!==null);J=6,G=null}function e3(e,t,n,r,i,a,o,c,l,u,d,f){e.cancelPendingCommit=null;do c3();while(Y!==0);if(U&6)throw Error(s(327));if(t!==null){if(t===e.current)throw Error(s(177));e===W&&(G=W=null,K=0),y2=t,v2=e,b2=n,S2=i,C2=r,t3(e,t,n,o,c,l,f)}}function t3(e,t,n,r,i,a,o){var s=t.lanes|t.childLanes;if(x2=s,s|=Ec,xn(e,n,s,r,i,a),T2=null,(n&335544064)===n?(E2=function(e){var t=e.transitionTypes;return e.transitionTypes=null,t}(e),r=10262):(E2=null,r=10256),(t.subtreeFlags&r)!==0||(t.flags&r)!==0?(e.callbackNode=null,e.callbackPriority=0,function(e,t){return _t(e,t)}(Tt,function(){return l3(),null})):(e.callbackNode=null,e.callbackPriority=0),p0=!1,r=!!(t.flags&13878),t.subtreeFlags&13878||r){r=E.T,E.T=null,i=D.p,D.p=2,a=U,U|=4;try{mv(e,t,n)}finally{U=a,D.p=i,E.T=r}}Y=1,p0?w2=Eb(o,e.containerInfo,E2,i3,a3,r3,o3,l3,n3,null,null):(i3(),a3(),o3())}function n3(e){Y!==0&&(0,v2.onRecoverableError)(e,{componentStack:null})}function r3(){Y===3&&(Y=0,sy(y2,v2),Y=4)}function i3(){if(Y===1){Y=0;var e=v2,t=y2,n=b2,r=!!(t.flags&13878);if(t.subtreeFlags&13878||r){r=E.T,E.T=null;var i=D.p;D.p=2;var a=U;U|=4;try{dv=fv=!1,ry(t,e,n),n=rb;var o=Cs(e.containerInfo),s=n.focusedElem,c=n.selectionRange;if(o!==s&&s&&s.ownerDocument&&Ss(s.ownerDocument.documentElement,s)){if(c!==null&&ws(s)){var l=c.start,u=c.end;if(u===void 0&&(u=l),`selectionStart`in s)s.selectionStart=l,s.selectionEnd=Math.min(u,s.value.length);else{var d=s.ownerDocument||document,f=d&&d.defaultView||window;if(f.getSelection){var p=f.getSelection(),m=s.textContent.length,h=Math.min(c.start,m),g=c.end===void 0?h:Math.min(c.end,m);!p.extend&&h>g&&(o=g,g=h,h=o);var _=xs(s,h),v=xs(s,g);if(_&&v&&(p.rangeCount!==1||p.anchorNode!==_.node||p.anchorOffset!==_.offset||p.focusNode!==v.node||p.focusOffset!==v.offset)){var y=d.createRange();y.setStart(_.node,_.offset),p.removeAllRanges(),h>g?(p.addRange(y),p.extend(v.node,v.offset)):(y.setEnd(v.node,v.offset),p.addRange(y))}}}}for(d=[],p=s;p=p.parentNode;)p.nodeType===1&&d.push({element:p,left:p.scrollLeft,top:p.scrollTop});for(typeof s.focus==`function`&&s.focus(),s=0;s<d.length;s++){var b=d[s];b.element.scrollLeft=b.left,b.element.scrollTop=b.top}}T5=!!nb,rb=nb=null}finally{U=a,D.p=i,E.T=r}}e.current=t,Y=2}}function a3(){if(Y===2){Y=0;var e=v2,t=y2,n=!!(t.flags&8772);if(t.subtreeFlags&8772||n){n=E.T,E.T=null;var r=D.p;D.p=2;var i=U;U|=4;try{gv(e,t.alternate,t)}finally{U=i,D.p=r,E.T=n}}Y=3}}function o3(){if(Y===4||Y===3){Y=0;var e=w2;w2=null,bt();var t=v2,n=y2,r=b2,i=C2,a=(r&335544064)===r?10262:10256;if((n.subtreeFlags&a)!==0||(n.flags&a)!==0?Y=5:(Y=0,y2=v2=null,s3(t,t.pendingLanes)),(a=t.pendingLanes)===0&&(_2=null),Tn(r),n=n.stateNode,an&&typeof an.onCommitFiberRoot==`function`)try{an.onCommitFiberRoot(rn,n,void 0,(n.current.flags&128)==128)}catch{}if(i!==null){n=E.T,a=D.p,D.p=2,E.T=null;try{for(var o=t.onRecoverableError,s=0;s<i.length;s++){var c=i[s];o(c.value,{componentStack:c.stack})}}finally{E.T=n,D.p=a}}if(i=T2,o=E2,E2=null,i!==null&&(T2=null,o===null&&(o=[]),e!==null))for(c=0;c<i.length;c++)(n=(0,i[c])(o))!==void 0&&e.finished.finally(n);b2&3&&c3(),S3(t),a=t.pendingLanes,r&261930&&a&42?t===t4?e4++:(e4=0,t4=t):(e4=0,t4=null),C3(0,!1)}}function s3(e,t){(e.pooledCacheLanes&=t)===0&&(t=e.pooledCache)!=null&&(e.pooledCache=null,cd(t))}function c3(){return w2!==null&&(w2.skipTransition(),w2=null),i3(),a3(),o3(),l3()}function l3(){if(Y!==5)return!1;var e=v2,t=x2;x2=0;var n=Tn(b2),r=E.T,i=D.p;try{D.p=32>n?32:n,E.T=null,n=S2,S2=null;var a=v2,o=b2;if(Y=0,y2=v2=null,b2=0,U&6)throw Error(s(331));var c=U;if(U|=4,Sy(a.current),my(a,a.current,o,n),U=c,C3(0,!1),an&&typeof an.onPostCommitFiberRoot==`function`)try{an.onPostCommitFiberRoot(rn,a)}catch{}return!0}finally{D.p=i,E.T=r,s3(e,t)}}function u3(e,t,n){t=vl(n,t),t=n_(e.stateNode,t,2),(e=yf(e,t,2))!==null&&(bn(e,2),S3(e))}function X(e,t,n){if(e.tag===3)u3(e,e,n);else for(;t!==null;){if(t.tag===3){u3(t,e,n);break}if(t.tag===1){var r=t.stateNode;if(typeof t.type.getDerivedStateFromError==`function`||typeof r.componentDidCatch==`function`&&(_2===null||!_2.has(r))){e=vl(n,e),n=r_(2),(r=yf(t,n,2))!==null&&(i_(n,r,t,e),bn(r,2),S3(r));break}}t=t.return}}function d3(e,t,n){var r=e.pingCache;if(r===null){r=e.pingCache=new Ey;var i=new Set;r.set(t,i)}else(i=r.get(t))===void 0&&(i=new Set,r.set(t,i));i.has(n)||(r2=!0,i.add(n),e=f3.bind(null,e,t,n),t.then(e,e))}function f3(e,t,n){var r=e.pingCache;r!==null&&r.delete(t),e.pingedLanes|=e.suspendedLanes&n,e.warmLanes&=~n,W===e&&(K&n)===n&&(J===4||J===3&&(K&62914560)===K&&300>xt()-p2?U&2?s2|=n:f4(e,0):s2|=n,l2===K&&(l2=0)),S3(e)}function p3(e,t){t===0&&(t=vn()),(e=rl(e,t))!==null&&(bn(e,t),S3(e))}function m3(e){var t=e.memoizedState,n=0;t!==null&&(n=t.retryLane),p3(e,n)}function h3(e,t){var n=0;switch(e.tag){case 31:case 13:var r=e.stateNode,i=e.memoizedState;i!==null&&(n=i.retryLane);break;case 19:r=e.stateNode;break;case 22:r=e.stateNode._retryCache;break;default:throw Error(s(314))}r!==null&&r.delete(t),p3(e,n)}var g3=null,_3=null,v3=!1,y3=!1,b3=!1,x3=0;function S3(e){e!==_3&&e.next===null&&(_3===null?g3=_3=e:_3=_3.next=e),y3=!0,v3||(v3=!0,mb(function(){U&6?_t(Ct,w3):T3()}))}function C3(e,t){if(!b3&&y3){b3=!0;do for(var n=!1,r=g3;r!==null;){if(!t){if(e!==0){var i=r.pendingLanes;if(i===0)var a=0;else{var o=r.suspendedLanes,s=r.pingedLanes;a=(1<<31-sn(42|e)+1)-1,a&=i&~(o&~s),a=a&0xc000095?a&0xc000095|1:a?a|2:0}a!==0&&(n=!0,t6(r,a))}else a=K,!((a=mn(r,r===W?a:0,r.cancelPendingCommit!==null||r.timeoutHandle!==-1))&3)||hn(r,a)||(n=!0,t6(r,a))}r=r.next}while(n);b3=!1}}function w3(){T3()}function T3(){y3=v3=!1;var e=0;x3!==0&&function(){var e=window.event;return e&&e.type===`popstate`?e!==lb&&(lb=e,!0):(lb=null,!1)}()&&(e=x3);for(var t=xt(),n=null,r=g3;r!==null;){var i=r.next,a=E3(r,t);a===0?(r.next=null,n===null?g3=i:n.next=i,i===null&&(_3=n)):(n=r,(e!==0||a&3)&&(y3=!0)),r=i}Y!==0&&Y!==5||C3(e,!1),x3!==0&&(x3=0)}function E3(e,t){for(var n=e.suspendedLanes,r=e.pingedLanes,i=e.expirationTimes,a=e.pendingLanes&-62914561;0<a;){var o=31-sn(a),s=1<<o,c=i[o];c===-1?((s&n)===0||(s&r)!==0)&&(i[o]=_n(s,t)):c<=t&&(e.expiredLanes|=s),a&=~s}if(t=W,n=K,n=mn(e,e===t?n:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),r=e.callbackNode,n===0||e===t&&(q===2||q===9)||e.cancelPendingCommit!==null)return r!==null&&r!==null&&vt(r),e.callbackNode=null,e.callbackPriority=0;if(!(n&3)||hn(e,n)){if((t=n&-n)===e.callbackPriority)return t;switch(r!==null&&vt(r),Tn(n)){case 2:case 8:n=wt;break;case 32:n=Tt;break;case 268435456:n=en;break;default:n=Tt}return r=e6.bind(null,e),n=_t(n,r),e.callbackPriority=t,e.callbackNode=n,t}return r!==null&&r!==null&&vt(r),e.callbackPriority=2,e.callbackNode=null,2}function e6(e,t){if(Y!==0&&Y!==5)return e.callbackNode=null,e.callbackPriority=0,null;var n=e.callbackNode;if(c3()&&e.callbackNode!==n)return null;var r=K;return(r=mn(e,e===W?r:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1))===0?null:(o4(e,r,t),E3(e,xt()),e.callbackNode!=null&&e.callbackNode===n?e6.bind(null,e):null)}function t6(e,t){if(c3())return null;o4(e,t,!0)}function n6(){if(x3===0){var e=pd;e===0&&(e=un,!((un<<=1)&261888)&&(un=256)),x3=e}return x3}function r6(e){return e==null||typeof e==`symbol`||typeof e==`boolean`?null:typeof e==`function`?e:xi(e)}function i6(e,t,n,r,i){if(t===`submit`&&n&&n.stateNode===i){var a=r6((i[rr]||null).action),o=r.submitter;o&&(t=(t=o[rr]||null)?r6(t.formAction):o.getAttribute(`formAction`))!==null&&(a=t,o=null);var s=new ha(`action`,`action`,null,r,i);e.push({event:s,listeners:[{instance:null,listener:function(){if(r.defaultPrevented){if(x3!==0){var e=new FormData(i,o);tg(n,{pending:!0,data:e,method:i.method,action:a},null,e)}}else typeof a==`function`&&(s.preventDefault(),e=new FormData(i,o),tg(n,{pending:!0,data:e,method:i.method,action:a},a,e))},currentTarget:i}]})}}for(var a6=0;a6<_c.length;a6++){var o6=_c[a6];vc(o6.toLowerCase(),`on`+(o6[0].toUpperCase()+o6.slice(1)))}vc(lc,`onAnimationEnd`),vc(uc,`onAnimationIteration`),vc(dc,`onAnimationStart`),vc(`dblclick`,`onDoubleClick`),vc(`focusin`,`onFocus`),vc(`focusout`,`onBlur`),vc(fc,`onTransitionRun`),vc(pc,`onTransitionStart`),vc(mc,`onTransitionCancel`),vc(hc,`onTransitionEnd`),yr(`onMouseEnter`,[`mouseout`,`mouseover`]),yr(`onMouseLeave`,[`mouseout`,`mouseover`]),yr(`onPointerEnter`,[`pointerout`,`pointerover`]),yr(`onPointerLeave`,[`pointerout`,`pointerover`]),vr(`onChange`,`change click focusin focusout input keydown keyup selectionchange`.split(` `)),vr(`onSelect`,`focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange`.split(` `)),vr(`onBeforeInput`,[`compositionend`,`keypress`,`textInput`,`paste`]),vr(`onCompositionEnd`,`compositionend focusout keydown keypress keyup mousedown`.split(` `)),vr(`onCompositionStart`,`compositionstart focusout keydown keypress keyup mousedown`.split(` `)),vr(`onCompositionUpdate`,`compositionupdate focusout keydown keypress keyup mousedown`.split(` `));var s6=`abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting`.split(` `),c6=new Set(`beforetoggle cancel close invalid load scroll scrollend toggle`.split(` `).concat(s6));function l6(e,t){t=!!(t&4);for(var n=0;n<e.length;n++){var r=e[n],i=r.event;r=r.listeners;e:{var a=void 0;if(t)for(var o=r.length-1;0<=o;o--){var s=r[o],c=s.instance,l=s.currentTarget;if(s=s.listener,c!==a&&i.isPropagationStopped())break e;a=s,i.currentTarget=l;try{a(i)}catch(e){Cc(e)}i.currentTarget=null,a=c}else for(o=0;o<r.length;o++){if(s=r[o],c=s.instance,l=s.currentTarget,s=s.listener,c!==a&&i.isPropagationStopped())break e;a=s,i.currentTarget=l;try{a(i)}catch(e){Cc(e)}i.currentTarget=null,a=c}}}}function Z(e,t){var n=t[ar];n===void 0&&(n=t[ar]=new Set);var r=e+`__bubble`;n.has(r)||(p6(t,e,2,!1),n.add(r))}function u6(e,t,n){var r=0;t&&(r|=4),p6(n,e,r,t)}var d6=`_reactListening`+Math.random().toString(36).slice(2);function f6(e){if(!e[d6]){e[d6]=!0,gr.forEach(function(t){t!==`selectionchange`&&(c6.has(t)||u6(t,!1,e),u6(t,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[d6]||(t[d6]=!0,u6(`selectionchange`,!1,t))}}function p6(e,t,n,r){switch(a7(t)){case 2:var i=E5;break;case 8:i=e7;break;default:i=t7}n=i.bind(null,t,n,e),i=void 0,!ia||t!==`touchstart`&&t!==`touchmove`&&t!==`wheel`||(i=!0),r?i===void 0?e.addEventListener(t,n,!0):e.addEventListener(t,n,{capture:!0,passive:i}):i===void 0?e.addEventListener(t,n,!1):e.addEventListener(t,n,{passive:i})}function m6(e,t,n,r,i){var a=r;if(!(t&1)&&!(t&2)&&r!==null)e:for(;;){if(r===null)return;var o=r.tag;if(o===3||o===4){var s=r.stateNode.containerInfo;if(s===i)break;if(o===4)for(o=r.return;o!==null;){var l=o.tag;if((l===3||l===4)&&o.stateNode.containerInfo===i)return;o=o.return}for(;s!==null;){if((o=j(s))===null)return;if((l=o.tag)===5||l===6||l===26||l===27){r=a=o;continue e}s=s.parentNode}}r=r.return}ta(function(){var r=a,i=wi(n),o=[];e:{var s=gc.get(e);if(s!==void 0){var l=ha,u=e;switch(e){case`keypress`:if(ua(n)===0)break e;case`keydown`:case`keyup`:l=oo;break;case`focusin`:u=`focus`,l=wa;break;case`focusout`:u=`blur`,l=wa;break;case`beforeblur`:case`afterblur`:l=wa;break;case`click`:if(n.button===2)break e;case`auxclick`:case`dblclick`:case`mousedown`:case`mousemove`:case`mouseup`:case`mouseout`:case`mouseover`:case`contextmenu`:l=Sa;break;case`drag`:case`dragend`:case`dragenter`:case`dragexit`:case`dragleave`:case`dragover`:case`dragstart`:case`drop`:l=Ca;break;case`touchcancel`:case`touchend`:case`touchmove`:case`touchstart`:l=lo;break;case lc:case uc:case dc:l=Ta;break;case hc:l=uo;break;case`scroll`:case`scrollend`:l=_a;break;case`wheel`:l=fo;break;case`copy`:case`cut`:case`paste`:l=Ea;break;case`gotpointercapture`:case`lostpointercapture`:case`pointercancel`:case`pointerdown`:case`pointermove`:case`pointerout`:case`pointerover`:case`pointerup`:l=so;break;case`submit`:l=co;break;case`toggle`:case`beforetoggle`:l=po}var d=!!(t&4),f=!d&&(e===`scroll`||e===`scrollend`),p=d?s===null?null:s+`Capture`:s;d=[];for(var m=r,h;m!==null;){var g=m;if(h=g.stateNode,(g=g.tag)!==5&&g!==26&&g!==27||h===null||p===null||(g=na(m,p))!=null&&d.push(h6(m,g,h)),f)break;m=m.return}0<d.length&&(s=new l(s,u,null,n,i),o.push({event:s,listeners:d}))}}if(!(t&7)){e:{if(l=e===`mouseover`||e===`pointerover`,s=e===`mouseout`||e===`pointerout`,l&&n!==Ci&&(u=n.relatedTarget||n.fromElement)&&(j(u)||u[ir]))break e;(s||l)&&(u=i.window===i?i:(l=i.ownerDocument)?l.defaultView||l.parentWindow:window,s?(l=n.relatedTarget||n.toElement,s=r,(l=l?j(l):null)!==null&&(f=c(l),d=l.tag,l!==f||d!==5&&d!==27&&d!==6)&&(l=null)):(s=null,l=r),s!==l&&(d=Sa,g=`onMouseLeave`,p=`onMouseEnter`,m=`mouse`,(e===`pointerout`||e===`pointerover`)&&(d=so,g=`onPointerLeave`,p=`onPointerEnter`,m=`pointer`),f=s==null?u:fr(s),h=l==null?u:fr(l),u=new d(g,m+`leave`,s,n,i),u.target=f,u.relatedTarget=h,g=null,j(i)===r&&(d=new d(p,m+`enter`,l,n,i),d.target=h,d.relatedTarget=f,g=d),f=g,d=s&&l?ne(s,l,_6):null,s!==null&&v6(o,u,s,d,!1),l!==null&&f!==null&&v6(o,f,l,d,!0)))}e:{if(s=r?fr(r):window,(l=s.nodeName&&s.nodeName.toLowerCase())===`select`||l===`input`&&s.type===`file`)var _=os;else if(es(s)){if(ss)_=gs;else{_=ms;var v=ps}}else!(l=s.nodeName)||l.toLowerCase()!==`input`||s.type!==`checkbox`&&s.type!==`radio`?r&&vi(r.elementType)&&(_=os):_=hs;if(_&&=_(e,r)){ts(o,_,n,i);break e}v&&v(e,s,r)}switch(v=r?fr(r):window,e){case`focusin`:(es(v)||v.contentEditable===`true`)&&(Es=v,ec=r,tc=null);break;case`focusout`:tc=ec=Es=null;break;case`mousedown`:nc=!0;break;case`contextmenu`:case`mouseup`:case`dragend`:nc=!1,rc(o,n,i);break;case`selectionchange`:if(Ts)break;case`keydown`:case`keyup`:rc(o,n,i)}var y;if(ho)e:{switch(e){case`compositionstart`:var b=`onCompositionStart`;break e;case`compositionend`:b=`onCompositionEnd`;break e;case`compositionupdate`:b=`onCompositionUpdate`;break e}b=void 0}else Co?xo(e,n)&&(b=`onCompositionEnd`):e===`keydown`&&n.keyCode===229&&(b=`onCompositionStart`);b&&(vo&&n.locale!==`ko`&&(Co||b!==`onCompositionStart`?b===`onCompositionEnd`&&Co&&(y=la()):(oa=i,sa=`value`in oa?oa.value:oa.textContent,Co=!0)),v=g6(r,b),0<v.length&&(b=new eo(b,e,null,n,i),o.push({event:b,listeners:v}),(y||(y=So(n))!==null)&&(b.data=y))),(y=_o?wo(e,n):To(e,n))&&(b=g6(r,`onBeforeInput`),0<b.length&&(v=new eo(`onBeforeInput`,`beforeinput`,null,n,i),o.push({event:v,listeners:b}),v.data=y)),i6(o,e,r,n,i)}l6(o,t)})}function h6(e,t,n){return{instance:e,listener:t,currentTarget:n}}function g6(e,t){for(var n=t+`Capture`,r=[];e!==null;){var i=e,a=i.stateNode;if((i=i.tag)!==5&&i!==26&&i!==27||a===null||((i=na(e,n))!=null&&r.unshift(h6(e,i,a)),(i=na(e,t))!=null&&r.push(h6(e,i,a))),e.tag===3)return r;e=e.return}return[]}function _6(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5&&e.tag!==27);return e||null}function v6(e,t,n,r,i){for(var a=t._reactName,o=[];n!==null&&n!==r;){var s=n,c=s.alternate,l=s.stateNode;if(s=s.tag,c!==null&&c===r)break;s!==5&&s!==26&&s!==27||l===null||(c=l,i?(l=na(n,a))!=null&&o.unshift(h6(n,l,c)):i||(l=na(n,a))!=null&&o.push(h6(n,l,c))),n=n.return}o.length!==0&&e.push({event:t,listeners:o})}var y6=/\r\n?/g,b6=/\u0000|\uFFFD/g;function x6(e){return(typeof e==`string`?e:``+e).replace(y6,`
`).replace(b6,``)}function S6(e,t){return t=x6(t),x6(e)===t}function Q(e,t,n,r,i,a){switch(n){case`children`:if(typeof r==`string`)t===`body`||t===`textarea`&&r===``||mi(e,r);else if(typeof r==`number`||typeof r==`bigint`)t!==`body`&&mi(e,``+r);else return;break;case`className`:Er(e,`class`,r);break;case`tabIndex`:Er(e,`tabindex`,r);break;case`dir`:case`role`:case`viewBox`:case`width`:case`height`:Er(e,n,r);break;case`style`:_i(e,r,a);return;case`data`:if(t!==`object`){Er(e,`data`,r);break}case`src`:case`href`:if(r===``&&(t!==`a`||n!==`href`)||r==null||typeof r==`function`||typeof r==`symbol`||typeof r==`boolean`){e.removeAttribute(n);break}r=xi(r),e.setAttribute(n,r);break;case`action`:case`formAction`:if(typeof r==`function`){e.setAttribute(n,`javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')`);break}if(typeof a==`function`&&(n===`formAction`?(t!==`input`&&Q(e,t,`name`,i.name,i,null),Q(e,t,`formEncType`,i.formEncType,i,null),Q(e,t,`formMethod`,i.formMethod,i,null),Q(e,t,`formTarget`,i.formTarget,i,null)):(Q(e,t,`encType`,i.encType,i,null),Q(e,t,`method`,i.method,i,null),Q(e,t,`target`,i.target,i,null))),r==null||typeof r==`symbol`||typeof r==`boolean`){e.removeAttribute(n);break}r=xi(r),e.setAttribute(n,r);break;case`onClick`:r!=null&&(e.onclick=Si);return;case`onScroll`:r!=null&&Z(`scroll`,e);return;case`onScrollEnd`:r!=null&&Z(`scrollend`,e);return;case`dangerouslySetInnerHTML`:if(r!=null){if(typeof r!=`object`||!(`__html`in r))throw Error(s(61));if((n=r.__html)!=null){if(i.children!=null)throw Error(s(60));a?.__html!==n&&(e.innerHTML=n)}}break;case`multiple`:e.multiple=r&&typeof r!=`function`&&typeof r!=`symbol`;break;case`muted`:e.muted=r&&typeof r!=`function`&&typeof r!=`symbol`;break;case`suppressContentEditableWarning`:case`suppressHydrationWarning`:case`defaultValue`:case`defaultChecked`:case`innerHTML`:case`ref`:case`autoFocus`:break;case`xlinkHref`:if(r==null||typeof r==`function`||typeof r==`boolean`||typeof r==`symbol`){e.removeAttribute(`xlink:href`);break}n=xi(r),e.setAttributeNS(`http://www.w3.org/1999/xlink`,`xlink:href`,n);break;case`contentEditable`:case`spellCheck`:case`draggable`:case`value`:case`autoReverse`:case`externalResourcesRequired`:case`focusable`:case`preserveAlpha`:r!=null&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,r):e.removeAttribute(n);break;case`inert`:case`allowFullScreen`:case`async`:case`autoPlay`:case`controls`:case`credentialless`:case`default`:case`defer`:case`disabled`:case`disablePictureInPicture`:case`disableRemotePlayback`:case`formNoValidate`:case`hidden`:case`loop`:case`noModule`:case`noValidate`:case`open`:case`playsInline`:case`readOnly`:case`required`:case`reversed`:case`scoped`:case`seamless`:case`itemScope`:r&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,``):e.removeAttribute(n);break;case`capture`:case`download`:!0===r?e.setAttribute(n,``):!1!==r&&r!=null&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,r):e.removeAttribute(n);break;case`cols`:case`rows`:case`size`:case`span`:r!=null&&typeof r!=`function`&&typeof r!=`symbol`&&!isNaN(r)&&1<=r?e.setAttribute(n,r):e.removeAttribute(n);break;case`rowSpan`:case`start`:r==null||typeof r==`function`||typeof r==`symbol`||isNaN(r)?e.removeAttribute(n):e.setAttribute(n,r);break;case`popover`:Z(`beforetoggle`,e),Z(`toggle`,e),Tr(e,`popover`,r);break;case`xlinkActuate`:ei(e,`http://www.w3.org/1999/xlink`,`xlink:actuate`,r);break;case`xlinkArcrole`:ei(e,`http://www.w3.org/1999/xlink`,`xlink:arcrole`,r);break;case`xlinkRole`:ei(e,`http://www.w3.org/1999/xlink`,`xlink:role`,r);break;case`xlinkShow`:ei(e,`http://www.w3.org/1999/xlink`,`xlink:show`,r);break;case`xlinkTitle`:ei(e,`http://www.w3.org/1999/xlink`,`xlink:title`,r);break;case`xlinkType`:ei(e,`http://www.w3.org/1999/xlink`,`xlink:type`,r);break;case`xmlBase`:ei(e,`http://www.w3.org/XML/1998/namespace`,`xml:base`,r);break;case`xmlLang`:ei(e,`http://www.w3.org/XML/1998/namespace`,`xml:lang`,r);break;case`xmlSpace`:ei(e,`http://www.w3.org/XML/1998/namespace`,`xml:space`,r);break;case`is`:Tr(e,`is`,r);break;case`innerText`:case`textContent`:return;default:if(!(2<n.length)||n[0]!==`o`&&n[0]!==`O`||n[1]!==`n`&&n[1]!==`N`)n=yi.get(n)||n,Tr(e,n,r);else return}N=!0}function C6(e,t,n,r,i,a){switch(n){case`style`:_i(e,r,a);return;case`dangerouslySetInnerHTML`:if(r!=null){if(typeof r!=`object`||!(`__html`in r))throw Error(s(61));if((n=r.__html)!=null){if(i.children!=null)throw Error(s(60));a?.__html!==n&&(e.innerHTML=n)}}break;case`children`:if(typeof r==`string`)mi(e,r);else if(typeof r==`number`||typeof r==`bigint`)mi(e,``+r);else return;break;case`onScroll`:r!=null&&Z(`scroll`,e);return;case`onScrollEnd`:r!=null&&Z(`scrollend`,e);return;case`onClick`:r!=null&&(e.onclick=Si);return;case`suppressContentEditableWarning`:case`suppressHydrationWarning`:case`innerHTML`:case`ref`:case`innerText`:case`textContent`:return;default:if(!_r.hasOwnProperty(n))e:{if(n[0]===`o`&&n[1]===`n`&&(i=n.endsWith(`Capture`),a=n.slice(2,i?n.length-7:void 0),t=e[rr]||null,typeof(t=t==null?null:t[n])==`function`&&e.removeEventListener(a,t,i),typeof r==`function`)){typeof t!=`function`&&t!==null&&(n in e?e[n]=null:e.hasAttribute(n)&&e.removeAttribute(n)),e.addEventListener(a,r,i);break e}N=!0,n in e?e[n]=r:!0===r?e.setAttribute(n,``):Tr(e,n,r)}return}N=!0}function w6(e,t,n){switch(t){case`div`:case`span`:case`svg`:case`path`:case`a`:case`g`:case`p`:case`li`:break;case`img`:Z(`error`,e),Z(`load`,e);var r=!1,i=!1,a;for(a in n)if(n.hasOwnProperty(a)){var o=n[a];if(o!=null)switch(a){case`src`:r=!0;break;case`srcSet`:i=!0;break;case`children`:case`dangerouslySetInnerHTML`:throw Error(s(137,t));default:Q(e,t,a,o,n,null)}}i&&Q(e,t,`srcSet`,n.srcSet,n,null),r&&Q(e,t,`src`,n.src,n,null);return;case`input`:Z(`invalid`,e);var c=a=o=i=null,l=null,u=null;for(r in n)if(n.hasOwnProperty(r)){var d=n[r];if(d!=null)switch(r){case`name`:i=d;break;case`type`:o=d;break;case`checked`:l=d;break;case`defaultChecked`:u=d;break;case`value`:a=d;break;case`defaultValue`:c=d;break;case`children`:case`dangerouslySetInnerHTML`:if(d!=null)throw Error(s(137,t));break;default:Q(e,t,r,d,n,null)}}li(e,a,c,l,u,o,i,!1);return;case`select`:for(i in Z(`invalid`,e),r=o=a=null,n)if(n.hasOwnProperty(i)&&(c=n[i])!=null)switch(i){case`value`:a=c;break;case`defaultValue`:o=c;break;case`multiple`:r=c;default:Q(e,t,i,c,n,null)}t=a,n=o,e.multiple=!!r,t==null?n!=null&&di(e,!!r,n,!0):di(e,!!r,t,!1);return;case`textarea`:for(o in Z(`invalid`,e),a=i=r=null,n)if(n.hasOwnProperty(o)&&(c=n[o])!=null)switch(o){case`value`:r=c;break;case`defaultValue`:i=c;break;case`children`:a=c;break;case`dangerouslySetInnerHTML`:if(c!=null)throw Error(s(91));break;default:Q(e,t,o,c,n,null)}pi(e,r,i,a);return;case`option`:for(l in n)n.hasOwnProperty(l)&&(r=n[l])!=null&&(l===`selected`?e.selected=r&&typeof r!=`function`&&typeof r!=`symbol`:Q(e,t,l,r,n,null));return;case`dialog`:Z(`beforetoggle`,e),Z(`toggle`,e),Z(`cancel`,e),Z(`close`,e);break;case`iframe`:case`object`:Z(`load`,e);break;case`video`:case`audio`:for(r=0;r<s6.length;r++)Z(s6[r],e);break;case`image`:Z(`error`,e),Z(`load`,e);break;case`details`:Z(`toggle`,e);break;case`embed`:case`source`:case`link`:Z(`error`,e),Z(`load`,e);case`area`:case`base`:case`br`:case`col`:case`hr`:case`keygen`:case`meta`:case`param`:case`track`:case`wbr`:case`menuitem`:for(u in n)if(n.hasOwnProperty(u)&&(r=n[u])!=null)switch(u){case`children`:case`dangerouslySetInnerHTML`:throw Error(s(137,t));default:Q(e,t,u,r,n,null)}return;default:if(vi(t)){for(d in n)n.hasOwnProperty(d)&&(r=n[d])!==void 0&&C6(e,t,d,r,n,void 0);return}}for(c in n)n.hasOwnProperty(c)&&(r=n[c])!=null&&Q(e,t,c,r,n,null)}var T6={};function E6(e,t,n,r){switch(t){case`div`:case`span`:case`svg`:case`path`:case`a`:case`g`:case`p`:case`li`:break;case`input`:var i=null,a=null,o=null,c=null,l=null,u=null,d=null;for(m in n){var f=n[m];if(n.hasOwnProperty(m)&&f!=null)switch(m){case`checked`:case`value`:break;case`defaultValue`:l=f;default:r.hasOwnProperty(m)||Q(e,t,m,null,r,f)}}for(var p in r){var m=r[p];if(f=n[p],r.hasOwnProperty(p)&&(m!=null||f!=null))switch(p){case`type`:m!==f&&(N=!0),a=m;break;case`name`:m!==f&&(N=!0),i=m;break;case`checked`:m!==f&&(N=!0),u=m;break;case`defaultChecked`:m!==f&&(N=!0),d=m;break;case`value`:m!==f&&(N=!0),o=m;break;case`defaultValue`:m!==f&&(N=!0),c=m;break;case`children`:case`dangerouslySetInnerHTML`:if(m!=null)throw Error(s(137,t));break;default:m!==f&&Q(e,t,p,m,r,f)}}ci(e,o,c,l,u,d,a,i);return;case`select`:for(a in m=o=c=p=null,n)if(l=n[a],n.hasOwnProperty(a)&&l!=null)switch(a){case`value`:break;case`multiple`:m=l;default:r.hasOwnProperty(a)||Q(e,t,a,null,r,l)}for(i in r)if(a=r[i],l=n[i],r.hasOwnProperty(i)&&(a!=null||l!=null))switch(i){case`value`:a!==l&&(N=!0),p=a;break;case`defaultValue`:a!==l&&(N=!0),c=a;break;case`multiple`:a!==l&&(N=!0),o=a;default:a!==l&&Q(e,t,i,a,r,l)}t=c,n=o,r=m,p==null?!!r!=!!n&&(t==null?di(e,!!n,n?[]:``,!1):di(e,!!n,t,!0)):di(e,!!n,p,!1);return;case`textarea`:for(c in m=p=null,n)if(i=n[c],n.hasOwnProperty(c)&&i!=null&&!r.hasOwnProperty(c))switch(c){case`value`:case`children`:break;default:Q(e,t,c,null,r,i)}for(o in r)if(i=r[o],a=n[o],r.hasOwnProperty(o)&&(i!=null||a!=null))switch(o){case`value`:i!==a&&(N=!0),p=i;break;case`defaultValue`:i!==a&&(N=!0),m=i;break;case`children`:break;case`dangerouslySetInnerHTML`:if(i!=null)throw Error(s(91));break;default:i!==a&&Q(e,t,o,i,r,a)}fi(e,p,m);return;case`option`:for(var h in n)p=n[h],n.hasOwnProperty(h)&&p!=null&&!r.hasOwnProperty(h)&&(h===`selected`?e.selected=!1:Q(e,t,h,null,r,p));for(l in r)p=r[l],m=n[l],r.hasOwnProperty(l)&&p!==m&&(p!=null||m!=null)&&(l===`selected`?(p!==m&&(N=!0),e.selected=p&&typeof p!=`function`&&typeof p!=`symbol`):Q(e,t,l,p,r,m));return;case`img`:case`link`:case`area`:case`base`:case`br`:case`col`:case`embed`:case`hr`:case`keygen`:case`meta`:case`param`:case`source`:case`track`:case`wbr`:case`menuitem`:for(var g in n)p=n[g],n.hasOwnProperty(g)&&p!=null&&!r.hasOwnProperty(g)&&Q(e,t,g,null,r,p);for(u in r)if(p=r[u],m=n[u],r.hasOwnProperty(u)&&p!==m&&(p!=null||m!=null))switch(u){case`children`:case`dangerouslySetInnerHTML`:if(p!=null)throw Error(s(137,t));break;default:Q(e,t,u,p,r,m)}return;default:if(vi(t)){for(var _ in n)p=n[_],n.hasOwnProperty(_)&&p!==void 0&&!r.hasOwnProperty(_)&&C6(e,t,_,void 0,r,p);for(d in r)p=r[d],m=n[d],!r.hasOwnProperty(d)||p===m||p===void 0&&m===void 0||C6(e,t,d,p,r,m);return}}for(var v in n)p=n[v],n.hasOwnProperty(v)&&p!=null&&!r.hasOwnProperty(v)&&Q(e,t,v,null,r,p);for(f in r)p=r[f],m=n[f],!r.hasOwnProperty(f)||p===m||p==null&&m==null||Q(e,t,f,p,r,m)}function eb(e){switch(e){case`css`:case`script`:case`font`:case`img`:case`image`:case`input`:case`link`:return!0;default:return!1}}function tb(){if(typeof performance.getEntriesByType==`function`){for(var e=0,t=0,n=performance.getEntriesByType(`resource`),r=0;r<n.length;r++){var i=n[r],a=i.transferSize,o=i.initiatorType,s=i.duration;if(a&&s&&eb(o)){for(o=0,s=i.responseEnd,r+=1;r<n.length;r++){var c=n[r],l=c.startTime;if(l>s)break;var u=c.transferSize,d=c.initiatorType;u&&eb(d)&&(c=c.responseEnd,o+=u*(c<s?1:(s-l)/(c-l)))}if(--r,t+=8*(a+o)/(i.duration/1e3),e++,10<e)break}}if(0<e)return t/e/1e6}return navigator.connection&&typeof(e=navigator.connection.downlink)==`number`?e:5}var nb=null,rb=null;function ib(e){return e.nodeType===9?e:e.ownerDocument}function ab(e){switch(e){case`http://www.w3.org/2000/svg`:return 1;case`http://www.w3.org/1998/Math/MathML`:return 2;default:return 0}}function ob(e,t){if(e===0)switch(t){case`svg`:return 1;case`math`:return 2;default:return 0}return e===1&&t===`foreignObject`?0:e}function sb(e,t,n,r){return n=ib(n).createElement(e),n[nr]=r,n[rr]=t,w6(n,e,t),mr(n),n}function cb(e,t){return e===`textarea`||e===`noscript`||typeof t.children==`string`||typeof t.children==`number`||typeof t.children==`bigint`||typeof t.dangerouslySetInnerHTML==`object`&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var lb=null,ub=typeof setTimeout==`function`?setTimeout:void 0,db=typeof clearTimeout==`function`?clearTimeout:void 0,fb=typeof Promise==`function`?Promise:void 0,pb=typeof requestAnimationFrame==`function`?requestAnimationFrame:ub,mb=typeof queueMicrotask==`function`?queueMicrotask:fb===void 0?ub:function(e){return fb.resolve(null).then(e).catch(hb)};function hb(e){setTimeout(function(){throw e})}function gb(e){return e===`head`}function _b(e,t){var n=t,r=0;do{var i=n.nextSibling;if(e.removeChild(n),i&&i.nodeType===8){if((n=i.data)===`/$`||n===`/&`){if(r===0){e.removeChild(i),w7(t);return}r--}else if(n===`$`||n===`$?`||n===`$~`||n===`$!`||n===`&`)r++;else if(n===`html`)ux(e.ownerDocument.documentElement);else if(n===`head`){n=e.ownerDocument.head,ux(n);for(var a=n.firstChild;a;){var o=a.nextSibling,s=a.nodeName;a[lr]||s===`SCRIPT`||s===`STYLE`||s===`LINK`&&a.rel.toLowerCase()===`stylesheet`||n.removeChild(a),a=o}}else n===`body`&&ux(e.ownerDocument.body)}n=i}while(n);w7(t)}function vb(e,t){var n=e;e=0;do{var r=n.nextSibling;if(n.nodeType===1?t?(n._stashedDisplay=n.style.display,n.style.display=`none`):(n.style.display=n._stashedDisplay||``,n.getAttribute(`style`)===``&&n.removeAttribute(`style`)):n.nodeType===3&&(t?(n._stashedText=n.nodeValue,n.nodeValue=``):n.nodeValue=n._stashedText||``),r&&r.nodeType===8){if((n=r.data)===`/$`){if(e===0)break;e--}else n!==`$`&&n!==`$?`&&n!==`$~`&&n!==`$!`||e++}n=r}while(n)}function yb(e,t,n){if(t=CSS.escape(t)===t?t:`r-`+btoa(t).replace(/=/g,``),e.style.viewTransitionName=t,n!=null&&(e.style.viewTransitionClass=n),(n=getComputedStyle(e)).display===`inline`){if((t=e.getClientRects()).length===1)var r=1;else for(var i=r=0;i<t.length;i++){var a=t[i];0<a.width&&0<a.height&&r++}r===1&&(e=e.style,e.display=t.length===1?`inline-block`:`block`,e.marginTop=`-`+n.paddingTop,e.marginBottom=`-`+n.paddingBottom)}}function bb(e,t){e=e.style,t=t.style;var n=t==null?null:t.hasOwnProperty(`viewTransitionName`)?t.viewTransitionName:t.hasOwnProperty(`view-transition-name`)?t[`view-transition-name`]:null;e.viewTransitionName=n==null||typeof n==`boolean`?``:(``+n).trim(),n=t==null?null:t.hasOwnProperty(`viewTransitionClass`)?t.viewTransitionClass:t.hasOwnProperty(`view-transition-class`)?t[`view-transition-class`]:null,e.viewTransitionClass=n==null||typeof n==`boolean`?``:(``+n).trim(),e.display===`inline-block`&&(t==null?e.display=e.margin=``:(n=t.display,e.display=n==null||typeof n==`boolean`?``:n,(n=t.margin)==null?(n=t.hasOwnProperty(`marginTop`)?t.marginTop:t[`margin-top`],e.marginTop=n==null||typeof n==`boolean`?``:n,t=t.hasOwnProperty(`marginBottom`)?t.marginBottom:t[`margin-bottom`],e.marginBottom=t==null||typeof t==`boolean`?``:t):e.margin=n))}function xb(e,t,n){return n=n.ownerDocument.defaultView,{rect:e,abs:t.position===`absolute`||t.position===`fixed`,clip:t.clipPath!==`none`||t.overflow!==`visible`||t.filter!==`none`||t.mask!==`none`||t.mask!==`none`||t.borderRadius!==`0px`,view:0<=e.bottom&&0<=e.right&&e.top<=n.innerHeight&&e.left<=n.innerWidth}}function Sb(e){return xb(e.getBoundingClientRect(),getComputedStyle(e),e)}function Cb(e){var t=e.getBoundingClientRect();t=new DOMRect(t.x+2e4,t.y+2e4,t.width,t.height);var n=getComputedStyle(e);return xb(t,n,e)}function wb(e){return e.documentElement.clientHeight}function Tb(e){this.addEventListener(`load`,e),this.addEventListener(`error`,e)}function Eb(e,t,n,r,i,a,o,s,c){var l=t.nodeType===9?t:t.ownerDocument;try{var u=l.startViewTransition({update:function(){var t=l.defaultView,n=t.navigation&&t.navigation.transition,o=l.fonts.status;r();var s=[];if(o===`loaded`&&(wb(l),l.fonts.status===`loading`&&s.push(l.fonts.ready)),o=s.length,e!==null)for(var c=e.suspenseyImages,u=0,d=0;d<c.length;d++){var f=c[d];if(!f.complete){var p=f.getBoundingClientRect();if(0<p.bottom&&0<p.right&&p.top<t.innerHeight&&p.left<t.innerWidth){if((u+=o5(f))>l5){s.length=o;break}f=new Promise(Tb.bind(f)),s.push(f)}}}if(0<s.length)return t=Promise.race([Promise.all(s),new Promise(function(e){return setTimeout(e,500)})]).then(i,i),(n?Promise.allSettled([n.finished,t]):t).then(a,a);if(i(),n)return n.finished.then(a,a);a()},types:n});l.__reactViewTransition=u;var d=[];return u.ready.then(function(){for(var e=l.documentElement.getAnimations({subtree:!0}),t=0;t<e.length;t++){var n=e[t],r=n.effect,i=r.pseudoElement;if(i!=null&&i.startsWith(`::view-transition`)){d.push(n),n=r.getKeyframes();for(var a=i=void 0,s=!0,c=0;c<n.length;c++){var u=n[c],f=u.width;if(i===void 0)i=f;else if(i!==f){s=!1;break}if(f=u.height,a===void 0)a=f;else if(a!==f){s=!1;break}delete u.width,delete u.height,u.transform===`none`&&delete u.transform}s&&i!==void 0&&a!==void 0&&(r.setKeyframes(n),(s=getComputedStyle(r.target,r.pseudoElement)).width!==i||s.height!==a)&&(s=n[0],s.width=i,s.height=a,s=n[n.length-1],s.width=i,s.height=a,r.setKeyframes(n))}}o()},function(e){l.__reactViewTransition===u&&(l.__reactViewTransition=null);try{if(typeof e==`object`&&e)switch(e.name){case`InvalidStateError`:(e.message===`View transition was skipped because document visibility state is hidden.`||e.message===`Skipping view transition because document visibility state has become hidden.`||e.message===`Skipping view transition because viewport size changed.`||e.message===`Transition was aborted because of invalid state`)&&(e=null)}e!==null&&c(e)}finally{r(),i(),o()}}),u.finished.finally(function(){for(var e=0;e<d.length;e++)d[e].cancel();l.__reactViewTransition===u&&(l.__reactViewTransition=null),s()}),u}catch{return r(),i(),o(),null}}function e8(e,t){this._scope=document.documentElement,this._selector=`::view-transition-`+e+`(`+t+`)`}e8.prototype.animate=function(e,t){return t=typeof t==`number`?{duration:t}:C({},t),t.pseudoElement=this._selector,this._scope.animate(e,t)},e8.prototype.getAnimations=function(){for(var e=this._scope,t=this._selector,n=e.getAnimations({subtree:!0}),r=[],i=0;i<n.length;i++){var a=n[i].effect;a!==null&&a.target===e&&a.pseudoElement===t&&r.push(n[i])}return r},e8.prototype.getComputedStyle=function(){return getComputedStyle(this._scope,this._selector)};function t8(e){return{name:e,group:new e8(`group`,e),imagePair:new e8(`image-pair`,e),old:new e8(`old`,e),new:new e8(`new`,e)}}function n8(e){this._fragmentFiber=e,this._observers=this._eventListeners=null}n8.prototype.addEventListener=function(e,t,n){var r=null,i=null;if(!(n!=null&&typeof n!=`boolean`&&(r=n.signal||null)!==null&&r.aborted)){this._eventListeners===null&&(this._eventListeners=[]);var a=this._eventListeners;if(s8(a,e,t,n)===-1){var o=this,s=t;n!=null&&typeof n!=`boolean`&&!0===n.once&&(s=function(r){o.removeEventListener(e,t,n),typeof t==`function`?t.call(this,r):t.handleEvent(r)}),r!==null&&(i=o.removeEventListener.bind(o,e,t,n),r.addEventListener(`abort`,i,{once:!0}),i=r.removeEventListener.bind(r,`abort`,i)),r=a8(n),a.push({type:e,listener:t,optionsOrUseCapture:n,attachedListener:s,cleanup:i}),m(this._fragmentFiber.child,!1,r8,e,s,r)}this._eventListeners=a}};function r8(e,t,n,r){return y(e).addEventListener(t,n,r),!1}n8.prototype.removeEventListener=function(e,t,n){var r=this._eventListeners;if(r!==null&&(t=s8(r,e,t,n))!==-1){var i=r[t];n=i.attachedListener;var a=i.cleanup;i=a8(i.optionsOrUseCapture),m(this._fragmentFiber.child,!1,i8,e,n,i),r.splice(t,1),a!==null&&a()}};function i8(e,t,n,r){return y(e).removeEventListener(t,n,r),!1}function a8(e){return e!=null&&typeof e!=`boolean`&&(!0===e.once||e.signal instanceof AbortSignal)?{capture:e.capture,passive:e.passive}:e}function o8(e){return e==null?`c=0`:typeof e==`boolean`?`c=`+(e?`1`:`0`):`c=`+(e.capture?`1`:`0`)}function s8(e,t,n,r){if(e.length===0)return-1;r=o8(r);for(var i=0;i<e.length;i++){var a=e[i];if(a.type===t&&a.listener===n&&o8(a.optionsOrUseCapture)===r)return i}return-1}n8.prototype.dispatchEvent=function(e){var t=h(this._fragmentFiber);if(t===null)return!0;t=y(t);var n=this._eventListeners;if(n!==null&&0<n.length||!e.bubbles){var r=t.nodeType===9?t.createComment(``):document.createTextNode(``);if(n)for(var i=0;i<n.length;i++){var a=n[i];r.addEventListener(a.type,a.attachedListener,a8(a.optionsOrUseCapture))}if(t.appendChild(r),e=r.dispatchEvent(e),n)for(i=0;i<n.length;i++)a=n[i],r.removeEventListener(a.type,a.attachedListener,a8(a.optionsOrUseCapture));return t.removeChild(r),e}return t.dispatchEvent(e)},n8.prototype.focus=function(e){m(this._fragmentFiber.child,!0,c8,e,void 0,void 0)};function c8(e,t){return e.tag!==6&&(e=y(e),sx(e,t))}n8.prototype.focusLast=function(e){var t=[];m(this._fragmentFiber.child,!0,l8,t,void 0,void 0);for(var n=t.length-1;0<=n&&!c8(t[n],e);n--);};function l8(e,t){return t.push(e),!1}n8.prototype.blur=function(){var e=h(this._fragmentFiber);e!==null&&(e=y(e),(e=ib(e).activeElement)!==null&&m(this._fragmentFiber.child,!1,u8,e,void 0,void 0))};function u8(e,t){return e.tag===6?!1:(e=y(e))===t||e.contains(t)?(t.blur(),!0):!1}n8.prototype.observeUsing=function(e){this._observers===null&&(this._observers=new Set),this._observers.add(e),m(this._fragmentFiber.child,!1,d8,e,void 0,void 0)};function d8(e,t){return e.tag===6||(e=y(e),t.observe(e)),!1}n8.prototype.unobserveUsing=function(e){var t=this._observers;if(t!==null&&t.has(e)){t.delete(e),m(this._fragmentFiber.child,!1,f8,e,void 0,void 0);for(var n=t=0;n<p8.length;n++){var r=p8[n];r.fragmentInstance===this&&r.observer===e?e.unobserve(r.instance):p8[t++]=r}p8.length=t}};function f8(e,t){return e.tag===6||(e=y(e),t.unobserve(e)),!1}var p8=[],m8=!1;function h8(e,t,n){p8.push({fragmentInstance:e,observer:t,instance:n}),m8||(m8=!0,function(e){pb(function(){pb(function(t){return e(t)})})}(function(){m8=!1;var e=p8;p8=[];for(var t=0;t<e.length;t++){var n=e[t];n.observer.unobserve(n.instance)}}))}n8.prototype.getClientRects=function(){var e=[];return m(this._fragmentFiber.child,!1,g8,e,void 0,void 0),e};function g8(e,t){if(e.tag===6){e=e.stateNode;var n=e.ownerDocument.createRange();n.selectNodeContents(e),t.push.apply(t,n.getClientRects())}else e=y(e),t.push.apply(t,e.getClientRects());return!1}n8.prototype.getRootNode=function(e){var t=h(this._fragmentFiber);return t===null?this:y(t).getRootNode(e)},n8.prototype.compareDocumentPosition=function(e){var t=h(this._fragmentFiber);if(t===null)return Node.DOCUMENT_POSITION_DISCONNECTED;var n=[];m(this._fragmentFiber.child,!1,l8,n,void 0,void 0);var r=y(t);if(n.length===0){if(n=r,g(this._fragmentFiber)){e:{for(t=this._fragmentFiber.return;t!==null;){if(t.tag===4){t=t.stateNode.containerInfo;break e}if(t.tag===3||t.tag===5||t.tag===27)break;t=t.return}t=null}t!=null&&(n=t)}t=this._fragmentFiber;var i=r=n.compareDocumentPosition(e);return n===e?i=Node.DOCUMENT_POSITION_CONTAINS:r&Node.DOCUMENT_POSITION_CONTAINED_BY&&((n=_(t)[1])===null?i=Node.DOCUMENT_POSITION_PRECEDING:(e=y(n).compareDocumentPosition(e),i=e===0||e&Node.DOCUMENT_POSITION_FOLLOWING?Node.DOCUMENT_POSITION_FOLLOWING:Node.DOCUMENT_POSITION_PRECEDING)),i|=Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC}t=y(n[0]),i=y(n[n.length-1]);var a=g(this._fragmentFiber)?t.parentElement:r;if(a==null)return Node.DOCUMENT_POSITION_DISCONNECTED;r=a.compareDocumentPosition(t)&Node.DOCUMENT_POSITION_CONTAINED_BY,a=a.compareDocumentPosition(i)&Node.DOCUMENT_POSITION_CONTAINED_BY;var o=t.compareDocumentPosition(e),s=i.compareDocumentPosition(e),c=o&Node.DOCUMENT_POSITION_CONTAINED_BY||s&Node.DOCUMENT_POSITION_CONTAINED_BY;return s=r&&a&&o&Node.DOCUMENT_POSITION_FOLLOWING&&s&Node.DOCUMENT_POSITION_PRECEDING,(t=r&&t===e||a&&i===e||c||s?Node.DOCUMENT_POSITION_CONTAINED_BY:!r&&t===e||!a&&i===e?Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC:o)&Node.DOCUMENT_POSITION_DISCONNECTED||t&Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC||_8(t,this._fragmentFiber,n[0],n[n.length-1],e)?t:Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC};function _8(e,t,n,r,i){var a=j(i);if(e&Node.DOCUMENT_POSITION_CONTAINED_BY){if(n=!!a)e:{for(;a!==null;){if(a.tag===7&&(a===t||a.alternate===t)){n=!0;break e}a=a.return}n=!1}return n}if(e&Node.DOCUMENT_POSITION_CONTAINS){if(a===null)return a=i.ownerDocument,i===a||i===a.documentElement||i===a.body;e:{for(a=t,t=h(t);a!==null;){if(!(a.tag!==5&&a.tag!==3&&a.tag!==27||a!==t&&a.alternate!==t)){a=!0;break e}a=a.return}a=!1}return a}return e&Node.DOCUMENT_POSITION_PRECEDING?((t=!!a)&&!(t=a===n)&&((t=ne(n,a,S))===null?t=!1:(m(t,!0,ee,a,n),a=b,b=null,t=a!==null)),t):e&Node.DOCUMENT_POSITION_FOLLOWING?((t=!!a)&&!(t=a===r)&&((t=ne(r,a,S))===null?t=!1:(m(t,!0,te,a,r),a=b,x=b=null,t=a!==null)),t):!1}function v8(e,t){var n=e.ownerDocument.createRange();n.selectNodeContents(e),e=n.getBoundingClientRect(),window.scrollTo(window.scrollX+e.left,t?window.scrollY+e.top:window.scrollY+e.bottom-window.innerHeight)}n8.prototype.scrollIntoView=function(e){if(typeof e==`object`)throw Error(s(566));var t=[];m(this._fragmentFiber.child,!1,l8,t,void 0,void 0);var n=!1!==e;if(t.length===0){var r=_(this._fragmentFiber);if((r=n?r[1]||r[0]||h(this._fragmentFiber):r[0]||r[1])===null)return;if(r.tag===6){e=y(r),v8(e,n);return}if((r=y(r)).nodeType!==9){if(r.nodeType===11){(n=`host`in r?r.host:null)!==null&&n.scrollIntoView(e);return}r.scrollIntoView(e)}}for(r=n?t.length-1:0;r!==(n?-1:t.length);){var i=t[r];i.tag===6?(i=y(i),v8(i,n)):y(i).scrollIntoView(e),r+=n?-1:1}};function y8(e,t){return e=y(e),b8(e,t),!1}function b8(e,t){e.reactFragments??=new Set,e.reactFragments.add(t)}function x8(e,t){var n=t._eventListeners;if(n!==null)for(var r=0;r<n.length;r++){var i=n[r];e.addEventListener(i.type,i.attachedListener,a8(i.optionsOrUseCapture))}e.nodeType!==3&&((n=t._observers)!==null&&n.forEach(function(n){for(var r=0,i=0;i<p8.length;i++){var a=p8[i];(a.fragmentInstance!==t||a.observer!==n||a.instance!==e)&&(p8[r++]=a)}p8.length=r,n.observe(e)}),b8(e,t))}function S8(e,t){var n=t._eventListeners;if(n!==null)for(var r=0;r<n.length;r++){var i=n[r];e.removeEventListener(i.type,i.attachedListener,a8(i.optionsOrUseCapture))}e.nodeType!==3&&((n=t._observers)!==null&&n.forEach(function(n){typeof n.rootMargin==`string`?h8(t,n,e):n.unobserve(e)}),e.reactFragments!=null&&e.reactFragments.delete(t))}function C8(e){var t=e.firstChild;for(t&&t.nodeType===10&&(t=t.nextSibling);t;){var n=t;switch(t=t.nextSibling,n.nodeName){case`HTML`:case`HEAD`:case`BODY`:C8(n),dr(n);continue;case`SCRIPT`:case`STYLE`:continue;case`LINK`:if(n.rel.toLowerCase()===`stylesheet`)continue}e.removeChild(n)}}function w8(e,t,n,r){for(;e.nodeType===1;){var i=n;if(e.nodeName.toLowerCase()!==t.toLowerCase()){if(!r&&(e.nodeName!==`INPUT`||e.type!==`hidden`))break}else if(!r){if(t===`input`&&e.type===`hidden`){var a=i.name==null?null:``+i.name;if(i.type===`hidden`&&e.getAttribute(`name`)===a)return e}else return e}else if(!e[lr])switch(t){case`meta`:if(!e.hasAttribute(`itemprop`))break;return e;case`link`:if((a=e.getAttribute(`rel`))===`stylesheet`&&e.hasAttribute(`data-precedence`)||a!==i.rel||e.getAttribute(`href`)!==(i.href==null||i.href===``?null:i.href)||e.getAttribute(`crossorigin`)!==(i.crossOrigin==null?null:i.crossOrigin)||e.getAttribute(`title`)!==(i.title==null?null:i.title))break;return e;case`style`:if(e.hasAttribute(`data-precedence`))break;return e;case`script`:if(((a=e.getAttribute(`src`))!==(i.src==null?null:i.src)||e.getAttribute(`type`)!==(i.type==null?null:i.type)||e.getAttribute(`crossorigin`)!==(i.crossOrigin==null?null:i.crossOrigin))&&a&&e.hasAttribute(`async`)&&!e.hasAttribute(`itemprop`))break;return e;default:return e}if((e=rx(e.nextSibling))===null)break}return null}function T8(e,t,n){if(t===``)return null;for(;e.nodeType!==3;)if((e.nodeType!==1||e.nodeName!==`INPUT`||e.type!==`hidden`)&&!n||(e=rx(e.nextSibling))===null)return null;return e}function E8(e,t){for(;e.nodeType!==8;)if((e.nodeType!==1||e.nodeName!==`INPUT`||e.type!==`hidden`)&&!t||(e=rx(e.nextSibling))===null)return null;return e}function ex(e){return e.data===`$?`||e.data===`$~`}function tx(e){return e.data===`$!`||e.data===`$?`&&e.ownerDocument.readyState!==`loading`}function nx(e,t){var n=e.ownerDocument;if(e.data===`$~`)e._reactRetry=t;else if(e.data!==`$?`||n.readyState!==`loading`)t();else{var r=function(){t(),n.removeEventListener(`DOMContentLoaded`,r)};n.addEventListener(`DOMContentLoaded`,r),e._reactRetry=r}}function rx(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if((t=e.data)===`$`||t===`$!`||t===`$?`||t===`$~`||t===`&`||t===`F!`||t===`F`)break;if(t===`/$`||t===`/&`)return null}}return e}var ix=null;function ax(e){e=e.nextSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n===`/$`||n===`/&`){if(t===0)return rx(e.nextSibling);t--}else n!==`$`&&n!==`$!`&&n!==`$?`&&n!==`$~`&&n!==`&`||t++}e=e.nextSibling}return null}function ox(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n===`$`||n===`$!`||n===`$?`||n===`$~`||n===`&`){if(t===0)return e;t--}else n!==`/$`&&n!==`/&`||t++}e=e.previousSibling}return null}function sx(e,t){function n(){r=!0}if(e.ownerDocument.activeElement===e)return!0;var r=!1;try{e.ownerDocument.addEventListener(`focus`,n,!0),(e.focus||HTMLElement.prototype.focus).call(e,t)}finally{e.ownerDocument.removeEventListener(`focus`,n,!0)}return r}function cx(e,t,n){switch(t=ib(n),e){case`html`:if(!(e=t.documentElement))throw Error(s(452));return e;case`head`:if(!(e=t.head))throw Error(s(453));return e;case`body`:if(!(e=t.body))throw Error(s(454));return e;default:throw Error(s(451))}}function lx(e,t,n){for(var r in n){var i=n[r];n.hasOwnProperty(r)&&i!=null&&Q(e,t,r,null,T6,i)}n.dangerouslySetInnerHTML!=null&&(e.textContent=``),e.onclick===Si&&(e.onclick=null),dr(e)}function ux(e){for(var t=e.attributes;t.length;)e.removeAttributeNode(t[0]);dr(e)}var dx=new Map,fx=new Set;function px(e){if(typeof e.getRootNode==`function`){var t=e.getRootNode();if(t.nodeType===9||t.nodeType===11)return t}return e.nodeType===9?e:e.ownerDocument}var mx=D.d;D.d={f:function(){var e=mx.f(),t=u4();return e||t},r:function(e){var t=M(e);t!==null&&t.tag===5&&t.type===`form`?rg(t):mx.r(e)},D:function(e){mx.D(e),gx(`dns-prefetch`,e,null)},C:function(e,t){mx.C(e,t),gx(`preconnect`,e,t)},L:function(e,t,n){mx.L(e,t,n);var r=hx;if(r&&e&&t){var i=`link[rel="preload"][as="`+si(t)+`"]`;t===`image`&&n&&n.imageSrcSet?(i+=`[imagesrcset="`+si(n.imageSrcSet)+`"]`,typeof n.imageSizes==`string`&&(i+=`[imagesizes="`+si(n.imageSizes)+`"]`)):i+=`[href="`+si(e)+`"]`;var a=i;switch(t){case`style`:a=$(e);break;case`script`:a=xx(e)}if(!(dx.has(a)||(e=C({rel:`preload`,href:t===`image`&&n&&n.imageSrcSet?void 0:e,as:t},n),dx.set(a,e),r.querySelector(i)!==null||t===`style`&&r.querySelector(vx(a))||t===`script`&&r.querySelector(Sx(a))))){var o=r.createElement(`link`);w6(o,`link`,e),t===`style`&&(o[ur]=!0,o.onload=o.onerror=function(){hr(o)}),mr(o),r.head.appendChild(o)}}},m:function(e,t){mx.m(e,t);var n=hx;if(n&&e){var r=t&&typeof t.as==`string`?t.as:`script`,i=`link[rel="modulepreload"][as="`+si(r)+`"][href="`+si(e)+`"]`,a=i;switch(r){case`audioworklet`:case`paintworklet`:case`serviceworker`:case`sharedworker`:case`worker`:case`script`:a=xx(e)}if(!dx.has(a)&&(e=C({rel:`modulepreload`,href:e},t),dx.set(a,e),n.querySelector(i)===null)){switch(r){case`audioworklet`:case`paintworklet`:case`serviceworker`:case`sharedworker`:case`worker`:case`script`:if(n.querySelector(Sx(a)))return}r=n.createElement(`link`),w6(r,`link`,e),mr(r),n.head.appendChild(r)}}},X:function(e,t){mx.X(e,t);var n=hx;if(n&&e){var r=pr(n).hoistableScripts,i=xx(e),a=r.get(i);a||((a=n.querySelector(Sx(i)))||(e=C({src:e,async:!0},t),(t=dx.get(i))&&Ex(e,t),a=n.createElement(`script`),mr(a),w6(a,`link`,e),n.head.appendChild(a)),a={type:`script`,instance:a,count:1,state:null},r.set(i,a))}},S:function(e,t,n){mx.S(e,t,n);var r=hx;if(r&&e){var i=pr(r).hoistableStyles,a=$(e);t||=`default`;var o=i.get(a);if(!o){var s={loading:0,preload:null};if(o=r.querySelector(vx(a)))s.loading=5;else{e=C({rel:`stylesheet`,href:e,"data-precedence":t},n),(n=dx.get(a))&&Tx(e,n);var c=o=r.createElement(`link`);mr(c),w6(c,`link`,e),c._p=new Promise(function(e,t){c.onload=e,c.onerror=t}),c.addEventListener(`load`,function(){s.loading|=1}),c.addEventListener(`error`,function(){s.loading|=2}),s.loading|=4,wx(o,t,r)}o={type:`stylesheet`,instance:o,count:1,state:s},i.set(a,o)}}},M:function(e,t){mx.M(e,t);var n=hx;if(n&&e){var r=pr(n).hoistableScripts,i=xx(e),a=r.get(i);a||((a=n.querySelector(Sx(i)))||(e=C({src:e,async:!0,type:`module`},t),(t=dx.get(i))&&Ex(e,t),a=n.createElement(`script`),mr(a),w6(a,`link`,e),n.head.appendChild(a)),a={type:`script`,instance:a,count:1,state:null},r.set(i,a))}}};var hx=typeof document>`u`?null:document;function gx(e,t,n){var r=hx;if(r&&typeof t==`string`&&t){var i=si(t);i=`link[rel="`+e+`"][href="`+i+`"]`,typeof n==`string`&&(i+=`[crossorigin="`+n+`"]`),fx.has(i)||(fx.add(i),e={rel:e,crossOrigin:n,href:t},r.querySelector(i)===null&&(t=r.createElement(`link`),w6(t,`link`,e),mr(t),r.head.appendChild(t)))}}function _x(e,t,n,r){var i=(i=it.current)?px(i):null;if(!i)throw Error(s(446));switch(e){case`meta`:case`title`:return null;case`style`:return typeof n.precedence==`string`&&typeof n.href==`string`?(n=$(n.href),t=pr(i).hoistableStyles,(r=t.get(n))||(r={type:`style`,instance:null,count:0,state:null},t.set(n,r)),r):{type:`void`,instance:null,count:0,state:null};case`link`:if(n.rel===`stylesheet`&&typeof n.href==`string`&&typeof n.precedence==`string`){e=$(n.href);var a=pr(i).hoistableStyles,o=a.get(e);if(o||(i=i.ownerDocument||i,o={type:`stylesheet`,instance:null,count:0,state:{loading:0,preload:null}},a.set(e,o),(a=i.querySelector(vx(e)))?a._p||(o.instance=a,o.state.loading=5):((a=dx.get(e))||(a={rel:`preload`,as:`style`,href:n.href,crossOrigin:n.crossOrigin,integrity:n.integrity,media:n.media,hrefLang:n.hrefLang,referrerPolicy:n.referrerPolicy},dx.set(e,a)),bx(i,e,a,o.state))),t&&r===null)throw Error(s(528,``));return o}if(t&&r!==null)throw Error(s(529,``));return null;case`script`:return t=n.async,typeof(n=n.src)==`string`&&t&&typeof t!=`function`&&typeof t!=`symbol`?(n=xx(n),t=pr(i).hoistableScripts,(r=t.get(n))||(r={type:`script`,instance:null,count:0,state:null},t.set(n,r)),r):{type:`void`,instance:null,count:0,state:null};default:throw Error(s(444,e))}}function $(e){return`href="`+si(e)+`"`}function vx(e){return`link[rel="stylesheet"][`+e+`]`}function yx(e){return C({},e,{"data-precedence":e.precedence,precedence:null})}function bx(e,t,n,r){if(t=e.querySelector(`link[rel="preload"][as="style"][`+t+`]`)){if(!0!==t[ur]){r.loading=1;return}}else t=e.createElement(`link`),t[ur]=!0,t.onload=t.onerror=hr.bind(null,t),w6(t,`link`,n),mr(t),e.head.appendChild(t);r.preload=t,t.addEventListener(`load`,function(){return r.loading|=1}),t.addEventListener(`error`,function(){return r.loading|=2})}function xx(e){return`[src="`+si(e)+`"]`}function Sx(e){return`script[async]`+e}function Cx(e,t,n){if(t.count++,t.instance===null)switch(t.type){case`style`:var r=e.querySelector(`style[data-href~="`+si(n.href)+`"]`);if(r)return t.instance=r,mr(r),r;var i=C({},n,{"data-href":n.href,"data-precedence":n.precedence,href:null,precedence:null});return r=(e.ownerDocument||e).createElement(`style`),mr(r),w6(r,`style`,i),wx(r,n.precedence,e),t.instance=r;case`stylesheet`:i=$(n.href);var a=e.querySelector(vx(i));if(a)return t.state.loading|=4,t.instance=a,mr(a),a;r=yx(n),(i=dx.get(i))&&Tx(r,i),a=(e.ownerDocument||e).createElement(`link`),mr(a);var o=a;return o._p=new Promise(function(e,t){o.onload=e,o.onerror=t}),w6(a,`link`,r),t.state.loading|=4,wx(a,n.precedence,e),t.instance=a;case`script`:return a=xx(n.src),(i=e.querySelector(Sx(a)))?(t.instance=i,mr(i),i):(r=n,(i=dx.get(a))&&(r=C({},n),Ex(r,i)),e=e.ownerDocument||e,i=e.createElement(`script`),mr(i),w6(i,`link`,r),e.head.appendChild(i),t.instance=i);case`void`:return null;default:throw Error(s(443,t.type))}else t.type===`stylesheet`&&!(t.state.loading&4)&&(r=t.instance,t.state.loading|=4,wx(r,n.precedence,e));return t.instance}function wx(e,t,n){for(var r=n.querySelectorAll(`link[rel="stylesheet"][data-precedence],style[data-precedence]`),i=r.length?r[r.length-1]:null,a=i,o=0;o<r.length;o++){var s=r[o];if(s.dataset.precedence===t)a=s;else if(a!==i)break}a?a.parentNode.insertBefore(e,a.nextSibling):(t=n.nodeType===9?n.head:n).insertBefore(e,t.firstChild)}function Tx(e,t){e.crossOrigin??=t.crossOrigin,e.referrerPolicy??=t.referrerPolicy,e.title??=t.title}function Ex(e,t){e.crossOrigin??=t.crossOrigin,e.referrerPolicy??=t.referrerPolicy,e.integrity??=t.integrity}var e5=null;function t5(e,t,n){if(e5===null){var r=new Map,i=e5=new Map;i.set(n,r)}else i=e5,(r=i.get(n))||(r=new Map,i.set(n,r));if(r.has(e))return r;for(r.set(e,null),n=n.getElementsByTagName(e),i=0;i<n.length;i++){var a=n[i];if(!(a[lr]||a[nr]||e===`link`&&a.getAttribute(`rel`)===`stylesheet`)&&a.namespaceURI!==`http://www.w3.org/2000/svg`){var o=a.getAttribute(t)||``;o=e+o;var s=r.get(o);s?s.push(a):r.set(o,[a])}}return r}function n5(e,t,n){(e=e.ownerDocument||e).head.insertBefore(n,t===`title`?e.querySelector(`head > title`):null)}function r5(e,t,n){if(n===1||t.itemProp!=null)return!1;switch(e){case`meta`:case`title`:return!0;case`style`:if(typeof t.precedence!=`string`||typeof t.href!=`string`||t.href===``)break;return!0;case`link`:if(typeof t.rel!=`string`||typeof t.href!=`string`||t.href===``||t.onLoad||t.onError)break;return t.rel!==`stylesheet`||(e=t.disabled,typeof t.precedence==`string`&&e==null);case`script`:if(t.async&&typeof t.async!=`function`&&typeof t.async!=`symbol`&&!t.onLoad&&!t.onError&&t.src&&typeof t.src==`string`)return!0}return!1}function i5(e,t){return e===`img`&&t.src!=null&&t.src!==``&&t.onLoad==null&&t.loading!==`lazy`}function a5(e){return!(e.type===`stylesheet`&&!(e.state.loading&3))}function o5(e){return(e.width||100)*(e.height||100)*(typeof devicePixelRatio==`number`?devicePixelRatio:1)*.25}function s5(e,t){typeof t.decode==`function`&&(e.imgCount++,t.complete||(e.imgBytes+=o5(t),e.suspenseyImages.push(t)),e=p5.bind(e),t.decode().then(e,e))}function c5(e,t,n,r){if(n.type===`stylesheet`&&(typeof r.media!=`string`||!1!==matchMedia(r.media).matches)&&!(n.state.loading&4)){if(n.instance===null){var i=$(r.href),a=t.querySelector(vx(i));if(a){typeof(t=a._p)==`object`&&t&&typeof t.then==`function`&&(e.count++,e=f5.bind(e),t.then(e,e)),n.state.loading|=4,n.instance=a,mr(a);return}a=t.ownerDocument||t,r=yx(r),(i=dx.get(i))&&Tx(r,i),a=a.createElement(`link`),mr(a);var o=a;o._p=new Promise(function(e,t){o.onload=e,o.onerror=t}),w6(a,`link`,r),n.instance=a}e.stylesheets===null&&(e.stylesheets=new Map),e.stylesheets.set(n,t),(t=n.state.preload)&&!(n.state.loading&3)&&(e.count++,n=f5.bind(e),t.addEventListener(`load`,n),t.addEventListener(`error`,n))}}var l5=0;function u5(e,t){return e.stylesheets&&e.count===0&&h5(e,e.stylesheets),0<e.count||0<e.imgCount?function(n){var r=setTimeout(function(){if(e.stylesheets&&h5(e,e.stylesheets),e.unsuspend){var t=e.unsuspend;e.unsuspend=null,t()}},6e4+t);0<e.imgBytes&&l5===0&&(l5=62500*tb());var i=setTimeout(function(){if(e.waitingForImages=!1,e.count===0&&(e.stylesheets&&h5(e,e.stylesheets),e.unsuspend)){var t=e.unsuspend;e.unsuspend=null,t()}},(e.imgBytes>l5?50:800)+t);return e.unsuspend=n,function(){e.unsuspend=null,clearTimeout(r),clearTimeout(i)}}:null}function d5(e){if(e.count===0&&(e.imgCount===0||!e.waitingForImages)){if(e.stylesheets)h5(e,e.stylesheets);else if(e.unsuspend){var t=e.unsuspend;e.unsuspend=null,t()}}}function f5(){this.count--,d5(this)}function p5(){this.imgCount--,d5(this)}var m5=null;function h5(e,t){e.stylesheets=null,e.unsuspend!==null&&(e.count++,m5=new Map,t.forEach(g5,e),m5=null,f5.call(e))}function g5(e,t){if(!(t.state.loading&4)){var n=m5.get(e);if(n)var r=n.get(null);else{n=new Map,m5.set(e,n);for(var i=e.querySelectorAll(`link[data-precedence],style[data-precedence]`),a=0;a<i.length;a++){var o=i[a];(o.nodeName===`LINK`||o.getAttribute(`media`)!==`not all`)&&(n.set(o.dataset.precedence,o),r=o)}r&&n.set(null,r)}i=t.instance,o=i.getAttribute(`data-precedence`),(a=n.get(o)||r)===r&&n.set(null,i),n.set(o,i),this.count++,r=f5.bind(this),i.addEventListener(`load`,r),i.addEventListener(`error`,r),a?a.parentNode.insertBefore(i,a.nextSibling):(e=e.nodeType===9?e.head:e).insertBefore(i,e.firstChild),t.state.loading|=4}}var _5={$$typeof:le,Provider:null,Consumer:null,_currentValue:we,_currentValue2:we,_threadCount:0};function v5(e,t,n,r,i,a,o,s,c){this.tag=1,this.containerInfo=e,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=yn(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=yn(0),this.hiddenUpdates=yn(null),this.identifierPrefix=r,this.onUncaughtError=i,this.onCaughtError=a,this.onRecoverableError=o,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=c,this.transitionTypes=null,this.incompleteTransitions=new Map}function y5(e,t,n,r,i,a,o,s,c,l,u,d){return e=new v5(e,t,n,o,c,l,u,d,s),t=1,!0===a&&(t|=24),a=cl(3,null,null,t),e.current=a,a.stateNode=e,t=sd(),t.refCount++,e.pooledCache=t,t.refCount++,a.memoizedState={element:r,isDehydrated:n,cache:t},gf(a),e}function b5(e,t,n,r,i,a){i=function(e){return e?e=ol:ol}(i),r.context===null?r.context=i:r.pendingContext=i,r=vf(t),r.payload={element:n},(a=a===void 0?null:a)!==null&&(r.callback=a),(n=yf(e,r,t))!==null&&(a4(n,e,t),bf(n,e,t))}function x5(e,t){if((e=e.memoizedState)!==null&&e.dehydrated!==null){var n=e.retryLane;e.retryLane=n!==0&&n<t?n:t}}function S5(e,t){x5(e,t),(e=e.alternate)&&x5(e,t)}function C5(e){if(e.tag===13||e.tag===31){var t=rl(e,67108864);t!==null&&a4(t,e,67108864),S5(e,67108864)}}function w5(e){if(e.tag===13||e.tag===31){var t=n4();t=wn(t);var n=rl(e,t);n!==null&&a4(n,e,t),S5(e,t)}}var T5=!0;function E5(e,t,n,r){var i=E.T;E.T=null;var a=D.p;try{D.p=2,t7(e,t,n,r)}finally{D.p=a,E.T=i}}function e7(e,t,n,r){var i=E.T;E.T=null;var a=D.p;try{D.p=8,t7(e,t,n,r)}finally{D.p=a,E.T=i}}function t7(e,t,n,r){if(T5){var i=n7(r);if(i===null)m6(e,t,r,r7,n),m7(e,r);else if(g7(i,e,t,n,r))r.stopPropagation();else if(m7(e,r),t&4&&-1<p7.indexOf(e)){for(;i!==null;){var a=M(i);if(a!==null)switch(a.tag){case 3:if((a=a.stateNode).current.memoizedState.isDehydrated){var o=pn(a.pendingLanes);if(o!==0){var s=a;for(s.pendingLanes|=2,s.entangledLanes|=2;o;){var c=1<<31-sn(o);s.entanglements[1]|=c,o&=~c}S3(a),!(U&6)&&(h2=xt()+500,C3(0,!1))}}break;case 31:case 13:(s=rl(a,2))!==null&&a4(s,a,2),u4(),S5(a,2)}if((a=n7(r))===null&&m6(e,t,r,r7,n),a===i)break;i=a}i!==null&&r.stopPropagation()}else m6(e,t,r,null,n)}}function n7(e){return e=wi(e),i7(e)}var r7=null;function i7(e){if(r7=null,(e=j(e))!==null){var t=c(e);if(t===null)e=null;else{var n=t.tag;if(n===13){if((e=l(t))!==null)return e;e=null}else if(n===31){if((e=u(t))!==null)return e;e=null}else if(n===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null)}}return r7=e,null}function a7(e){switch(e){case`beforetoggle`:case`cancel`:case`click`:case`close`:case`contextmenu`:case`copy`:case`cut`:case`auxclick`:case`dblclick`:case`dragend`:case`dragstart`:case`drop`:case`focusin`:case`focusout`:case`input`:case`invalid`:case`keydown`:case`keypress`:case`keyup`:case`mousedown`:case`mouseup`:case`paste`:case`pause`:case`play`:case`pointercancel`:case`pointerdown`:case`pointerup`:case`ratechange`:case`reset`:case`seeked`:case`submit`:case`toggle`:case`touchcancel`:case`touchend`:case`touchstart`:case`volumechange`:case`change`:case`selectionchange`:case`textInput`:case`compositionstart`:case`compositionend`:case`compositionupdate`:case`beforeblur`:case`afterblur`:case`beforeinput`:case`blur`:case`fullscreenchange`:case`fullscreenerror`:case`focus`:case`hashchange`:case`popstate`:case`select`:case`selectstart`:return 2;case`drag`:case`dragenter`:case`dragexit`:case`dragleave`:case`dragover`:case`mousemove`:case`mouseout`:case`mouseover`:case`pointermove`:case`pointerout`:case`pointerover`:case`resize`:case`scroll`:case`touchmove`:case`wheel`:case`mouseenter`:case`mouseleave`:case`pointerenter`:case`pointerleave`:return 8;case`message`:switch(St()){case Ct:return 2;case wt:return 8;case Tt:case Et:return 32;case en:return 268435456;default:return 32}default:return 32}}var o7=!1,s7=null,c7=null,l7=null,u7=new Map,d7=new Map,f7=[],p7=`mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset`.split(` `);function m7(e,t){switch(e){case`focusin`:case`focusout`:s7=null;break;case`dragenter`:case`dragleave`:c7=null;break;case`mouseover`:case`mouseout`:l7=null;break;case`pointerover`:case`pointerout`:u7.delete(t.pointerId);break;case`gotpointercapture`:case`lostpointercapture`:d7.delete(t.pointerId)}}function h7(e,t,n,r,i,a){return e===null||e.nativeEvent!==a?(e={blockedOn:t,domEventName:n,eventSystemFlags:r,nativeEvent:a,targetContainers:[i]},t!==null&&(t=M(t))!==null&&C5(t),e):(e.eventSystemFlags|=r,t=e.targetContainers,i!==null&&t.indexOf(i)===-1&&t.push(i),e)}function g7(e,t,n,r,i){switch(t){case`focusin`:return s7=h7(s7,e,t,n,r,i),!0;case`dragenter`:return c7=h7(c7,e,t,n,r,i),!0;case`mouseover`:return l7=h7(l7,e,t,n,r,i),!0;case`pointerover`:var a=i.pointerId;return u7.set(a,h7(u7.get(a)||null,e,t,n,r,i)),!0;case`gotpointercapture`:return a=i.pointerId,d7.set(a,h7(d7.get(a)||null,e,t,n,r,i)),!0}return!1}function _7(e){var t=j(e.target);if(t!==null){var n=c(t);if(n!==null){if((t=n.tag)===13){if((t=l(n))!==null){e.blockedOn=t,er(e.priority,function(){w5(n)});return}}else if(t===31){if((t=u(n))!==null){e.blockedOn=t,er(e.priority,function(){w5(n)});return}}else if(t===3&&n.stateNode.current.memoizedState.isDehydrated){e.blockedOn=n.tag===3?n.stateNode.containerInfo:null;return}}}e.blockedOn=null}function v7(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var n=n7(e.nativeEvent);if(n===null){n=e.nativeEvent;var r=new n.constructor(n.type,n);Ci=r,n.target.dispatchEvent(r),Ci=null}else return(t=M(n))!==null&&C5(t),e.blockedOn=n,!1;t.shift()}return!0}function y7(e,t,n){v7(e)&&n.delete(t)}function b7(){o7=!1,s7!==null&&v7(s7)&&(s7=null),c7!==null&&v7(c7)&&(c7=null),l7!==null&&v7(l7)&&(l7=null),u7.forEach(y7),d7.forEach(y7)}function x7(e,n){e.blockedOn===n&&(e.blockedOn=null,o7||(o7=!0,t.unstable_scheduleCallback(t.unstable_NormalPriority,b7)))}var S7=null;function C7(e){S7!==e&&(S7=e,t.unstable_scheduleCallback(t.unstable_NormalPriority,function(){S7===e&&(S7=null);for(var t=0;t<e.length;t+=3){var n=e[t],r=e[t+1],i=e[t+2];if(typeof r!=`function`){if(i7(r||n)===null)continue;break}var a=M(n);a!==null&&(e.splice(t,3),t-=3,tg(a,{pending:!0,data:i,method:n.method,action:r},r,i))}}))}function w7(e){function t(t){return x7(t,e)}s7!==null&&x7(s7,e),c7!==null&&x7(c7,e),l7!==null&&x7(l7,e),u7.forEach(t),d7.forEach(t);for(var n=0;n<f7.length;n++){var r=f7[n];r.blockedOn===e&&(r.blockedOn=null)}for(;0<f7.length&&(n=f7[0]).blockedOn===null;)_7(n),n.blockedOn===null&&f7.shift();if((n=(e.ownerDocument||e).$$reactFormReplay)!=null)for(r=0;r<n.length;r+=3){var i=n[r],a=n[r+1],o=i[rr]||null;if(typeof a==`function`)o||C7(n);else if(o){var s=null;if(a&&a.hasAttribute(`formAction`)){if(i=a,o=a[rr]||null)s=o.formAction;else if(i7(i)!==null)continue}else s=o.action;typeof s==`function`?n[r+1]=s:(n.splice(r,3),r-=3),C7(n)}}}function T7(){function e(e){e.canIntercept&&e.info===`react-transition`&&e.intercept({handler:function(){return new Promise(function(e){return i=e})},focusReset:`manual`,scroll:`manual`})}function t(){i!==null&&(i(),i=null),r||setTimeout(n,20)}function n(){if(!r&&!navigation.transition){var e=navigation.currentEntry;e&&e.url!=null&&navigation.navigate(e.url,{state:e.getState(),info:`react-transition`,history:`replace`})}}if(typeof navigation==`object`){var r=!1,i=null;return navigation.addEventListener(`navigate`,e),navigation.addEventListener(`navigatesuccess`,t),navigation.addEventListener(`navigateerror`,t),setTimeout(n,100),function(){r=!0,navigation.removeEventListener(`navigate`,e),navigation.removeEventListener(`navigatesuccess`,t),navigation.removeEventListener(`navigateerror`,t),i!==null&&(i(),i=null)}}}function E7(e){this._internalRoot=e}e9.prototype.render=E7.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(s(409));b5(t.current,n4(),e,t,null,null)},e9.prototype.unmount=E7.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;b5(e.current,2,null,e,null,null),u4(),t[ir]=null}};function e9(e){this._internalRoot=e}e9.prototype.unstable_scheduleHydration=function(e){if(e){var t=En();e={blockedOn:null,target:e,priority:t};for(var n=0;n<f7.length&&t!==0&&t<f7[n].priority;n++);f7.splice(n,0,e),n===0&&_7(e)}};var t9=r.version;if(t9!==`19.3.1`)throw Error(s(527,t9,`19.3.1`));D.findDOMNode=function(e){var t=e._reactInternals;if(t===void 0)throw typeof e.render==`function`?Error(s(188)):(e=Object.keys(e).join(`,`),Error(s(268,e)));return e=f(t),e=e===null?null:p(e),e=e===null?null:e.stateNode};var n9={bundleType:0,version:`19.3.1`,rendererPackageName:`react-dom`,currentDispatcherRef:E,reconcilerVersion:`19.3.1`};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`){var r9=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!r9.isDisabled&&r9.supportsFiber)try{rn=r9.inject(n9),an=r9}catch{}}e.createRoot=function(e,t){if(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)throw Error(s(299));var n=!1,r=``,i=wg,a=Tg,o=Eg;return t!=null&&(!0===t.unstable_strictMode&&(n=!0),t.identifierPrefix!==void 0&&(r=t.identifierPrefix),t.onUncaughtError!==void 0&&(i=t.onUncaughtError),t.onCaughtError!==void 0&&(a=t.onCaughtError),t.onRecoverableError!==void 0&&(o=t.onRecoverableError)),t=y5(e,1,!1,null,null,n,r,null,i,a,o,T7),e[ir]=t.current,f6(e),new E7(t)}})),c=e(((e,t)=>{function n(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE==`function`)try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n)}catch(e){console.error(e)}}n(),t.exports=s()})),l=n(),u=c(),d=[`hp`,`atk`,`def`,`mag`,`res`,`spd`,`crit`,`critdmg`,`dodge`],f=[`might`,`grit`,`hustle`,`luck`,`sorcery`],p=[`atk`,`critdmg`,`hp`,`def`,`spd`,`dodge`,`crit`,`goldfind`,`mag`,`res`],m=[`common`,`uncommon`,`rare`,`epic`,`legendary`,`mythic`,`absurd`],h=[`weapon`,`armor`,`trinket`],g=[`ATK`,`DEF`,`HP`,`MAG`,`RES`,`SPD`,`CRIT`,`CRITDMG`,`DODGE`,`ATK_SPD`,`HP_DEF`,`MAG_RES`,`GOLDFIND`],_=[`goblin_grunt`,`slime_intern`,`goblin_shaman`,`skeleton_clerk`,`mimic_accountant`,`imp_marketing`,`ogre_bouncer`,`spider_hr`],v=[`knight`,`mage`,`cleric`,`rogue`,`ranger`,`barbarian`,`bard`,`paladin`],y=[`champion_paladin`,`champion_archmage`,`champion_bard`],b=[`stat_pct`,`heal_after_wave`,`revive_once`,`lifesteal`,`thorns`,`gold_pct`,`souls_pct`,`double_strike_chance`,`shield_start`,`execute_below`],x=[`start`,`minion_room`,`trap`,`vault`,`campfire`,`shrine`,`build`,`card_shrine`,`memo`,`corridor`],ee=[`spikes`,`fire_jet`,`ice_floor`,`lightning_rod`,`poison_gas`,`net`],te=[`throwing_stars`,`fireball`,`chain_lightning`,`ice_shard`,`poison_cloud`,`meteor`,`paper_cut`,`arcane_memo`],S=[`burn`,`freeze`,`shock`,`poison`,`bleed`],ne=[`basement`,`crypt`,`vault`,`sewer`,`foundry`,`tower`],C=[`gold_gain`,`gold_loss`,`party_heal`,`party_damage`,`party_buff`,`monster_heal`,`trap_upgrade`,`card_draw`,`soul_gain`,`nothing`],re=[`mini`,`mid`,`final`],ie=m,ae={common:1,uncommon:1.5,rare:2.2,epic:3.2,legendary:4.6,mythic:6.6,absurd:9.5},oe={common:1,uncommon:1.3,rare:1.7,epic:2.2,legendary:2.9,mythic:3.8,absurd:5},se={common:60,uncommon:25,rare:10,epic:4,legendary:.9,mythic:.1,absurd:0},w={attributeBase:36,attributeGrowth:1.1,rankCostStep:1.6,soulBase:3,soulGrowth:1.15,gearBase:6,gearGrowth:1.07,hireBase:30,hireGrowth:1.45,freeHires:5,monsterLevelGrowth:.03,rankStatMult:1.15,gearLevelGrowth:.1,gearPointGrowth:.02,enemyFloorGrowth:1.07,enemyWaveGrowth:.03,eliteMult:1.5,championMult:2.4,goldPerWave:10,goldFloorGrowth:1.065,soulsPerKill:1,xpPerWave:12,xpFloorGrowth:1.08,dropChance:.35,eliteDropChance:.7,waveHealPct:25,reviveHpPct:25,maxActions:120,specialEvery:3},ce={might:{atk:4,critdmg:1},grit:{hp:4,def:3},hustle:{spd:1,dodge:.25},luck:{crit:.25,goldfind:3},sorcery:{mag:4,res:3}},le={atk:2,hp:2,def:2,mag:2,res:2,spd:1,goldfind:2,crit:.5,critdmg:1,dodge:.3},ue=new Set([`crit`,`critdmg`,`dodge`]),de={crit:100,dodge:60},fe=(e,t,n,r,i,a,o,s)=>({hp:e,atk:t,def:n,mag:r,res:i,spd:a,crit:o,critdmg:0,dodge:s}),pe={goblin_grunt:{role:`bruiser`,attack:`physical`,base:fe(120,22,10,0,8,100,8,4),special:`double_strike`,unlockRank:1},slime_intern:{role:`tank`,attack:`physical`,base:fe(200,12,18,0,14,80,3,2),special:`shield_self`,unlockRank:1,taunt:!0},goblin_shaman:{role:`caster`,attack:`magic`,base:fe(90,6,6,24,14,95,5,4),special:`aoe_magic`,unlockRank:1},skeleton_clerk:{role:`support`,attack:`magic`,base:fe(100,8,8,18,16,90,3,3),special:`heal_ally`,unlockRank:1},mimic_accountant:{role:`bruiser`,attack:`physical`,base:fe(140,26,14,0,8,85,10,2),special:`opening_crit`,unlockRank:2},imp_marketing:{role:`caster`,attack:`magic`,base:fe(85,8,6,22,12,115,6,10),special:`weaken`,unlockRank:3},ogre_bouncer:{role:`tank`,attack:`physical`,base:fe(260,20,22,0,10,70,4,0),special:`stun_attacker`,unlockRank:4,taunt:!0},spider_hr:{role:`caster`,attack:`physical`,base:fe(95,20,8,0,10,110,8,8),special:`poison`,unlockRank:5}},me=[`goblin_grunt`,`slime_intern`,`goblin_shaman`],he={knight:{role:`tank`,attack:`physical`,base:fe(150,14,18,0,10,80,4,2),special:`shield_self`,taunt:!0},mage:{role:`caster`,attack:`magic`,base:fe(80,4,5,22,14,95,5,3),special:`aoe_magic`},cleric:{role:`support`,attack:`magic`,base:fe(90,8,8,14,14,90,3,3),special:`heal_ally`},rogue:{role:`bruiser`,attack:`physical`,base:fe(85,18,6,0,8,125,20,10),special:`double_strike`},ranger:{role:`bruiser`,attack:`physical`,base:fe(90,17,7,0,8,105,10,6),special:`pierce`,targetsBack:!0},barbarian:{role:`bruiser`,attack:`physical`,base:fe(140,26,4,0,4,85,8,2),special:`rage`},bard:{role:`support`,attack:`magic`,base:fe(85,10,6,10,10,100,5,5),special:`haste_party`},paladin:{role:`tank`,attack:`physical`,base:fe(150,14,16,0,14,85,4,2),special:`self_heal`,taunt:!0}},ge={ATK:{atk:8},DEF:{def:6},HP:{hp:40},MAG:{mag:8},RES:{res:6},SPD:{spd:4},CRIT:{crit:2},CRITDMG:{critdmg:6},DODGE:{dodge:1.5},ATK_SPD:{atk:5,spd:2.5},HP_DEF:{hp:25,def:4},MAG_RES:{mag:5,res:4},GOLDFIND:{goldfind:6}},_e={soulTuning:2,blacksmith:3,overtime:4,businesses:6,board:7,prestige:8,absurdMerge:9},ve=e=>20*e;function ye(e,t){let n=`${e.length}:${e}${t.length}:${t}`,r=0x811c9dc5;for(let e=0;e<n.length;e+=1)r^=n.charCodeAt(e),r=Math.imul(r,16777619);return r>>>0}function be(e,t=`default`){let n=ye(e,t),r=()=>{n=n+0x6d2b79f5>>>0;let e=n;return e=Math.imul(e^e>>>15,e|1),((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0};return{nextUint32:r,nextFloat:()=>r()/4294967296}}var T={partiesBase:5,partiesGrowth:1.25,boardBase:24,boardStep:2,boardMax:40,alarmBase:[8,16,24],alarmMax:[12,24,36],heroBase:1.6,heroHpMult:2.2,tutorialMult:.45,dungeonPower:1.9,raidPower:.08,championMult:1.15,lapPower:.05,sizeMult:[0,2.7,1.65,1.2,1],potBase:250,potDungeonGrowth:1.42,potRaidGrowth:.08,championPot:2.5,ticketBase:12,heroGoldPct:8,vaultGrabPct:15,vaultInterestPct:50,vaultHealPct:10,campfireHealPct:25,campfireRevivePct:30,shrineBuffPct:10,theftPct:15,theftCapPots:1,consolationPct:12,replayDifficulty:.7,soulsPerHero:1,soulsDungeonGrowth:1.25,xpPerRaid:30,xpDungeonGrowth:1.25,xpLossMult:.5,heroGearChance:.8,roomLevelBonusPct:4,fortifyPct:25},xe=e=>Math.round(T.partiesBase*T.partiesGrowth**(e-1)),Se=e=>Math.min(T.boardMax,T.boardBase+T.boardStep*(e-1)),Ce=e=>ne[(e-1)%ne.length],E=(e,t)=>e>ne.length?`${t} ${`I`.repeat(Math.min(3,Math.ceil(e/ne.length)))}`:t,D=(e,t)=>T.heroBase*T.dungeonPower**(e-1)*(1+T.raidPower*(t-1)),we=(e,t,n)=>Math.round(T.potBase*T.potDungeonGrowth**(e-1)*(1+T.potRaidGrowth*(t-1))*(n?T.championPot:1)),Te=e=>Math.round(T.ticketBase*T.potDungeonGrowth**(e-1)),Ee=(e,t)=>1+4*(e-1)+(t-1),et={mini:2,mid:3,final:3},tt=(e,t)=>Math.min(5,et[e]+[2,5,8].filter(e=>t>=e).length),O=e=>e>=15?3:e>=5?2:1,nt=(e,t,n)=>Math.round((e===`minion_room`?30:24)*1.16**(t-1)*1.45**(n-1)),rt=(e,t)=>Math.round(60*1.45**(e-1)*1.25**t),it={spikes:{damagePct:9},fire_jet:{damagePct:5,status:`burn`},ice_floor:{damagePct:3,status:`freeze`},lightning_rod:{damagePct:4,status:`shock`},poison_gas:{damagePct:3,status:`poison`},net:{damagePct:2}},at=(e,t)=>Math.min(30,it[e].damagePct+.8*(t-1)),ot=e=>Math.round(400*2.4**(e-1)),st=e=>e>=4?12:8;function ct(e,t,n,r=10){let i=t/Math.max(1,r),a=200*T.potDungeonGrowth**(e-1)*(1+.05*t)*2**Math.floor(i/25)*(1+.1*n);return Number.isFinite(a)?a:2**53-1}var lt=e=>.6*T.soulsDungeonGrowth**(e-1),ut=e=>20*T.xpDungeonGrowth**(e-1),dt=[1,3,6,10,15,22,30,40,52,66,82],ft=e=>dt[e-1]??82+18*(e-11),pt=e=>{throw Error(e)};function mt(e,t,n=0){let r=Se(t),i=r-24,a=be(e,`v05-board:${t}`),o=[[`minion_room`,5+Math.ceil(i/4)],[`trap`,3+Math.floor(i/6)],[`vault`,2],[`campfire`,2],[`shrine`,2],[`build`,3],[`card_shrine`,3],[`memo`,2]].flatMap(([e,t])=>Array(t).fill(e));for(;o.length<r-1;)o.push(`corridor`);for(let e=o.length-1;e>0;e--){let t=Math.floor(a.nextFloat()*(e+1));[o[e],o[t]]=[o[t],o[e]]}for(let e=0;e<2;e++)if(o[e]===`campfire`||o[e]===`shrine`){let t=o.findIndex((e,t)=>t>3&&(e===`minion_room`||e===`trap`));t>0&&([o[e],o[t]]=[o[t],o[e]])}let s=[{kind:`start`,level:1},...o.map(e=>({kind:e,level:1,...e===`trap`?{trap:ee[Math.floor(a.nextFloat()*ee.length)]}:{}}))],c={};return s.forEach((e,t)=>{e.kind===`minion_room`&&(c[String(t)]=[])}),{n:t,theme:Ce(t),tiles:s,rooms:c,bosses:{mini:[],mid:[],final:[]},raidsWon:0,raidsLost:0,cleared:!1,manager:null,lastClaim:n}}var k=(e,t)=>e.dungeons.find(e=>e.n===t)??pt(`Dungeon ${t} is not open yet.`),ht=e=>function(e){let t=Math.floor((e-1)/2);return[0,1,2].map(e=>Math.min(T.alarmMax[e],T.alarmBase[e]+t*(e+1)))}(e.n),gt=e=>e.tiles.reduce((e,t)=>e+(t.kind===`minion_room`||t.kind===`trap`?t.level:0),0);function _t(e){return[...Object.values(e.rooms).flat(),...re.flatMap(t=>e.bosses[t])]}var vt=(e,t)=>{for(let n of e.dungeons){for(let[e,r]of Object.entries(n.rooms))if(r.includes(t))return{n:n.n,post:{kind:`room`,tile:Number(e)}};for(let e of re)if(n.bosses[e].includes(t))return{n:n.n,post:{kind:`boss`,gate:e}}}return null};function yt(e,t,n){if(t.kind===`boss`)return tt(t.gate,n);let r=e.tiles[t.tile];return r&&r.kind===`minion_room`||pt(`That tile is not a minion room.`),O(r.level)}var bt=(e,t)=>({...e,rooms:Object.fromEntries(Object.entries(e.rooms).map(([e,n])=>[e,n.filter(e=>!t.includes(e))])),bosses:{mini:e.bosses.mini.filter(e=>!t.includes(e)),mid:e.bosses.mid.filter(e=>!t.includes(e)),final:e.bosses.final.filter(e=>!t.includes(e))}}),xt=(e,t)=>({...e,dungeons:e.dungeons.map(e=>e.n===t.n?t:e)}),St=(e,t)=>e.raid!==null&&e.raid.dungeon===t;function Ct(e,t,n,r){let i=k(e,t);(new Set(r).size!==r.length||r.some(t=>!e.monsters.some(e=>e.uid===t)))&&pt(`Unknown or repeated monster.`),r.length>yt(i,n,e.rank)&&pt(`Only ${yt(i,n,e.rank)} slot(s) at that post.`);let a=e.raid?[e.raid.dungeon]:[];for(let n of r){let r=vt(e,n);r&&r.n!==t&&a.includes(r.n)&&pt(`That monster is defending a raid in progress.`)}St(e,t)&&pt(`Stations are locked while a raid is in progress here.`);let o={...e,dungeons:e.dungeons.map(e=>bt(e,r))},s=k(o,t),c=n.kind===`boss`?{...s,bosses:{...s.bosses,[n.gate]:[...r]}}:{...s,rooms:{...s.rooms,[String(n.tile)]:[...r]}};return o=xt(o,c)}function wt(e,t,n){let r=k(e,t),i=r.tiles[n];(!i||i.kind!==`minion_room`&&i.kind!==`trap`)&&pt(`Only rooms and traps can be upgraded.`);let a=nt(i.kind,i.level,t);return e.gold<a&&pt(`Not enough gold (${a} needed).`),xt({...e,gold:e.gold-a},{...r,tiles:r.tiles.map((e,t)=>t===n?{...e,level:e.level+1}:e)})}var Tt=e=>e.tiles.filter(e=>e.kind===`trap`).length;function Et(e,t,n,r){let i=k(e,t),a=i.tiles[n];a&&a.kind===`corridor`||pt(`Traps can only be built on empty corridors.`),ee.includes(r)||pt(`Unknown trap.`);let o=rt(t,Tt(i));return e.gold<o&&pt(`Not enough gold (${o} needed).`),xt({...e,gold:e.gold-o},{...i,tiles:i.tiles.map((e,t)=>t===n?{kind:`trap`,trap:r,level:1}:e)})}function en(e,t,n){let r=k(e,t);r.cleared||pt(`Clear this dungeon before hiring its manager.`),r.manager&&pt(`This dungeon already has a manager.`);let i=ot(t);return e.gold<i&&pt(`Not enough gold (${i} needed).`),xt({...e,gold:e.gold-i},{...r,manager:{level:1},lastClaim:n})}function tn(e,t,n){if(!t.manager||!Number.isFinite(n))return{hours:0,gold:0,souls:0,xp:0};let r=Math.min(st(e.rank),Math.max(0,(n-t.lastClaim)/36e5)),i=_t(t).filter(t=>e.monsters.some(e=>e.uid===t)).length;return{hours:r,gold:Math.floor(ct(t.n,gt(t),i,t.tiles.filter(e=>e.kind===`minion_room`||e.kind===`trap`).length)*r),souls:Math.floor(lt(t.n)*r),xp:Math.floor(ut(t.n)*r)}}function nn(e,t){if(vt(e,t))return e;let n=e.dungeons[e.dungeons.length-1];if(!n||St(e,n.n))return e;let r=[{kind:`boss`,gate:`final`},{kind:`boss`,gate:`mid`},{kind:`boss`,gate:`mini`},...Object.keys(n.rooms).map(e=>({kind:`room`,tile:Number(e)})).sort((e,t)=>e.tile-t.tile)];for(let i of r){let r=i.kind===`boss`?n.bosses[i.gate]:n.rooms[String(i.tile)]??[];if(r.length<yt(n,i,e.rank))return Ct(e,n.n,i,[...r,t])}return e}var rn=`{
  "classes": [
    {
      "id": "knight",
      "name": "Knight",
      "description": "A front-line shield with a person attached. Takes the hits while everyone else looks impressive.",
      "specialName": "Stand Firm",
      "titles": [
        "Sir",
        "Dame",
        "Marshal"
      ]
    },
    {
      "id": "mage",
      "name": "Mage",
      "description": "Casts elaborate area spells and insists that collateral damage is an instructional aid.",
      "specialName": "Area Study",
      "titles": [
        "Professor",
        "Magister",
        "Doctor"
      ]
    },
    {
      "id": "cleric",
      "name": "Cleric",
      "description": "Keeps allies alive with holy magic and a relentlessly positive bedside manner.",
      "specialName": "Divine Coverage",
      "titles": [
        "Brother",
        "Sister",
        "Chaplain"
      ]
    },
    {
      "id": "rogue",
      "name": "Rogue",
      "description": "Acts quickly and lands critical strikes. Probably knows where you keep the petty cash.",
      "specialName": "Fine Print",
      "titles": [
        "Agent",
        "Shadow",
        "Mister"
      ]
    },
    {
      "id": "ranger",
      "name": "Ranger",
      "description": "A patient archer who targets the back row instead of arguing with the front.",
      "specialName": "Long Distance Call",
      "titles": [
        "Scout",
        "Warden",
        "Tracker"
      ]
    },
    {
      "id": "barbarian",
      "name": "Barbarian",
      "description": "Enormous attack, questionable defense. Treats an axe as a complete professional toolkit.",
      "specialName": "Direct Action",
      "titles": [
        "Chief",
        "Big",
        "Warrior"
      ]
    },
    {
      "id": "bard",
      "name": "Bard",
      "description": "Speeds up the party with music, confidence and an inappropriate number of encores.",
      "specialName": "Upbeat Meeting",
      "titles": [
        "Maestro",
        "Minstrel",
        "Squire"
      ]
    },
    {
      "id": "paladin",
      "name": "Paladin",
      "description": "A steadfast tank whose holy vows include self-healing and keeping the team moving.",
      "specialName": "Self-Care Vow",
      "titles": [
        "Dame",
        "Sir",
        "Justiciar"
      ]
    }
  ],
  "personalities": [
    {
      "id": "RECKLESS",
      "name": "Reckless",
      "description": "Hits harder because thinking is a second step.",
      "statEffect": "ATK_UP",
      "surnames": [
        "Rushmore",
        "Bonkfirst",
        "Crashwell",
        "NoBrakes",
        "Wildstep",
        "Smashford"
      ],
      "barks": {
        "enter": [
          "I have a plan! It is me!",
          "We can skip the briefing."
        ],
        "hit": [
          "That felt like progress!",
          "Still going!"
        ],
        "ko": [
          "Maybe the plan had holes.",
          "I regret nothing. Mostly."
        ]
      }
    },
    {
      "id": "CAUTIOUS",
      "name": "Cautious",
      "description": "Extra defense and three contingency plans.",
      "statEffect": "DEF_UP",
      "surnames": [
        "Shieldwell",
        "Safely",
        "Lockridge",
        "Planbaker",
        "Braceford",
        "Checktwice"
      ],
      "barks": {
        "enter": [
          "I checked the exits.",
          "Wait, is this insured?"
        ],
        "hit": [
          "As anticipated.",
          "That was in the risk register."
        ],
        "ko": [
          "Contingency exhausted.",
          "Use exit plan C."
        ]
      }
    },
    {
      "id": "HEARTY",
      "name": "Hearty",
      "description": "So much health that getting tired seems like a scheduling error.",
      "statEffect": "HP_UP",
      "surnames": [
        "Stonebelly",
        "Bigbreath",
        "Oakheart",
        "Stewpot",
        "Goodstock",
        "Longhaul"
      ],
      "barks": {
        "enter": [
          "Had a good breakfast!",
          "Plenty of room for trouble."
        ],
        "hit": [
          "Still feeling hearty!",
          "That only tickled my lunch."
        ],
        "ko": [
          "Need a much bigger lunch.",
          "Call it a recovery day."
        ]
      }
    },
    {
      "id": "HYPER",
      "name": "Hyper",
      "description": "Fast enough to finish a sentence before starting it.",
      "statEffect": "SPD_UP",
      "surnames": [
        "Quickfoot",
        "Zipwell",
        "Dashley",
        "Fastrun",
        "Fleetwood",
        "Scamper"
      ],
      "barks": {
        "enter": [
          "Go go go!",
          "Are we done yet?"
        ],
        "hit": [
          "Next! Next!",
          "I have time for one more!"
        ],
        "ko": [
          "Battery empty.",
          "I need a very short nap."
        ]
      }
    },
    {
      "id": "SMUG",
      "name": "Smug",
      "description": "Higher critical chance. Has already composed the victory speech.",
      "statEffect": "CRIT_UP",
      "surnames": [
        "Goldstar",
        "Bestwick",
        "Bragmoor",
        "Slickside",
        "Smirkton",
        "Topnotch"
      ],
      "barks": {
        "enter": [
          "Autographs after the fight.",
          "You are welcome in advance."
        ],
        "hit": [
          "Nailed it, obviously.",
          "Did everyone see that?"
        ],
        "ko": [
          "That was an artistic choice.",
          "Ignore the footage."
        ]
      }
    },
    {
      "id": "FIDGETY",
      "name": "Fidgety",
      "description": "Dodges danger by never staying in one place.",
      "statEffect": "DODGE_UP",
      "surnames": [
        "Twitcher",
        "Wriggle",
        "Skipstone",
        "Jitters",
        "Sidlefoot",
        "Hopkins"
      ],
      "barks": {
        "enter": [
          "Where do I stand?",
          "I cannot feel my elbows."
        ],
        "hit": [
          "Oh! Sorry!",
          "I moved, I think!"
        ],
        "ko": [
          "Should have stood elsewhere.",
          "I ran out of directions."
        ]
      }
    },
    {
      "id": "BOOKISH",
      "name": "Bookish",
      "description": "Extra magic attack from reading the forbidden footnotes.",
      "statEffect": "MAG_UP",
      "surnames": [
        "Footnote",
        "Quillson",
        "Bookford",
        "Inkwood",
        "Pagewell",
        "Marginalia"
      ],
      "barks": {
        "enter": [
          "According to chapter seven...",
          "Please do not crease the tome."
        ],
        "hit": [
          "Peer reviewed!",
          "The math checks out!"
        ],
        "ko": [
          "A limitation of the study.",
          "A revised edition is needed."
        ]
      }
    },
    {
      "id": "STUBBORN",
      "name": "Stubborn",
      "description": "Resists magic and any suggestion that might improve morale.",
      "statEffect": "RES_UP",
      "surnames": [
        "Stonechin",
        "Nochange",
        "Hardline",
        "Standfast",
        "Hedgerow",
        "Brickford"
      ],
      "barks": {
        "enter": [
          "No, I will not reconsider.",
          "I have done this for years."
        ],
        "hit": [
          "Absolutely not.",
          "Still disagree."
        ],
        "ko": [
          "My position remains unchanged.",
          "This is not an admission."
        ]
      }
    },
    {
      "id": "LAZY",
      "name": "Lazy",
      "description": "Trades attack for more health. Excellent at conserving energy.",
      "statEffect": "ATK_DOWN_HP_UP",
      "surnames": [
        "Napworth",
        "Slowroll",
        "Dozebury",
        "Snoozewell",
        "Restmore",
        "Halfstep"
      ],
      "barks": {
        "enter": [
          "Can we fight sitting down?",
          "Let me finish my break."
        ],
        "hit": [
          "Ugh. Fine.",
          "That counted as cardio."
        ],
        "ko": [
          "Finally, a floor.",
          "Wake me for payroll."
        ]
      }
    },
    {
      "id": "METHODICAL",
      "name": "Methodical",
      "description": "Moves slowly in exchange for stronger defense.",
      "statEffect": "SPD_DOWN_DEF_UP",
      "surnames": [
        "Checklist",
        "Noteworthy",
        "Sortwell",
        "Orderly",
        "Stepwise",
        "Bythebook"
      ],
      "barks": {
        "enter": [
          "First, we inventory the threats.",
          "Please form an orderly queue."
        ],
        "hit": [
          "Item complete.",
          "Logging this occurrence."
        ],
        "ko": [
          "Procedure unsuccessful.",
          "Requesting a revised process."
        ]
      }
    },
    {
      "id": "DRAMATIC",
      "name": "Dramatic",
      "description": "Huge offense, fragile defenses. Every encounter is opening night.",
      "statEffect": "GLASS_CANNON",
      "surnames": [
        "Grandiose",
        "Stagewise",
        "Swoonwell",
        "Curtain",
        "Starpuff",
        "Fanfare"
      ],
      "barks": {
        "enter": [
          "Behold my entrance!",
          "Cue the ominous music!"
        ],
        "hit": [
          "A masterful delivery!",
          "My finest scene!"
        ],
        "ko": [
          "Tell them how I fell!",
          "And... curtain."
        ]
      }
    },
    {
      "id": "GREEDY",
      "name": "Greedy",
      "description": "Unusually lucky, especially when something shiny is involved.",
      "statEffect": "LUCKY",
      "surnames": [
        "Copperpockets",
        "Coinwright",
        "Goldgrab",
        "Pennywell",
        "Cashford",
        "Lootmore"
      ],
      "barks": {
        "enter": [
          "Is that coin real?",
          "I call dibs on the furniture."
        ],
        "hit": [
          "That should pay nicely.",
          "Finders keepers!"
        ],
        "ko": [
          "Do I keep the deposit?",
          "Not the loot!"
        ]
      }
    }
  ],
  "firstNames": [
    "Kevin",
    "Asha",
    "Mei",
    "Omar",
    "Lucia",
    "Nia",
    "Hugo",
    "Priya",
    "Imani",
    "Leon",
    "Ravi",
    "Yara",
    "Luca",
    "Taro",
    "Noor",
    "Ana",
    "Ezra",
    "Suki",
    "Amara",
    "Ben",
    "Kai",
    "Rosa",
    "Mateo",
    "Hana",
    "Sam",
    "Amina",
    "Finn",
    "Dario",
    "Cleo",
    "Moss",
    "Ines",
    "Tariq",
    "Gwen",
    "Ivo",
    "Esme",
    "Lucaia",
    "Niko",
    "Sanaa",
    "Edda",
    "Bao",
    "Leila",
    "Kofi",
    "Alice",
    "Terry",
    "Arthur",
    "June",
    "Malika",
    "Jiro",
    "Nadia",
    "Paco",
    "Dara",
    "Tessa",
    "Mina",
    "Zuri",
    "Rafi",
    "Connie",
    "Marta",
    "Bodhi",
    "Jo",
    "Remy"
  ],
  "champions": [
    {
      "id": "champion_paladin",
      "name": "Dame Terribly Professional",
      "classId": "paladin",
      "intro": "I have inspected your dungeon and found several opportunities for improvement. The first is you.",
      "defeat": "I shall mark this as a development opportunity on my quarterly review."
    },
    {
      "id": "champion_archmage",
      "name": "Dean Incanterclock",
      "classId": "mage",
      "intro": "I have prepared a short seminar on total annihilation. There will be questions at the end.",
      "defeat": "We shall revisit the material after I find the other half of my beard."
    },
    {
      "id": "champion_bard",
      "name": "The Unreasonable Encore",
      "classId": "bard",
      "intro": "Good evening, basement! I am contracted for an encore, whether you survive the first song or not.",
      "defeat": "Please direct all refund requests to my very unavailable agent."
    }
  ]
}
`,an=`{
  "tiles": [
    {
      "id": "start",
      "name": "Ticket Booth",
      "description": "Passing earns ticket gold and makes the adventurers more experienced."
    },
    {
      "id": "minion_room",
      "name": "Monster Room",
      "description": "Stationed monsters defend this room; injuries persist during the raid."
    },
    {
      "id": "trap",
      "name": "Trap",
      "description": "An automated hazard takes action against the party."
    },
    {
      "id": "vault",
      "name": "Treasure Vault",
      "description": "Heroes move raid-pot gold into their loot sack. Win it back by defeating them."
    },
    {
      "id": "campfire",
      "name": "Campfire",
      "description": "Heroes heal and may revive a fallen comrade. Inconveniently cozy."
    },
    {
      "id": "shrine",
      "name": "Hero Shrine",
      "description": "Grants the adventurers a buff for the rest of this raid."
    },
    {
      "id": "build",
      "name": "Build Permit",
      "description": "Choose a room or trap improvement, or fortify your next boss."
    },
    {
      "id": "card_shrine",
      "name": "Card Shrine",
      "description": "Choose one temporary upgrade for the dungeon defenders."
    },
    {
      "id": "memo",
      "name": "Corporate Memo",
      "description": "A workplace dilemma. Choose how to deal with it."
    },
    {
      "id": "corridor",
      "name": "Empty Corridor",
      "description": "Nobody has filled in the appropriate construction paperwork yet."
    }
  ],
  "traps": [
    {
      "id": "spikes",
      "name": "Surprise Floor Spikes",
      "description": "Deal damage from below. Not covered by standard footwear."
    },
    {
      "id": "fire_jet",
      "name": "Emergency Fire Jet",
      "description": "Sprays fire and burns heroes. No marshmallows, please."
    },
    {
      "id": "ice_floor",
      "name": "Unmarked Ice Floor",
      "description": "Deals icy damage with a chance to freeze. The sign was requisitioned."
    },
    {
      "id": "lightning_rod",
      "name": "Unpaid Lightning Rod",
      "description": "Shocks the party. Electrifying workplace culture."
    },
    {
      "id": "poison_gas",
      "name": "Questionable Air Vent",
      "description": "Poisons heroes. Facilities is looking into the ventilation."
    },
    {
      "id": "net",
      "name": "Networking Trap",
      "description": "May skip a hero turn. A literal networking opportunity."
    }
  ],
  "statuses": [
    {
      "id": "burn",
      "name": "Burn",
      "description": "Lingering fire damage. Please remain calm while smoldering."
    },
    {
      "id": "freeze",
      "name": "Freeze",
      "description": "A frozen hero loses an action. Mandatory cooling-off period."
    },
    {
      "id": "shock",
      "name": "Shock",
      "description": "Electric status. Can chain to another hero with the right combo."
    },
    {
      "id": "poison",
      "name": "Poison",
      "description": "Lingering toxic damage. The air has a concerning aftertaste."
    },
    {
      "id": "bleed",
      "name": "Bleed",
      "description": "Damage over time from small wounds. Crits can double the bleed."
    }
  ],
  "bosses": {
    "mini": "Supervisor on Duty",
    "mid": "Management Escalation",
    "final": "The Dungeon Heart"
  }
}
`,on=`[
  {
    "id": "mandatory_fun_day",
    "name": "Mandatory Fun Day",
    "flavor": "Team spirit has been weaponized.",
    "rarity": "common",
    "effect": {
      "type": "stat_pct",
      "stat": "atk",
      "value": 10
    }
  },
  {
    "id": "ergonomic_workshop",
    "name": "Ergonomic Workshop",
    "flavor": "Bend at the knees. Block at the elbows.",
    "rarity": "common",
    "effect": {
      "type": "stat_pct",
      "stat": "def",
      "value": 10
    }
  },
  {
    "id": "free_pizza_friday",
    "name": "Free Pizza Friday",
    "flavor": "Morale is round, cheesy and tax deductible.",
    "rarity": "common",
    "effect": {
      "type": "heal_after_wave",
      "value": 15
    }
  },
  {
    "id": "office_snack_stash",
    "name": "Office Snack Stash",
    "flavor": "Collective health, individual crumbs.",
    "rarity": "common",
    "effect": {
      "type": "stat_pct",
      "stat": "hp",
      "value": 10
    }
  },
  {
    "id": "wizard_cpd",
    "name": "Wizard Training",
    "flavor": "Mandatory continuing magical education.",
    "rarity": "common",
    "effect": {
      "type": "stat_pct",
      "stat": "mag",
      "value": 10
    }
  },
  {
    "id": "spellcheck",
    "name": "Spellcheck",
    "flavor": "Fewer errors, fewer curses.",
    "rarity": "common",
    "effect": {
      "type": "stat_pct",
      "stat": "res",
      "value": 10
    }
  },
  {
    "id": "espresso_policy",
    "name": "Espresso Policy",
    "flavor": "The break room is a strategic resource.",
    "rarity": "common",
    "effect": {
      "type": "stat_pct",
      "stat": "spd",
      "value": 10
    }
  },
  {
    "id": "peer_review",
    "name": "Peer Review",
    "flavor": "Your coworkers identified a weak point.",
    "rarity": "common",
    "effect": {
      "type": "stat_pct",
      "stat": "crit",
      "value": 8
    }
  },
  {
    "id": "constructive_feedback",
    "name": "Constructive Feedback",
    "flavor": "The feedback lands particularly hard.",
    "rarity": "common",
    "effect": {
      "type": "stat_pct",
      "stat": "critdmg",
      "value": 10
    }
  },
  {
    "id": "flexible_hours",
    "name": "Flexible Hours",
    "flavor": "Be elsewhere when the blade arrives.",
    "rarity": "common",
    "effect": {
      "type": "stat_pct",
      "stat": "dodge",
      "value": 8
    }
  },
  {
    "id": "hazard_pay",
    "name": "Hazard Pay",
    "flavor": "The danger is included in the compensation package.",
    "rarity": "common",
    "effect": {
      "type": "gold_pct",
      "value": 15
    }
  },
  {
    "id": "soul_survey",
    "name": "Soul Survey",
    "flavor": "Please rate your afterlife experience.",
    "rarity": "common",
    "effect": {
      "type": "souls_pct",
      "value": 15
    }
  },
  {
    "id": "team_building",
    "name": "Team Building",
    "flavor": "Turns out the second swing is a trust exercise.",
    "rarity": "common",
    "effect": {
      "type": "double_strike_chance",
      "value": 8
    }
  },
  {
    "id": "safety_briefing",
    "name": "Safety Briefing",
    "flavor": "The vest is surprisingly enchanted.",
    "rarity": "common",
    "effect": {
      "type": "shield_start",
      "value": 12
    }
  },
  {
    "id": "office_thistles",
    "name": "Office Thistles",
    "flavor": "The plants have learned to enforce boundaries.",
    "rarity": "common",
    "effect": {
      "type": "thorns",
      "value": 12
    }
  },
  {
    "id": "blood_donation",
    "name": "Blood Donation",
    "flavor": "The benefit is unusually immediate.",
    "rarity": "common",
    "effect": {
      "type": "lifesteal",
      "value": 5
    }
  },
  {
    "id": "early_checkout",
    "name": "Early Checkout",
    "flavor": "Terminally unproductive targets can go home early.",
    "rarity": "common",
    "effect": {
      "type": "execute_below",
      "value": 8
    }
  },
  {
    "id": "heavy_lifting",
    "name": "Heavy Lifting",
    "flavor": "Remember: equipment does not lift itself.",
    "rarity": "common",
    "effect": {
      "type": "stat_pct",
      "stat": "atk",
      "value": 8
    }
  },
  {
    "id": "padded_chairs",
    "name": "Padded Chairs",
    "flavor": "Back support, front protection.",
    "rarity": "common",
    "effect": {
      "type": "stat_pct",
      "stat": "def",
      "value": 8
    }
  },
  {
    "id": "group_insurance",
    "name": "Group Insurance",
    "flavor": "Additional coverage, fewer catastrophic surprises.",
    "rarity": "common",
    "effect": {
      "type": "stat_pct",
      "stat": "hp",
      "value": 8
    }
  },
  {
    "id": "focus_time",
    "name": "Focus Time",
    "flavor": "Close the door. Open the grimoire.",
    "rarity": "common",
    "effect": {
      "type": "stat_pct",
      "stat": "mag",
      "value": 8
    }
  },
  {
    "id": "quiet_quitting",
    "name": "Quiet Quitting",
    "flavor": "Hostile magic can take a number.",
    "rarity": "common",
    "effect": {
      "type": "stat_pct",
      "stat": "res",
      "value": 8
    }
  },
  {
    "id": "fast_lane",
    "name": "Fast Lane",
    "flavor": "Stop scheduling. Start moving.",
    "rarity": "common",
    "effect": {
      "type": "stat_pct",
      "stat": "spd",
      "value": 8
    }
  },
  {
    "id": "minor_miracle",
    "name": "Minor Miracle",
    "flavor": "Some paperwork has been returned from the dead.",
    "rarity": "common",
    "effect": {
      "type": "revive_once",
      "value": 20
    }
  },
  {
    "id": "annual_bonus",
    "name": "Annual Bonus",
    "flavor": "Leadership has located some money!",
    "rarity": "rare",
    "effect": {
      "type": "gold_pct",
      "value": 35
    }
  },
  {
    "id": "cemetery_benefits",
    "name": "Cemetery Benefits",
    "flavor": "Every departed soul is a satisfied stakeholder.",
    "rarity": "rare",
    "effect": {
      "type": "souls_pct",
      "value": 35
    }
  },
  {
    "id": "double_booked",
    "name": "Double Booked",
    "flavor": "Both appointments are with the same enemy.",
    "rarity": "rare",
    "effect": {
      "type": "double_strike_chance",
      "value": 18
    }
  },
  {
    "id": "executive_cover",
    "name": "Executive Cover",
    "flavor": "Nothing gets through the layers of management.",
    "rarity": "rare",
    "effect": {
      "type": "shield_start",
      "value": 28
    }
  },
  {
    "id": "escalation_path",
    "name": "Escalation Path",
    "flavor": "Complaints go back to their original sender.",
    "rarity": "rare",
    "effect": {
      "type": "thorns",
      "value": 28
    }
  },
  {
    "id": "vampire_wellness",
    "name": "Vampire Wellness",
    "flavor": "Our wellness initiative is self-funding.",
    "rarity": "rare",
    "effect": {
      "type": "lifesteal",
      "value": 15
    }
  },
  {
    "id": "termination_notice",
    "name": "Termination Notice",
    "flavor": "Low-health targets receive expedited offboarding.",
    "rarity": "rare",
    "effect": {
      "type": "execute_below",
      "value": 15
    }
  },
  {
    "id": "award_winning_care",
    "name": "Award-Winning Care",
    "flavor": "The break room now has medical privileges.",
    "rarity": "rare",
    "effect": {
      "type": "heal_after_wave",
      "value": 30
    }
  },
  {
    "id": "performance_review",
    "name": "Performance Review",
    "flavor": "Exceptional damage exceeds expectations.",
    "rarity": "rare",
    "effect": {
      "type": "stat_pct",
      "stat": "critdmg",
      "value": 28
    }
  },
  {
    "id": "severance_package",
    "name": "Severance Package",
    "flavor": "Death is not a permanent employment status.",
    "rarity": "epic",
    "effect": {
      "type": "revive_once",
      "value": 60
    }
  },
  {
    "id": "hostile_takeover",
    "name": "Hostile Takeover",
    "flavor": "Synergy, but with considerably more swinging.",
    "rarity": "epic",
    "effect": {
      "type": "stat_pct",
      "stat": "atk",
      "value": 40
    }
  },
  {
    "id": "golden_parachute",
    "name": "Golden Parachute",
    "flavor": "The company will survive this, financially.",
    "rarity": "epic",
    "effect": {
      "type": "gold_pct",
      "value": 50
    }
  }
]
`,sn=`{
  "ranks": [
    {
      "rank": 1,
      "title": "Dungeon Intern",
      "description": "Three crew slots. Welcome to the basement of the corporate ladder.",
      "promotionSpeech": "Your onboarding is complete. Please sign here, here, and anywhere the paper is not on fire."
    },
    {
      "rank": 2,
      "title": "Shift Supervisor",
      "description": "A fourth crew slot and soul-based fine-tuning.",
      "promotionSpeech": "You have proven capable of supervising things that bite. Here is another chair and a metaphysical budget."
    },
    {
      "rank": 3,
      "title": "Manager",
      "description": "The Blacksmith opens for gear improvement and merging.",
      "promotionSpeech": "Congratulations, Manager. You may now submit purchase orders directly to the forge. Wear goggles."
    },
    {
      "rank": 4,
      "title": "Senior Manager",
      "description": "Offline earnings become available when the system is ready.",
      "promotionSpeech": "We recognize the importance of doing business even when you are not looking at it."
    },
    {
      "rank": 5,
      "title": "Dungeon Director",
      "description": "A fifth crew slot and access to rare recruits.",
      "promotionSpeech": "We are increasing your headcount. Some of the new heads have extra eyes."
    },
    {
      "rank": 6,
      "title": "Regional Director",
      "description": "Business expansion is planned for a later update.",
      "promotionSpeech": "Territories await. Until then, enjoy the enlarged nameplate and the existing territories."
    },
    {
      "rank": 7,
      "title": "Vice President",
      "description": "Board excursions are planned for a later update.",
      "promotionSpeech": "The board would like to see you. The other board. We will clarify this during a future expansion."
    },
    {
      "rank": 8,
      "title": "Senior VP",
      "description": "Prestige is planned for a later update.",
      "promotionSpeech": "You are approaching the point where the ladder loops back on itself. The paperwork is not ready yet."
    },
    {
      "rank": 9,
      "title": "Dark Division Chief",
      "description": "A higher ceiling for company and crew growth.",
      "promotionSpeech": "The division has voted unanimously to become more dreadful. You may begin immediately."
    },
    {
      "rank": 10,
      "title": "Chief Dungeon Officer",
      "description": "Bigger numbers and more opportunities to outfit your crew.",
      "promotionSpeech": "Your credentials now include an entire wing of the building. Please avoid the wing with the leak."
    },
    {
      "rank": 11,
      "title": "Arch-Executive",
      "description": "Keep climbing. The vault is running out of shelf space.",
      "promotionSpeech": "We have replaced the ordinary executive desk with a minor throne. Please do not expense a major throne."
    },
    {
      "rank": 12,
      "title": "Chief Overlord Deluxe",
      "description": "The top title. The floors, challenges and bigger numbers keep coming.",
      "promotionSpeech": "All hail the Chief Overlord Deluxe! Your ceremonial crown has been approved. The ladder remains operational."
    }
  ],
  "attributes": [
    {
      "id": "might",
      "name": "Might",
      "description": "Raises attack and critical damage: a stronger argument, delivered more firmly."
    },
    {
      "id": "grit",
      "name": "Grit",
      "description": "Raises HP and defense: built to survive both meetings and monsters."
    },
    {
      "id": "hustle",
      "name": "Hustle",
      "description": "Raises speed and dodge: clock in, move fast, stay out of trouble."
    },
    {
      "id": "luck",
      "name": "Luck",
      "description": "Raises critical chance and gold find: the budget smiles upon you."
    },
    {
      "id": "sorcery",
      "name": "Sorcery",
      "description": "Raises magic and resistance: arcane training with suspiciously good benefits."
    }
  ],
  "buildings": {
    "tavern": "Find your next employee among the regulars. Experience optional; willingness to enter a dungeon required.",
    "blacksmith": "Improve gear levels and merge three matching pieces into a higher rarity. Mind the sparks.",
    "company": "Invest in company attributes, check the corporate ladder and prepare your crew for deeper floors.",
    "blacksmithLocked": "Opens at Manager (Rank 3). Until then, please do not touch the furnace."
  }
}
`,cn=`{
  "themes": [
    {
      "id": "basement",
      "name": "Basement",
      "description": "A damp first office with jurisdiction over the boiler, three crates and all suspicious noises.",
      "lordName": "Baron Grundel of the Boiler",
      "managerName": "Mosswick Dampwell",
      "managerTitle": "Basement Site Supervisor",
      "managerLine": "I brought my own mop. I expect the mop to be reimbursed."
    },
    {
      "id": "crypt",
      "name": "Crypt Annex",
      "description": "The historical records department, where former employees have very long notice periods.",
      "lordName": "Countess Morta Ledgerbone",
      "managerName": "Mervin Ribstock",
      "managerTitle": "Records Operations Manager",
      "managerLine": "I can run this archive until retirement. Mine was centuries ago."
    },
    {
      "id": "vault",
      "name": "Vault Division",
      "description": "A fortified treasury where every coin is counted, insured and occasionally licked by the accountant.",
      "lordName": "Grand Treasurer Brassmaw",
      "managerName": "Penny Pinchfang",
      "managerTitle": "Treasury Operations Chief",
      "managerLine": "Every chest will balance. Whether the chest agrees is immaterial."
    },
    {
      "id": "sewer",
      "name": "Sewer Services",
      "description": "A fragrant infrastructure division with excellent drainage and questionable employee morale.",
      "lordName": "Lady Sludgemire",
      "managerName": "Glubba Valvewhistle",
      "managerTitle": "Wastewater Director",
      "managerLine": "Nobody appreciates the pipes until the pipes appreciate nobody."
    },
    {
      "id": "foundry",
      "name": "Foundry Works",
      "description": "Hot enough to forge absurd weapons, constitutions and exceptionally firm opinions.",
      "lordName": "Forge Lord Clangrift",
      "managerName": "Brakka Ironmemo",
      "managerTitle": "Foundry Plant Manager",
      "managerLine": "We make things hot, then we make them somebody else's problem."
    },
    {
      "id": "tower",
      "name": "Arcane Tower",
      "description": "The research division overlooks several kingdoms and the consequences of its own experiments.",
      "lordName": "Archdirector Vellumspark",
      "managerName": "Quilla Inkstorm",
      "managerTitle": "Arcane Research Director",
      "managerLine": "The tower has passed inspection. The inspection has not returned."
    }
  ]
}
`,ln=`{
  "themes": [
    {
      "id": "basement",
      "name": "The Lower Basement",
      "description": "The pipes complain, the crates wobble and the damp has its own department."
    },
    {
      "id": "crypt",
      "name": "Records & Remains",
      "description": "The candlelit archive keeps its staff and its files indefinitely."
    },
    {
      "id": "vault",
      "name": "The Fiscal Abyss",
      "description": "A lavish vault where even the velvet ropes seem to charge a fee."
    }
  ],
  "tavern": {
    "boardTitle": "Now Hiring: Monster Crew",
    "postings": [
      "Goblin wanted. Club experience preferred, but not required.",
      "Slime opening. Flexible hours, flexible everything.",
      "Arcane consultant. Must know how to mute the spirit realm.",
      "Clerk needed. Prior life experience entirely optional.",
      "Accountant wanted. Please refrain from eating the interview.",
      "Marketing role. Small wings, huge ambitions.",
      "Security role. Must be able to stand near a door.",
      "HR specialist. Ability to web multiple tasks a plus."
    ],
    "barkeepLines": [
      "Mind the floorboards. They are still technically employees.",
      "That one owes me a mug. Actually, that one IS a mug.",
      "Good help is hard to find. Strange help is everywhere.",
      "Buy a round later. Hire a crew now.",
      "Most applicants have references. Some have witnesses.",
      "A solid crew beats an impressive business card.",
      "The hiring board is enchanted. It still loses notes.",
      "I serve all kinds here, provided they do not eat the bar."
    ]
  },
  "loading": [
    "Your crew is preparing a strongly worded battle plan.",
    "The dungeon has not passed inspection. It has passed something.",
    "Company attributes strengthen your crew across runs.",
    "Between waves, pick an upgrade that suits your current crew.",
    "A monster with good gear is still a monster. A better one.",
    "Three matching gear pieces can merge at the Blacksmith.",
    "The Blacksmith opens at Manager. The heat is already on.",
    "Deep floors bring stronger adventurers. They also bring more paperwork.",
    "The tavern accepts resumes and surprisingly small handwritten shrieks.",
    "No actual stairs were harmed in the making of this floor.",
    "The clerk requests that you file casualties in alphabetical order.",
    "Luck improves critical chance and gold find. Try not to spend it all in one place.",
    "Your batch of internal memos is currently being eaten.",
    "We are not understaffed. We are extremely efficient.",
    "The company encourages breaks. Especially between runs."
  ]
}
`,un=`[
  {
    "id": "discount_wooden_sword",
    "name": "Discount Wooden Sword",
    "slot": "weapon",
    "statProfile": "ATK",
    "description": "Made from reclaimed meeting tables. Splinters included.",
    "icon": {
      "sheet": "gear-weapons",
      "cell": 0
    }
  },
  {
    "id": "club_of_consensus",
    "name": "Club of Consensus",
    "slot": "weapon",
    "statProfile": "ATK",
    "description": "A convincing argument with a comfortable grip.",
    "icon": {
      "sheet": "gear-weapons",
      "cell": 1
    }
  },
  {
    "id": "reply_all_wand",
    "name": "Reply-All Wand",
    "slot": "weapon",
    "statProfile": "MAG",
    "description": "Every spell is sent to an unnecessary number of recipients.",
    "icon": {
      "sheet": "gear-weapons",
      "cell": 2
    }
  },
  {
    "id": "queue_cutter",
    "name": "Queue Cutter",
    "slot": "weapon",
    "statProfile": "SPD",
    "description": "A dagger for those unwilling to wait their turn.",
    "icon": {
      "sheet": "gear-weapons",
      "cell": 3
    }
  },
  {
    "id": "spork_of_destiny",
    "name": "Spork of Destiny",
    "slot": "weapon",
    "statProfile": "CRITDMG",
    "description": "Forged in the cafeteria during an exceptionally consequential lunch.",
    "icon": {
      "sheet": "gear-weapons",
      "cell": 4
    }
  },
  {
    "id": "fiscal_axe",
    "name": "Fiscal Axe",
    "slot": "weapon",
    "statProfile": "ATK",
    "description": "Excellent for cutting overhead. And furniture.",
    "icon": {
      "sheet": "gear-weapons",
      "cell": 5
    }
  },
  {
    "id": "performance_bow",
    "name": "Performance Bow",
    "slot": "weapon",
    "statProfile": "ATK_SPD",
    "description": "Targets are reviewed individually. Bowstrings are reviewed annually.",
    "icon": {
      "sheet": "gear-weapons",
      "cell": 6
    }
  },
  {
    "id": "desk_lamp_scepter",
    "name": "Desk Lamp Scepter",
    "slot": "weapon",
    "statProfile": "MAG_RES",
    "description": "Illuminates the problem and makes it somebody else's.",
    "icon": {
      "sheet": "gear-weapons",
      "cell": 7
    }
  },
  {
    "id": "mace_of_minutes",
    "name": "Mace of Minutes",
    "slot": "weapon",
    "statProfile": "ATK",
    "description": "Condenses a long meeting into one memorable point.",
    "icon": {
      "sheet": "gear-weapons",
      "cell": 8
    }
  },
  {
    "id": "letter_opener",
    "name": "Executive Letter Opener",
    "slot": "weapon",
    "statProfile": "CRIT",
    "description": "Unnecessarily fancy for a very simple task.",
    "icon": {
      "sheet": "gear-weapons",
      "cell": 9
    }
  },
  {
    "id": "fountain_pen_staff",
    "name": "Fountain Pen Staff",
    "slot": "weapon",
    "statProfile": "MAG",
    "description": "Permanent ink. Results may also be permanent.",
    "icon": {
      "sheet": "gear-weapons",
      "cell": 10
    }
  },
  {
    "id": "hammer_of_approval",
    "name": "Hammer of Approval",
    "slot": "weapon",
    "statProfile": "ATK",
    "description": "Stamps approved requests directly into the ground.",
    "icon": {
      "sheet": "gear-weapons",
      "cell": 11
    }
  },
  {
    "id": "paperclip_whip",
    "name": "Paperclip Whip",
    "slot": "weapon",
    "statProfile": "DODGE",
    "description": "A flexible binding solution for flexible workplace situations.",
    "icon": {
      "sheet": "gear-weapons",
      "cell": 12
    }
  },
  {
    "id": "bonus_blade",
    "name": "Bonus Blade",
    "slot": "weapon",
    "statProfile": "GOLDFIND",
    "description": "Compensation is performance based. Handle with care.",
    "icon": {
      "sheet": "gear-weapons",
      "cell": 13
    }
  },
  {
    "id": "staple_gun_crossbow",
    "name": "Staple-Gun Crossbow",
    "slot": "weapon",
    "statProfile": "ATK_SPD",
    "description": "For fastening documents to very distant objects.",
    "icon": {
      "sheet": "gear-weapons",
      "cell": 14
    }
  },
  {
    "id": "mop_of_malice",
    "name": "Mop of Malice",
    "slot": "weapon",
    "statProfile": "MAG",
    "description": "It does not clean the floor. It resolves the floor.",
    "icon": {
      "sheet": "gear-weapons",
      "cell": 15
    }
  },
  {
    "id": "boxing_gloves_hr",
    "name": "HR Boxing Gloves",
    "slot": "weapon",
    "statProfile": "ATK",
    "description": "For addressing concerns in a hands-on manner.",
    "icon": {
      "sheet": "gear-weapons",
      "cell": 16
    }
  },
  {
    "id": "wand_of_oh_no",
    "name": "Wand of Oh No",
    "slot": "weapon",
    "statProfile": "MAG",
    "description": "The instructions were redacted after the incident.",
    "icon": {
      "sheet": "gear-weapons",
      "cell": 17
    }
  },
  {
    "id": "sabre_of_the_board",
    "name": "Sabre of the Board",
    "slot": "weapon",
    "statProfile": "CRITDMG",
    "description": "Drawn only when the board refuses to reach a decision.",
    "icon": {
      "sheet": "gear-weapons",
      "cell": 18
    }
  },
  {
    "id": "ultimate_pie_server",
    "name": "Ultimate Pie Server",
    "slot": "weapon",
    "statProfile": "CRIT",
    "description": "A legendary implement for slicing pies and expectations.",
    "icon": {
      "sheet": "gear-weapons",
      "cell": 19
    }
  },
  {
    "id": "helm_of_mild_concern",
    "name": "Helm of Mild Concern",
    "slot": "armor",
    "statProfile": "DEF",
    "description": "Offers moderate protection from alarming developments.",
    "icon": {
      "sheet": "gear-armor",
      "cell": 0
    }
  },
  {
    "id": "probationary_vest",
    "name": "Probationary Vest",
    "slot": "armor",
    "statProfile": "HP",
    "description": "Bright enough that nobody can pretend they did not see you.",
    "icon": {
      "sheet": "gear-armor",
      "cell": 1
    }
  },
  {
    "id": "cardigan_of_compliance",
    "name": "Cardigan of Compliance",
    "slot": "armor",
    "statProfile": "RES",
    "description": "The dress code says casual. The enchantment says no.",
    "icon": {
      "sheet": "gear-armor",
      "cell": 2
    }
  },
  {
    "id": "quartermaster_coat",
    "name": "Quartermaster Coat",
    "slot": "armor",
    "statProfile": "HP_DEF",
    "description": "Has enough pockets to hide a small operational crisis.",
    "icon": {
      "sheet": "gear-armor",
      "cell": 3
    }
  },
  {
    "id": "steel_toed_slippers",
    "name": "Steel-Toed Slippers",
    "slot": "armor",
    "statProfile": "DEF",
    "description": "Business at the toes, leisure everywhere else.",
    "icon": {
      "sheet": "gear-armor",
      "cell": 4
    }
  },
  {
    "id": "apron_of_liability",
    "name": "Apron of Liability",
    "slot": "armor",
    "statProfile": "DEF",
    "description": "Protects the wearer from spills and some responsibilities.",
    "icon": {
      "sheet": "gear-armor",
      "cell": 5
    }
  },
  {
    "id": "cape_of_side_quests",
    "name": "Cape of Side Quests",
    "slot": "armor",
    "statProfile": "SPD",
    "description": "Makes arriving late look like a dramatic entrance.",
    "icon": {
      "sheet": "gear-armor",
      "cell": 6
    }
  },
  {
    "id": "shield_of_denial",
    "name": "Shield of Denial",
    "slot": "armor",
    "statProfile": "DEF",
    "description": "That incoming attack was never formally acknowledged.",
    "icon": {
      "sheet": "gear-armor",
      "cell": 7
    }
  },
  {
    "id": "suit_of_armor",
    "name": "Executive Power Suit",
    "slot": "armor",
    "statProfile": "HP_DEF",
    "description": "Impenetrable to swords, criticism and reasonable requests.",
    "icon": {
      "sheet": "gear-armor",
      "cell": 8
    }
  },
  {
    "id": "goggles_of_oversight",
    "name": "Goggles of Oversight",
    "slot": "armor",
    "statProfile": "RES",
    "description": "See every problem except your own.",
    "icon": {
      "sheet": "gear-armor",
      "cell": 9
    }
  },
  {
    "id": "hard_hat_of_prophecy",
    "name": "Hard Hat of Prophecy",
    "slot": "armor",
    "statProfile": "HP",
    "description": "Foresees falling objects approximately one second too late.",
    "icon": {
      "sheet": "gear-armor",
      "cell": 10
    }
  },
  {
    "id": "robe_of_technicalities",
    "name": "Robe of Technicalities",
    "slot": "armor",
    "statProfile": "MAG_RES",
    "description": "Woven from loopholes and very expensive thread.",
    "icon": {
      "sheet": "gear-armor",
      "cell": 11
    }
  },
  {
    "id": "comfy_combat_boots",
    "name": "Comfy Combat Boots",
    "slot": "armor",
    "statProfile": "DODGE",
    "description": "Orthopedic support for irresponsible decisions.",
    "icon": {
      "sheet": "gear-armor",
      "cell": 12
    }
  },
  {
    "id": "paper_plate_armor",
    "name": "Paper Plate Armor",
    "slot": "armor",
    "statProfile": "DEF",
    "description": "Suitable for one battle or two slices of cake.",
    "icon": {
      "sheet": "gear-armor",
      "cell": 13
    }
  },
  {
    "id": "vest_of_reserves",
    "name": "Vest of Reserves",
    "slot": "armor",
    "statProfile": "HP",
    "description": "Emergency rations have never been this close to the heart.",
    "icon": {
      "sheet": "gear-armor",
      "cell": 14
    }
  },
  {
    "id": "gauntlets_of_grit",
    "name": "Gauntlets of Grit",
    "slot": "armor",
    "statProfile": "HP_DEF",
    "description": "When the going gets tough, the fingers stay protected.",
    "icon": {
      "sheet": "gear-armor",
      "cell": 15
    }
  },
  {
    "id": "raincoat_of_omen",
    "name": "Raincoat of Omen",
    "slot": "armor",
    "statProfile": "RES",
    "description": "Repels curses, rain and unsolicited feedback.",
    "icon": {
      "sheet": "gear-armor",
      "cell": 16
    }
  },
  {
    "id": "crown_of_middle_management",
    "name": "Middle Management Crown",
    "slot": "armor",
    "statProfile": "DEF",
    "description": "Looks important without offering any actual authority.",
    "icon": {
      "sheet": "gear-armor",
      "cell": 17
    }
  },
  {
    "id": "cloak_of_executive_escape",
    "name": "Cloak of Executive Escape",
    "slot": "armor",
    "statProfile": "DODGE",
    "description": "Disappears whenever a difficult question is raised.",
    "icon": {
      "sheet": "gear-armor",
      "cell": 18
    }
  },
  {
    "id": "armor_of_unlimited_pto",
    "name": "Armor of Unlimited Leave",
    "slot": "armor",
    "statProfile": "HP",
    "description": "Contains an enormous reserve of time off never actually taken.",
    "icon": {
      "sheet": "gear-armor",
      "cell": 19
    }
  },
  {
    "id": "lucky_copper",
    "name": "Lucky Copper",
    "slot": "trinket",
    "statProfile": "GOLDFIND",
    "description": "The first coin you found. It has a surprisingly strong network.",
    "icon": {
      "sheet": "gear-trinkets",
      "cell": 0
    }
  },
  {
    "id": "mug_of_morale",
    "name": "Mug of Morale",
    "slot": "trinket",
    "statProfile": "HP",
    "description": "Filled with something hot and emotionally necessary.",
    "icon": {
      "sheet": "gear-trinkets",
      "cell": 1
    }
  },
  {
    "id": "cracked_hourglass",
    "name": "Cracked Hourglass",
    "slot": "trinket",
    "statProfile": "SPD",
    "description": "Time flies. Some of it leaks out the side.",
    "icon": {
      "sheet": "gear-trinkets",
      "cell": 2
    }
  },
  {
    "id": "lanyard_of_authority",
    "name": "Lanyard of Authority",
    "slot": "trinket",
    "statProfile": "DEF",
    "description": "Nobody checks what the badge actually says.",
    "icon": {
      "sheet": "gear-trinkets",
      "cell": 3
    }
  },
  {
    "id": "bone_paperweight",
    "name": "Bone Paperweight",
    "slot": "trinket",
    "statProfile": "RES",
    "description": "Keeps papers and restless spirits in their assigned areas.",
    "icon": {
      "sheet": "gear-trinkets",
      "cell": 4
    }
  },
  {
    "id": "rubber_stamp",
    "name": "Rubber Stamp of Yes",
    "slot": "trinket",
    "statProfile": "ATK",
    "description": "For swift approval of very bad ideas.",
    "icon": {
      "sheet": "gear-trinkets",
      "cell": 5
    }
  },
  {
    "id": "coin_purse_of_surplus",
    "name": "Coin Purse of Surplus",
    "slot": "trinket",
    "statProfile": "GOLDFIND",
    "description": "There is always room for one more questionable expense.",
    "icon": {
      "sheet": "gear-trinkets",
      "cell": 6
    }
  },
  {
    "id": "abacus_of_fate",
    "name": "Abacus of Fate",
    "slot": "trinket",
    "statProfile": "CRIT",
    "description": "Luck can be calculated, given enough beads.",
    "icon": {
      "sheet": "gear-trinkets",
      "cell": 7
    }
  },
  {
    "id": "ring_of_plausibility",
    "name": "Ring of Plausibility",
    "slot": "trinket",
    "statProfile": "CRITDMG",
    "description": "Makes an unlikely success look entirely intentional.",
    "icon": {
      "sheet": "gear-trinkets",
      "cell": 8
    }
  },
  {
    "id": "tiny_desk_fan",
    "name": "Tiny Desk Fan",
    "slot": "trinket",
    "statProfile": "DODGE",
    "description": "An exceedingly small wind elemental with an unpaid internship.",
    "icon": {
      "sheet": "gear-trinkets",
      "cell": 9
    }
  },
  {
    "id": "inkwell_of_ancients",
    "name": "Inkwell of Ancients",
    "slot": "trinket",
    "statProfile": "MAG",
    "description": "The contents were signed off long before written language.",
    "icon": {
      "sheet": "gear-trinkets",
      "cell": 10
    }
  },
  {
    "id": "executive_cufflinks",
    "name": "Executive Cufflinks",
    "slot": "trinket",
    "statProfile": "CRIT",
    "description": "Formal accessories for informal carnage.",
    "icon": {
      "sheet": "gear-trinkets",
      "cell": 11
    }
  },
  {
    "id": "pocket_mushroom",
    "name": "Pocket Mushroom",
    "slot": "trinket",
    "statProfile": "HP",
    "description": "No watering needed. Do not ask what it eats.",
    "icon": {
      "sheet": "gear-trinkets",
      "cell": 12
    }
  },
  {
    "id": "unbreakable_clipboard",
    "name": "Unbreakable Clipboard",
    "slot": "trinket",
    "statProfile": "DEF",
    "description": "The report can wait. The clipboard cannot be destroyed.",
    "icon": {
      "sheet": "gear-trinkets",
      "cell": 13
    }
  },
  {
    "id": "souvenir_soul_wisp",
    "name": "Souvenir Soul Wisp",
    "slot": "trinket",
    "statProfile": "MAG_RES",
    "description": "It remembers a lovely holiday it never took.",
    "icon": {
      "sheet": "gear-trinkets",
      "cell": 14
    }
  },
  {
    "id": "emergency_whistle",
    "name": "Emergency Whistle",
    "slot": "trinket",
    "statProfile": "SPD",
    "description": "For when a strongly worded memo is too slow.",
    "icon": {
      "sheet": "gear-trinkets",
      "cell": 15
    }
  },
  {
    "id": "charm_of_side_eye",
    "name": "Charm of Side-Eye",
    "slot": "trinket",
    "statProfile": "DODGE",
    "description": "A constant reminder to evaluate the room.",
    "icon": {
      "sheet": "gear-trinkets",
      "cell": 16
    }
  },
  {
    "id": "pocket_mirror",
    "name": "Pocket Reflection",
    "slot": "trinket",
    "statProfile": "RES",
    "description": "Reflects magical interference and professional self-doubt.",
    "icon": {
      "sheet": "gear-trinkets",
      "cell": 17
    }
  },
  {
    "id": "pension_piggy",
    "name": "Pension Piggy",
    "slot": "trinket",
    "statProfile": "GOLDFIND",
    "description": "A retirement plan with a slot in its back and no guarantees.",
    "icon": {
      "sheet": "gear-trinkets",
      "cell": 18
    }
  },
  {
    "id": "orb_of_excess",
    "name": "Orb of Excess",
    "slot": "trinket",
    "statProfile": "MAG",
    "description": "An unnecessarily large amount of magic in an unnecessarily small sphere.",
    "icon": {
      "sheet": "gear-trinkets",
      "cell": 19
    }
  }
]
`,dn=`{
  "campfire": [
    "Nobody speak. I have finally found a warm rock.",
    "Can we add this fire to our travel expenses?",
    "I shall call this a strategic lunch break.",
    "All in favor of a nap? Unanimous.",
    "The dungeon smells much nicer when it is not chasing us.",
    "I rescued the marshmallows. The mission has changed.",
    "Warm yourselves. Then resume the terrible decisions.",
    "Somebody fetch the fallen hero a blanket.",
    "The cook says the stew is mostly legal.",
    "This is the first meeting today that could not be an email.",
    "A little rest and we are almost as irresponsible as before.",
    "I vote we keep the campfire and return the dungeon."
  ],
  "shrines": [
    {
      "id": "attack",
      "name": "Shrine of Boldness",
      "line": "By this blessing, our arguments will arrive with greater force."
    },
    {
      "id": "defence",
      "name": "Shrine of Denial",
      "line": "The shrine grants protection from blades and, briefly, criticism."
    },
    {
      "id": "speed",
      "name": "Shrine of Hurry",
      "line": "Suddenly I have time for three more bad decisions."
    },
    {
      "id": "luck",
      "name": "Shrine of Receipt",
      "line": "May every shiny object be slightly more likely to fall into our hands."
    }
  ],
  "vault": [
    "I am placing this in the shared loot sack. Do not ask about my pockets.",
    "It is not theft if we fill out a form afterward.",
    "This will be excellent for the guild treasury.",
    "Quick, before the chest remembers it belongs to somebody!",
    "The treasure has volunteered for a change of employer.",
    "We shall categorize this as a successful field expense.",
    "The coins appear to be in excellent working condition.",
    "The sack is heavier. My conscience remains conveniently light.",
    "I call this a favorable audit result.",
    "That vault door has an unexpectedly generous return policy."
  ],
  "lap": [
    "We have passed this ticket booth before. Have we not?",
    "Another ticket? I thought this was an all-day pass.",
    "We are learning something. It is mostly the layout of the basement.",
    "The clerk recognizes us now. That cannot be a good sign.",
    "We have completed a circuit without completing the objective.",
    "The ticket booth has better customer service than our guild.",
    "Could we collect loyalty points for this?",
    "I am starting to suspect this route is circular."
  ]
}
`,fn=`[
  {
    "id": "union_break",
    "title": "Union Break",
    "text": "The union offers a small break allowance. Cash it out or share emergency snacks with the crew.",
    "choices": [
      {
        "label": "Cash out allowance",
        "effect": "gold_gain",
        "value": 12
      },
      {
        "label": "Share emergency snacks",
        "effect": "monster_heal",
        "value": 15
      }
    ]
  },
  {
    "id": "vendor_refund",
    "title": "Vendor Refund",
    "text": "A defective spike shipment earns compensation. You may take cash or accept upgraded trap hardware.",
    "choices": [
      {
        "label": "Take the refund",
        "effect": "gold_gain",
        "value": 18
      },
      {
        "label": "Upgrade a trap",
        "effect": "trap_upgrade",
        "value": 1
      }
    ]
  },
  {
    "id": "hero_concession",
    "title": "Hero Concession Stand",
    "text": "The concession vendor can sell the party snacks for a fee to your bank or keep them hungry and upset.",
    "choices": [
      {
        "label": "Authorize snacks",
        "effect": "party_heal",
        "value": 12
      },
      {
        "label": "Refund the vendor",
        "effect": "gold_loss",
        "value": 10
      }
    ]
  },
  {
    "id": "flooring_dispute",
    "title": "Flooring Dispute",
    "text": "A slick floor needs attention. Claim a deferred maintenance rebate or use the hazard against the party.",
    "choices": [
      {
        "label": "Claim rebate",
        "effect": "gold_gain",
        "value": 14
      },
      {
        "label": "Keep the hazard",
        "effect": "party_damage",
        "value": 10
      }
    ]
  },
  {
    "id": "training_budget",
    "title": "Training Budget",
    "text": "Your training grant may become a tactical upgrade or a little extra working capital.",
    "choices": [
      {
        "label": "Book a seminar",
        "effect": "card_draw",
        "value": 1
      },
      {
        "label": "Take the cash",
        "effect": "gold_gain",
        "value": 20
      }
    ]
  },
  {
    "id": "shrine_inspection",
    "title": "Shrine Inspection",
    "text": "The shrine inspector insists on a heroic blessing or a small administrative payment.",
    "choices": [
      {
        "label": "Allow blessing",
        "effect": "party_buff",
        "value": 10
      },
      {
        "label": "Pay the fee",
        "effect": "gold_loss",
        "value": 12
      }
    ]
  },
  {
    "id": "soul_overage",
    "title": "Soul Overage",
    "text": "The clerk found unallocated soul credit and a coupon for a trap improvement. Only one may be redeemed.",
    "choices": [
      {
        "label": "Claim soul credit",
        "effect": "soul_gain",
        "value": 8
      },
      {
        "label": "Redeem trap coupon",
        "effect": "trap_upgrade",
        "value": 1
      }
    ]
  },
  {
    "id": "ventilation_survey",
    "title": "Ventilation Survey",
    "text": "An inspector finds an uncomfortable gas vent. Claim a replacement voucher or use the vent against the heroes.",
    "choices": [
      {
        "label": "Claim voucher",
        "effect": "gold_gain",
        "value": 10
      },
      {
        "label": "Leave it running",
        "effect": "party_damage",
        "value": 8
      }
    ]
  },
  {
    "id": "lost_lunches",
    "title": "Lost Lunches",
    "text": "A delivery of extra lunches may replenish your defenders or be sold to the catering company.",
    "choices": [
      {
        "label": "Feed the crew",
        "effect": "monster_heal",
        "value": 18
      },
      {
        "label": "Sell the leftovers",
        "effect": "gold_gain",
        "value": 15
      }
    ]
  },
  {
    "id": "mandatory_fun",
    "title": "Mandatory Fun",
    "text": "An office morale grant can provide a training card or refresh your tired monsters.",
    "choices": [
      {
        "label": "Training activity",
        "effect": "card_draw",
        "value": 1
      },
      {
        "label": "Paid break",
        "effect": "monster_heal",
        "value": 16
      }
    ]
  },
  {
    "id": "hero_fan_club",
    "title": "Hero Fan Club",
    "text": "A fan club wants to sponsor the invaders. Either let them heal or reimburse the deposit.",
    "choices": [
      {
        "label": "Let fans help",
        "effect": "party_heal",
        "value": 10
      },
      {
        "label": "Return deposit",
        "effect": "gold_loss",
        "value": 9
      }
    ]
  },
  {
    "id": "surplus_paperwork",
    "title": "Surplus Paperwork",
    "text": "An absurd pile of misfiled documents may be liquidated for gold or converted to a new tactical filing.",
    "choices": [
      {
        "label": "Sell waste paper",
        "effect": "gold_gain",
        "value": 14
      },
      {
        "label": "Study the forms",
        "effect": "card_draw",
        "value": 1
      }
    ]
  },
  {
    "id": "hazard_bonus",
    "title": "Hazard Bonus",
    "text": "A safety audit offers a limited grant. Strengthen a trap or compensate the monsters with a chance to recover.",
    "choices": [
      {
        "label": "Improve equipment",
        "effect": "trap_upgrade",
        "value": 1
      },
      {
        "label": "Rest the crew",
        "effect": "monster_heal",
        "value": 14
      }
    ]
  },
  {
    "id": "unclaimed_souls",
    "title": "Unclaimed Souls",
    "text": "A bundle of unclaimed spirit vouchers can be redeemed for soul credit or sold for gold.",
    "choices": [
      {
        "label": "Bank the souls",
        "effect": "soul_gain",
        "value": 12
      },
      {
        "label": "Take gold instead",
        "effect": "gold_gain",
        "value": 24
      }
    ]
  },
  {
    "id": "misplaced_keys",
    "title": "Misplaced Keys",
    "text": "A courier demands a finder fee. Pay in gold or allow the party access to a restorative shortcut.",
    "choices": [
      {
        "label": "Pay the finder",
        "effect": "gold_loss",
        "value": 11
      },
      {
        "label": "Open the shortcut",
        "effect": "party_heal",
        "value": 14
      }
    ]
  },
  {
    "id": "overtime_invoice",
    "title": "Overtime Invoice",
    "text": "An unusual overtime allowance buys either immediate training or a little soul-based investment.",
    "choices": [
      {
        "label": "Approve training",
        "effect": "card_draw",
        "value": 1
      },
      {
        "label": "Claim soul allowance",
        "effect": "soul_gain",
        "value": 10
      }
    ]
  },
  {
    "id": "accidental_alarm",
    "title": "Accidental Alarm",
    "text": "A malfunctioning bell has salvage value. Sell it for gold or let the dangerous vibrations injure the heroes.",
    "choices": [
      {
        "label": "Sell the bell",
        "effect": "gold_gain",
        "value": 8
      },
      {
        "label": "Let it ring",
        "effect": "party_damage",
        "value": 9
      }
    ]
  },
  {
    "id": "gold_or_grit",
    "title": "Gold or Grit",
    "text": "A generous vendor offers a recovery tonic for defenders or a cash adjustment to your account.",
    "choices": [
      {
        "label": "Hand out tonics",
        "effect": "monster_heal",
        "value": 20
      },
      {
        "label": "Collect adjustment",
        "effect": "gold_gain",
        "value": 18
      }
    ]
  },
  {
    "id": "warranty_claim",
    "title": "Warranty Claim",
    "text": "A trap warranty covers an upgraded replacement or a generous cash settlement.",
    "choices": [
      {
        "label": "Replace the trap",
        "effect": "trap_upgrade",
        "value": 1
      },
      {
        "label": "Accept settlement",
        "effect": "gold_gain",
        "value": 28
      }
    ]
  },
  {
    "id": "visitor_liability",
    "title": "Visitor Liability",
    "text": "Guild regulations demand either a heroic protection blessing or a deductible from the dungeon bank.",
    "choices": [
      {
        "label": "Grant protection",
        "effect": "party_buff",
        "value": 8
      },
      {
        "label": "Pay deductible",
        "effect": "gold_loss",
        "value": 16
      }
    ]
  },
  {
    "id": "training_materials",
    "title": "Training Materials",
    "text": "The bulk training shipment contains a set of tactical guides and extra soul coupons. You may claim one.",
    "choices": [
      {
        "label": "Read the guides",
        "effect": "card_draw",
        "value": 1
      },
      {
        "label": "Claim coupons",
        "effect": "soul_gain",
        "value": 9
      }
    ]
  },
  {
    "id": "canteen_inventory",
    "title": "Canteen Inventory",
    "text": "Expired rations can be repurchased for gold, or the guild can have fresh snacks for the heroes.",
    "choices": [
      {
        "label": "Pay for replacement",
        "effect": "gold_loss",
        "value": 13
      },
      {
        "label": "Feed the visitors",
        "effect": "party_heal",
        "value": 16
      }
    ]
  },
  {
    "id": "emergency_fund",
    "title": "Emergency Fund",
    "text": "A budget envelope has room for exactly one reimbursement: liquid cash or an upgraded trap.",
    "choices": [
      {
        "label": "Refund the budget",
        "effect": "gold_gain",
        "value": 25
      },
      {
        "label": "Buy trap parts",
        "effect": "trap_upgrade",
        "value": 1
      }
    ]
  },
  {
    "id": "break_room_voucher",
    "title": "Break Room Voucher",
    "text": "A rare voucher covers a full crew rest or a short arcane briefing. Redeem only one.",
    "choices": [
      {
        "label": "Restore crew",
        "effect": "monster_heal",
        "value": 24
      },
      {
        "label": "Attend briefing",
        "effect": "card_draw",
        "value": 1
      }
    ]
  },
  {
    "id": "ghost_consultant",
    "title": "Ghost Consultant",
    "text": "An ethereal consultant can teach a tactical lesson or return the unused fee in souls.",
    "choices": [
      {
        "label": "Hire the consultant",
        "effect": "card_draw",
        "value": 1
      },
      {
        "label": "Recover the souls",
        "effect": "soul_gain",
        "value": 14
      }
    ]
  },
  {
    "id": "performance_bonus",
    "title": "Performance Bonus",
    "text": "Management approved a small discretionary bonus. Pocket the cash or reinvest it in morale.",
    "choices": [
      {
        "label": "Collect bonus",
        "effect": "gold_gain",
        "value": 22
      },
      {
        "label": "Reward the crew",
        "effect": "monster_heal",
        "value": 20
      }
    ]
  }
]
`,pn=`[
  {
    "id": "goblin_grunt",
    "name": "Goblin Grunt",
    "description": "A remarkably enthusiastic employee with a club, a safety vest and no understanding of the safety manual.",
    "specialName": "Two for One",
    "specialFlavor": "Every third action: attack twice. Bulk violence, retail pricing.",
    "hireLines": [
      "Is the helmet deductible?",
      "I brought my own club. Still in the packaging!",
      "My references are mostly dents."
    ],
    "barks": {
      "enter": [
        "Clocked in!",
        "Occupational hazard, coming through!"
      ],
      "crit": [
        "That was the bonus hit!",
        "Buy one bruise, get one free!"
      ],
      "ko": [
        "I need a sit-down.",
        "Please clock me out."
      ]
    }
  },
  {
    "id": "slime_intern",
    "name": "Slime Intern",
    "description": "An unpaid puddle whose greatest skill is absorbing constructive criticism. Also swords.",
    "specialName": "Absorb Feedback",
    "specialFlavor": "Draws attacks. Every third action, gains an absorbing shield.",
    "hireLines": [
      "Do I get a mug?",
      "I can fill any opening. Literally.",
      "Is this experience transferable?"
    ],
    "barks": {
      "enter": [
        "I am very available.",
        "Put it on my plate!"
      ],
      "crit": [
        "Look, I made an impact!",
        "That is going on my resume."
      ],
      "ko": [
        "I have become a carpet.",
        "Time for a liquid lunch."
      ]
    }
  },
  {
    "id": "goblin_shaman",
    "name": "Goblin Shaman",
    "description": "A cardigan-clad mystic who treats ancient curses as an increasingly urgent group email.",
    "specialName": "Reply All",
    "specialFlavor": "Every third action, magic hits every enemy.",
    "hireLines": [
      "I have access to the very old intranet.",
      "My staff and I accept the position.",
      "The spirits asked for flex time."
    ],
    "barks": {
      "enter": [
        "You are all on the list.",
        "Opening the circle."
      ],
      "crit": [
        "Everyone got that, yes?",
        "Regards, the underworld."
      ],
      "ko": [
        "Connection lost.",
        "The spirits are out of office."
      ]
    }
  },
  {
    "id": "skeleton_clerk",
    "name": "Skeleton Clerk",
    "description": "The only employee with decades of experience after retirement. Organizes injuries by severity and alphabet.",
    "specialName": "Urgent Care Form",
    "specialFlavor": "Every third action, heals the most injured ally.",
    "hireLines": [
      "I can start immediately. Or next century.",
      "Benefits? I have no organs.",
      "My filing system is immaculate."
    ],
    "barks": {
      "enter": [
        "I have the necessary forms.",
        "Let us address the backlog."
      ],
      "crit": [
        "A clean audit!",
        "Filed under: excellent."
      ],
      "ko": [
        "Back to the archive.",
        "I appear to be unsorted."
      ]
    }
  },
  {
    "id": "mimic_accountant",
    "name": "Mimic Accountant",
    "description": "A chest with impeccable books and an unfortunate habit of eating receipts. Every coin is accounted for.",
    "specialName": "Opening Balance",
    "specialFlavor": "First attack each wave crits; defeating a foe earns extra gold.",
    "hireLines": [
      "I can balance your books and your diet.",
      "No receipt? No problem. I ate it.",
      "You may call me a growth asset."
    ],
    "barks": {
      "enter": [
        "Show me the opening balance.",
        "The books are hungry."
      ],
      "crit": [
        "Profit recognized!",
        "An unexpected windfall!"
      ],
      "ko": [
        "That is a material loss.",
        "Close the books. And my lid."
      ]
    }
  },
  {
    "id": "imp_marketing",
    "name": "Imp Marketing Rep",
    "description": "A firebrand with wings, a megaphone and a deck announcing a bold new direction: away from the enemy.",
    "specialName": "Bad Press",
    "specialFlavor": "Every third action, lowers enemy attack.",
    "hireLines": [
      "I can rebrand the screams.",
      "I work for exposure. Preferably theirs.",
      "Our value proposition is fear."
    ],
    "barks": {
      "enter": [
        "Activate the campaign!",
        "Let us generate some buzz."
      ],
      "crit": [
        "Now THAT is engagement!",
        "Organic reach!"
      ],
      "ko": [
        "The campaign has paused.",
        "Please do not read the comments."
      ]
    }
  },
  {
    "id": "ogre_bouncer",
    "name": "Ogre Bouncer",
    "description": "Security with excellent boundaries and shoulders wide enough to enforce them.",
    "specialName": "Not on the List",
    "specialFlavor": "Draws attacks and may stun anyone who hits him.",
    "hireLines": [
      "Door work. I do the door part.",
      "Can I keep my velvet rope?",
      "I protect the whole shift."
    ],
    "barks": {
      "enter": [
        "Queue starts over there.",
        "Got an appointment?"
      ],
      "crit": [
        "That is a firm no.",
        "Access revoked."
      ],
      "ko": [
        "Need a bigger chair.",
        "Shift change, boss."
      ]
    }
  },
  {
    "id": "spider_hr",
    "name": "Spider HR",
    "description": "Eight limbs, seven policies and an alarming dedication to a toxic workplace improvement plan.",
    "specialName": "Toxic Workplace",
    "specialFlavor": "Every third action, poisons an enemy over time.",
    "hireLines": [
      "Let us discuss employee retention.",
      "My web is a collaborative space.",
      "I wrote the handbook. All eight editions."
    ],
    "barks": {
      "enter": [
        "This is a safe space for spiders.",
        "We need to talk."
      ],
      "crit": [
        "Feedback delivered!",
        "Your review was constructive."
      ],
      "ko": [
        "I am taking personal time.",
        "Escalate to somebody else."
      ]
    }
  }
]
`,mn=`{
  "story": [
    {
      "dungeon": 1,
      "slot": "first",
      "name": "The One-Man Committee",
      "goal": "Garran is here to recover a lunchbox he insists the dungeon swallowed.",
      "intro": "I am a committee of one. I voted unanimously to kick your door in.",
      "midLine": "The committee has entered its difficult phase.",
      "heroesWin": "I found lunch money and a souvenir. Meeting adjourned.",
      "heroesLose": "The committee regrets to announce a very short recess.",
      "members": [
        {
          "name": "Garran Bonkfirst",
          "classId": "barbarian",
          "personalityId": "RECKLESS",
          "line": "I do not need a committee. I have an axe."
        }
      ]
    },
    {
      "dungeon": 1,
      "slot": "mid",
      "name": "The Unpaid Investigators",
      "goal": "Three clerics investigate a missing donation receipt and hope to settle everything peacefully.",
      "intro": "We request dialogue, tea and a receipt. Preferably all three.",
      "midLine": "We are still trying to negotiate with the furniture.",
      "heroesWin": "We shall classify this gold as a recovered donation.",
      "heroesLose": "The dungeon has rejected our application for mercy.",
      "members": [
        {
          "name": "Sister Asha Braceford",
          "classId": "cleric",
          "personalityId": "CAUTIOUS",
          "line": "I have bandages for everyone, even the furniture."
        },
        {
          "name": "Brother Kevin Restmore",
          "classId": "cleric",
          "personalityId": "LAZY",
          "line": "Could we resolve this from a chair?"
        },
        {
          "name": "Chaplain Noor Pagewell",
          "classId": "cleric",
          "personalityId": "BOOKISH",
          "line": "The receipt should be in appendix four."
        }
      ]
    },
    {
      "dungeon": 1,
      "slot": "mid",
      "name": "The Pocket Patrol",
      "goal": "A cautious knight and an overconfident rogue seek a misplaced insurance deposit.",
      "intro": "We came to retrieve a small deposit. If it has grown, we are flexible.",
      "midLine": "The deposit has become a considerably larger problem.",
      "heroesWin": "The deposit is returned. With very creative interest.",
      "heroesLose": "Our insurer is not going to like this.",
      "members": [
        {
          "name": "Dame Tessa Lockridge",
          "classId": "knight",
          "personalityId": "CAUTIOUS",
          "line": "Check the ceiling. Then check it again."
        },
        {
          "name": "Agent Finn Smirkton",
          "classId": "rogue",
          "personalityId": "SMUG",
          "line": "I can pick locks and very good accountants."
        }
      ]
    },
    {
      "dungeon": 1,
      "slot": "champion",
      "name": "The Platinum Inspectors",
      "goal": "Dame Terribly Professional has brought a full inspection team to audit your dangerous workplace.",
      "intro": "We have reviewed your premises. Please prepare to be found noncompliant.",
      "midLine": "Your mid-level supervision has failed our first test.",
      "heroesWin": "The evidence has been confiscated. It is mostly gold.",
      "heroesLose": "I shall file a report. It will be extremely detailed.",
      "members": [
        {
          "name": "Dame Terribly Professional",
          "classId": "paladin",
          "personalityId": "METHODICAL",
          "line": "I will need three copies of that defeat."
        },
        {
          "name": "Professor Mei Inkwood",
          "classId": "mage",
          "personalityId": "BOOKISH",
          "line": "The fire code has some intriguing exceptions."
        },
        {
          "name": "Scout Priya Skipstone",
          "classId": "ranger",
          "personalityId": "FIDGETY",
          "line": "I checked the exits. All of them."
        },
        {
          "name": "Brother Omar Stonechin",
          "classId": "cleric",
          "personalityId": "STUBBORN",
          "line": "I decline your offer of constructive feedback."
        }
      ]
    },
    {
      "dungeon": 2,
      "slot": "first",
      "name": "The Bardic Collective",
      "goal": "Four performers want the crypt for a concert because the audience never complains.",
      "intro": "We heard the acoustics were to die for. We brought the entire band.",
      "midLine": "The echo is magnificent. The management is less so.",
      "heroesWin": "We paid ourselves in gold. An encore is negotiable.",
      "heroesLose": "We are calling this a rehearsal. Nobody review it.",
      "members": [
        {
          "name": "Maestro Luca Fanfare",
          "classId": "bard",
          "personalityId": "DRAMATIC",
          "line": "Please cue the entrance music!"
        },
        {
          "name": "Minstrel Yara Goldstar",
          "classId": "bard",
          "personalityId": "SMUG",
          "line": "I shall sign my lute after the performance."
        },
        {
          "name": "Squire Nia Zipwell",
          "classId": "bard",
          "personalityId": "HYPER",
          "line": "Is it time for the chorus already?"
        },
        {
          "name": "Maestro Ben Copperpockets",
          "classId": "bard",
          "personalityId": "GREEDY",
          "line": "I refuse to perform without a tip jar."
        }
      ]
    },
    {
      "dungeon": 2,
      "slot": "mid",
      "name": "The Office Archaeologists",
      "goal": "A mage and ranger seek an ancient attendance register reputed to predict future absences.",
      "intro": "We are scholars. Our funding expires before the next full moon.",
      "midLine": "That door is statistically significant.",
      "heroesWin": "At last! Research equipment and several gold coins.",
      "heroesLose": "Peer review was harsher than expected.",
      "members": [
        {
          "name": "Professor Ravi Footnote",
          "classId": "mage",
          "personalityId": "BOOKISH",
          "line": "I have a citation for this."
        },
        {
          "name": "Warden Hana Fleetwood",
          "classId": "ranger",
          "personalityId": "HYPER",
          "line": "Can we dig a little faster?"
        }
      ]
    },
    {
      "dungeon": 2,
      "slot": "mid",
      "name": "The Rival Interns",
      "goal": "Three recruits from a competing dungeon company have been assigned an impossible benchmarking trip.",
      "intro": "Our manager asked us to see how successful companies operate.",
      "midLine": "This will make an excellent graph if we survive.",
      "heroesWin": "We have benchmarks, samples and a conflict of interest.",
      "heroesLose": "Our internship evaluation has been postponed indefinitely.",
      "members": [
        {
          "name": "Sir Kevin Halfstep",
          "classId": "knight",
          "personalityId": "LAZY",
          "line": "I was promised professional development."
        },
        {
          "name": "Shadow Rosa Cashford",
          "classId": "rogue",
          "personalityId": "GREEDY",
          "line": "We can expense the loot, right?"
        },
        {
          "name": "Magister Kai Jitters",
          "classId": "mage",
          "personalityId": "FIDGETY",
          "line": "I keep losing my visitor badge."
        }
      ]
    },
    {
      "dungeon": 2,
      "slot": "champion",
      "name": "The Distinguished Faculty",
      "goal": "Dean Incanterclock leads tenured specialists seeking the legendary First Memo of the Dead.",
      "intro": "Welcome to our field seminar. Attendance is mandatory for the dungeon.",
      "midLine": "Excellent specimen. Consider revising the curriculum.",
      "heroesWin": "Our expedition has secured a grant of entirely unexpected size.",
      "heroesLose": "This is merely an unfavorable peer review.",
      "members": [
        {
          "name": "Dean Incanterclock",
          "classId": "mage",
          "personalityId": "BOOKISH",
          "line": "I have taught this subject for three centuries."
        },
        {
          "name": "Dame Lucia Standfast",
          "classId": "paladin",
          "personalityId": "STUBBORN",
          "line": "I will not be moved from the syllabus."
        },
        {
          "name": "Chaplain Tariq Oakheart",
          "classId": "cleric",
          "personalityId": "HEARTY",
          "line": "Everyone gets a snack after class."
        },
        {
          "name": "Minstrel Amina Grandiose",
          "classId": "bard",
          "personalityId": "DRAMATIC",
          "line": "Our conclusion requires a musical number."
        }
      ]
    },
    {
      "dungeon": 3,
      "slot": "first",
      "name": "The Fiscal Fitness Club",
      "goal": "A ranger and a barbarian argue that raiding the vault qualifies as cardiovascular reimbursement.",
      "intro": "We are here for wellness. The gold is a medically necessary bonus.",
      "midLine": "We have exceeded our recommended daily stairs.",
      "heroesWin": "The wellness budget is looking unusually healthy.",
      "heroesLose": "We would like to cancel our membership.",
      "members": [
        {
          "name": "Scout Mateo Dashley",
          "classId": "ranger",
          "personalityId": "HYPER",
          "line": "Keep moving! My watch thinks we are walking."
        },
        {
          "name": "Chief Amara Smashford",
          "classId": "barbarian",
          "personalityId": "RECKLESS",
          "line": "Financial wellness begins with lifting."
        }
      ]
    },
    {
      "dungeon": 3,
      "slot": "mid",
      "name": "The Advisory Board",
      "goal": "A smug knight, greedy mage and dramatic bard seek a lucrative endorsement from the vault.",
      "intro": "We have prepared a short pitch and an extremely long invoice.",
      "midLine": "Your objections have been noted by our advisory group.",
      "heroesWin": "The venture was profitable. Please admire our exit strategy.",
      "heroesLose": "Our investors would prefer that we call this a learning round.",
      "members": [
        {
          "name": "Marshal Hugo Topnotch",
          "classId": "knight",
          "personalityId": "SMUG",
          "line": "I am on three advisory boards."
        },
        {
          "name": "Doctor Cleo Coinwright",
          "classId": "mage",
          "personalityId": "GREEDY",
          "line": "The gold needs to demonstrate traction."
        },
        {
          "name": "Maestro Zuri Swoonwell",
          "classId": "bard",
          "personalityId": "DRAMATIC",
          "line": "Our pitch has a costume change."
        }
      ]
    },
    {
      "dungeon": 3,
      "slot": "mid",
      "name": "The Locked-Box Society",
      "goal": "A patient paladin and fidgety rogue seek a single forgotten safe key, ostensibly to return it.",
      "intro": "We have a perfectly legal reason to enter. The legal reason is in my other pocket.",
      "midLine": "That safe looks like it has opinions.",
      "heroesWin": "We returned the key. The chest was surprisingly generous.",
      "heroesLose": "The society is now holding an emergency closed session.",
      "members": [
        {
          "name": "Sir Ravi Bythebook",
          "classId": "paladin",
          "personalityId": "METHODICAL",
          "line": "For every key there is an appropriate procedure."
        },
        {
          "name": "Agent Bao Twitcher",
          "classId": "rogue",
          "personalityId": "FIDGETY",
          "line": "I have twelve keys. One of them is correct."
        }
      ]
    },
    {
      "dungeon": 3,
      "slot": "champion",
      "name": "The Unreasonable Tour",
      "goal": "The Unreasonable Encore leads an all-star touring party after the vault's mythical golden stage pass.",
      "intro": "Good evening, treasury! Tonight's performance includes an unscheduled withdrawal.",
      "midLine": "We are contractually obliged to finish the second act.",
      "heroesWin": "Our tour gross was spectacular. Thank you for your generous involuntary support.",
      "heroesLose": "The encore has been canceled due to circumstances beyond our dignity.",
      "members": [
        {
          "name": "The Unreasonable Encore",
          "classId": "bard",
          "personalityId": "DRAMATIC",
          "line": "I need lights, loot and absolute silence!"
        },
        {
          "name": "Chief Hugo Goldgrab",
          "classId": "barbarian",
          "personalityId": "GREEDY",
          "line": "I carry the tour equipment and the gold."
        },
        {
          "name": "Warden Ines Quickfoot",
          "classId": "ranger",
          "personalityId": "HYPER",
          "line": "I can catch up with the encore van."
        },
        {
          "name": "Sister Mina Goodstock",
          "classId": "cleric",
          "personalityId": "HEARTY",
          "line": "Drink water before the big finale."
        }
      ]
    }
  ],
  "who": [
    {
      "text": "A disgraced knight and her accountant",
      "classes": [
        "knight",
        "mage"
      ]
    },
    {
      "text": "A barbarian who declined group work",
      "classes": [
        "barbarian"
      ]
    },
    {
      "text": "Four bards with one tour contract",
      "classes": [
        "bard",
        "bard",
        "bard",
        "bard"
      ]
    },
    {
      "text": "Three clerics on a peaceful mission",
      "classes": [
        "cleric",
        "cleric",
        "cleric"
      ]
    },
    {
      "text": "A mage and a very nervous knight",
      "classes": [
        "mage",
        "knight"
      ]
    },
    {
      "text": "Two rogues sharing one expense account",
      "classes": [
        "rogue",
        "rogue"
      ]
    },
    {
      "text": "A paladin and their union representative",
      "classes": [
        "paladin",
        "bard"
      ]
    },
    {
      "text": "A ranger who lost the company map",
      "classes": [
        "ranger"
      ]
    },
    {
      "text": "A grumpy mage and cheerful cleric",
      "classes": [
        "mage",
        "cleric"
      ]
    },
    {
      "text": "A bard with an ambitious security detail",
      "classes": [
        "bard",
        "knight",
        "barbarian"
      ]
    },
    {
      "text": "Three interns from a rival dungeon",
      "classes": [
        "knight",
        "rogue",
        "mage"
      ]
    },
    {
      "text": "A pair of overqualified paladins",
      "classes": [
        "paladin",
        "paladin"
      ]
    },
    {
      "text": "A knight, a rogue and their life coach",
      "classes": [
        "knight",
        "rogue",
        "cleric"
      ]
    },
    {
      "text": "A ranger and a bard on a retreat",
      "classes": [
        "ranger",
        "bard"
      ]
    },
    {
      "text": "A mage studying forbidden bookkeeping",
      "classes": [
        "mage"
      ]
    },
    {
      "text": "A rogue who claims to be an auditor",
      "classes": [
        "rogue"
      ]
    },
    {
      "text": "Two barbarians comparing axe warranties",
      "classes": [
        "barbarian",
        "barbarian"
      ]
    },
    {
      "text": "A cleric with a suspiciously large mace",
      "classes": [
        "cleric"
      ]
    },
    {
      "text": "A knight supervising two apprentice mages",
      "classes": [
        "knight",
        "mage",
        "mage"
      ]
    },
    {
      "text": "A ranger, a rogue and an insurance agent",
      "classes": [
        "ranger",
        "rogue",
        "paladin"
      ]
    },
    {
      "text": "An entire adventuring ethics committee",
      "classes": [
        "knight",
        "cleric",
        "paladin",
        "mage"
      ]
    },
    {
      "text": "A lonely bard in search of backup vocals",
      "classes": [
        "bard"
      ]
    },
    {
      "text": "Two rangers who disagree on directions",
      "classes": [
        "ranger",
        "ranger"
      ]
    },
    {
      "text": "A paladin and a barbarian in couples therapy",
      "classes": [
        "paladin",
        "barbarian"
      ]
    },
    {
      "text": "A cleric and two exhausted rogues",
      "classes": [
        "cleric",
        "rogue",
        "rogue"
      ]
    },
    {
      "text": "A mage posing as dungeon management",
      "classes": [
        "mage"
      ]
    },
    {
      "text": "A quartet of former office colleagues",
      "classes": [
        "rogue",
        "knight",
        "bard",
        "cleric"
      ]
    },
    {
      "text": "A suspiciously organized adventuring guild",
      "classes": [
        "knight",
        "ranger",
        "mage",
        "cleric"
      ]
    },
    {
      "text": "A paladin with a clipboard",
      "classes": [
        "paladin"
      ]
    },
    {
      "text": "Two bards and a very patient cleric",
      "classes": [
        "bard",
        "bard",
        "cleric"
      ]
    },
    {
      "text": "A knight, a mage and a dramatic barbarian",
      "classes": [
        "knight",
        "mage",
        "barbarian"
      ]
    },
    {
      "text": "Four volunteers from the break room",
      "classes": [
        "bard",
        "ranger",
        "rogue",
        "barbarian"
      ]
    },
    {
      "text": "A cleric and their enthusiastic bodyguard",
      "classes": [
        "cleric",
        "knight"
      ]
    },
    {
      "text": "A rogue and two increasingly annoyed mages",
      "classes": [
        "rogue",
        "mage",
        "mage"
      ]
    },
    {
      "text": "A paladin escorting a traveling bard",
      "classes": [
        "paladin",
        "bard"
      ]
    },
    {
      "text": "Three knights in a leadership seminar",
      "classes": [
        "knight",
        "knight",
        "knight"
      ]
    },
    {
      "text": "A mage and a ranger with matching backpacks",
      "classes": [
        "mage",
        "ranger"
      ]
    },
    {
      "text": "A ranger and two competitive barbarians",
      "classes": [
        "ranger",
        "barbarian",
        "barbarian"
      ]
    },
    {
      "text": "A rogue and a paladin with conflicting contracts",
      "classes": [
        "rogue",
        "paladin"
      ]
    },
    {
      "text": "A knight and three self-appointed advisors",
      "classes": [
        "knight",
        "mage",
        "bard",
        "cleric"
      ]
    },
    {
      "text": "A cleric, a ranger and a forgetful mage",
      "classes": [
        "cleric",
        "ranger",
        "mage"
      ]
    },
    {
      "text": "Four paladins from the inspection bureau",
      "classes": [
        "paladin",
        "paladin",
        "paladin",
        "paladin"
      ]
    },
    {
      "text": "A barbarian and the bard who documents them",
      "classes": [
        "barbarian",
        "bard"
      ]
    },
    {
      "text": "A knight and a rogue arguing over parking",
      "classes": [
        "knight",
        "rogue"
      ]
    },
    {
      "text": "An exceptionally polite pair of mages",
      "classes": [
        "mage",
        "mage"
      ]
    },
    {
      "text": "Two clerics and their reluctant ranger",
      "classes": [
        "cleric",
        "cleric",
        "ranger"
      ]
    },
    {
      "text": "A paladin, a mage and two eager rogues",
      "classes": [
        "paladin",
        "mage",
        "rogue",
        "rogue"
      ]
    },
    {
      "text": "A ranger, a barbarian and a quiet bard",
      "classes": [
        "ranger",
        "barbarian",
        "bard"
      ]
    }
  ],
  "why": [
    "…seeking the Lost Stapler of Destiny.",
    "…recovering a missing holiday bonus.",
    "…trying to expense a heroic lunch.",
    "…fulfilling a poorly written job description.",
    "…looking for the dungeon's oldest coffee mug.",
    "…requesting reimbursement for a damaged shield.",
    "…settling a dispute over the last office pastry.",
    "…looking for a new place to hold team meetings.",
    "…auditing the local supply of gold.",
    "…seeking a mythical sword with a lifetime warranty.",
    "…fulfilling a prophecy written on a sticky note.",
    "…trying to raise funds for a very small castle.",
    "…visiting on a misguided wellness retreat.",
    "…conducting an unauthorized safety inspection.",
    "…recovering the original copy of their resignation.",
    "…searching for a legendary ergonomic chair.",
    "…completing a quest accidentally assigned to everyone.",
    "…auditioning for a traveling dungeon musical.",
    "…looking for a stolen royal expense report.",
    "…trying to locate a missing third-party contractor.",
    "…celebrating the anniversary of a very minor victory.",
    "…investigating suspiciously cheerful dungeon lighting.",
    "…hunting for a safe place to take a lunch break.",
    "…delivering a late invoice to the dungeon lord.",
    "…attempting to claim a deposit on a rented sword.",
    "…seeking a potion that prevents awkward meetings.",
    "…exploring a property they mistakenly purchased.",
    "…returning a borrowed cup with interest.",
    "…looking for a treasure chest that owes them money.",
    "…collecting evidence for a very petty grievance.",
    "…chasing a map printed upside down.",
    "…trying to find the source of a strange office smell.",
    "…looking for a door with excellent acoustics.",
    "…recovering a family heirloom shaped like a paperclip.",
    "…hoping to recruit a monster for their bowling team.",
    "…investigating an anonymous memo from the basement.",
    "…trying to secure a grant for professional adventuring.",
    "…seeking the legendary Key to the Break Room.",
    "…disputing a charge for miscellaneous screaming.",
    "…following the directions on a suspicious coupon.",
    "…searching for a spell that sorts laundry.",
    "…filming a training demonstration for their guild.",
    "…looking for an affordable enchanted lunchbox.",
    "…searching for the mysterious missing fifth chair.",
    "…competing for a trophy nobody remembers buying.",
    "…conducting a survey of regional dungeon morale.",
    "…hoping to buy authentic cursed merchandise.",
    "…retrieving an important document from the wrong vault.",
    "…trying to prove their boss does not exist.",
    "…recovering a helmet that was still under warranty.",
    "…seeking the legendary Crown of Temporary Authority.",
    "…inspecting the dungeon before a possible merger.",
    "…seeking a bag that never runs out of snacks.",
    "…looking for their last surviving vacation day.",
    "…settling a bet about the depth of the basement.",
    "…testing a potion with alarming fine print.",
    "…trying to return an axe without the original receipt.",
    "…seeking a lost meeting invitation from centuries ago.",
    "…collecting donations for the Guild of Lost Socks.",
    "…hoping to acquire a dramatically overpriced relic."
  ]
}
`,hn=`[
  {
    "id": "throwing_stars",
    "name": "Throwing Stars",
    "flavor": "Multiple paper projectiles. Hazard pay not included.",
    "evolvedName": "Hazard Pay Stars",
    "evolvedFlavor": "Every star now leaves a bleeding complaint."
  },
  {
    "id": "fireball",
    "name": "Fireball",
    "flavor": "A scorching hit with lingering heat. Please notify facilities.",
    "evolvedName": "Inferno",
    "evolvedFlavor": "Flames spread to adjacent heroes. The fire drill was not hypothetical."
  },
  {
    "id": "chain_lightning",
    "name": "Chain Lightning",
    "flavor": "A spark passed between heroes like an urgent email.",
    "evolvedName": "Storm Front",
    "evolvedFlavor": "Shock ignores defense. The forwarding policy is absolute."
  },
  {
    "id": "ice_shard",
    "name": "Ice Shard",
    "flavor": "An icy projectile that may freeze a hero in place.",
    "evolvedName": "Glacier",
    "evolvedFlavor": "Freezes the entire party once per fight. Mandatory pause."
  },
  {
    "id": "poison_cloud",
    "name": "Poison Cloud",
    "flavor": "Applies poison to all heroes. Air quality concerns have been noted.",
    "evolvedName": "Toxic Workplace",
    "evolvedFlavor": "Poison stacks. No number of committees can dilute it."
  },
  {
    "id": "meteor",
    "name": "Meteor",
    "flavor": "A heavy impact hits every hero. Something is falling from management.",
    "evolvedName": "Extinction Event",
    "evolvedFlavor": "Meteor also stuns. The meeting has been formally canceled."
  },
  {
    "id": "paper_cut",
    "name": "Paper Cut",
    "flavor": "Many small hits that inflict bleed. The paperwork fights back.",
    "evolvedName": "Thousand Cuts",
    "evolvedFlavor": "An entire archive of tiny injuries. Please file carefully."
  },
  {
    "id": "arcane_memo",
    "name": "Arcane Memo",
    "flavor": "A spell that bypasses resistance. No exemptions apply.",
    "evolvedName": "Mandatory Reading",
    "evolvedFlavor": "Ignores resistance and lowers hero attack. Read it and weep."
  }
]
`,gn=[`ATK_UP`,`DEF_UP`,`HP_UP`,`SPD_UP`,`CRIT_UP`,`DODGE_UP`,`MAG_UP`,`RES_UP`,`ATK_DOWN_HP_UP`,`SPD_DOWN_DEF_UP`,`GLASS_CANNON`,`LUCKY`],_n=(e,t,n)=>({enter:[e],crit:[t],hit:[t],ko:[n]}),vn={monsters:[{id:`goblin_grunt`,name:`Goblin Grunt`,description:`Entry-level muscle. Paid in snacks, motivated by spite.`,specialName:`Double Shift`,specialFlavor:`Every third swing, swings twice. Overtime not approved.`,hireLines:[`I can start yesterday.`],barks:_n(`Clocking in!`,`Performance review THIS!`,`Calling in sick…`)},{id:`slime_intern`,name:`Slime Intern`,description:`Absorbs blows, coffee orders and blame.`,specialName:`Absorb Responsibility`,specialFlavor:`Draws attacks and wraps itself in a gooey shield.`,hireLines:[`Is this paid? It’s not paid, is it.`],barks:_n(`Reporting for… whatever.`,`Ooze you gonna call?`,`I’ll put it in my exit survey.`)},{id:`goblin_shaman`,name:`Goblin Shaman`,description:`Holds a certificate in Applied Hexing (online).`,specialName:`Team-Wide Memo`,specialFlavor:`Every third cast hits the whole adventuring party.`,hireLines:[`My aura is very professional.`],barks:_n(`Spirits, assemble!`,`Reply-all to the face!`,`The spirits have muted me.`)},{id:`skeleton_clerk`,name:`Skeleton Clerk`,description:`Files paperwork and patches up coworkers. No organs, no excuses.`,specialName:`Workers’ Comp`,specialFlavor:`Every third action, heals the most injured coworker.`,hireLines:[`I have a bone to pick with adventurers.`],barks:_n(`Forms in triplicate, please.`,`Claim denied!`,`I’ll be back… in pieces.`)},{id:`mimic_accountant`,name:`Mimic Accountant`,description:`Looks like a treasure chest. Bills like a lawyer.`,specialName:`Surprise Audit`,specialFlavor:`Its first bite each wave always crits. Kills pay a fee.`,hireLines:[`Let’s discuss my retainer.`],barks:_n(`Open for business.`,`That’ll be extra.`,`Chapter 11…`)},{id:`imp_marketing`,name:`Marketing Imp`,description:`Turns morale into a measurable KPI, then lowers yours.`,specialName:`Negative Campaign`,specialFlavor:`Every third action, lowers an enemy’s attack.`,hireLines:[`Let’s circle back to your weaknesses.`],barks:_n(`Synergy time!`,`Viral!`,`This is fine. Brand-wise.`)},{id:`ogre_bouncer`,name:`Ogre Bouncer`,description:`You’re not on the list.`,specialName:`Strict Door Policy`,specialFlavor:`Draws attacks; sometimes stuns whoever hits it.`,hireLines:[`Name?`],barks:_n(`Not on the list.`,`Out!`,`Taking my break.`)},{id:`spider_hr`,name:`HR Spider`,description:`Eight hands for paperwork, two fangs for disputes.`,specialName:`Toxic Workplace`,specialFlavor:`Every third action, poisons an enemy over time.`,hireLines:[`Let’s schedule a quick chat.`],barks:_n(`Per my last email…`,`This will go on your record.`,`I’m escalating this.`)}],adventurers:{classes:[{id:`knight`,name:`Knight`,description:`Big shield, bigger sense of duty.`,specialName:`Shield Wall`,titles:[`Sir`,`Dame`,`Squire`]},{id:`mage`,name:`Mage`,description:`Fireballs first, questions never.`,specialName:`Fireball`,titles:[`Professor`,`Magister`,`Adept`]},{id:`cleric`,name:`Cleric`,description:`Heals friends, judges everyone.`,specialName:`Prayer`,titles:[`Brother`,`Sister`,`Father`]},{id:`rogue`,name:`Rogue`,description:`Fast hands, faster exits.`,specialName:`Twin Stab`,titles:[`Shadow`,`Fingers`,`Sly`]},{id:`ranger`,name:`Ranger`,description:`Shoots the back row. Rude.`,specialName:`Piercing Arrow`,titles:[`Scout`,`Hawkeye`,`Tracker`]},{id:`barbarian`,name:`Barbarian`,description:`Hits very hard. Thinks very little.`,specialName:`Rage`,titles:[`Big`,`Mighty`,`Unga`]},{id:`bard`,name:`Bard`,description:`Plays the party into a frenzy.`,specialName:`Power Ballad`,titles:[`Maestro`,`Minstrel`,`Diva`]},{id:`paladin`,name:`Paladin`,description:`Righteous, armoured, self-healing, insufferable.`,specialName:`Lay on Hands`,titles:[`Sir`,`Dame`,`Holy`]}],personalities:[{id:`RECKLESS`,name:`Reckless`,description:`Charges first, reads the warning signs later.`,statEffect:`GLASS_CANNON`,surnames:[`Headfirst`,`Breakneck`,`Crash`],barks:_n(`CHARGE!`,`Ha!`,`Worth it.`)},{id:`CAUTIOUS`,name:`Cautious`,description:`Checks every tile twice.`,statEffect:`DEF_UP`,surnames:[`Watchstep`,`Careful`,`Lookout`],barks:_n(`Is it safe?`,`Got one!`,`I knew it.`)},{id:`GREEDY`,name:`Greedy`,description:`Here for the treasure, not the friendship.`,statEffect:`CRIT_UP`,surnames:[`Coinpurse`,`Goldhand`,`Moneybags`],barks:_n(`Smell that loot?`,`Mine!`,`My coins…`)},{id:`LAZY`,name:`Lazy`,description:`Technically present.`,statEffect:`SPD_DOWN_DEF_UP`,surnames:[`Eventually`,`Snooze`,`Later`],barks:_n(`Do we have to?`,`Oh, that worked?`,`Finally, a nap.`)},{id:`ARROGANT`,name:`Arrogant`,description:`Has never lost. Will lose today.`,statEffect:`ATK_UP`,surnames:[`Magnificent`,`Supreme`,`Obviously`],barks:_n(`Behold me.`,`As expected.`,`Impossible!`)},{id:`LUCKY`,name:`Lucky`,description:`Trips into success. Often.`,statEffect:`LUCKY`,surnames:[`Fortune`,`Clover`,`Jackpot`],barks:_n(`Feeling lucky!`,`Whoops, crit!`,`Luck ran out.`)}],firstNames:[`Reginald`,`Gloria`,`Kevin`,`Beatrice`,`Sven`,`Lupe`,`Dorian`,`Taylor`,`Charlie`,`Pierre`,`Kip`,`Ari`,`Mal`,`Dave`,`Agnes`,`Bjorn`,`Priya`,`Tomas`,`Yuki`,`Olu`],champions:[{id:`champion_paladin`,name:`Dame Terribly Professional`,classId:`paladin`,intro:`I have scheduled your defeat for 3 p.m.`,defeat:`I will be filing a complaint.`},{id:`champion_archmage`,name:`Archmage Overdue Invoice`,classId:`mage`,intro:`Your dungeon is overdue for demolition.`,defeat:`Payment… declined…`},{id:`champion_bard`,name:`Lute Legend Encore`,classId:`bard`,intro:`One more song — your funeral march!`,defeat:`No… encore…`}]},gear:[...[`weapon`,`armor`,`trinket`].flatMap((e,t)=>[[`placeholder_wooden_sword`,`Discount Wooden Sword`,`ATK`,`Made from a real tree. Allegedly.`],[`placeholder_spork`,`Spork of Destiny`,`ATK_SPD`,`Prophesied to stab soup.`],[`placeholder_wand`,`Wand of Mild Sparks`,`MAG`,`Static electricity, weaponised.`],[`placeholder_stapler`,`Heavy Stapler`,`CRITDMG`,`Binds documents and kneecaps.`],[`placeholder_helm`,`Helm of Mild Concern`,`DEF`,`Protects the head and the feelings.`],[`placeholder_cardigan`,`Fortified Cardigan`,`HP_DEF`,`Knitted by a very angry grandmother.`],[`placeholder_robe`,`Robe of Fine Print`,`MAG_RES`,`Terms and conditions apply.`],[`placeholder_sneakers`,`Hi-Vis Sneakers`,`SPD`,`Fast, bright, deeply unfashionable.`],[`placeholder_lanyard`,`Lucky Lanyard`,`CRIT`,`Badge photo taken on a good day.`],[`placeholder_mug`,`World’s Okayest Mug`,`HP`,`Coffee-powered resilience.`],[`placeholder_shades`,`Dodgy Sunglasses`,`DODGE`,`Can’t hit what you can’t see judging you.`],[`placeholder_piggybank`,`Piggy Bank of Greed`,`GOLDFIND`,`Oinks when you loot.`]].slice(t*4,t*4+4).map(([t,n,r,i],a)=>({id:t,name:n,slot:e,statProfile:r,description:i,icon:{sheet:`gear-${e===`armor`?`armor`:e+`s`}`,cell:a}})))],cards:[{id:`pizza_friday`,name:`Free Pizza Friday`,flavor:`Morale up, standards down.`,rarity:`common`,effect:{type:`heal_after_wave`,value:15}},{id:`hazard_pay`,name:`Hazard Pay`,flavor:`Danger, but make it billable.`,rarity:`common`,effect:{type:`stat_pct`,stat:`atk`,value:15}},{id:`standing_desks`,name:`Standing Desks`,flavor:`Nobody sits. Nobody rests.`,rarity:`common`,effect:{type:`stat_pct`,stat:`spd`,value:10}},{id:`safety_training`,name:`Safety Training`,flavor:`Mandatory slideshow, 3 hours.`,rarity:`common`,effect:{type:`stat_pct`,stat:`def`,value:15}},{id:`gym_membership`,name:`Gym Membership`,flavor:`Used once. Very effective.`,rarity:`common`,effect:{type:`stat_pct`,stat:`hp`,value:15}},{id:`mana_coffee`,name:`Mana Coffee`,flavor:`Four shots of arcane espresso.`,rarity:`common`,effect:{type:`stat_pct`,stat:`mag`,value:15}},{id:`expense_account`,name:`Expense Account`,flavor:`Everything is a business expense.`,rarity:`common`,effect:{type:`gold_pct`,value:20}},{id:`soul_quota`,name:`Soul Quota`,flavor:`Hit your numbers.`,rarity:`common`,effect:{type:`souls_pct`,value:20}},{id:`lucky_tie`,name:`Lucky Tie`,flavor:`Worn to every promotion.`,rarity:`common`,effect:{type:`stat_pct`,stat:`crit`,value:8}},{id:`bubble_wrap`,name:`Bubble Wrap`,flavor:`Pop pop, no damage.`,rarity:`common`,effect:{type:`shield_start`,value:15}},{id:`office_politics`,name:`Office Politics`,flavor:`Damage reflects on the sender.`,rarity:`common`,effect:{type:`thorns`,value:15}},{id:`expense_fraud`,name:`Creative Accounting`,flavor:`Crits count double, legally.`,rarity:`rare`,effect:{type:`stat_pct`,stat:`critdmg`,value:30}},{id:`vampire_brunch`,name:`Vampire Brunch`,flavor:`Bottomless mimosas, bottomless blood.`,rarity:`rare`,effect:{type:`lifesteal`,value:12}},{id:`double_booking`,name:`Double Booking`,flavor:`Two meetings, two hits.`,rarity:`rare`,effect:{type:`double_strike_chance`,value:15}},{id:`layoffs`,name:`Layoffs`,flavor:`Anyone below 12% is let go.`,rarity:`rare`,effect:{type:`execute_below`,value:12}},{id:`second_chance`,name:`Second Interview`,flavor:`One KO gets a second chance.`,rarity:`epic`,effect:{type:`revive_once`,value:50}}],company:{ranks:[`Intern`,`Associate`,`Manager`,`Senior Manager`,`Director`,`Vice President`,`Senior VP`,`Chief Operating Overlord`,`CEO`,`Chairman of the Board`,`Dark Overlord`,`Dark Overlord Emeritus`].map((e,t)=>({rank:t+1,title:e,description:`Rank ${t+1} of the corporate ladder.`,promotionSpeech:`Congratulations on your promotion to ${e}. Your office is now slightly less damp.`})),attributes:[{id:`might`,name:`Might`,description:`Hit harder. Crit harder. Invoice harder.`},{id:`grit`,name:`Grit`,description:`More health, thicker skin, better union.`},{id:`hustle`,name:`Hustle`,description:`Act sooner, dodge more, nap less.`},{id:`luck`,name:`Luck`,description:`More crits, more coins, more four-leaf clovers.`},{id:`sorcery`,name:`Sorcery`,description:`Stronger spells and sturdier wards.`}],buildings:{tavern:`The Rusty Contract: where monsters look for work.`,blacksmith:`Levels and merges your looted gear.`,company:`Corporate HQ: train the whole company and climb the ladder.`,blacksmithLocked:`Opens when you reach Manager.`}},floors:{themes:[{id:`basement`,name:`The Basement`,description:`Damp, cheap, and full of potential.`},{id:`crypt`,name:`The Crypt Annex`,description:`Coffins repurposed as filing cabinets.`},{id:`vault`,name:`The Vault Level`,description:`Where adventurers come for the gold.`}],tavern:{boardTitle:`Now Hiring`,postings:[`Goblins wanted. No experience necessary.`,`Slimes welcome. Must bring own bucket.`],barkeepLines:[`Looking for help? Everybody is.`,`Hire one, the second one’s also full price.`]},loading:[`Tip: Tanks draw the adventurers’ attention.`,`Tip: The first level of every attribute is free.`]}},yn=Object.assign({"../content/adventurers.json":rn,"../content/board.json":an,"../content/cards.json":on,"../content/company.json":sn,"../content/dungeons.json":cn,"../content/floors.json":ln,"../content/gear.json":un,"../content/heroEvents.json":dn,"../content/memos.json":fn,"../content/monsters.json":pn,"../content/parties.json":mn,"../content/skills.json":hn});function bn(e){if(typeof e==`string`)try{return JSON.parse(e)}catch{}}var xn=e=>bn(yn[`../content/${e}.json`]);function Sn(e,t){let n=[],r=(t,r)=>{t||n.push(`${e}: ${r}`)},i=(e,t,n)=>{if(r(Array.isArray(e),`${n} must be an array`),!Array.isArray(e))return;let i=e.map(e=>e?.id);for(let e of t)r(i.filter(t=>t===e).length===1,`${n} must contain id "${e}" exactly once`)},a=(e,t,n)=>r(typeof e==`string`&&e.length>0&&e.length<=t*1.5,`${n} must be a string up to ~${t} chars`),o=(e,t)=>r(Array.isArray(e)&&e.length>0&&e.every(e=>typeof e==`string`&&e.length>0),`${t} must be a non-empty list of strings`);try{if(e===`monsters`){i(t,_,`monsters`);for(let e of t??[])a(e.name,22,`${e.id}.name`),a(e.description,140,`${e.id}.description`),a(e.specialName,24,`${e.id}.specialName`),a(e.specialFlavor,80,`${e.id}.specialFlavor`),o(e.hireLines,`${e.id}.hireLines`),o(e.barks?.enter,`${e.id}.barks.enter`),o(e.barks?.ko,`${e.id}.barks.ko`)}if(e===`adventurers`){let e=t;i(e?.classes,v,`classes`),i(e?.champions,y,`champions`);for(let t of e?.classes??[])a(t.name,16,`${t.id}.name`),o(t.titles,`${t.id}.titles`);r(Array.isArray(e?.personalities)&&e.personalities.length>=4,`personalities needs at least 4 entries`);for(let t of e?.personalities??[])r(gn.includes(t.statEffect),`personality ${t.id} needs a valid statEffect`),o(t.surnames,`personality ${t.id}.surnames`);r(Array.isArray(e?.firstNames)&&e.firstNames.length>=10&&e.firstNames.every(e=>typeof e==`string`&&e),`firstNames needs at least 10 names`);for(let t of e?.champions??[])r(v.includes(t.classId),`champion ${t.id} has unknown classId`),a(t.name,28,`${t.id}.name`)}if(e===`gear`){let e=t;r(Array.isArray(e)&&h.every(t=>e.some(e=>e.slot===t)),`gear needs at least one item for every slot`);let n=new Set;for(let t of Array.isArray(e)?e:[])r(!n.has(t.id),`duplicate gear id ${t.id}`),n.add(t.id),r(h.includes(t.slot),`${t.id} has unknown slot`),r(g.includes(t.statProfile),`${t.id} has unknown statProfile`),r(!!t.icon&&typeof t.icon.sheet==`string`&&Number.isInteger(t.icon.cell),`${t.id} needs icon.sheet and icon.cell`),a(t.name,28,`${t.id}.name`),a(t.description,110,`${t.id}.description`)}if(e===`cards`){let e=t;r(Array.isArray(e)&&e.length>=3,`cards needs at least 3 cards`),r(Array.isArray(e)&&new Set(e.map(e=>e.id)).size===e.length,`card ids must be unique`);for(let t of Array.isArray(e)?e:[])a(t.name,22,`card ${t.id}.name`),a(t.flavor,80,`card ${t.id}.flavor`),r(b.includes(t.effect?.type),`card ${t.id} has unknown effect type`),r(t.effect?.type!==`stat_pct`||d.includes(t.effect.stat??``),`card ${t.id} stat_pct needs a valid stat`),r(Number.isInteger(t.effect?.value)&&t.effect.value>0&&t.effect.value<=100,`card ${t.id} needs an integer value 1-100`),r([`common`,`rare`,`epic`].includes(t.rarity),`card ${t.id} has unknown rarity`)}if(e===`company`){let e=t;r(Array.isArray(e?.ranks)&&e.ranks.length===12&&e.ranks.every((e,t)=>e.rank===t+1&&typeof e.title==`string`&&e.title&&typeof e.promotionSpeech==`string`),`ranks must be 12 entries numbered 1-12 with titles and speeches`),i(e?.attributes,f,`attributes`);for(let t of[`tavern`,`blacksmith`,`company`,`blacksmithLocked`])a(e?.buildings?.[t],120,`buildings.${t}`)}if(e===`floors`){let e=t;i(e?.themes,[`basement`,`crypt`,`vault`],`themes`);for(let t of e?.themes??[])a(t.name,24,`theme ${t.id}.name`),a(t.description,100,`theme ${t.id}.description`);a(e?.tavern?.boardTitle,28,`tavern.boardTitle`),o(e?.tavern?.postings,`tavern.postings`),o(e?.tavern?.barkeepLines,`tavern.barkeepLines`),o(e?.loading,`loading`)}}catch(t){n.push(`${e}: unreadable (${t.message})`)}return n}var A=function(){let e={},t=t=>{let n=xn(t);if(n!==void 0){if(Sn(t,n).length===0)return e[t]=`chatgpt`,n}else yn[`../content/${t}.json`];return e[t]=`placeholder`,vn[t]};return{monsters:t(`monsters`),adventurers:t(`adventurers`),gear:t(`gear`),cards:t(`cards`),company:t(`company`),floors:t(`floors`),source:e}}(),Cn=new Map(vn.gear.map(e=>[e.id,e])),wn=new Map(A.gear.map(e=>[e.id,e]));function Tn(e,t=`weapon`){return wn.get(e)??Cn.get(e)??A.gear.find(e=>e.slot===t)??vn.gear[0]}var En=e=>A.monsters.find(t=>t.id===e)??vn.monsters.find(t=>t.id===e),er=e=>A.adventurers.classes.find(t=>t.id===e)??vn.adventurers.classes.find(t=>t.id===e),tr=e=>A.company.ranks.find(t=>t.rank===e)?.title??`Rank ${e}`,nr={monsters:{goblin_grunt:[`goblin_grunt_a_01`,`goblin_grunt_a_02`,`goblin_grunt_a_03`,`goblin_grunt_a_04`,`goblin_grunt_a_05`,`goblin_grunt_a_06`,`goblin_grunt_a_07`,`goblin_grunt_a_08`,`goblin_grunt_a_09`,`goblin_grunt_a_10`,`goblin_grunt_a_11`,`goblin_grunt_a_12`,`goblin_grunt_b_01`,`goblin_grunt_b_02`,`goblin_grunt_b_03`,`goblin_grunt_b_04`,`goblin_grunt_b_05`,`goblin_grunt_b_06`,`goblin_grunt_b_07`,`goblin_grunt_b_08`,`goblin_grunt_b_09`,`goblin_grunt_b_10`,`goblin_grunt_b_11`,`goblin_grunt_b_12`],slime_intern:[`slime_intern_a_01`,`slime_intern_a_02`,`slime_intern_a_03`,`slime_intern_a_04`,`slime_intern_a_05`,`slime_intern_a_06`,`slime_intern_a_07`,`slime_intern_a_08`,`slime_intern_a_09`,`slime_intern_a_10`,`slime_intern_a_11`,`slime_intern_a_12`,`slime_intern_b_01`,`slime_intern_b_02`,`slime_intern_b_03`,`slime_intern_b_04`,`slime_intern_b_05`,`slime_intern_b_06`,`slime_intern_b_07`,`slime_intern_b_08`,`slime_intern_b_09`,`slime_intern_b_10`,`slime_intern_b_11`,`slime_intern_b_12`],goblin_shaman:[`goblin_shaman_a_01`,`goblin_shaman_a_02`,`goblin_shaman_a_03`,`goblin_shaman_a_04`,`goblin_shaman_a_05`,`goblin_shaman_a_06`,`goblin_shaman_a_07`,`goblin_shaman_a_08`,`goblin_shaman_a_09`,`goblin_shaman_a_10`,`goblin_shaman_a_11`,`goblin_shaman_a_12`,`goblin_shaman_b_01`,`goblin_shaman_b_02`,`goblin_shaman_b_03`,`goblin_shaman_b_04`,`goblin_shaman_b_05`,`goblin_shaman_b_06`,`goblin_shaman_b_07`,`goblin_shaman_b_08`,`goblin_shaman_b_09`,`goblin_shaman_b_10`,`goblin_shaman_b_11`,`goblin_shaman_b_12`],skeleton_clerk:[`skeleton_clerk_a_01`,`skeleton_clerk_a_02`,`skeleton_clerk_a_03`,`skeleton_clerk_a_04`,`skeleton_clerk_a_05`,`skeleton_clerk_a_06`,`skeleton_clerk_a_07`,`skeleton_clerk_a_08`,`skeleton_clerk_a_09`,`skeleton_clerk_a_10`,`skeleton_clerk_a_11`,`skeleton_clerk_a_12`,`skeleton_clerk_b_01`,`skeleton_clerk_b_02`,`skeleton_clerk_b_03`,`skeleton_clerk_b_04`,`skeleton_clerk_b_05`,`skeleton_clerk_b_06`,`skeleton_clerk_b_07`,`skeleton_clerk_b_08`,`skeleton_clerk_b_09`,`skeleton_clerk_b_10`,`skeleton_clerk_b_11`,`skeleton_clerk_b_12`],mimic_accountant:[`mimic_accountant_a_01`,`mimic_accountant_a_02`,`mimic_accountant_a_03`,`mimic_accountant_a_04`,`mimic_accountant_a_05`,`mimic_accountant_a_06`,`mimic_accountant_a_07`,`mimic_accountant_a_08`,`mimic_accountant_a_09`,`mimic_accountant_a_10`,`mimic_accountant_a_11`,`mimic_accountant_a_12`,`mimic_accountant_b_01`,`mimic_accountant_b_02`,`mimic_accountant_b_03`,`mimic_accountant_b_04`,`mimic_accountant_b_05`,`mimic_accountant_b_06`,`mimic_accountant_b_07`,`mimic_accountant_b_08`,`mimic_accountant_b_09`,`mimic_accountant_b_10`,`mimic_accountant_b_11`,`mimic_accountant_b_12`],imp_marketing:[`imp_marketing_a_01`,`imp_marketing_a_02`,`imp_marketing_a_03`,`imp_marketing_a_04`,`imp_marketing_a_05`,`imp_marketing_a_06`,`imp_marketing_a_07`,`imp_marketing_a_08`,`imp_marketing_a_09`,`imp_marketing_a_10`,`imp_marketing_a_11`,`imp_marketing_a_12`,`imp_marketing_b_01`,`imp_marketing_b_02`,`imp_marketing_b_03`,`imp_marketing_b_04`,`imp_marketing_b_05`,`imp_marketing_b_06`,`imp_marketing_b_07`,`imp_marketing_b_08`,`imp_marketing_b_09`,`imp_marketing_b_10`,`imp_marketing_b_11`,`imp_marketing_b_12`],ogre_bouncer:[`ogre_bouncer_a_01`,`ogre_bouncer_a_02`,`ogre_bouncer_a_03`,`ogre_bouncer_a_04`,`ogre_bouncer_a_05`,`ogre_bouncer_a_06`,`ogre_bouncer_a_07`,`ogre_bouncer_a_08`,`ogre_bouncer_a_09`,`ogre_bouncer_a_10`,`ogre_bouncer_a_11`,`ogre_bouncer_a_12`,`ogre_bouncer_b_01`,`ogre_bouncer_b_02`,`ogre_bouncer_b_03`,`ogre_bouncer_b_04`,`ogre_bouncer_b_05`,`ogre_bouncer_b_06`,`ogre_bouncer_b_07`,`ogre_bouncer_b_08`,`ogre_bouncer_b_09`,`ogre_bouncer_b_10`,`ogre_bouncer_b_11`,`ogre_bouncer_b_12`],spider_hr:[`spider_hr_a_01`,`spider_hr_a_02`,`spider_hr_a_03`,`spider_hr_a_04`,`spider_hr_a_05`,`spider_hr_a_06`,`spider_hr_a_07`,`spider_hr_a_08`,`spider_hr_a_09`,`spider_hr_a_10`,`spider_hr_a_11`,`spider_hr_a_12`,`spider_hr_b_01`,`spider_hr_b_02`,`spider_hr_b_03`,`spider_hr_b_04`,`spider_hr_b_05`,`spider_hr_b_06`,`spider_hr_b_07`,`spider_hr_b_08`,`spider_hr_b_09`,`spider_hr_b_10`,`spider_hr_b_11`,`spider_hr_b_12`]},staff:[{id:`office_staff_a_01`,role:`Maintenance technician`},{id:`office_staff_a_02`,role:`Payroll clerk`},{id:`office_staff_a_03`,role:`Mailroom courier`},{id:`office_staff_a_04`,role:`Marketing caller`},{id:`office_staff_a_05`,role:`Facilities security`},{id:`office_staff_a_06`,role:`HR recruiter`},{id:`office_staff_a_07`,role:`Forge worker`},{id:`office_staff_a_08`,role:`Janitor`},{id:`office_staff_a_09`,role:`Stockroom assistant`},{id:`office_staff_a_10`,role:`Cafeteria chef`},{id:`office_staff_a_11`,role:`Medic`},{id:`office_staff_a_12`,role:`Parcel courier`},{id:`office_staff_b_01`,role:`Records archivist`},{id:`office_staff_b_02`,role:`IT shaman`},{id:`office_staff_b_03`,role:`Hospitality attendant`},{id:`office_staff_b_04`,role:`Finance manager`},{id:`office_staff_b_05`,role:`Benefits specialist`},{id:`office_staff_b_06`,role:`PR executive`},{id:`office_staff_b_07`,role:`Cafeteria cook`},{id:`office_staff_b_08`,role:`Building inspector`},{id:`office_staff_b_09`,role:`Treasure appraiser`},{id:`office_staff_b_10`,role:`Alchemist`},{id:`office_staff_b_11`,role:`Armor mail carrier`},{id:`office_staff_b_12`,role:`Executive assistant`}],hints:{goblin_grunt_a_01:`Club or tool swing`,goblin_grunt_a_02:`Club or tool swing`,goblin_grunt_a_03:`Club or tool swing`,goblin_grunt_a_04:`Club or tool swing`,goblin_grunt_a_05:`Club or tool swing`,goblin_grunt_a_06:`Club or tool swing`,goblin_grunt_a_07:`Club or tool swing`,goblin_grunt_a_08:`Club or tool swing`,goblin_grunt_a_09:`Club or tool swing`,goblin_grunt_a_10:`Club or tool swing`,goblin_grunt_a_11:`Club or tool swing`,goblin_grunt_a_12:`Club or tool swing`,goblin_grunt_b_01:`Club or tool swing`,goblin_grunt_b_02:`Club or tool swing`,goblin_grunt_b_03:`Club or tool swing`,goblin_grunt_b_04:`Club or tool swing`,goblin_grunt_b_05:`Club or tool swing`,goblin_grunt_b_06:`Club or tool swing`,goblin_grunt_b_07:`Club or tool swing`,goblin_grunt_b_08:`Club or tool swing`,goblin_grunt_b_09:`Club or tool swing`,goblin_grunt_b_10:`Club or tool swing`,goblin_grunt_b_11:`Club or tool swing`,goblin_grunt_b_12:`Club or tool swing`,slime_intern_a_01:`Shield-forming squash/stretch`,slime_intern_a_02:`Shield-forming squash/stretch`,slime_intern_a_03:`Shield-forming squash/stretch`,slime_intern_a_04:`Shield-forming squash/stretch`,slime_intern_a_05:`Shield-forming squash/stretch`,slime_intern_a_06:`Shield-forming squash/stretch`,slime_intern_a_07:`Shield-forming squash/stretch`,slime_intern_a_08:`Shield-forming squash/stretch`,slime_intern_a_09:`Shield-forming squash/stretch`,slime_intern_a_10:`Shield-forming squash/stretch`,slime_intern_a_11:`Shield-forming squash/stretch`,slime_intern_a_12:`Shield-forming squash/stretch`,slime_intern_b_01:`Shield-forming squash/stretch`,slime_intern_b_02:`Shield-forming squash/stretch`,slime_intern_b_03:`Shield-forming squash/stretch`,slime_intern_b_04:`Shield-forming squash/stretch`,slime_intern_b_05:`Shield-forming squash/stretch`,slime_intern_b_06:`Shield-forming squash/stretch`,slime_intern_b_07:`Shield-forming squash/stretch`,slime_intern_b_08:`Shield-forming squash/stretch`,slime_intern_b_09:`Shield-forming squash/stretch`,slime_intern_b_10:`Shield-forming squash/stretch`,slime_intern_b_11:`Shield-forming squash/stretch`,slime_intern_b_12:`Shield-forming squash/stretch`,goblin_shaman_a_01:`Staff cast`,goblin_shaman_a_02:`Staff cast`,goblin_shaman_a_03:`Staff cast`,goblin_shaman_a_04:`Staff cast`,goblin_shaman_a_05:`Staff cast`,goblin_shaman_a_06:`Staff cast`,goblin_shaman_a_07:`Staff cast`,goblin_shaman_a_08:`Staff cast`,goblin_shaman_a_09:`Staff cast`,goblin_shaman_a_10:`Staff cast`,goblin_shaman_a_11:`Staff cast`,goblin_shaman_a_12:`Staff cast`,goblin_shaman_b_01:`Staff cast`,goblin_shaman_b_02:`Staff cast`,goblin_shaman_b_03:`Staff cast`,goblin_shaman_b_04:`Staff cast`,goblin_shaman_b_05:`Staff cast`,goblin_shaman_b_06:`Staff cast`,goblin_shaman_b_07:`Staff cast`,goblin_shaman_b_08:`Staff cast`,goblin_shaman_b_09:`Staff cast`,goblin_shaman_b_10:`Staff cast`,goblin_shaman_b_11:`Staff cast`,goblin_shaman_b_12:`Staff cast`,skeleton_clerk_a_01:`Ledger/form-based healing gesture`,skeleton_clerk_a_02:`Ledger/form-based healing gesture`,skeleton_clerk_a_03:`Ledger/form-based healing gesture`,skeleton_clerk_a_04:`Ledger/form-based healing gesture`,skeleton_clerk_a_05:`Ledger/form-based healing gesture`,skeleton_clerk_a_06:`Ledger/form-based healing gesture`,skeleton_clerk_a_07:`Ledger/form-based healing gesture`,skeleton_clerk_a_08:`Ledger/form-based healing gesture`,skeleton_clerk_a_09:`Ledger/form-based healing gesture`,skeleton_clerk_a_10:`Ledger/form-based healing gesture`,skeleton_clerk_a_11:`Ledger/form-based healing gesture`,skeleton_clerk_a_12:`Ledger/form-based healing gesture`,skeleton_clerk_b_01:`Ledger/form-based healing gesture`,skeleton_clerk_b_02:`Ledger/form-based healing gesture`,skeleton_clerk_b_03:`Ledger/form-based healing gesture`,skeleton_clerk_b_04:`Ledger/form-based healing gesture`,skeleton_clerk_b_05:`Ledger/form-based healing gesture`,skeleton_clerk_b_06:`Ledger/form-based healing gesture`,skeleton_clerk_b_07:`Ledger/form-based healing gesture`,skeleton_clerk_b_08:`Ledger/form-based healing gesture`,skeleton_clerk_b_09:`Ledger/form-based healing gesture`,skeleton_clerk_b_10:`Ledger/form-based healing gesture`,skeleton_clerk_b_11:`Ledger/form-based healing gesture`,skeleton_clerk_b_12:`Ledger/form-based healing gesture`,mimic_accountant_a_01:`Lid snap or ledger lunge`,mimic_accountant_a_02:`Lid snap or ledger lunge`,mimic_accountant_a_03:`Lid snap or ledger lunge`,mimic_accountant_a_04:`Lid snap or ledger lunge`,mimic_accountant_a_05:`Lid snap or ledger lunge`,mimic_accountant_a_06:`Lid snap or ledger lunge`,mimic_accountant_a_07:`Lid snap or ledger lunge`,mimic_accountant_a_08:`Lid snap or ledger lunge`,mimic_accountant_a_09:`Lid snap or ledger lunge`,mimic_accountant_a_10:`Lid snap or ledger lunge`,mimic_accountant_a_11:`Lid snap or ledger lunge`,mimic_accountant_a_12:`Lid snap or ledger lunge`,mimic_accountant_b_01:`Lid snap or ledger lunge`,mimic_accountant_b_02:`Lid snap or ledger lunge`,mimic_accountant_b_03:`Lid snap or ledger lunge`,mimic_accountant_b_04:`Lid snap or ledger lunge`,mimic_accountant_b_05:`Lid snap or ledger lunge`,mimic_accountant_b_06:`Lid snap or ledger lunge`,mimic_accountant_b_07:`Lid snap or ledger lunge`,mimic_accountant_b_08:`Lid snap or ledger lunge`,mimic_accountant_b_09:`Lid snap or ledger lunge`,mimic_accountant_b_10:`Lid snap or ledger lunge`,mimic_accountant_b_11:`Lid snap or ledger lunge`,mimic_accountant_b_12:`Lid snap or ledger lunge`,imp_marketing_a_01:`Megaphone projection`,imp_marketing_a_02:`Megaphone projection`,imp_marketing_a_03:`Megaphone projection`,imp_marketing_a_04:`Megaphone projection`,imp_marketing_a_05:`Megaphone projection`,imp_marketing_a_06:`Megaphone projection`,imp_marketing_a_07:`Megaphone projection`,imp_marketing_a_08:`Megaphone projection`,imp_marketing_a_09:`Megaphone projection`,imp_marketing_a_10:`Megaphone projection`,imp_marketing_a_11:`Megaphone projection`,imp_marketing_a_12:`Megaphone projection`,imp_marketing_b_01:`Megaphone projection`,imp_marketing_b_02:`Megaphone projection`,imp_marketing_b_03:`Megaphone projection`,imp_marketing_b_04:`Megaphone projection`,imp_marketing_b_05:`Megaphone projection`,imp_marketing_b_06:`Megaphone projection`,imp_marketing_b_07:`Megaphone projection`,imp_marketing_b_08:`Megaphone projection`,imp_marketing_b_09:`Megaphone projection`,imp_marketing_b_10:`Megaphone projection`,imp_marketing_b_11:`Megaphone projection`,imp_marketing_b_12:`Megaphone projection`,ogre_bouncer_a_01:`Blocking or shoving stance`,ogre_bouncer_a_02:`Blocking or shoving stance`,ogre_bouncer_a_03:`Blocking or shoving stance`,ogre_bouncer_a_04:`Blocking or shoving stance`,ogre_bouncer_a_05:`Blocking or shoving stance`,ogre_bouncer_a_06:`Blocking or shoving stance`,ogre_bouncer_a_07:`Blocking or shoving stance`,ogre_bouncer_a_08:`Blocking or shoving stance`,ogre_bouncer_a_09:`Blocking or shoving stance`,ogre_bouncer_a_10:`Blocking or shoving stance`,ogre_bouncer_a_11:`Blocking or shoving stance`,ogre_bouncer_a_12:`Blocking or shoving stance`,ogre_bouncer_b_01:`Blocking or shoving stance`,ogre_bouncer_b_02:`Blocking or shoving stance`,ogre_bouncer_b_03:`Blocking or shoving stance`,ogre_bouncer_b_04:`Blocking or shoving stance`,ogre_bouncer_b_05:`Blocking or shoving stance`,ogre_bouncer_b_06:`Blocking or shoving stance`,ogre_bouncer_b_07:`Blocking or shoving stance`,ogre_bouncer_b_08:`Blocking or shoving stance`,ogre_bouncer_b_09:`Blocking or shoving stance`,ogre_bouncer_b_10:`Blocking or shoving stance`,ogre_bouncer_b_11:`Blocking or shoving stance`,ogre_bouncer_b_12:`Blocking or shoving stance`,spider_hr_a_01:`Clipboard gesture`,spider_hr_a_02:`Clipboard gesture`,spider_hr_a_03:`Clipboard gesture`,spider_hr_a_04:`Clipboard gesture`,spider_hr_a_05:`Clipboard gesture`,spider_hr_a_06:`Clipboard gesture`,spider_hr_a_07:`Clipboard gesture`,spider_hr_a_08:`Clipboard gesture`,spider_hr_a_09:`Clipboard gesture`,spider_hr_a_10:`Clipboard gesture`,spider_hr_a_11:`Clipboard gesture`,spider_hr_a_12:`Clipboard gesture`,spider_hr_b_01:`Clipboard gesture`,spider_hr_b_02:`Clipboard gesture`,spider_hr_b_03:`Clipboard gesture`,spider_hr_b_04:`Clipboard gesture`,spider_hr_b_05:`Clipboard gesture`,spider_hr_b_06:`Clipboard gesture`,spider_hr_b_07:`Clipboard gesture`,spider_hr_b_08:`Clipboard gesture`,spider_hr_b_09:`Clipboard gesture`,spider_hr_b_10:`Clipboard gesture`,spider_hr_b_11:`Clipboard gesture`,spider_hr_b_12:`Clipboard gesture`}},rr=Object.fromEntries(_.map(e=>[e,[...nr.monsters[e]??[]]])),ir=nr.staff.map(e=>({id:e.id,role:e.role})),ar=new Map;for(let e of _)for(let t of rr[e])ar.set(t,e);function or(e,t){let n=rr[e]??[];if(n.length===0)return e;let r=Math.floor(be(t,`monster-look`).nextFloat()*n.length);return n[Math.min(r,n.length-1)]}function sr(e,t){let n=e.map(e=>e.toLowerCase()).filter(Boolean),r=ir.filter(e=>n.some(t=>e.role.toLowerCase().includes(t))),i=r.length>0?r:ir;if(i.length===0)return{id:`staff`,role:`Office staff`};let a=Math.floor(be(`${n.join(`|`)}:${t}`,`staff`).nextFloat()*i.length);return i[Math.min(a,i.length-1)]}var cr=`Grubnik.Sludgeworth.Mabel.Thornton.Pip.Gristle.Dorothy.Krag.Wobbles.Bartholomew.Nettle.Snivel.Agatha.Clunk.Fennimore.Gloop.Hortense.Ichabod.Jinx.Klaus.Lurch.Marjorie.Nubbin.Ogden.Prudence.Quibble.Rumbold.Sprocket.Tibbs.Ursula.Velma.Wendell.Yorrick.Zelda.Bogsworth.Crumpet.Dregs.Edna.Fizzwick.Gordo.Hilda.Igor.Juniper.Knuckles.Lettuce.Mortimer.Noodle.Olga.Percival.Rusty.Spud.Trudy.Umbridge.Vex.Wilma.Yarnell.Zog.Brenda.Cuthbert.Doris`.split(`.`);function lr(e,t){let n=be(t,`monster-identity`),r=cr[Math.floor(n.nextFloat()*cr.length)],i=A.adventurers.personalities,a=i.length?i[Math.floor(n.nextFloat()*i.length)].id:``;return{name:r,look:or(e,t),personality:a}}function ur(e,t=0){let n=me.map((t,n)=>({uid:`m:${n+1}`,type:t,level:1,xp:0,gear:{},...lr(t,`${e}:starter:${n}`)})),r=[`skeleton_clerk`,`goblin_grunt`,`slime_intern`],i=mt(e,1,t);return i.bosses.final=n.map(e=>e.uid),{version:2,seed:e,gold:0,souls:0,rank:1,attributes:{might:0,grit:0,hustle:0,luck:0,sorcery:0},soulLevels:{atk:0,critdmg:0,hp:0,def:0,spd:0,dodge:0,crit:0,goldfind:0,mag:0,res:0},monsters:n,inventory:[],tavern:{candidates:r,refresh:0,offers:r.map((t,n)=>lr(t,`${e}:tavern:0:${n}`))},nextUid:n.length+1,counters:{raids:0,raidsWon:0,raidsLost:0,kills:0,promotions:0,laps:0},dungeons:[i],raid:null,lastOutcome:null}}var dr=[``,`K`,`M`,`B`,`T`];function j(e){if(!Number.isFinite(e))return e>0?`∞`:`0`;let t=e<0?`-`:``,n=Math.abs(e);if(n<1e3)return t+String(Math.floor(n));let r=Math.floor(Math.log10(n)/3),i=n/10**(r*3),a;if(i>=999.95&&(r+=1,i/=1e3),r<dr.length)a=dr[r];else{let e=r-dr.length;a=String.fromCharCode(97+Math.floor(e/26)%26)+String.fromCharCode(97+e%26)}return`${t}${i.toFixed(1)}${a}`}var M=(e,t,n,r)=>({name:e,classId:t,personalityId:n,line:r}),fr=(e,t,n,r,i)=>({dungeon:e,slot:t,name:n,goal:r,intro:`${n} kicks the door in. ${r}`,midLine:`Is it just me, or are these rooms getting meaner?`,heroesWin:`Thanks for the loot! Five stars, would raid again.`,heroesLose:`Tell my guild… I want a refund…`,members:i}),pr={dungeons:{themes:[{id:`basement`,name:`The Basement`,description:`Damp, cheap and full of potential.`,lordName:`Grumbles the Goblin King`,managerName:`Pip Ledgerworth`,managerTitle:`Floor Manager`,managerLine:`I’ll keep the lights on. Mostly.`},{id:`crypt`,name:`The Crypt Annex`,description:`Coffins repurposed as filing cabinets.`,lordName:`Countess Overdue`,managerName:`Mortimer Filewright`,managerTitle:`Records Keeper`,managerLine:`Everything here is permanent. Especially me.`},{id:`vault`,name:`The Vault Level`,description:`Where adventurers come for the gold.`,lordName:`Baron Compound Interest`,managerName:`Chesterfield Lid`,managerTitle:`Vault Supervisor`,managerLine:`Nothing leaves without a receipt.`},{id:`sewer`,name:`Sewer Services`,description:`Unexpectedly profitable drainage.`,lordName:`The Grand Clog`,managerName:`Ooze McAllister`,managerTitle:`Flow Coordinator`,managerLine:`It all goes downhill from here.`},{id:`foundry`,name:`Infernal Foundry`,description:`Industrial-scale unfortunate surprises.`,lordName:`Forgemaster Overtime`,managerName:`Clank Ironfingers`,managerTitle:`Shift Lead`,managerLine:`Hard hats are optional. Hard heads are not.`},{id:`tower`,name:`Anomalous Tower`,description:`Magical research, questionable paperwork.`,lordName:`Archmage Red Tape`,managerName:`Professor Bindery`,managerTitle:`Head of Research`,managerLine:`Please do not touch the floating stairs.`}]},parties:{story:[fr(1,`first`,`The Lost Receipt Society`,`We’re here for a stolen holy expense report.`,[M(`Sir Reginald`,`paladin`,`CAUTIOUS`,`Receipts are sacred.`),M(`Fingers McGee`,`rogue`,`GREEDY`,`I’ll hold the gold.`),M(`Professor Ink`,`mage`,`LAZY`,`Can we hurry?`)]),fr(1,`mid`,`Grog, Alone`,`A barbarian who refuses to work with anyone.`,[M(`Grog`,`barbarian`,`RECKLESS`,`GROG NEEDS NO TEAM.`)]),fr(1,`champion`,`The Bardic Collective`,`Four bards looking for a dungeon with good acoustics.`,[M(`Lute Legend`,`bard`,`GREEDY`,`Check, one, two.`),M(`Viola Volume`,`bard`,`RECKLESS`,`LOUDER!`),M(`Harp Harmony`,`bard`,`CAUTIOUS`,`Mind the echo.`),M(`Drum Dave`,`bard`,`LAZY`,`Do I have to carry the drum?`)]),fr(2,`first`,`Three Clerics, No Fighting`,`They came to talk you into a peaceful resolution.`,[M(`Brother Calm`,`cleric`,`CAUTIOUS`,`Violence is never the answer.`),M(`Sister Serene`,`cleric`,`LAZY`,`Prayer break?`),M(`Father Finesse`,`cleric`,`GREEDY`,`Donations welcome.`)]),fr(2,`champion`,`The Rival Interns`,`Interns from a rival dungeon, here to steal your best ideas.`,[M(`Intern Kevin`,`rogue`,`RECKLESS`,`Taking notes!`),M(`Intern Mei`,`ranger`,`CAUTIOUS`,`Mapping the traps.`),M(`Intern Hugo`,`knight`,`GREEDY`,`Ooh, a stapler.`)]),fr(3,`first`,`The Treasure Accountants`,`An audit team that thinks your vault is under-taxed.`,[M(`Auditor Asha`,`mage`,`CAUTIOUS`,`Show me the ledger.`),M(`Clerk Omar`,`knight`,`LAZY`,`Is it five o’clock?`)]),fr(3,`champion`,`Dame Terribly Professional’s Elite`,`The most famous raiding party in the realm, on a scheduled visit.`,[M(`Dame Terribly Professional`,`paladin`,`RECKLESS`,`Your defeat is at 3 p.m.`),M(`Nia Swift`,`rogue`,`GREEDY`,`Mine. Also mine.`),M(`Leon Sparks`,`mage`,`CAUTIOUS`,`Calculating.`),M(`Imani Song`,`bard`,`LAZY`,`Encore later.`)])],who:[{text:`A disgraced knight and her accountant`,classes:[`knight`,`mage`]},{text:`Two rogues who swear they’re just tourists`,classes:[`rogue`,`rogue`]},{text:`A ranger with a very large dog (it’s a bard)`,classes:[`ranger`,`bard`]},{text:`A barbarian and his emotional-support cleric`,classes:[`barbarian`,`cleric`]},{text:`A full-service adventuring firm`,classes:[`knight`,`mage`,`cleric`,`rogue`]},{text:`A paladin on a gap year`,classes:[`paladin`]}],why:[`…seeking the Lost Stapler of Destiny.`,`…on a team-building retreat.`,`…because the brochure said “all you can loot”.`,`…to collect an overdue library book.`,`…looking for the bathroom.`,`…to prove a point on the internet.`]},skills:[{id:`throwing_stars`,name:`Throwing Stars`,flavor:`Paper shuriken, sharpened with spite.`,evolvedName:`Hazard Pay Stars`,evolvedFlavor:`Now with bleeding and a pension plan.`},{id:`fireball`,name:`Fireball`,flavor:`Hot take, delivered in person.`,evolvedName:`Inferno`,evolvedFlavor:`Splashes the whole meeting.`},{id:`chain_lightning`,name:`Chain Lightning`,flavor:`Forwarded to everyone on the thread.`,evolvedName:`Storm Front`,evolvedFlavor:`Ignores all firewalls and armour.`},{id:`ice_shard`,name:`Ice Shard`,flavor:`A frosty reception.`,evolvedName:`Glacier`,evolvedFlavor:`Freezes the whole party once per fight.`},{id:`poison_cloud`,name:`Poison Cloud`,flavor:`Someone microwaved fish.`,evolvedName:`Toxic Workplace`,evolvedFlavor:`Poison stacks. HR is aware.`},{id:`meteor`,name:`Meteor`,flavor:`Rare, expensive, devastating.`,evolvedName:`Extinction Event`,evolvedFlavor:`Also stuns the survivors.`},{id:`paper_cut`,name:`Paper Cut`,flavor:`Death by a thousand memos.`,evolvedName:`Thousand Cuts`,evolvedFlavor:`More paper, more bleeding.`},{id:`arcane_memo`,name:`Arcane Memo`,flavor:`Mandatory reading that ignores resistance.`,evolvedName:`Mandatory Reading`,evolvedFlavor:`Also lowers hero attack.`}],board:{tiles:[{id:`start`,name:`Ticket Booth`,description:`Each lap pays you admission. Heroes get a little stronger.`},{id:`minion_room`,name:`Minion Room`,description:`Your stationed monsters fight here.`},{id:`trap`,name:`Trap`,description:`Fires at whoever lands here.`},{id:`vault`,name:`Treasure Vault`,description:`Heroes stuff raid loot into their sack.`},{id:`campfire`,name:`Campfire`,description:`Heroes heal and revive a fallen friend.`},{id:`shrine`,name:`Shrine`,description:`Heroes gain a blessing for the raid.`},{id:`build`,name:`Build Site`,description:`You build or upgrade something.`},{id:`card_shrine`,name:`Card Shrine`,description:`Your monsters learn a new trick.`},{id:`memo`,name:`Memo`,description:`A corporate event with a choice.`},{id:`corridor`,name:`Corridor`,description:`Nothing here. Yet.`}],traps:[{id:`spikes`,name:`Spike Pit`,description:`Pointy and to the point.`},{id:`fire_jet`,name:`Fire Jet`,description:`Burns over time.`},{id:`ice_floor`,name:`Ice Floor`,description:`May freeze a hero in place.`},{id:`lightning_rod`,name:`Lightning Rod`,description:`Shocked heroes take more damage.`},{id:`poison_gas`,name:`Poison Gas`,description:`Poisons the whole party.`},{id:`net`,name:`Net`,description:`The party loses a turn.`}],statuses:[{id:`burn`,name:`Burn`,description:`Takes fire damage each turn.`},{id:`freeze`,name:`Freeze`,description:`Skips the next action.`},{id:`shock`,name:`Shock`,description:`Takes extra damage.`},{id:`poison`,name:`Poison`,description:`Takes poison damage each turn.`},{id:`bleed`,name:`Bleed`,description:`Takes damage; crits make it worse.`}],bosses:{mini:`Guard Captain’s Office`,mid:`Vault Antechamber`,final:`The Dungeon Heart`}},memos:[{id:`union_break`,title:`Union Break`,text:`The minions demand a coffee break right now.`,choices:[{label:`Approve it`,effect:`monster_heal`,value:30},{label:`Deny it`,effect:`gold_gain`,value:10}]},{id:`safety_inspection`,title:`Safety Inspection`,text:`An inspector is measuring your spike pits.`,choices:[{label:`Bribe them`,effect:`gold_loss`,value:15},{label:`Hide the traps`,effect:`party_buff`,value:10}]},{id:`lost_and_found`,title:`Lost & Found`,text:`Someone left a glowing card in the break room.`,choices:[{label:`Keep it`,effect:`card_draw`,value:1},{label:`Sell it`,effect:`gold_gain`,value:20}]},{id:`pizza_party`,title:`Pizza Party`,text:`The heroes smell pizza. So do your monsters.`,choices:[{label:`Share with heroes`,effect:`party_heal`,value:15},{label:`Monsters only`,effect:`monster_heal`,value:20}]},{id:`trap_rnd`,title:`R&D Budget`,text:`Engineering wants to tinker with a trap.`,choices:[{label:`Fund it`,effect:`trap_upgrade`,value:1},{label:`Pocket it`,effect:`gold_gain`,value:15}]},{id:`ghost_audit`,title:`Ghost Audit`,text:`A ghost offers to haunt the heroes for a fee.`,choices:[{label:`Hire the ghost`,effect:`party_damage`,value:12},{label:`Collect souls`,effect:`soul_gain`,value:5}]}],heroEvents:{campfire:[`The party roasts marshmallows and their wounds close.`,`Someone tells a ghost story. It is about you.`,`They share snacks and feel much better.`],shrines:[{id:`attack`,name:`Shrine of Fury`,line:`The heroes feel suddenly stabby.`},{id:`defence`,name:`Shrine of Paperwork`,line:`The heroes are now very well documented.`},{id:`speed`,name:`Shrine of Haste`,line:`The heroes walk with purpose.`},{id:`luck`,name:`Shrine of Fortune`,line:`The heroes find a lucky penny.`}],vault:[`“Ooh, shiny!”`,`“Into the sack it goes.”`,`“Finders keepers!”`],lap:[`“Didn’t we just pass this?”`,`“Another ticket? Seriously?”`,`“We are definitely going in circles.”`]}},mr=()=>new Set(A.adventurers.personalities.map(e=>e.id));function hr(e,t){let n=[],r=(t,r)=>{t||n.push(`${e}: ${r}`)},i=(e,t,n)=>r(typeof e==`string`&&e.length>0&&e.length<=t*1.5,`${n} must be a string up to ~${t} chars`),a=(e,t,n)=>r(Array.isArray(e)&&e.length>=t&&e.every(e=>typeof e==`string`&&e.length>0),`${n} needs at least ${t} strings`),o=(e,t,n)=>{if(r(Array.isArray(e),`${n} must be an array`),Array.isArray(e))for(let i of t)r(e.filter(e=>e?.id===i).length===1,`${n} must contain "${i}" exactly once`)};try{if(e===`dungeons`){let e=t;o(e?.themes,ne,`themes`);for(let t of e?.themes??[])for(let e of[`name`,`description`,`lordName`,`managerName`,`managerTitle`,`managerLine`])i(t[e],e===`description`?110:e===`managerLine`?90:28,`${t.id}.${e}`)}if(e===`parties`){let e=t;r(Array.isArray(e?.story),`story must be an array`);let n=mr();for(let t of[1,2,3])for(let n of[`first`,`champion`])r((e?.story??[]).filter(e=>e.dungeon===t&&e.slot===n).length===1,`dungeon ${t} needs exactly one ${n} story party`);for(let t of e?.story??[]){for(let e of[`name`,`goal`,`intro`,`midLine`,`heroesWin`,`heroesLose`])i(t[e],e===`name`?32:120,`story "${t.name}".${e}`);r(Array.isArray(t.members)&&t.members.length>=1&&t.members.length<=4,`story "${t.name}" needs 1-4 members`);for(let e of t.members??[])r(v.includes(e.classId),`story "${t.name}" member ${e.name} has unknown classId`),r(n.has(e.personalityId),`story "${t.name}" member ${e.name} has unknown personalityId`),i(e.name,28,`member name`)}r(Array.isArray(e?.who)&&e.who.length>=3&&e.who.every(e=>typeof e.text==`string`&&Array.isArray(e.classes)&&e.classes.length>=1&&e.classes.length<=4&&e.classes.every(e=>v.includes(e))),`who needs templates with 1-4 valid classes`),a(e?.why,3,`why`)}if(e===`skills`){o(t,te,`skills`);for(let e of t??[])for(let t of[`name`,`flavor`,`evolvedName`,`evolvedFlavor`])i(e[t],t.endsWith(`lavor`)?80:24,`${e.id}.${t}`)}if(e===`board`){let e=t;o(e?.tiles,x,`tiles`),o(e?.traps,ee,`traps`),o(e?.statuses,S,`statuses`);for(let t of[`mini`,`mid`,`final`])i(e?.bosses?.[t],24,`bosses.${t}`)}if(e===`memos`){let e=t;r(Array.isArray(e)&&e.length>=3&&new Set(e.map(e=>e.id)).size===e.length,`memos needs at least 3 with unique ids`);for(let t of Array.isArray(e)?e:[]){i(t.title,28,`${t.id}.title`),i(t.text,140,`${t.id}.text`),r(Array.isArray(t.choices)&&t.choices.length===2,`${t.id} needs exactly 2 choices`);for(let e of t.choices??[])r(C.includes(e.effect),`${t.id} has unknown effect ${e.effect}`),r(Number.isInteger(e.value)&&e.value>=1&&e.value<=50,`${t.id} choice value must be 1-50`),i(e.label,24,`${t.id} choice label`)}}if(e===`heroEvents`){let e=t;a(e?.campfire,3,`campfire`),a(e?.vault,3,`vault`),a(e?.lap,3,`lap`),o(e?.shrines,[`attack`,`defence`,`speed`,`luck`],`shrines`)}}catch(t){n.push(`${e}: unreadable (${t.message})`)}return n}var gr=Object.assign({"../content/adventurers.json":rn,"../content/board.json":an,"../content/cards.json":on,"../content/company.json":sn,"../content/dungeons.json":cn,"../content/floors.json":ln,"../content/gear.json":un,"../content/heroEvents.json":dn,"../content/memos.json":fn,"../content/monsters.json":pn,"../content/parties.json":mn,"../content/skills.json":hn}),_r=function(){let e={},t=t=>{let n=bn(gr[`../content/${t}.json`]);return n!==void 0&&!hr(t,n).length?(e[t]=`chatgpt`,n):(e[t]=`placeholder`,pr[t])};return{dungeons:t(`dungeons`),parties:t(`parties`),skills:t(`skills`),board:t(`board`),memos:t(`memos`),heroEvents:t(`heroEvents`),source:e}}(),vr=e=>_r.dungeons.themes.find(t=>t.id===e)??pr.dungeons.themes.find(t=>t.id===e),yr=e=>_r.skills.find(t=>t.id===e)??pr.skills.find(t=>t.id===e),br=e=>_r.board.tiles.find(t=>t.id===e)??pr.board.tiles.find(t=>t.id===e),xr=e=>_r.board.traps.find(t=>t.id===e)??pr.board.traps.find(t=>t.id===e),Sr={throwing_stars:{element:`physical`,every:2,scale:.35},fireball:{element:`fire`,every:3,scale:1.1,status:`burn`},chain_lightning:{element:`shock`,every:3,scale:.6,status:`shock`},ice_shard:{element:`ice`,every:3,scale:.8,status:`freeze`},poison_cloud:{element:`poison`,every:4,scale:.25,status:`poison`,aoe:!0},meteor:{element:`fire`,every:6,scale:1.2,aoe:!0},paper_cut:{element:`physical`,every:2,scale:.15,status:`bleed`},arcane_memo:{element:`magic`,every:3,scale:1}},Cr=e=>e>=5,N=e=>1+.25*(Math.min(e,5)-1),wr={knight:{physical:15},mage:{fire:30,magic:15},cleric:{poison:30},rogue:{poison:15},ranger:{ice:20},barbarian:{ice:30},bard:{magic:20},paladin:{shock:30,magic:10}},Tr={burn:{ticks:3,pctMaxHp:4},poison:{ticks:4,pctMaxHp:3},bleed:{ticks:3,pctMaxHp:3},shock:{ticks:2,damageTakenPct:25},freeze:{skips:1}};function Er({crew:e,enemies:t,seed:n,mods:r}){let i=be(n,`v04-battle`),a=e=>e>0&&i.nextFloat()*100<e,o=[...e,...t].map(e=>({...e,stats:{...e.stats},gauge:0,actions:0,shield:0,stunned:0,poison:null,weakened:0,openedCrit:!1,maxHp:Math.max(1,Math.round(e.stats.hp)),hp:Math.max(0,Math.round(e.hp)),burn:null,bleed:null,shock:0,frozen:0,glacier:!1})),s=[],c=r.reviveCharges,l=0,u=0,d=0,f=(e,t,n={})=>s.push({i:s.length,kind:e,text:t,...n,hp:o.map(e=>e.hp)}),p=e=>o.filter(t=>t.side===e&&t.hp>0),m=e=>p(e.side===`crew`?`enemy`:`crew`);if(r.shieldStart>0)for(let e of o)e.side===`crew`&&e.hp>0&&(e.shield=Math.round(e.maxHp*r.shieldStart/100));for(let e of o)for(let t of e.statuses??[])e.hp>0&&b(e,e,t,Math.round(e.maxHp*(Tr[t]?.pctMaxHp??0)/100),!0);f(`start`,`${t.length>1?`A party of adventurers`:`An adventurer`} barges in!`);function h(e){let t=m(e);return t.length?t.find(e=>e.taunt)||(e.targetsBack?t[t.length-1]:e.role===`caster`?t.reduce((e,t)=>t.hp<e.hp?t:e):t[0]):void 0}function g(e,t){e.side===`crew`&&c>0?(--c,l+=1,e.hp=Math.max(1,Math.round(e.maxHp*r.reviveHpPct/100)),f(`heal`,`${e.name} refuses to be fired and gets back up!`,{actor:e.id,target:e.id,amount:e.hp,special:`revive`})):(f(`ko`,`${e.name} is knocked out!`,{actor:t.id,target:e.id}),e.side===`enemy`&&(u+=1,t.special===`opening_crit`&&(d+=1)))}function _(e,t,n,i){let a=e.shock>0?Math.round(t*(1+Tr.shock.damageTakenPct/100)):t,o=a;if(e.shield>0){let t=Math.min(e.shield,o);e.shield-=t,o-=t}e.hp=Math.max(0,e.hp-o),f(`damage`,`${n.name} hits ${e.name} for ${a}${i.crit?` — CRITICAL!`:``}`,{actor:n.id,target:e.id,amount:a,...i}),e.hp===0?g(e,n):e.side===`enemy`&&n.side===`crew`&&r.executeBelow>0&&e.hp/e.maxHp*100<r.executeBelow&&(e.hp=0,f(`status`,`${e.name} is let go (Layoffs).`,{actor:n.id,target:e.id,special:`execute`}),g(e,n))}function v(e,t,n=1,i,o=!1,s=0){if(e.hp<=0||t.hp<=0)return;if(a(t.stats.dodge)){f(`miss`,`${t.name} dodges!`,{actor:e.id,target:t.id,special:i});return}let c=e.attack===`magic`,l=(c?e.stats.mag:e.stats.atk)*n;e.weakened>0&&(l*=.8);let u=(c?t.stats.res:t.stats.def)*(1-s/100),d=y(t,c?`magic`:`physical`,Math.max(1,Math.round(l*100/(100+Math.max(0,u))))),p=o||a(e.stats.crit);if(p&&(d=Math.round(d*(1.5+e.stats.critdmg/100))),_(t,d,e,{crit:p,special:i}),e.side===`crew`&&r.lifesteal>0&&e.hp>0&&te(e,e,Math.round(d*r.lifesteal/100),`lifesteal`,!0),t.side===`crew`&&r.thorns>0&&t.hp>0&&e.hp>0){let n=Math.max(1,Math.round(d*r.thorns/100));e.hp=Math.max(0,e.hp-n),f(`damage`,`${e.name} takes ${n} in office-politics blowback.`,{actor:t.id,target:e.id,amount:n,special:`thorns`}),e.hp===0&&g(e,t)}t.special===`stun_attacker`&&t.hp>0&&e.hp>0&&a(25)&&(e.stunned=1,f(`status`,`${t.name} stuns ${e.name}!`,{actor:t.id,target:e.id,special:`stun`}))}function y(e,t,n){let r=e.resist?.[t]??0;return r?Math.max(1,Math.round(n*(1-r/100))):n}function b(e,t,n,r,i=!1,a=!1){if(t.hp<=0)return;let o=(n,i,a=!1)=>{let o=Math.max(1,r),s=t[n];t[n]=a&&s?{ticks:Math.max(s.ticks,i),damage:s.damage+o,from:e.id}:{ticks:i,damage:Math.max(o,s?.damage??0),from:e.id}};n===`burn`&&o(`burn`,Tr.burn.ticks),n===`poison`&&o(`poison`,Tr.poison.ticks,a),n===`bleed`&&o(`bleed`,Tr.bleed.ticks),n===`shock`&&(t.shock=Tr.shock.ticks),n===`freeze`&&(t.frozen=Math.max(t.frozen,Tr.freeze.skips)),i?f(`status`,`${t.name} arrives with ${n}.`,{target:t.id,special:n}):f(`status`,`${t.name} is afflicted: ${n}!`,{actor:e.id,target:t.id,special:n})}function x(e,t,n,r,i,o={}){if(t.hp<=0||e.hp<=0)return 0;let s=Math.max(e.stats.atk,e.stats.mag)*n*(e.weakened>0?.8:1),c=(r===`physical`?t.stats.def:t.stats.res)*(1-(o.ignoreDefPct??0)/100),l=Math.max(1,Math.round(s*100/(100+Math.max(0,c))));o.ignoreResist||(l=y(t,r,l));let u=a(e.stats.crit);return u&&(l=Math.round(l*(1.5+e.stats.critdmg/100)),t.bleed&&(t.bleed.damage*=2)),_(t,l,e,{crit:u,special:i}),l}function ee(e,t,n){let r=Sr[t],o=N(n),s=Cr(n),c=Math.max(e.stats.atk,e.stats.mag),l=()=>m(e),u=()=>h(e),d=()=>{let e=l();return e[Math.floor(i.nextFloat()*e.length)]};if(l().length)switch(t){case`throwing_stars`:for(let i=0;i<2+(Math.min(n,5)-1);i++){let n=d();if(!n)break;x(e,n,r.scale*(s?1.2:1),r.element,t),s&&b(e,n,`bleed`,Math.round(c*.1))}break;case`fireball`:{let n=u();if(!n)break;if(x(e,n,r.scale*o,r.element,t),b(e,n,`burn`,Math.round(c*.2*o)),s)for(let i of l())i!==n&&x(e,i,r.scale*o*.4,r.element,t);break}case`chain_lightning`:{let i=u();if(!i)break;let a=2+(Math.min(n,5)-1)+(i.poison||i.frozen?1:0),c=l(),d=Math.max(0,c.indexOf(i));for(let n=0;n<a;n++){let i=l();if(!i.length)break;let a=i[(d+n)%i.length];x(e,a,r.scale*o,r.element,t,{ignoreDefPct:s?100:0}),b(e,a,`shock`,0)}break}case`ice_shard`:{if(s&&!e.glacier){e.glacier=!0;for(let t of l())b(e,t,`freeze`,0);f(`status`,`${e.name} unleashes a Glacier!`,{actor:e.id,special:`glacier`})}let i=u();if(!i)break;let c=!!i.burn,d=x(e,i,r.scale*o,r.element,t);c&&i.hp>0&&(i.burn=null,f(`status`,`Shatter! Fire and ice collide on ${i.name}.`,{actor:e.id,target:i.id,special:`shatter`}),_(i,Math.max(1,Math.round(d*.5)),e,{special:`shatter`})),i.hp>0&&a(25+8*(Math.min(n,5)-1))&&b(e,i,`freeze`,0);break}case`poison_cloud`:for(let t of l())b(e,t,`poison`,Math.round(c*r.scale*o),!1,s);break;case`meteor`:for(let n of l())x(e,n,r.scale*o,r.element,t),s&&b(e,n,`freeze`,0);break;case`paper_cut`:for(let n=0;n<4+(s?3:0);n++){let n=d();if(!n)break;x(e,n,r.scale*o,r.element,t),b(e,n,`bleed`,Math.round(c*.08*o))}break;case`arcane_memo`:{let n=u();if(!n)break;x(e,n,r.scale*o,r.element,t,{ignoreDefPct:30,ignoreResist:!0}),s&&n.hp>0&&(n.weakened=3,f(`status`,`${n.name} must read the memo (attack down).`,{actor:e.id,target:n.id,special:`weaken`}))}}}function te(e,t,n,r,i=!1){let a=t.hp;t.hp=Math.min(t.maxHp,t.hp+Math.max(0,Math.round(n))),(!i||t.hp>a)&&f(`heal`,`${t.name} recovers ${t.hp-a} HP.`,{actor:e.id,target:t.id,amount:t.hp-a,special:r})}function S(e,t,n){let r=e[t];return r?(e.hp=Math.max(0,e.hp-r.damage),--r.ticks,f(`damage`,`${e.name} suffers ${r.damage} ${n} damage.`,{actor:r.from,target:e.id,amount:r.damage,special:t}),r.ticks<=0&&(e[t]=null),e.hp===0&&(g(e,o.find(e=>e.id===r.from)??e),!0)):!1}function ne(e){if(e.actions+=1,S(e,`poison`,`poison`)||S(e,`burn`,`burn`)||S(e,`bleed`,`bleed`))return;if(e.shock>0&&--e.shock,e.frozen>0){--e.frozen,f(`status`,`${e.name} is frozen solid and loses a turn.`,{actor:e.id,target:e.id,special:`frozen`});return}if(e.stunned>0){--e.stunned,f(`status`,`${e.name} is stunned and loses a turn.`,{actor:e.id,target:e.id,special:`stunned`});return}e.weakened>0&&--e.weakened;let t=e.actions%w.specialEvery===0,n=h(e);if(n){f(`action`,t?`${e.name} uses a special!`:`${e.name} attacks.`,{actor:e.id,target:n.id,special:t?e.special:void 0});try{C(e,n,t)}finally{if(e.side===`crew`&&e.hp>0)for(let t of r.skills??[])e.actions%Sr[t.id].every===0&&ee(e,t.id,t.level)}}}function C(e,t,n){if(e.special===`opening_crit`&&!e.openedCrit)e.openedCrit=!0,v(e,t,1,`opening_crit`,!0);else if(!n)v(e,t),e.side===`crew`&&a(r.doubleStrike)&&v(e,h(e)??t,1,`double_strike_card`);else switch(e.special){case`double_strike`:v(e,t,1,`double_strike`),v(e,h(e)??t,1,`double_strike`);break;case`shield_self`:e.shield+=Math.round(e.maxHp*.2),f(`shield`,`${e.name} braces behind a shield.`,{actor:e.id,target:e.id,amount:Math.round(e.maxHp*.2),special:`shield_self`}),v(e,t);break;case`aoe_magic`:for(let t of m(e))v(e,t,.6,`aoe_magic`);break;case`heal_ally`:{let n=p(e.side).reduce((e,t)=>t.hp/t.maxHp<e.hp/e.maxHp?t:e);n.hp<n.maxHp?te(e,n,e.stats.mag*2.2,`heal_ally`):v(e,t);break}case`weaken`:v(e,t,1,`weaken`),t.hp>0&&(t.weakened=3,f(`status`,`${t.name} feels less motivated (attack down).`,{actor:e.id,target:t.id,special:`weaken`}));break;case`poison`:v(e,t,1,`poison`),t.hp>0&&(t.poison={ticks:3,damage:Math.max(1,Math.round(e.stats.atk*.25)),from:e.id});break;case`pierce`:v(e,t,1,`pierce`,!1,50);break;case`rage`:v(e,t,1.8,`rage`);break;case`haste_party`:{let t=Math.max(1,p(e.side).filter(e=>e.special===`haste_party`).length);for(let n of p(e.side))n!==e&&(n.gauge+=Math.round(300/t))}f(`status`,`${e.name} plays a power ballad. The party speeds up!`,{actor:e.id,special:`haste_party`});break;case`self_heal`:te(e,e,e.maxHp*.2,`self_heal`),v(e,t);break;default:v(e,t)}}let re=0;for(;p(`crew`).length&&p(`enemy`).length&&re<w.maxActions;){let e=o.filter(e=>e.hp>0),t=e[0],n=1/0;for(let r of e){let e=Math.max(0,1e3-r.gauge)/Math.max(1,r.stats.spd);e<n-1e-9&&(n=e,t=r)}for(let t of e)t.gauge+=n*Math.max(1,t.stats.spd);t.gauge-=1e3,ne(t),re+=1}let ie=p(`crew`).length>0,ae=p(`enemy`).length>0,oe=ie&&ae,se=ie&&!ae?`crew`:`enemy`;return f(`end`,oe?`Overtime! Your exhausted crew clocks out and the adventurers push through.`:se===`crew`?`Shift saved! The adventurers are out.`:`Your crew has been cleared out.`),{units:o.map(e=>({id:e.id,side:e.side,name:e.name,kind:e.kind,maxHp:e.maxHp,boss:e.boss,slot:e.slot,...e.look?{look:e.look}:{}})),events:s,winner:se,retreat:oe,actions:re,crewHp:Object.fromEntries(o.filter(e=>e.side===`crew`).map(e=>[e.id,e.hp])),kills:u,revivesUsed:l,bonusGold:d,finalHp:Object.fromEntries(o.map(e=>[e.id,e.hp]))}}function ei(e,t){return e<=1?0:Math.round(w.attributeBase*w.attributeGrowth**(e-2)*w.rankCostStep**(t-1))}var ti=e=>10*e;function ni(e,t){return f.every(n=>e[n]>=ti(t))}var ri=e=>Math.ceil(w.soulBase*w.soulGrowth**(e-1));function ii(e,t){return Math.round(w.gearBase*w.gearGrowth**(Math.min(e,100)-1)*oe[t])}var ai=e=>e<w.freeHires?0:Math.round(w.hireBase*w.hireGrowth**(e-w.freeHires));function oi(e,t,n){let r={};for(let[i,a]of Object.entries(ge[e])){let e=ue.has(i)?w.gearPointGrowth:w.gearLevelGrowth;r[i]=a*ae[t]*(1+e*(n-1))}return r}function si(e,t){let n=(t,n)=>{e[t]=e[t]*(1+n/100)};switch(t){case`ATK_UP`:n(`atk`,10);break;case`DEF_UP`:n(`def`,15);break;case`HP_UP`:n(`hp`,15);break;case`SPD_UP`:n(`spd`,10);break;case`CRIT_UP`:e.crit+=8;break;case`DODGE_UP`:e.dodge+=6;break;case`MAG_UP`:n(`mag`,15);break;case`RES_UP`:n(`res`,15);break;case`ATK_DOWN_HP_UP`:n(`atk`,-10),n(`hp`,20);break;case`SPD_DOWN_DEF_UP`:n(`spd`,-10),n(`def`,15);break;case`GLASS_CANNON`:n(`atk`,20),n(`hp`,-20);break;case`LUCKY`:e.crit+=5,e.dodge+=5}}var ci=new Set([`hp`,`atk`,`def`,`mag`,`res`]);function li(e){let t={atk:0,critdmg:0,hp:0,def:0,spd:0,dodge:0,crit:0,goldfind:0,mag:0,res:0};for(let n of f)for(let[r,i]of Object.entries(ce[n]))(ue.has(r)||r===`goldfind`)&&(t[r]+=i*e.attributes[n]);for(let[n,r]of Object.entries(e.soulLevels))t[n]+=le[n]*r;return t}function ui(e){let t={atk:1,critdmg:1,hp:1,def:1,spd:1,dodge:1,crit:1,goldfind:1,mag:1,res:1};for(let n of f)for(let[r,i]of Object.entries(ce[n]))!ue.has(r)&&r!==`goldfind`&&(t[r]*=(1+i/100)**e.attributes[n]);return t}function di(e,t){let n=pe[t.type].base,r=(1+w.monsterLevelGrowth)**(t.level-1),i={};for(let n of h){let r=t.gear[n],a=r?e.inventory.find(e=>e.uid===r):void 0;if(a)for(let[e,t]of Object.entries(oi(Tn(a.defId,n).statProfile,a.rarity,a.level)))i[e]=(i[e]??0)+t}let a=li(e),o=ui(e),s=w.rankStatMult**(e.rank-1),c={goldfind:i.goldfind??0};for(let e of d)c[e]=ue.has(e)?n[e]+(i[e]??0)+a[e]:((e===`spd`?n[e]:n[e]*r)+(i[e]??0))*o[e]*(1+a[e]/100)*(ci.has(e)?s:1);t.personality&&si(c,A.adventurers.personalities.find(e=>e.id===t.personality)?.statEffect),c.crit=Math.min(de.crit,c.crit),c.dodge=Math.min(de.dodge,c.dodge);for(let e of d)c[e]=Math.round(c[e]*10)/10;return c}var fi=new Set([`hp`,`atk`,`def`,`mag`,`res`]);function pi(e,t,n,r,i=1){let a=Object.fromEntries(d.map(e=>[e,0]));for(let e of n)e.type===`stat_pct`&&e.stat&&(a[e.stat]+=e.value);return t.flatMap((t,n)=>{let o=e.monsters.find(e=>e.uid===t);if(!o)return[];let s=di(e,o),c={...s};for(let e of d)c[e]=e===`crit`||e===`dodge`||e===`critdmg`?s[e]+a[e]:s[e]*(1+a[e]/100),fi.has(e)&&(c[e]*=i);c.crit=Math.min(100,c.crit),c.dodge=Math.min(60,c.dodge);let l=pe[o.type],u=Math.round(c.hp),f=r[t]===void 0?u:Math.min(u,r[t]);return f<=0?[]:[{id:t,side:`crew`,name:o.name??En(o.type).name,kind:o.type,slot:n,role:l.role,attack:l.attack,special:l.special,taunt:l.taunt,stats:c,hp:f,...o.look?{look:o.look}:{}}]}).map((e,t)=>({...e,slot:t}))}var mi={knight:`knight_a_01.knight_a_02.knight_a_03.knight_a_04.knight_a_05.knight_a_06.knight_a_07.knight_a_08.knight_a_09.knight_a_10.knight_a_11.knight_a_12.knight_b_01.knight_b_02.knight_b_03.knight_b_04.knight_b_05.knight_b_06.knight_b_07.knight_b_08.knight_b_09.knight_b_10.knight_b_11.knight_b_12.special_a_01.special_a_08.special_b_04.special_b_10.special_b_12`.split(`.`),mage:`mage_a_01.mage_a_02.mage_a_03.mage_a_04.mage_a_05.mage_a_06.mage_a_07.mage_a_08.mage_a_09.mage_a_10.mage_a_11.mage_a_12.mage_b_01.mage_b_02.mage_b_03.mage_b_04.mage_b_05.mage_b_06.mage_b_07.mage_b_08.mage_b_09.mage_b_10.mage_b_11.mage_b_12.special_a_02.special_a_09.special_a_12.special_b_02.special_b_09`.split(`.`),cleric:`cleric_a_01.cleric_a_02.cleric_a_03.cleric_a_04.cleric_a_05.cleric_a_06.cleric_a_07.cleric_a_08.cleric_a_09.cleric_a_10.cleric_a_11.cleric_a_12.cleric_b_01.cleric_b_02.cleric_b_03.cleric_b_04.cleric_b_05.cleric_b_06.cleric_b_07.cleric_b_08.cleric_b_09.cleric_b_10.cleric_b_11.cleric_b_12.special_a_07.special_b_07`.split(`.`),rogue:`rogue_a_01.rogue_a_02.rogue_a_03.rogue_a_04.rogue_a_05.rogue_a_06.rogue_a_07.rogue_a_08.rogue_a_09.rogue_a_10.rogue_a_11.rogue_a_12.rogue_b_01.rogue_b_02.rogue_b_03.rogue_b_04.rogue_b_05.rogue_b_06.rogue_b_07.rogue_b_08.rogue_b_09.rogue_b_10.rogue_b_11.rogue_b_12.special_a_03.special_b_11`.split(`.`),ranger:`ranger_a_01.ranger_a_02.ranger_a_03.ranger_a_04.ranger_a_05.ranger_a_06.ranger_a_07.ranger_a_08.ranger_a_09.ranger_a_10.ranger_a_11.ranger_a_12.ranger_b_01.ranger_b_02.ranger_b_03.ranger_b_04.ranger_b_05.ranger_b_06.ranger_b_07.ranger_b_08.ranger_b_09.ranger_b_10.ranger_b_11.ranger_b_12.special_a_05.special_a_11.special_b_01.special_b_06`.split(`.`),barbarian:`barbarian_a_01.barbarian_a_02.barbarian_a_03.barbarian_a_04.barbarian_a_05.barbarian_a_06.barbarian_a_07.barbarian_a_08.barbarian_a_09.barbarian_a_10.barbarian_a_11.barbarian_a_12.barbarian_b_01.barbarian_b_02.barbarian_b_03.barbarian_b_04.barbarian_b_05.barbarian_b_06.barbarian_b_07.barbarian_b_08.barbarian_b_09.barbarian_b_10.barbarian_b_11.barbarian_b_12.special_a_04.special_a_10.special_b_03.special_b_08`.split(`.`),bard:`bard_a_01.bard_a_02.bard_a_03.bard_a_04.bard_a_05.bard_a_06.bard_a_07.bard_a_08.bard_a_09.bard_a_10.bard_a_11.bard_a_12.bard_b_01.bard_b_02.bard_b_03.bard_b_04.bard_b_05.bard_b_06.bard_b_07.bard_b_08.bard_b_09.bard_b_10.bard_b_11.bard_b_12.special_a_06.special_b_05`.split(`.`),paladin:[`paladin_a_01`,`paladin_a_02`,`paladin_a_03`,`paladin_a_04`,`paladin_a_05`,`paladin_a_06`,`paladin_a_07`,`paladin_a_08`,`paladin_a_09`,`paladin_a_10`,`paladin_a_11`,`paladin_a_12`,`paladin_b_01`,`paladin_b_02`,`paladin_b_03`,`paladin_b_04`,`paladin_b_05`,`paladin_b_06`,`paladin_b_07`,`paladin_b_08`,`paladin_b_09`,`paladin_b_10`,`paladin_b_11`,`paladin_b_12`]},hi=Object.fromEntries(v.map(e=>[e,[...mi[e]??[]]])),gi=new Map;for(let e of v)for(let t of hi[e])gi.set(t,e);function _i(e,t){let n=hi[e]??[];if(n.length===0)return e;let r=Math.floor(be(t,`appearance`).nextFloat()*n.length);return n[Math.min(r,n.length-1)]}var vi=[`hp`,`atk`,`def`,`mag`,`res`],yi={tank:0,bruiser:1,caster:2,support:3};function bi(e){let t=be(`v05-drop-pool`,Ce(e)),n=[];for(let e of h){let r=A.gear.filter(t=>t.slot===e).map(e=>e.id);for(let e=r.length-1;e>0;e--){let n=Math.floor(t.nextFloat()*(e+1));[r[e],r[n]]=[r[n],r[e]]}r.slice(0,20).forEach((e,t)=>n.push({id:e,weight:t<8?3:1}))}return n.length?n:A.gear.map(e=>({id:e.id,weight:1}))}function xi(e,t){let n=e.nextFloat()*t.reduce((e,t)=>e+t.weight,0);for(let e of t)if((n-=e.weight)<0)return e.id;return t[t.length-1].id}function Si(e,t,n){let r=_r.parties.story.filter(t=>t.dungeon===e);if(!r.length)return null;if(t===1)return r.find(e=>e.slot===`first`)??null;if(t===n)return r.find(e=>e.slot===`champion`)??null;let i=r.filter(e=>e.slot===`mid`);for(let e=0;e<i.length;e++)if(Math.min(n-1,Math.max(2,Math.round((e+1)*n/(i.length+1))))===t)return i[e];return null}function Ci(e,t,n){let r=1+.35*(t-1)+(n?1.5:0),i=m.map(e=>se[e]*(e===`common`?1:r)),a=e.nextFloat()*i.reduce((e,t)=>e+t,0);for(let e=0;e<i.length;e++)if((a-=i[e])<0)return m[e];return`common`}function wi(e,t,n,r,i=!1){let a=be(e,`v05-party:${t}:${n}:${i?`r`:`s`}`),o=e=>e[Math.floor(a.nextFloat()*e.length)],s=i?null:Si(t,n,r),c=!i&&n===r,{personalities:l,firstNames:u,classes:d,champions:f}=A.adventurers,p,m;if(s)p=s.members.map(e=>({...e,key:`story:${t}:${s.name}:${e.name}`})),m={name:s.name,goal:s.goal,intro:s.intro,midLine:s.midLine,heroesWin:s.heroesWin,heroesLose:s.heroesLose,story:s.slot,champion:c};else{let e=o(_r.parties.who),n=o(_r.parties.why),r=c?f[(t-1)%f.length]:void 0;p=(r?[r.classId,...e.classes.slice(0,2)]:[...e.classes]).map((e,t)=>{let n=o(l),i=o(d.find(t=>t.id===e)?.titles??[``]);return{name:t===0&&r?r.name:`${i} ${o(u)}`.trim(),classId:e,personalityId:n.id,line:o(n.barks.enter),key:t===0&&r?`champion:${r.name}`:void 0}}),m={name:r?`${r.name}’s Elite`:e.text,goal:`${e.text} ${n}`,intro:r?.intro??`${e.text} ${n}`,midLine:`Is it just me, or are these rooms getting meaner?`,heroesWin:`Thanks for the loot! Five stars, would raid again.`,heroesLose:r?.defeat??`We demand a refund…`,story:null,champion:c}}let h=Math.max(1,Math.min(4,p.length)),g=t===1&&n===1&&!i?T.tutorialMult:1,_=D(t,n)*(c?T.championMult:1)*g,y=_*T.heroHpMult*T.sizeMult[h],b=_*Math.sqrt(T.sizeMult[h]),x=we(t,n,c),ee=p.slice(0,4).map((r,o)=>{let s=v.includes(r.classId)?r.classId:`knight`,u=he[s],d=l.find(e=>e.id===r.personalityId)??l[0],f={...u.base};for(let e of vi)f[e]*=e===`atk`||e===`mag`?b:y;f.spd*=Math.min(2,1+.04*(t-1)),si(f,d?.statEffect);let p=[],m=c?2:1,g=bi(t);for(let e=0;e<m;e++){let e=Tn(xi(a,g));p.push({defId:e.id,rarity:Ci(a,t,c),level:Math.max(1,Math.round(Ee(t,n)/2))})}for(let e of p)for(let[t,n]of Object.entries(oi(Tn(e.defId).statProfile,e.rarity,e.level)))t in f&&(f[t]+=n??0);for(let e of Object.keys(f))f[e]=Math.round(f[e]*10)/10;let _=Math.max(1,Math.round(f.hp));return{id:`h:${o}`,name:r.name,classId:s,personality:d?.id??``,look:_i(s,r.key??`${e}:${t}:${n}:${i?`r`:`s`}:${o}:${r.name}`),level:Ee(t,n),stats:f,maxHp:_,hp:_,gear:p,gold:Math.round(x*T.heroGoldPct/100/h),pending:[],line:r.line}});return ee.sort((e,t)=>yi[he[e.classId].role]-yi[he[t.classId].role]),{info:m,heroes:ee.map((e,t)=>({...e,id:`h:${t}`})),pot:x}}var Ti=e=>wr[e],P=e=>{throw Error(e)},Ei=(e,t)=>e.gold<t?P(`Not enough gold (${t} needed).`):{...e,gold:e.gold-t};function ea(e,t){let n=e.attributes[t]+1;return n>ti(e.rank)&&P(`At the rank cap. File for promotion to raise it.`),{...Ei(e,ei(n,e.rank)),attributes:{...e.attributes,[t]:n}}}function ta(e){return e.rank>=12&&P(`Already at the top of the ladder.`),ni(e.attributes,e.rank)||P(`Every core attribute must reach the rank cap first.`),e.counters.raidsWon<ft(e.rank)&&P(`Performance review: win ${ft(e.rank)} raids first (${e.counters.raidsWon} so far).`),{...e,rank:e.rank+1,counters:{...e.counters,promotions:e.counters.promotions+1}}}function na(e){return e===`crit`?Math.ceil(de.crit/le.crit):e===`dodge`?Math.ceil(de.dodge/le.dodge):null}function ra(e,t){e.rank<_e.soulTuning&&P(`Souls fine-tuning opens at rank ${_e.soulTuning}.`);let n=na(t);n!==null&&e.soulLevels[t]>=n&&P(`That stat is already at its cap.`);let r=ri(e.soulLevels[t]+1);return e.souls<r&&P(`Not enough souls (${r} needed).`),{...e,souls:e.souls-r,soulLevels:{...e.soulLevels,[t]:e.soulLevels[t]+1}}}function ia(e,t=e.tavern.refresh){let n=be(e.seed,`v04-tavern:${t}`),r=_.filter(t=>pe[t].unlockRank<=e.rank);return[0,1,2].map(()=>r[Math.floor(n.nextFloat()*r.length)])}function aa(e){let t=e.tavern.offers;return e.tavern.candidates.map((n,r)=>t?.[r]??lr(n,`${e.seed}:tavern:${e.tavern.refresh}:${r}`))}function oa(e,t=e.tavern.refresh+1){let n=ia(e,t);return{candidates:n,refresh:t,offers:n.map((n,r)=>lr(n,`${e.seed}:tavern:${t}:${r}`))}}function sa(e,t){let n=e.tavern.candidates[t];n||P(`No candidate in that spot.`);let r=Ei(e,ai(e.monsters.length)),i=`m:${e.nextUid}`,a=aa(e)[t],o=[...e.monsters,{uid:i,type:n,level:1,xp:0,gear:{},...a}],s=be(e.seed,`v04-hire:${e.nextUid}`),c=_.filter(t=>pe[t].unlockRank<=e.rank),l=e.tavern.candidates.map((e,n)=>n===t?c[Math.floor(s.nextFloat()*c.length)]:e),u=aa(e).map((n,r)=>r===t?lr(l[r],`${e.seed}:hire:${e.nextUid}`):n);return nn({...r,monsters:o,nextUid:e.nextUid+1,tavern:{...e.tavern,candidates:l,offers:u}},i)}var ca=e=>Math.round(20*1.15**(e-1));function la(e,t,n){let r=ve(e.rank);return{...e,monsters:e.monsters.map(e=>{if(!t.includes(e.uid))return e;let{level:i,xp:a}=e;for(a+=n;i<r&&a>=ca(i);)a-=ca(i),i+=1;return{...e,level:i,xp:i>=r?0:a}})}}var ua=e=>Math.round(8*ae[e.rarity]**1.6*(1+.05*(e.level-1))),da=(e,t)=>e.monsters.find(e=>Object.values(e.gear).includes(t)),fa=(e,t)=>({...e,inventory:e.inventory.filter(e=>!t.includes(e.uid)),monsters:e.monsters.map(e=>({...e,gear:Object.fromEntries(Object.entries(e.gear).filter(([,e])=>!t.includes(e)))}))});function pa(e,t,n){let r=e.inventory.find(e=>e.uid===n)??P(`No such item.`);e.monsters.some(e=>e.uid===t)||P(`No such monster.`);let i=Tn(r.defId).slot;return{...e,monsters:e.monsters.map(e=>{let r=Object.fromEntries(Object.entries(e.gear).filter(([,e])=>e!==n));return e.uid===t?{...e,gear:{...r,[i]:n}}:{...e,gear:r}})}}function ma(e,t,n){return{...e,monsters:e.monsters.map(e=>{if(e.uid!==t)return e;let r={...e.gear};return delete r[n],{...e,gear:r}})}}var ha=e=>{e.rank<_e.blacksmith&&P(`The Blacksmith opens at rank ${_e.blacksmith} (Manager).`)};function ga(e,t){ha(e);let n=e.inventory.find(e=>e.uid===t)??P(`No such item.`);n.level>=100&&P(`Already at level 100.`);let r=Ei(e,ii(n.level,n.rarity));return{...r,inventory:r.inventory.map(e=>e.uid===t?{...e,level:e.level+1}:e)}}function _a(e,t){let n=e.inventory.find(e=>e.uid===t);return n?e.inventory.filter(r=>r.uid!==t&&r.defId===n.defId&&r.rarity===n.rarity&&!r.locked&&!da(e,r.uid)).sort((e,t)=>e.level-t.level).slice(0,2):[]}function va(e,t){ha(e);let n=e.inventory.find(e=>e.uid===t)??P(`No such item.`),r=m.indexOf(n.rarity);r===m.length-1&&P(`Absurd is as absurd as it gets.`);let i=m[r+1];i===`absurd`&&e.rank<_e.absurdMerge&&P(`Absurd merges unlock at rank ${_e.absurdMerge}.`);let a=_a(e,t);a.length<2&&P(`Merging needs three copies of the same item and rarity that are unlocked and not worn by another monster.`);let o=Math.max(n.level,...a.map(e=>e.level)),s=fa(e,a.map(e=>e.uid));return{...s,inventory:s.inventory.map(e=>e.uid===t?{...e,rarity:i,level:o}:e)}}var ya=(e,t)=>({...e,inventory:e.inventory.map(e=>e.uid===t?{...e,locked:!e.locked}:e)}),ba=e=>{throw Error(e)},xa=`skill:`,Sa=(e,t)=>({...e,dungeons:e.dungeons.map(e=>e.n===t.n?t:e)}),Ca=(e,t)=>{let n=e.raid??ba(`No raid in progress.`);return t&&n.stage!==t&&ba(`The raid is not waiting for that (${n.stage}).`),n},wa=(e,t)=>({...e,log:[...e.log,t].slice(-8)}),Ta=e=>e.heroes.filter(e=>e.hp>0),Ea=(e,t)=>t[Math.floor(e.nextFloat()*t.length)];function eo(e,t){e.raid&&ba(`A raid is already in progress.`);let n=k(e,t);_t(n).some(t=>e.monsters.some(e=>e.uid===t))||ba(`Nobody is stationed in this dungeon yet. Assign monsters on its Stations screen first.`);let r=xe(t),i=n.cleared,a=i?Math.max(1,Math.ceil(r*T.replayDifficulty)):Math.min(r,n.raidsWon+1),o=`${e.seed}:raid:${e.counters.raids}`,{info:s,heroes:c,pot:l}=wi(i?o:`${e.seed}:d${t}`,t,a,r,i),u={seed:o,dungeon:t,raidNo:a,replay:i,info:s,heroes:c,pos:0,turn:0,laps:0,gatesDone:0,netted:!1,stage:`roll`,battle:null,context:null,offer:null,build:null,memo:null,cardIds:[],cards:[],skills:{},monsterHp:{},fought:[],revivesLeft:0,pot:l,sack:0,buffs:{attack:0,defence:0,speed:0,luck:0},fortify:{},log:[{turn:0,roll:null,tile:0,kind:`start`,text:s.intro}],paid:0};return{...e,raid:u,lastOutcome:null,counters:{...e.counters,raids:e.counters.raids+1}}}var to=e=>1+Math.floor(be(e.seed,`v05-roll:${e.turn+1}`).nextFloat()*6);function no(e){let t=T.lapPower*e.laps;return e.heroes.flatMap((n,r)=>{if(n.hp<=0)return[];let i=he[n.classId],a={...n.stats};return a.atk*=1+t+e.buffs.attack/100,a.mag*=1+t+e.buffs.attack/100,a.def*=1+t+e.buffs.defence/100,a.res*=1+t+e.buffs.defence/100,a.spd*=1+e.buffs.speed/100,a.crit+=e.buffs.luck/2,a.dodge=Math.min(60,a.dodge+e.buffs.luck/2),a.hp=n.maxHp,[{id:n.id,side:`enemy`,name:n.name,kind:n.classId,slot:r,role:i.role,attack:i.attack,special:i.special,taunt:i.taunt,targetsBack:i.targetsBack,stats:a,hp:n.hp,boss:e.info.champion&&r===0,personality:n.personality,statuses:n.pending,resist:Ti(n.classId),look:n.look}]}).map((e,t)=>({...e,slot:t}))}function ro(e){let t=t=>e.cards.filter(e=>e.type===t).reduce((e,t)=>e+t.value,0),n=e.cards.filter(e=>e.type===`revive_once`).reduce((e,t)=>Math.max(e,t.value),0);return{lifesteal:t(`lifesteal`),thorns:t(`thorns`),doubleStrike:t(`double_strike_chance`),shieldStart:t(`shield_start`),executeBelow:e.cards.filter(e=>e.type===`execute_below`).reduce((e,t)=>Math.max(e,t.value),0),reviveCharges:e.revivesLeft,reviveHpPct:n||w.reviveHpPct,skills:Object.entries(e.skills).map(([e,t])=>({id:e,level:t}))}}function io(e,t,n){let r=k(e,t.dungeon),i=n.kind===`room`?r.tiles[n.tile]:void 0,a=n.kind===`boss`?1+(t.fortify[n.gate]??0)/100:1+T.roomLevelBonusPct*((i?.level??1)-1)/100,o=pi(e,function(e,t){return t.kind===`boss`?e.bosses[t.gate]:e.rooms[String(t.tile)]??[]}(r,n),t.cards,t.monsterHp,a);if(!o.length)return null;let s=Er({crew:o,enemies:no(t),seed:`${t.seed}:b:${t.turn}:${t.gatesDone}`,mods:ro(t)});return{...t,stage:`battle`,battle:s,context:n}}function ao(e){let t=Ca(e,`battle`),n=t.battle??ba(`No battle to resolve.`),r=t.heroes.filter(e=>e.hp>0&&(n.finalHp[e.id]??e.hp)<=0),i=t.heroes.map(e=>n.finalHp[e.id]===void 0?e:{...e,hp:n.finalHp[e.id],pending:[],...n.finalHp[e.id]<=0?{gear:[]}:{}}),a={...t.monsterHp},o=n.units.filter(e=>e.side===`crew`).map(e=>e.id);for(let e of o)a[e]=n.finalHp[e]??0;let s=t.cards.filter(e=>e.type===`heal_after_wave`).reduce((e,t)=>e+t.value,0);if(s>0)for(let e of n.units.filter(e=>e.side===`crew`))(a[e.id]??0)>0&&(a[e.id]=Math.min(e.maxHp,Math.round(a[e.id]+e.maxHp*s/100)));let c=[...new Set([...t.fought,...o])],l={...t,heroes:i,monsterHp:a,fought:c,dropped:[...t.dropped??[],...r.flatMap(e=>e.gear)],battle:null,revivesLeft:Math.max(0,t.revivesLeft-n.revivesUsed),stage:`roll`},u=n.kills,d={...e,counters:{...e.counters,kills:e.counters.kills+u}};if(!Ta(l).length)return yo({...d,raid:l},!0);let f=t.context;return l={...l,context:null},f.kind===`boss`?f.gate===`final`?yo({...d,raid:l},!1):(l=wa({...l,gatesDone:l.gatesDone+1},{turn:t.turn,roll:null,tile:t.pos,kind:`boss`,gate:f.gate,text:f.gate===`mid`?t.info.midLine:`The party fights its way past the boss.`}),{...d,raid:{...l,stage:`pick`,offer:lo(l)}}):{...d,raid:l}}function oo(e){let t=Ca(e,`roll`),n=k(e,t.dungeon),r=t.turn+1,i={...t,turn:r},a=function(e,t,n){let r=ht(e);return t<3&&n>=r[t]?[`mini`,`mid`,`final`][t]:null}(n,i.gatesDone,r);if(a){let t=io(e,i,{kind:`boss`,gate:a}),n=_r.board.bosses[a];return t?{...e,raid:wa(t,{turn:r,roll:null,tile:i.pos,kind:`boss`,gate:a,text:`The boss alarm rings! The party is pulled into ${n}.`})}:a===`final`?yo({...e,raid:wa(i,{turn:r,roll:null,tile:i.pos,kind:`boss`,gate:a,text:`${n} is empty. The heroes walk right in.`})},!1):{...e,raid:wa({...i,gatesDone:i.gatesDone+1},{turn:r,roll:null,tile:i.pos,kind:`boss`,gate:a,text:`${n} is unstaffed. The party strolls past.`})}}if(i.netted)return{...e,raid:wa({...i,netted:!1},{turn:r,roll:null,tile:i.pos,kind:`net`,text:`The party is still untangling itself from the net.`})};let o=to(t),s=n.tiles.length,c=i.pos+o,l=e,u=``,d=0;return c>=s&&(d=Math.round(Te(i.dungeon)*(1+_o(e,n)/100)),l={...l,gold:l.gold+d,counters:{...l.counters,laps:l.counters.laps+1}},i={...i,laps:i.laps+1,paid:i.paid+d},u=`${Ea(be(i.seed,`lap:${r}`),_r.heroEvents.lap)} (+${d} ticket gold) `),i={...i,pos:c%s},so(l,i,o,u,d)}function so(e,t,n,r,i){let a=k(e,t.dungeon),o=a.tiles[t.pos],s=be(t.seed,`v05-land:${t.turn}`),c=(e,a={})=>({turn:t.turn,roll:n,tile:t.pos,kind:o.kind,text:r+e,lap:!!r,gold:i||void 0,...a}),l=t;switch(o.kind){case`minion_room`:{let t=io(e,l,{kind:`room`,tile:l.pos});return t?{...e,raid:wa(t,c(`Your minions spring out of the room!`))}:{...e,raid:wa(l,c(`An empty minion room. Nobody was on shift.`))}}case`trap`:{let n=o.trap??`spikes`,r=at(n,o.level),i=it[n].status,a=50+3*o.level;l={...l,heroes:l.heroes.map(e=>{if(e.hp<=0)return e;let t=Math.max(0,e.hp-Math.max(1,Math.round(e.maxHp*r/100))),n=i&&(i!==`freeze`||s.nextFloat()*100<a);return{...e,hp:t,pending:n&&!e.pending.includes(i)?[...e.pending,i]:e.pending}}),netted:n===`net`||l.netted};let u=t.heroes.filter((e,t)=>e.hp>0&&l.heroes[t].hp<=0);u.length&&(l={...l,heroes:l.heroes.map(e=>u.some(t=>t.id===e.id)?{...e,gear:[]}:e),dropped:[...l.dropped??[],...u.flatMap(e=>e.gear)]});let d=`${xr(n).name} (lv ${o.level})! ${xr(n).description}`;return Ta(l).length?{...e,raid:wa(l,c(d))}:yo({...e,raid:wa(l,c(d))},!0)}case`vault`:{let t=Math.round(l.pot*T.vaultGrabPct/100);return l={...l,pot:l.pot-t,sack:l.sack+t,heroes:co(l.heroes,T.vaultHealPct,!1)},{...e,raid:wa(l,c(`${Ea(s,_r.heroEvents.vault)} They stuff ${t} gold into their loot sack.`))}}case`campfire`:return l={...l,heroes:co(l.heroes,T.campfireHealPct,!0)},{...e,raid:wa(l,c(Ea(s,_r.heroEvents.campfire)))};case`shrine`:{let t=Ea(s,_r.heroEvents.shrines);return l={...l,buffs:{...l.buffs,[t.id]:l.buffs[t.id]+T.shrineBuffPct}},{...e,raid:wa(l,c(`${t.name}: ${t.line}`))}}case`build`:{let t=mo(a,l);return t.length?{...e,raid:wa({...l,stage:`build`,build:t},c(`Build site! Pick an upgrade for your dungeon.`))}:{...e,raid:wa(l,c(`The build site is already fully kitted out.`))}}case`card_shrine`:return{...e,raid:wa({...l,stage:`pick`,offer:lo(l)},c(`Card shrine! Your monsters learn a new trick.`))};case`memo`:{let t=Ea(s,_r.memos);return{...e,raid:wa({...l,stage:`memo`,memo:t.id},c(`Memo: ${t.title}`))}}case`start`:return{...e,raid:wa(l,c(`The party lands on the ticket booth and pays full price.`))};default:return{...e,raid:wa(l,c(`An empty corridor. The party walks on, nervously.`))}}}function co(e,t,n){let r=!n;return e.map(e=>e.hp>0?{...e,hp:Math.min(e.maxHp,e.hp+Math.round(e.maxHp*t/100))}:r?e:(r=!0,{...e,hp:Math.round(e.maxHp*T.campfireRevivePct/100)}))}function lo(e){let t=be(e.seed,`v05-offer:${e.turn}:${e.gatesDone}`),n=[];for(let r=0;n.length<3&&r<200;r++){if(t.nextFloat()<.55){let r=te.filter(t=>(e.skills[t]??0)<5&&!n.includes(xa+t));if(r.length){n.push(xa+Ea(t,r));continue}}let r=t.nextFloat()*100,i=r<5?`epic`:r<30?`rare`:`common`,a=A.cards.filter(e=>e.rarity===i&&!n.includes(e.id)),o=a.length?a:A.cards.filter(e=>!n.includes(e.id));o.length&&n.push(Ea(t,o).id)}return n}var uo=e=>e.startsWith(xa),fo=e=>e.slice(6);function po(e,t){let n=Ca(e,`pick`);if(n.offer?.includes(t)||ba(`That card is not on offer.`),uo(t)){let r=fo(t);return te.includes(r)||ba(`Unknown skill.`),{...e,raid:{...n,stage:`roll`,offer:null,skills:{...n.skills,[r]:Math.min(5,(n.skills[r]??0)+1)}}}}let r=A.cards.find(e=>e.id===t)??ba(`Unknown card.`);return{...e,raid:{...n,stage:`roll`,offer:null,cardIds:[...n.cardIds,t],cards:[...n.cards,r.effect],revivesLeft:n.revivesLeft+ +(r.effect.type===`revive_once`)}}}function mo(e,t){let n=be(t.seed,`v05-build:${t.turn}`),r=e.tiles.map((e,t)=>e.kind===`corridor`?t:-1).filter(e=>e>=0),i=e.tiles.map((e,t)=>e.kind===`minion_room`?t:-1).filter(e=>e>=0),a=e.tiles.map((e,t)=>e.kind===`trap`?t:-1).filter(e=>e>=0),o=[];r.length&&o.push({kind:`add_trap`,tile:Ea(n,r),trap:Ea(n,ee)}),i.length&&o.push({kind:`upgrade`,tile:Ea(n,i)}),a.length&&o.push({kind:`upgrade`,tile:Ea(n,a)});let s=[`mini`,`mid`,`final`][t.gatesDone];return s&&o.length<3&&o.push({kind:`fortify`,gate:s}),o.length<3&&i.length>1&&o.push({kind:`upgrade`,tile:Ea(n,i.filter(e=>!o.some(t=>t.kind===`upgrade`&&t.tile===e)))??i[0]}),o.slice(0,3)}function ho(e,t){let n=Ca(e,`build`),r=n.build?.[t]??ba(`No such build option.`),i=k(e,n.dungeon),a={...n,stage:`roll`,build:null};if(r.kind===`fortify`)return{...e,raid:{...a,fortify:{...n.fortify,[r.gate]:(n.fortify[r.gate]??0)+T.fortifyPct}}};let o=i.tiles.map((e,t)=>t===r.tile?r.kind===`add_trap`?e.kind===`corridor`?{kind:`trap`,trap:r.trap,level:1}:e:e.kind===`minion_room`||e.kind===`trap`?{...e,level:e.level+1}:e:e);return{...Sa(e,{...i,tiles:o}),raid:a}}function go(e,t){let n=Ca(e,`memo`),r=_r.memos.find(e=>e.id===n.memo)??_r.memos[0],i=r.choices[t]??ba(`No such choice.`),a=i.value,o={...n,stage:`roll`,memo:null},s=e;switch(i.effect){case`gold_gain`:{let e=Math.round(n.pot*a/100);s={...s,gold:s.gold+e},o={...o,paid:o.paid+e};break}case`gold_loss`:s={...s,gold:Math.max(0,s.gold-Math.round(n.pot*a/100))};break;case`party_heal`:o={...o,heroes:co(o.heroes,a,!1)};break;case`party_damage`:o={...o,heroes:o.heroes.map(e=>e.hp>0?{...e,hp:Math.max(1,e.hp-Math.round(e.maxHp*a/100))}:e)};break;case`party_buff`:o={...o,buffs:{...o.buffs,attack:o.buffs.attack+a}};break;case`monster_heal`:{let t={};for(let[n,r]of Object.entries(o.monsterHp)){let i=e.monsters.find(e=>e.uid===n);t[n]=r>0&&i?Math.max(r,Math.min(Math.round(di(e,i).hp),Math.round(r+di(e,i).hp*a/100))):r}o={...o,monsterHp:t};break}case`trap_upgrade`:{let e=k(s,n.dungeon),t=Math.min(3,a),r=e.tiles.map(e=>e.kind===`trap`&&t-->0?{...e,level:e.level+1}:e);s=Sa(s,{...e,tiles:r});break}case`card_draw`:o={...o,stage:`pick`,offer:lo({...o,turn:o.turn+1e3})};break;case`soul_gain`:s={...s,souls:s.souls+a}}return{...s,raid:wa(o,{turn:n.turn,roll:null,tile:n.pos,kind:`memo`,text:`${r.title}: ${i.label}.`})}}function _o(e,t){let n=new Set([...Object.values(t.rooms).flat(),...t.bosses.mini,...t.bosses.mid,...t.bosses.final]);return li(e).goldfind+e.monsters.filter(e=>n.has(e.uid)).reduce((t,n)=>t+di(e,n).goldfind,0)}var vo=(e,t)=>({common:1,uncommon:1.5,rare:2.2,epic:3.2,legendary:4.6,mythic:6.6,absurd:9.5})[e]*(1+.05*(t-1));function yo(e,t,n=!1){let r=Ca(e),i=k(e,r.dungeon),a=r.dungeon,o=e=>r.cards.filter(t=>t.type===e).reduce((e,t)=>e+t.value,0),s=Math.round(T.xpPerRaid*T.xpDungeonGrowth**(a-1)*(t?1:T.xpLossMult)*(r.info.champion?2:1)),c=la(e,r.fought.filter(t=>e.monsters.some(e=>e.uid===t)),s),l=0,u=0,d=0,f=null,p=[],m=t?r.heroes.length:r.heroes.filter(e=>e.hp<=0).length,h=new Set;for(let e of[...r.dropped??[],...t?r.heroes.flatMap(e=>e.gear):[]])p.push(e),h.add(`i:${c.nextUid}`),c={...c,inventory:[...c.inventory,{uid:`i:${c.nextUid}`,defId:e.defId,rarity:e.rarity,level:e.level}],nextUid:c.nextUid+1};if(u=Math.round(m*T.soulsPerHero*T.soulsDungeonGrowth**(a-1)*(t&&r.info.champion?3:1)*(1+o(`souls_pct`)/100)),t&&(u=Math.max(1,u)),c={...c,souls:c.souls+u},t){let t=r.heroes.reduce((e,t)=>e+t.gold,0);l=Math.round((r.pot+r.sack*(1+T.vaultInterestPct/100)+t)*(1+_o(e,i)/100)*(1+o(`gold_pct`)/100)),c={...c,gold:c.gold+l}}else{let e=r.heroes.filter(e=>e.hp<=0).length;l=Math.round(r.pot*T.consolationPct/100*e),c={...c,gold:c.gold+l}}if(!t&&!n){d=Math.min(Math.floor(c.gold*T.theftPct/100),r.pot*T.theftCapPots);let e=new Set(c.monsters.flatMap(e=>Object.values(e.gear))),t=c.inventory.filter(t=>!t.locked&&!e.has(t.uid)&&!h.has(t.uid)).sort((e,t)=>vo(t.rarity,t.level)-vo(e.rarity,e.level))[0];t&&(f={defId:t.defId,rarity:t.rarity,level:t.level}),c={...c,gold:c.gold-d,inventory:t?c.inventory.filter(e=>e.uid!==t.uid):c.inventory}}let g=xe(a),_=i.raidsWon+ +!!t,v=t&&!i.cleared&&_>=g;c=Sa(c,{...i,raidsWon:_,raidsLost:i.raidsLost+ +!t,cleared:i.cleared||v});let y=null;v&&!c.dungeons.some(e=>e.n===a+1)&&(c={...c,dungeons:[...c.dungeons,mt(c.seed,a+1,i.lastClaim)]},y=a+1);let b={dungeon:a,raidNo:r.raidNo,won:t,abandoned:n,partyName:r.info.name,line:t?r.info.heroesLose:r.info.heroesWin,gold:l,souls:u,xp:s,items:p,stolenGold:d,stolenItem:f,cleared:v,newDungeon:y};return{...c,raid:null,lastOutcome:b,counters:{...c.counters,raidsWon:c.counters.raidsWon+ +!!t,raidsLost:c.counters.raidsLost+ +!t},tavern:oa(c)}}var bo=e=>yo(e,!1,!0),xo=e=>({...e,lastOutcome:null}),So=`dungeon-architect:v04:company`,Co=`dungeon-architect-v04`,wo=e=>typeof e==`number`&&Number.isFinite(e)&&e>=0;function To(e){let t;try{t=JSON.parse(e)}catch{throw Error(`Save is not valid JSON.`)}let n=t;if(n?.format!==Co||!n.company||n.version!==1&&n.version!==2)throw Error(`Not a Dungeon Architect save.`);let r=n.company;if(typeof r.seed!=`string`||!wo(r.gold)||!wo(r.souls)||!Number.isInteger(r.rank)||r.rank<1||!Array.isArray(r.monsters)||!Array.isArray(r.inventory)||!r.attributes||!r.soulLevels)throw Error(`Save is missing company data.`);if(n.version===1)return Eo(r);if(!Array.isArray(r.dungeons)||!r.dungeons.length||!r.counters)throw Error(`Save is missing dungeon data.`);return es(r)}function Eo(e){let t=mt(e.seed,1),n=(e.lineup??[]).filter(t=>e.monsters.some(e=>e.uid===t)),r={version:2,seed:e.seed,gold:e.gold,souls:e.souls,rank:e.rank,attributes:e.attributes,soulLevels:e.soulLevels,monsters:e.monsters,inventory:e.inventory,tavern:e.tavern??{candidates:[`goblin_grunt`,`slime_intern`,`skeleton_clerk`],refresh:0},nextUid:e.nextUid??e.monsters.length+e.inventory.length+1,counters:{raids:e.counters?.shifts??0,raidsWon:0,raidsLost:0,kills:e.counters?.kills??0,promotions:e.counters?.promotions??0,laps:0},dungeons:[t],raid:null,lastOutcome:null};for(let t of[...n,...e.monsters.map(e=>e.uid).filter(e=>!n.includes(e))])r=nn(r,t);return es(r)}function es(e){let t=new Set(e.monsters.map(e=>e.uid)),n=new Set(e.inventory.map(e=>e.uid)),r=new Set,i=e=>(Array.isArray(e)?e:[]).filter(e=>typeof e==`string`&&t.has(e)&&!r.has(e)&&(r.add(e),!0)),a=e.dungeons.map(t=>{let n={...t,bosses:{mini:[],mid:[],final:[]},rooms:{}};for(let r of re)n.bosses[r]=i(t.bosses?.[r]).slice(0,yt(n,{kind:`boss`,gate:r},e.rank));return t.tiles.forEach((r,a)=>{if(r.kind!==`minion_room`)return;let o={kind:`room`,tile:a};n.rooms[String(a)]=i(t.rooms?.[String(a)]).slice(0,yt(n,o,e.rank))}),wo(n.lastClaim)||(n.lastClaim=0),n}),o=e.monsters.map(t=>({...t.name&&t.look&&t.personality!==void 0?{}:lr(t.type,`${e.seed}:${t.uid}`),...t,gear:Object.fromEntries(Object.entries(t.gear??{}).filter(([,e])=>e&&n.has(e)))})),s=e.raid;s&&!a.some(e=>e.n===s.dungeon)&&(s=null),s&&(s.stage===`battle`&&!s.battle&&(s={...s,stage:`roll`}),s.stage!==`pick`||s.offer?.length&&s.offer.every(e=>uo(e)?te.includes(fo(e)):A.cards.some(t=>t.id===e))||(s={...s,offer:lo(s)}),s.stage===`memo`&&!_r.memos.some(e=>e.id===s.memo)&&(s={...s,memo:_r.memos[0].id}),s.stage===`build`&&!s.build?.length&&(s={...s,stage:`roll`,build:null}));let c={...e.tavern,offers:aa(e)};return{...e,dungeons:a,monsters:o,raid:s,tavern:c,lastOutcome:e.lastOutcome??null}}function ts(e){let t;try{t=e.getItem(So)}catch(e){return{status:`error`,message:e.message}}if(t===null)return{status:`empty`};try{return{status:`ok`,company:To(t)}}catch(e){return{status:`error`,message:e.message}}}function ns(e,t){e.setItem(So,function(e){return JSON.stringify({format:Co,version:2,company:e})}(t))}var rs=new URL(`barbarian-C4eoi_fc.webp`,import.meta.url).href,is=new URL(`bard-DyXsKYnv.webp`,import.meta.url).href,as=new URL(`champion_archmage-DmOvW4JC.webp`,import.meta.url).href,os=new URL(`champion_bard-Clq6EEPN.webp`,import.meta.url).href,ss=new URL(`champion_paladin-CYjDBM1a.webp`,import.meta.url).href,cs=new URL(`cleric-Db6jl0PZ.webp`,import.meta.url).href,ls=new URL(`knight-CN7NktmR.webp`,import.meta.url).href,us=new URL(`mage-Duo8T0fi.webp`,import.meta.url).href,ds=new URL(`paladin-DTButjod.webp`,import.meta.url).href,fs=new URL(`ranger-BW5H-_0D.webp`,import.meta.url).href,ps=new URL(`rogue-BVHj_-1D.webp`,import.meta.url).href,ms=new URL(`battle_basement-_NxWadVl.webp`,import.meta.url).href,hs=new URL(`battle_crypt-ByFlGzjX.webp`,import.meta.url).href,gs=new URL(`battle_vault-DeXBh02J.webp`,import.meta.url).href,_s=new URL(`bg_blacksmith-inOQXM-A.webp`,import.meta.url).href,vs=new URL(`bg_company-C4R3zyJk.webp`,import.meta.url).href,ys=new URL(`bg_tavern-Gq9I54ml.webp`,import.meta.url).href,bs=new URL(`gear-armor-0-mbeLoD2N.webp`,import.meta.url).href,xs=new URL(`gear-armor-1-GTvXMjVf.webp`,import.meta.url).href,Ss=new URL(`gear-armor-10-CanJQrTA.webp`,import.meta.url).href,Cs=new URL(`gear-armor-11-C4tH1fsh.webp`,import.meta.url).href,ws=new URL(`gear-armor-12-CpRi-BJp.webp`,import.meta.url).href,Ts=new URL(`gear-armor-13-DI4b-p2M.webp`,import.meta.url).href,Es=new URL(`gear-armor-14-BCtmszp6.webp`,import.meta.url).href,ec=new URL(`gear-armor-15-Co9s_Z1A.webp`,import.meta.url).href,tc=new URL(`gear-armor-16-Dw95Rxwd.webp`,import.meta.url).href,nc=new URL(`gear-armor-17-DBB46DYX.webp`,import.meta.url).href,rc=new URL(`gear-armor-18-Csx_4L8M.webp`,import.meta.url).href,ic=new URL(`gear-armor-19-jJr0iYjU.webp`,import.meta.url).href,ac=new URL(`gear-armor-2-D8Zgv6Es.webp`,import.meta.url).href,oc=new URL(`gear-armor-3-B7mu_JIV.webp`,import.meta.url).href,sc=new URL(`gear-armor-4-CExnFxRP.webp`,import.meta.url).href,cc=new URL(`gear-armor-5-bfsuqwE8.webp`,import.meta.url).href,lc=new URL(`gear-armor-6-03IhmvaQ.webp`,import.meta.url).href,uc=new URL(`gear-armor-8-CAtGxv7t.webp`,import.meta.url).href,dc=new URL(`gear-armor-9-De3jDQs8.webp`,import.meta.url).href,fc=new URL(`gear-trinkets-0-DsXF0G-2.webp`,import.meta.url).href,pc=new URL(`gear-trinkets-1-WPo5i6Ru.webp`,import.meta.url).href,mc=new URL(`gear-trinkets-10-DixCctQ1.webp`,import.meta.url).href,hc=new URL(`gear-trinkets-11-C2B5KZj4.webp`,import.meta.url).href,gc=new URL(`gear-trinkets-12-ketTORJV.webp`,import.meta.url).href,_c=new URL(`gear-trinkets-14-Ce0qJ0QY.webp`,import.meta.url).href,vc=new URL(`gear-trinkets-15-D-bSjBRy.webp`,import.meta.url).href,yc=new URL(`gear-trinkets-16-B8a-SGPD.webp`,import.meta.url).href,bc=new URL(`gear-trinkets-17-B9UFnxe3.webp`,import.meta.url).href,xc=new URL(`gear-trinkets-18-Byc6VXed.webp`,import.meta.url).href,Sc=new URL(`gear-trinkets-19-CkFxV7eL.webp`,import.meta.url).href,Cc=new URL(`gear-trinkets-2-Dnn6oD-H.webp`,import.meta.url).href,wc=new URL(`gear-trinkets-3-BziRDbAa.webp`,import.meta.url).href,Tc=new URL(`gear-trinkets-4-C6UbXdwp.webp`,import.meta.url).href,Ec=new URL(`gear-trinkets-5-CgpZKyIP.webp`,import.meta.url).href,el=new URL(`gear-trinkets-6-OIebGSq5.webp`,import.meta.url).href,tl=new URL(`gear-trinkets-7-B31mie1B.webp`,import.meta.url).href,nl=new URL(`gear-trinkets-8-CGu4pKlB.webp`,import.meta.url).href,rl=new URL(`gear-trinkets-9-CIixLxZo.webp`,import.meta.url).href,il=new URL(`gear-weapons-0-eCzyitWS.webp`,import.meta.url).href,al=new URL(`gear-weapons-11-CTY-Zx6j.webp`,import.meta.url).href,ol=new URL(`gear-weapons-12-CzJ3TpL6.webp`,import.meta.url).href,sl=new URL(`gear-weapons-14-0pMtIQ1k.webp`,import.meta.url).href,cl=new URL(`gear-weapons-15-CAts5Mzs.webp`,import.meta.url).href,ll=new URL(`gear-weapons-16-Cfd1QbBE.webp`,import.meta.url).href,ul=new URL(`gear-weapons-19-B32OEmiH.webp`,import.meta.url).href,dl=new URL(`gear-weapons-4-zfu84_-G.webp`,import.meta.url).href,fl=new URL(`gear-weapons-5-IXFaU2aH.webp`,import.meta.url).href,pl=new URL(`gear-weapons-7-BhbcmCDM.webp`,import.meta.url).href,ml=new URL(`ranks-0-Cz4dKBl7.webp`,import.meta.url).href,hl=new URL(`ranks-1-CmMnz4u8.webp`,import.meta.url).href,gl=new URL(`ranks-10-m16oQ-LA.webp`,import.meta.url).href,_l=new URL(`ranks-11-ZJefavBg.webp`,import.meta.url).href,vl=new URL(`ranks-2-22mApSWf.webp`,import.meta.url).href,yl=new URL(`ranks-3-GVCnXatN.webp`,import.meta.url).href,bl=new URL(`ranks-4-qVwsML1r.webp`,import.meta.url).href,xl=new URL(`ranks-5-BcEIFPtQ.webp`,import.meta.url).href,Sl=new URL(`ranks-6-bCMD-mn_.webp`,import.meta.url).href,Cl=new URL(`ranks-7-B2RsYo6t.webp`,import.meta.url).href,wl=new URL(`ranks-8-P5tm4sLR.webp`,import.meta.url).href,Tl=new URL(`ranks-9-CriVSct0.webp`,import.meta.url).href,El=new URL(`ui-0-C8BGjKFk.webp`,import.meta.url).href,eu=new URL(`ui-1-CFNzuSO3.webp`,import.meta.url).href,tu=new URL(`ui-10-RGvhdZFx.webp`,import.meta.url).href,nu=new URL(`ui-11-BQ6xxBsi.webp`,import.meta.url).href,ru=new URL(`ui-12-DDtjoBvz.webp`,import.meta.url).href,iu=new URL(`ui-13-ChE4bDDd.webp`,import.meta.url).href,au=new URL(`ui-14-C1tgpc32.webp`,import.meta.url).href,ou=new URL(`ui-15-CHSNOpCk.webp`,import.meta.url).href,F=new URL(`ui-2-HBp-H86c.webp`,import.meta.url).href,I=new URL(`ui-4-BA7_m4yY.webp`,import.meta.url).href,su=new URL(`ui-5-CaPD_heM.webp`,import.meta.url).href,cu=new URL(`ui-6-B63O2SAw.webp`,import.meta.url).href,lu=new URL(`ui-7-BcVNrhrm.webp`,import.meta.url).href,uu=new URL(`ui-8-Cxj1XwMl.webp`,import.meta.url).href,du=new URL(`ui-9-DLP5ZtDi.webp`,import.meta.url).href,fu=new URL(`goblin_grunt-D99fchzt.webp`,import.meta.url).href,pu=new URL(`goblin_shaman-Cps0Ue7o.webp`,import.meta.url).href,mu=new URL(`imp_marketing-BtTOM9bg.webp`,import.meta.url).href,hu=new URL(`mimic_accountant-BGUL1f6V.webp`,import.meta.url).href,gu=new URL(`ogre_bouncer-DnoZZWoR.webp`,import.meta.url).href,_u=new URL(`skeleton_clerk-BWQpMqmO.webp`,import.meta.url).href,vu=new URL(`slime_intern-DWnVjyNe.webp`,import.meta.url).href,yu=new URL(`spider_hr-DwRbEIB5.webp`,import.meta.url).href,bu=new URL(`barbarian_2-Dm9SAyUD.webp`,import.meta.url).href,xu=new URL(`bard_2-C3TpF_Q9.webp`,import.meta.url).href,Su=new URL(`cleric_2-BgkNqF_a.webp`,import.meta.url).href,Cu=new URL(`knight_2-BWZe15sN.webp`,import.meta.url).href,wu=new URL(`mage_2-DaJAycnO.webp`,import.meta.url).href,Tu=new URL(`paladin_2-e3FQ4nqf.webp`,import.meta.url).href,Eu=new URL(`ranger_2-DRpoS9u7.webp`,import.meta.url).href,ed=new URL(`rogue_2-CMliYE2M.webp`,import.meta.url).href,td=new URL(`boss_final-Dtn0-pPn.webp`,import.meta.url).href,nd=new URL(`boss_mid-K5WcmXME.webp`,import.meta.url).href,rd=new URL(`boss_mini-CCX08sO4.webp`,import.meta.url).href,id=new URL(`company_map-D8HN41dF.webp`,import.meta.url).href,ad=new URL(`basement-DD7Hkijf.webp`,import.meta.url).href,od=new URL(`crypt-BkIQ5OVy.webp`,import.meta.url).href,sd=new URL(`foundry-CFslRygZ.webp`,import.meta.url).href,cd=new URL(`sewer-CN5LmrYb.webp`,import.meta.url).href,ld=new URL(`tower-Bnh3gVTG.webp`,import.meta.url).href,ud=new URL(`vault-i2nqWy5L.webp`,import.meta.url).href,dd=new URL(`barbarian_a_01-570djN6O.webp`,import.meta.url).href,fd=new URL(`barbarian_a_02-DFvKkIh1.webp`,import.meta.url).href,pd=new URL(`barbarian_a_03-CNEvizff.webp`,import.meta.url).href,md=new URL(`barbarian_a_04-B57zrznn.webp`,import.meta.url).href,hd=new URL(`barbarian_a_05-BsXhMShb.webp`,import.meta.url).href,gd=new URL(`barbarian_a_06-pa1mywvo.webp`,import.meta.url).href,_d=new URL(`barbarian_a_07-HwI4TQjm.webp`,import.meta.url).href,vd=new URL(`barbarian_a_08-rBA509Ce.webp`,import.meta.url).href,yd=new URL(`barbarian_a_09-CqhfaGJ6.webp`,import.meta.url).href,bd=new URL(`barbarian_a_10-CJmTYNSi.webp`,import.meta.url).href,xd=new URL(`barbarian_a_11-BMSygyMF.webp`,import.meta.url).href,Sd=new URL(`barbarian_a_12-DE4GbEr3.webp`,import.meta.url).href,Cd=new URL(`barbarian_b_01-CuKI17Dn.webp`,import.meta.url).href,wd=new URL(`barbarian_b_02-Cqff1Vng.webp`,import.meta.url).href,Td=new URL(`barbarian_b_03-DLBEQLTj.webp`,import.meta.url).href,Ed=new URL(`barbarian_b_04-Cp-7G9pW.webp`,import.meta.url).href,ef=new URL(`barbarian_b_05-BYGKp31l.webp`,import.meta.url).href,tf=new URL(`barbarian_b_06-DPQffxtI.webp`,import.meta.url).href,nf=new URL(`barbarian_b_07-DwiApymF.webp`,import.meta.url).href,rf=new URL(`barbarian_b_08-D5g0N0q2.webp`,import.meta.url).href,af=new URL(`barbarian_b_09-Dt3W60_P.webp`,import.meta.url).href,of=new URL(`barbarian_b_10-BtWRYY9u.webp`,import.meta.url).href,sf=new URL(`barbarian_b_11-CMtz-UO_.webp`,import.meta.url).href,cf=new URL(`barbarian_b_12-BRfFqXYE.webp`,import.meta.url).href,lf=new URL(`bard_a_01-B-m-KtYa.webp`,import.meta.url).href,uf=new URL(`bard_a_02-DffuBxgi.webp`,import.meta.url).href,df=new URL(`bard_a_03-D6hF7vCh.webp`,import.meta.url).href,ff=new URL(`bard_a_04-BdKCESGy.webp`,import.meta.url).href,pf=new URL(`bard_a_05-CWWh19Qh.webp`,import.meta.url).href,mf=new URL(`bard_a_06-8jv_gxL0.webp`,import.meta.url).href,hf=new URL(`bard_a_07-UboOF_UM.webp`,import.meta.url).href,gf=new URL(`bard_a_08-DqCVHRSo.webp`,import.meta.url).href,_f=new URL(`bard_a_09-BJ-FxttG.webp`,import.meta.url).href,vf=new URL(`bard_a_10-COmlMvAI.webp`,import.meta.url).href,yf=new URL(`bard_a_11-DxdFqtsi.webp`,import.meta.url).href,bf=new URL(`bard_a_12-C-35DOrQ.webp`,import.meta.url).href,xf=new URL(`bard_b_01-Czf_pMde.webp`,import.meta.url).href,Sf=new URL(`bard_b_02-CRdujHCB.webp`,import.meta.url).href,Cf=new URL(`bard_b_03-BJQJ6zXn.webp`,import.meta.url).href,wf=new URL(`bard_b_04-CFjiIAA3.webp`,import.meta.url).href,Tf=new URL(`bard_b_05-BCfmfVX7.webp`,import.meta.url).href,Ef=new URL(`bard_b_06-42v467Pq.webp`,import.meta.url).href,ep=new URL(`bard_b_07-nZhNSFP0.webp`,import.meta.url).href,tp=new URL(`bard_b_08-96z8xGaE.webp`,import.meta.url).href,np=new URL(`bard_b_09-BG6eo2Nr.webp`,import.meta.url).href,rp=new URL(`bard_b_10-DXVr03Ds.webp`,import.meta.url).href,ip=new URL(`bard_b_11-DpVzQPd-.webp`,import.meta.url).href,ap=new URL(`bard_b_12-_Yy5tzId.webp`,import.meta.url).href,op=new URL(`cleric_a_01-DjD89HWn.webp`,import.meta.url).href,sp=new URL(`cleric_a_02-BL9g6Y4G.webp`,import.meta.url).href,cp=new URL(`cleric_a_03-CRIlpdpQ.webp`,import.meta.url).href,lp=new URL(`cleric_a_04-C5MRiXhL.webp`,import.meta.url).href,up=new URL(`cleric_a_05-YxIE6GUB.webp`,import.meta.url).href,dp=new URL(`cleric_a_06-EMh504GT.webp`,import.meta.url).href,fp=new URL(`cleric_a_07-HklvOK63.webp`,import.meta.url).href,pp=new URL(`cleric_a_08-kYRvwudn.webp`,import.meta.url).href,mp=new URL(`cleric_a_09-B4bIG6v0.webp`,import.meta.url).href,hp=new URL(`cleric_a_10-BjhmcolU.webp`,import.meta.url).href,gp=new URL(`cleric_a_11-DJIXXBTF.webp`,import.meta.url).href,L=new URL(`cleric_a_12-kg_wviwz.webp`,import.meta.url).href,R=new URL(`cleric_b_01-By62bjBY.webp`,import.meta.url).href,_p=new URL(`cleric_b_02-B067FBZZ.webp`,import.meta.url).href,vp=new URL(`cleric_b_03-B9o3xYv1.webp`,import.meta.url).href,yp=new URL(`cleric_b_04-Bzpru7Ga.webp`,import.meta.url).href,bp=new URL(`cleric_b_05-DKy8GzMG.webp`,import.meta.url).href,xp=new URL(`cleric_b_06-CPd2_uel.webp`,import.meta.url).href,Sp=new URL(`cleric_b_07-D07YvETf.webp`,import.meta.url).href,Cp=new URL(`cleric_b_08-B1PYLBRU.webp`,import.meta.url).href,wp=new URL(`cleric_b_09-Cx3mTjKM.webp`,import.meta.url).href,z=new URL(`cleric_b_10-DLlGeE8T.webp`,import.meta.url).href,Tp=new URL(`cleric_b_11-DD2N84tD.webp`,import.meta.url).href,Ep=new URL(`cleric_b_12-B12Xo5Jm.webp`,import.meta.url).href,em=new URL(`knight_a_01-C36Nrx3z.webp`,import.meta.url).href,tm=new URL(`knight_a_02-UaE-GyTE.webp`,import.meta.url).href,nm=new URL(`knight_a_03-BIbjL-uS.webp`,import.meta.url).href,rm=new URL(`knight_a_04-CdL5oBl0.webp`,import.meta.url).href,im=new URL(`knight_a_05-C0UL8nKC.webp`,import.meta.url).href,am=new URL(`knight_a_06-lWppaUXR.webp`,import.meta.url).href,om=new URL(`knight_a_07-KME0a9JI.webp`,import.meta.url).href,sm=new URL(`knight_a_08-B_tyxv2d.webp`,import.meta.url).href,cm=new URL(`knight_a_09-BhPU1Znw.webp`,import.meta.url).href,lm=new URL(`knight_a_10-Brupilym.webp`,import.meta.url).href,um=new URL(`knight_a_11-bqbSnDou.webp`,import.meta.url).href,dm=new URL(`knight_a_12-CpBWYROx.webp`,import.meta.url).href,fm=new URL(`knight_b_01-BMubc0xX.webp`,import.meta.url).href,pm=new URL(`knight_b_02-XSPWgqIp.webp`,import.meta.url).href,mm=new URL(`knight_b_03-C6qSnph5.webp`,import.meta.url).href,hm=new URL(`knight_b_04-BXyvzqsj.webp`,import.meta.url).href,gm=new URL(`knight_b_05--_1FMXwN.webp`,import.meta.url).href,_m=new URL(`knight_b_06-DePris4k.webp`,import.meta.url).href,vm=new URL(`knight_b_07-Dn0BNx0F.webp`,import.meta.url).href,ym=new URL(`knight_b_08-h-KlIEXC.webp`,import.meta.url).href,bm=new URL(`knight_b_09-C93H-GbH.webp`,import.meta.url).href,xm=new URL(`knight_b_10-xA2CJhtf.webp`,import.meta.url).href,Sm=new URL(`knight_b_11-CeRGmArc.webp`,import.meta.url).href,Cm=new URL(`knight_b_12-BqTPDls0.webp`,import.meta.url).href,wm=new URL(`mage_a_01-Zzaq1buS.webp`,import.meta.url).href,Tm=new URL(`mage_a_02-CF2k99Wd.webp`,import.meta.url).href,Em=new URL(`mage_a_03-BYSn43tE.webp`,import.meta.url).href,eh=new URL(`mage_a_04-B0G4kDkP.webp`,import.meta.url).href,th=new URL(`mage_a_05-Bsn1zZIE.webp`,import.meta.url).href,nh=new URL(`mage_a_06-D-F-hwa3.webp`,import.meta.url).href,rh=new URL(`mage_a_07-DPghaBMv.webp`,import.meta.url).href,ih=new URL(`mage_a_08-C8JZjN4A.webp`,import.meta.url).href,ah=new URL(`mage_a_09-ZxHujuXo.webp`,import.meta.url).href,oh=new URL(`mage_a_10-Bb-vt0-w.webp`,import.meta.url).href,sh=new URL(`mage_a_11-kTy8NbfP.webp`,import.meta.url).href,ch=new URL(`mage_a_12-BYDyeikn.webp`,import.meta.url).href,lh=new URL(`mage_b_01-Eex6UXNZ.webp`,import.meta.url).href,uh=new URL(`mage_b_02-BfBYAF7i.webp`,import.meta.url).href,dh=new URL(`mage_b_03-D1v7hUp3.webp`,import.meta.url).href,fh=new URL(`mage_b_04-5KiM6FXd.webp`,import.meta.url).href,ph=new URL(`mage_b_05-CQ7W-PwH.webp`,import.meta.url).href,mh=new URL(`mage_b_06-8MiXbj2H.webp`,import.meta.url).href,hh=new URL(`mage_b_07-KnPDHLwd.webp`,import.meta.url).href,gh=new URL(`mage_b_08-DVE-kbrQ.webp`,import.meta.url).href,_h=new URL(`mage_b_09-BXalmifm.webp`,import.meta.url).href,vh=new URL(`mage_b_10-BJvhfTnk.webp`,import.meta.url).href,yh=new URL(`mage_b_11-DM4xHB83.webp`,import.meta.url).href,bh=new URL(`mage_b_12-DcJzhwbO.webp`,import.meta.url).href,xh=new URL(`paladin_a_01-KXj09CDf.webp`,import.meta.url).href,Sh=new URL(`paladin_a_02-DwWDZYIx.webp`,import.meta.url).href,Ch=new URL(`paladin_a_03-EwaBy4Sl.webp`,import.meta.url).href,wh=new URL(`paladin_a_04-1iGOLt9I.webp`,import.meta.url).href,Th=new URL(`paladin_a_05-B_53jdye.webp`,import.meta.url).href,Eh=new URL(`paladin_a_06-Ct5y43Zw.webp`,import.meta.url).href,eg=new URL(`paladin_a_07-D0hGVl-m.webp`,import.meta.url).href,tg=new URL(`paladin_a_08-CBED22Lm.webp`,import.meta.url).href,ng=new URL(`paladin_a_09-BmIROADq.webp`,import.meta.url).href,rg=new URL(`paladin_a_10-1Iz8bt-D.webp`,import.meta.url).href,ig=new URL(`paladin_a_11-DGusUCth.webp`,import.meta.url).href,ag=new URL(`paladin_a_12-6WCgTYxg.webp`,import.meta.url).href,og=new URL(`paladin_b_01-D_CAg-3B.webp`,import.meta.url).href,sg=new URL(`paladin_b_02-B-Mzj9U7.webp`,import.meta.url).href,cg=new URL(`paladin_b_03-BTkP5Rks.webp`,import.meta.url).href,lg=new URL(`paladin_b_04-CFTo2W2l.webp`,import.meta.url).href,ug=new URL(`paladin_b_05-kd7K0ISc.webp`,import.meta.url).href,dg=new URL(`paladin_b_06-rCDqCoKr.webp`,import.meta.url).href,fg=new URL(`paladin_b_07-lkme1quf.webp`,import.meta.url).href,pg=new URL(`paladin_b_08-C_zbeQ9P.webp`,import.meta.url).href,mg=new URL(`paladin_b_09-4WTVXRJv.webp`,import.meta.url).href,hg=new URL(`paladin_b_10-UO9GrRqA.webp`,import.meta.url).href,gg=new URL(`paladin_b_11-DdNbdB-7.webp`,import.meta.url).href,_g=new URL(`paladin_b_12-DFmAGIEr.webp`,import.meta.url).href,vg=new URL(`ranger_a_01-B8GzVfHY.webp`,import.meta.url).href,yg=new URL(`ranger_a_02-BUk9vP1D.webp`,import.meta.url).href,bg=new URL(`ranger_a_03-CEpno-Kj.webp`,import.meta.url).href,xg=new URL(`ranger_a_04-6c-jp6wE.webp`,import.meta.url).href,Sg=new URL(`ranger_a_05-Dkp87UJW.webp`,import.meta.url).href,Cg=new URL(`ranger_a_06-D8N0aqFR.webp`,import.meta.url).href,wg=new URL(`ranger_a_07-BmEKqk2b.webp`,import.meta.url).href,Tg=new URL(`ranger_a_08-D1UTsgHI.webp`,import.meta.url).href,Eg=new URL(`ranger_a_09-BGOUhwet.webp`,import.meta.url).href,e_=new URL(`ranger_a_10-kv5OglVS.webp`,import.meta.url).href,t_=new URL(`ranger_a_11-Bxvwx0Ly.webp`,import.meta.url).href,n_=new URL(`ranger_a_12-1RCxVOfY.webp`,import.meta.url).href,r_=new URL(`ranger_b_01-DUsbvgmn.webp`,import.meta.url).href,i_=new URL(`ranger_b_02-s8_sPzNV.webp`,import.meta.url).href,a_=new URL(`ranger_b_03-DxE-aCJw.webp`,import.meta.url).href,o_=new URL(`ranger_b_04-CEgpk7Lk.webp`,import.meta.url).href,s_=new URL(`ranger_b_05-0xgAvKOR.webp`,import.meta.url).href,c_=new URL(`ranger_b_06-BX4RKIob.webp`,import.meta.url).href,l_=new URL(`ranger_b_07-CjnUbFMM.webp`,import.meta.url).href,u_=new URL(`ranger_b_08-D4K1Fkcq.webp`,import.meta.url).href,d_=new URL(`ranger_b_09-B3n40rVo.webp`,import.meta.url).href,f_=new URL(`ranger_b_10-DVtGJX0k.webp`,import.meta.url).href,p_=new URL(`ranger_b_11-CLcUnBIK.webp`,import.meta.url).href,m_=new URL(`ranger_b_12-DHTqjrXt.webp`,import.meta.url).href,h_=new URL(`rogue_a_01-DiTzwXyR.webp`,import.meta.url).href,g_=new URL(`rogue_a_02-D5tSqjrk.webp`,import.meta.url).href,__=new URL(`rogue_a_03-BA1ifOcd.webp`,import.meta.url).href,v_=new URL(`rogue_a_04-Pt3bZwJ8.webp`,import.meta.url).href,y_=new URL(`rogue_a_05-bdo-mPCy.webp`,import.meta.url).href,b_=new URL(`rogue_a_06-C6y67m4K.webp`,import.meta.url).href,x_=new URL(`rogue_a_07-p7vwHxgK.webp`,import.meta.url).href,S_=new URL(`rogue_a_08-B8OAniSx.webp`,import.meta.url).href,C_=new URL(`rogue_a_09-DyP8n61f.webp`,import.meta.url).href,w_=new URL(`rogue_a_10-1zN5s8UB.webp`,import.meta.url).href,T_=new URL(`rogue_a_11-BlSow3eL.webp`,import.meta.url).href,E_=new URL(`rogue_a_12-Bd79ew8X.webp`,import.meta.url).href,e1=new URL(`rogue_b_01-DzLAa2Bd.webp`,import.meta.url).href,t1=new URL(`rogue_b_02-D-IlafYn.webp`,import.meta.url).href,n1=new URL(`rogue_b_03-DFnUV42U.webp`,import.meta.url).href,r1=new URL(`rogue_b_04-DtMEmcMI.webp`,import.meta.url).href,i1=new URL(`rogue_b_05-QAgh1LHm.webp`,import.meta.url).href,a1=new URL(`rogue_b_06-9SW45Q6w.webp`,import.meta.url).href,o1=new URL(`rogue_b_07-Dx0bRFsZ.webp`,import.meta.url).href,s1=new URL(`rogue_b_08-DzqRiY7-.webp`,import.meta.url).href,c1=new URL(`rogue_b_09-C3mt9I3R.webp`,import.meta.url).href,l1=new URL(`rogue_b_10-CQCwjO0l.webp`,import.meta.url).href,u1=new URL(`rogue_b_11-B32lTXuQ.webp`,import.meta.url).href,d1=new URL(`rogue_b_12-D4rgaKRL.webp`,import.meta.url).href,f1=new URL(`special_a_01-DMvRJidR.webp`,import.meta.url).href,p1=new URL(`special_a_02-BOM571zg.webp`,import.meta.url).href,m1=new URL(`special_a_03-ClCsK30n.webp`,import.meta.url).href,h1=new URL(`special_a_04-CoWoPY0f.webp`,import.meta.url).href,g1=new URL(`special_a_05-CIZRHMLg.webp`,import.meta.url).href,_1=new URL(`special_a_06-49cxFp8Q.webp`,import.meta.url).href,v1=new URL(`special_a_07-Bvm2V2nh.webp`,import.meta.url).href,B=new URL(`special_a_08-CEyqi4PI.webp`,import.meta.url).href,y1=new URL(`special_a_09-CJ52Kk0l.webp`,import.meta.url).href,b1=new URL(`special_a_10-D-4d8tBt.webp`,import.meta.url).href,x1=new URL(`special_a_11-CJ9CszvM.webp`,import.meta.url).href,S1=new URL(`special_a_12-CcYSJxxi.webp`,import.meta.url).href,C1=new URL(`special_b_01-BoL5qVl8.webp`,import.meta.url).href,w1=new URL(`special_b_02-Dbz-shcQ.webp`,import.meta.url).href,T1=new URL(`special_b_03-DAZ8fdvo.webp`,import.meta.url).href,E1=new URL(`special_b_04-EpBTiFNZ.webp`,import.meta.url).href,e0=new URL(`special_b_05-DTl0XDkw.webp`,import.meta.url).href,t0=new URL(`special_b_06-CjDpNuvq.webp`,import.meta.url).href,n0=new URL(`special_b_07-D9a1ISEs.webp`,import.meta.url).href,r0=new URL(`special_b_08-By5wQknC.webp`,import.meta.url).href,i0=new URL(`special_b_09-CO8hxal5.webp`,import.meta.url).href,a0=new URL(`special_b_10-BrskhY3Y.webp`,import.meta.url).href,o0=new URL(`special_b_11-DR9vxtwK.webp`,import.meta.url).href,s0=new URL(`special_b_12-sHBOo2IW.webp`,import.meta.url).href,c0=new URL(`arcane_memo-vrCEXGeQ.webp`,import.meta.url).href,l0=new URL(`chain_lightning-BZwv_5w7.webp`,import.meta.url).href,u0=new URL(`fireball-QuD6C5J9.webp`,import.meta.url).href,d0=new URL(`ice_shard-CVG51exF.webp`,import.meta.url).href,f0=new URL(`meteor-hwrqpkDg.webp`,import.meta.url).href,p0=new URL(`paper_cut-DFtsImTQ.webp`,import.meta.url).href,m0=new URL(`poison_cloud-C-zJyUJo.webp`,import.meta.url).href,h0=new URL(`throwing_stars-ZZcEtQ2P.webp`,import.meta.url).href,g0=new URL(`board-0--kp2fd4z.webp`,import.meta.url).href,_0=new URL(`board-1-DAb6Z3nO.webp`,import.meta.url).href,v0=new URL(`board-10-CMxlAfSn.webp`,import.meta.url).href,y0=new URL(`board-11-H6Yi1MF3.webp`,import.meta.url).href,b0=new URL(`board-12-DnnuLPTT.webp`,import.meta.url).href,x0=`data:image/webp;base64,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`,S0=new URL(`board-14-HxDxEGHU.webp`,import.meta.url).href,C0=new URL(`board-15-fvYsxxCm.webp`,import.meta.url).href,w0=new URL(`board-2-DW0exAS7.webp`,import.meta.url).href,T0=new URL(`board-3-bjO8vwYF.webp`,import.meta.url).href,E0=new URL(`board-4-CGfvFnTP.webp`,import.meta.url).href,ev=new URL(`board-5-BmMvgfWm.webp`,import.meta.url).href,tv=new URL(`board-6-CIp_SIFr.webp`,import.meta.url).href,nv=new URL(`board-7-BrQetbjK.webp`,import.meta.url).href,rv=`data:image/webp;base64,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`,iv=`data:image/webp;base64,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`,av=new URL(`traps-0-DmpZOrML.webp`,import.meta.url).href,V=new URL(`traps-1-BCfOADRy.webp`,import.meta.url).href,ov=`data:image/webp;base64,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`,sv=new URL(`traps-2-DXBK2q2j.webp`,import.meta.url).href,cv=new URL(`traps-3-DtxFevhS.webp`,import.meta.url).href,lv=new URL(`traps-4-BWZqfGx4.webp`,import.meta.url).href,uv=new URL(`traps-5-BSA4-kec.webp`,import.meta.url).href,dv=new URL(`traps-6-CW5SjZfp.webp`,import.meta.url).href,fv=new URL(`traps-7-COfMbvlw.webp`,import.meta.url).href,pv=new URL(`traps-8-Bmt6jZvk.webp`,import.meta.url).href,mv=new URL(`traps-9-D6bstNRC.webp`,import.meta.url).href,hv=new URL(`goblin_grunt_a_01-B-28flyj.webp`,import.meta.url).href,gv=new URL(`goblin_grunt_a_02-izdP96EX.webp`,import.meta.url).href,_v=new URL(`goblin_grunt_a_03-vUGdD4Hl.webp`,import.meta.url).href,vv=new URL(`goblin_grunt_a_04-qRVm8ECW.webp`,import.meta.url).href,yv=new URL(`goblin_grunt_a_05-Bwe9-Fyu.webp`,import.meta.url).href,bv=new URL(`goblin_grunt_a_06-CSUrHF5m.webp`,import.meta.url).href,H=new URL(`goblin_grunt_a_07-BML2RH1r.webp`,import.meta.url).href,xv=new URL(`goblin_grunt_a_08-D6IuI1XI.webp`,import.meta.url).href,Sv=new URL(`goblin_grunt_a_09-C6BcFaM1.webp`,import.meta.url).href,Cv=new URL(`goblin_grunt_a_10-CoZiY6--.webp`,import.meta.url).href,wv=new URL(`goblin_grunt_a_11-DmGyaOip.webp`,import.meta.url).href,Tv=new URL(`goblin_grunt_a_12-DwvK2NVw.webp`,import.meta.url).href,Ev=new URL(`goblin_grunt_b_01-4sfgnQTP.webp`,import.meta.url).href,ey=new URL(`goblin_grunt_b_02-Cj4zUPqG.webp`,import.meta.url).href,ty=new URL(`goblin_grunt_b_03-C3oRf-Z4.webp`,import.meta.url).href,ny=new URL(`goblin_grunt_b_04-CO0fuA7N.webp`,import.meta.url).href,ry=new URL(`goblin_grunt_b_05-CdVkvitG.webp`,import.meta.url).href,iy=new URL(`goblin_grunt_b_06-bIcYPtXZ.webp`,import.meta.url).href,ay=new URL(`goblin_grunt_b_07-LH5arycc.webp`,import.meta.url).href,oy=new URL(`goblin_grunt_b_08-D0kEO_Vp.webp`,import.meta.url).href,sy=new URL(`goblin_grunt_b_09-CokD0VjK.webp`,import.meta.url).href,cy=new URL(`goblin_grunt_b_10-C5gFDWlt.webp`,import.meta.url).href,ly=new URL(`goblin_grunt_b_11-BeRHO-Ul.webp`,import.meta.url).href,uy=new URL(`goblin_grunt_b_12-CBjRBgMM.webp`,import.meta.url).href,dy=new URL(`goblin_shaman_a_01-dE1gNXhH.webp`,import.meta.url).href,fy=new URL(`goblin_shaman_a_02-CFDyzca7.webp`,import.meta.url).href,py=new URL(`goblin_shaman_a_03-B7SVj3Lt.webp`,import.meta.url).href,my=new URL(`goblin_shaman_a_04-B9YK1Zus.webp`,import.meta.url).href,hy=new URL(`goblin_shaman_a_05-ByX_k3D3.webp`,import.meta.url).href,gy=new URL(`goblin_shaman_a_06-CCB97owJ.webp`,import.meta.url).href,_y=new URL(`goblin_shaman_a_07-BZBhgnOZ.webp`,import.meta.url).href,vy=new URL(`goblin_shaman_a_08-CF56fYDI.webp`,import.meta.url).href,yy=new URL(`goblin_shaman_a_09-C4uRILrH.webp`,import.meta.url).href,by=new URL(`goblin_shaman_a_10-CBjy5hkp.webp`,import.meta.url).href,xy=new URL(`goblin_shaman_a_11-BLJnxorZ.webp`,import.meta.url).href,Sy=new URL(`goblin_shaman_a_12-ByO2G3Bq.webp`,import.meta.url).href,Cy=new URL(`goblin_shaman_b_01-CI4Elj5J.webp`,import.meta.url).href,wy=new URL(`goblin_shaman_b_02-AEZJSXgO.webp`,import.meta.url).href,Ty=new URL(`goblin_shaman_b_03-mv9qGofS.webp`,import.meta.url).href,Ey=new URL(`goblin_shaman_b_04-CqbYqD3O.webp`,import.meta.url).href,U=new URL(`goblin_shaman_b_05-BovI7AyH.webp`,import.meta.url).href,W=new URL(`goblin_shaman_b_06-BxbWPiVS.webp`,import.meta.url).href,G=new URL(`goblin_shaman_b_07-Cg1p3oXI.webp`,import.meta.url).href,K=new URL(`goblin_shaman_b_08-cYL1p5Lr.webp`,import.meta.url).href,q=new URL(`goblin_shaman_b_09-DkgZBFCH.webp`,import.meta.url).href,e2=new URL(`goblin_shaman_b_10-B2-KPNos.webp`,import.meta.url).href,t2=new URL(`goblin_shaman_b_11-Q6n90iiB.webp`,import.meta.url).href,n2=new URL(`goblin_shaman_b_12-DL3CDcq4.webp`,import.meta.url).href,r2=new URL(`imp_marketing_a_01-DfZE3PyE.webp`,import.meta.url).href,i2=new URL(`imp_marketing_a_02-BYTtryC8.webp`,import.meta.url).href,J=new URL(`imp_marketing_a_03-YaFB97wt.webp`,import.meta.url).href,a2=new URL(`imp_marketing_a_04-KJAKvw1g.webp`,import.meta.url).href,o2=new URL(`imp_marketing_a_05-CbAXPYLO.webp`,import.meta.url).href,s2=new URL(`imp_marketing_a_06-GOlmVTNF.webp`,import.meta.url).href,c2=new URL(`imp_marketing_a_07-BKfMrP8a.webp`,import.meta.url).href,l2=new URL(`imp_marketing_a_08-CtnTsePS.webp`,import.meta.url).href,u2=new URL(`imp_marketing_a_09-DrdaeXYJ.webp`,import.meta.url).href,d2=new URL(`imp_marketing_a_10-CFf5QGhB.webp`,import.meta.url).href,f2=new URL(`imp_marketing_a_11-D6ZelOI1.webp`,import.meta.url).href,p2=new URL(`imp_marketing_a_12-D0qtYVvR.webp`,import.meta.url).href,m2=new URL(`imp_marketing_b_01-CP3nQ-Q1.webp`,import.meta.url).href,h2=new URL(`imp_marketing_b_02-B_oRshHp.webp`,import.meta.url).href,g2=new URL(`imp_marketing_b_03-BZ01ChiZ.webp`,import.meta.url).href,_2=new URL(`imp_marketing_b_04-CulsijvK.webp`,import.meta.url).href,Y=new URL(`imp_marketing_b_05-BLapfVPr.webp`,import.meta.url).href,v2=new URL(`imp_marketing_b_06-DheGUNGv.webp`,import.meta.url).href,y2=new URL(`imp_marketing_b_07-C1DGd6nY.webp`,import.meta.url).href,b2=new URL(`imp_marketing_b_08-CbLnjcTu.webp`,import.meta.url).href,x2=new URL(`imp_marketing_b_09-AD7DpZia.webp`,import.meta.url).href,S2=new URL(`imp_marketing_b_10-BJq8Qbn5.webp`,import.meta.url).href,C2=new URL(`imp_marketing_b_11-B0X_VOin.webp`,import.meta.url).href,w2=new URL(`imp_marketing_b_12-BNfE0sk0.webp`,import.meta.url).href,T2=new URL(`mimic_accountant_a_01-BPQfuSsb.webp`,import.meta.url).href,E2=new URL(`mimic_accountant_a_02-G5sPs-_c.webp`,import.meta.url).href,e4=new URL(`mimic_accountant_a_03-EQKowoCa.webp`,import.meta.url).href,t4=new URL(`mimic_accountant_a_04-DqQXi09h.webp`,import.meta.url).href,n4=new URL(`mimic_accountant_a_05-Dt9uSIW-.webp`,import.meta.url).href,r4=new URL(`mimic_accountant_a_06-DvqMrCW5.webp`,import.meta.url).href,i4=new URL(`mimic_accountant_a_07-CzbgJKoP.webp`,import.meta.url).href,a4=new URL(`mimic_accountant_a_08-luhmkIbK.webp`,import.meta.url).href,o4=new URL(`mimic_accountant_a_09-BBxXMACF.webp`,import.meta.url).href,s4=new URL(`mimic_accountant_a_10-8hlCiYpa.webp`,import.meta.url).href,c4=new URL(`mimic_accountant_a_11-CpnqtLzp.webp`,import.meta.url).href,l4=new URL(`mimic_accountant_a_12-BjpwweYc.webp`,import.meta.url).href,u4=new URL(`mimic_accountant_b_01-6Xgv7NEk.webp`,import.meta.url).href,d4=new URL(`mimic_accountant_b_02-Cuhz651X.webp`,import.meta.url).href,f4=new URL(`mimic_accountant_b_03-C61CLp-c.webp`,import.meta.url).href,p4=new URL(`mimic_accountant_b_04-Cp0Z_Dto.webp`,import.meta.url).href,m4=new URL(`mimic_accountant_b_05-BlcPbTTl.webp`,import.meta.url).href,h4=new URL(`mimic_accountant_b_06-CGPb1tPz.webp`,import.meta.url).href,g4=new URL(`mimic_accountant_b_07-ZYtmPLeF.webp`,import.meta.url).href,_4=new URL(`mimic_accountant_b_08-ByhMXofQ.webp`,import.meta.url).href,v4=new URL(`mimic_accountant_b_09-CpAVLz6v.webp`,import.meta.url).href,y4=new URL(`mimic_accountant_b_10-BtL9U8cF.webp`,import.meta.url).href,b4=new URL(`mimic_accountant_b_11-BtEKpDmT.webp`,import.meta.url).href,x4=new URL(`mimic_accountant_b_12-DOhxOBPD.webp`,import.meta.url).href,S4=new URL(`office_staff_a_01-XJRd5AOO.webp`,import.meta.url).href,C4=new URL(`office_staff_a_02-YfvmyJ2G.webp`,import.meta.url).href,w4=new URL(`office_staff_a_03-DC1usnaA.webp`,import.meta.url).href,T4=new URL(`office_staff_a_04-DmLdUqWQ.webp`,import.meta.url).href,E4=new URL(`office_staff_a_05-0MDSPUt-.webp`,import.meta.url).href,e3=new URL(`office_staff_a_06-CKGcTf57.webp`,import.meta.url).href,t3=new URL(`office_staff_a_07-BUaApqho.webp`,import.meta.url).href,n3=new URL(`office_staff_a_08-B_DWeKA7.webp`,import.meta.url).href,r3=new URL(`office_staff_a_09-CC9c-rzL.webp`,import.meta.url).href,i3=new URL(`office_staff_a_10-tVc6zx8q.webp`,import.meta.url).href,a3=new URL(`office_staff_a_11-vYOeWavU.webp`,import.meta.url).href,o3=new URL(`office_staff_a_12-8L2Ag7ht.webp`,import.meta.url).href,s3=new URL(`office_staff_b_01-CvykNuZa.webp`,import.meta.url).href,c3=new URL(`office_staff_b_02-B4sOueQd.webp`,import.meta.url).href,l3=new URL(`office_staff_b_03-CQrFTO02.webp`,import.meta.url).href,u3=new URL(`office_staff_b_04-rPgtMbcZ.webp`,import.meta.url).href,X=new URL(`office_staff_b_05-B3EoNKos.webp`,import.meta.url).href,d3=new URL(`office_staff_b_06-DZILL06l.webp`,import.meta.url).href,f3=new URL(`office_staff_b_07-BHRJHOXK.webp`,import.meta.url).href,p3=new URL(`office_staff_b_08-zObpHGuP.webp`,import.meta.url).href,m3=new URL(`office_staff_b_09-BeXAWeoz.webp`,import.meta.url).href,h3=new URL(`office_staff_b_10-Bo9nNYET.webp`,import.meta.url).href,g3=new URL(`office_staff_b_11-CQSzCZH5.webp`,import.meta.url).href,_3=new URL(`office_staff_b_12-B6PLKTwg.webp`,import.meta.url).href,v3=new URL(`ogre_bouncer_a_01-C7qWSWoB.webp`,import.meta.url).href,y3=new URL(`ogre_bouncer_a_02-DkfOoQtA.webp`,import.meta.url).href,b3=new URL(`ogre_bouncer_a_03-t56vn3kA.webp`,import.meta.url).href,x3=new URL(`ogre_bouncer_a_04-BCWrRJIl.webp`,import.meta.url).href,S3=new URL(`ogre_bouncer_a_05-DpWeU5z8.webp`,import.meta.url).href,C3=new URL(`ogre_bouncer_a_06-BE5xThWb.webp`,import.meta.url).href,w3=new URL(`ogre_bouncer_a_07-DS4esdIc.webp`,import.meta.url).href,T3=new URL(`ogre_bouncer_a_08-BIC6rG7y.webp`,import.meta.url).href,E3=new URL(`ogre_bouncer_a_09-B4dzEwq5.webp`,import.meta.url).href,e6=new URL(`ogre_bouncer_a_10-CbAbUXEu.webp`,import.meta.url).href,t6=new URL(`ogre_bouncer_a_11-D4PnjilA.webp`,import.meta.url).href,n6=new URL(`ogre_bouncer_a_12-v6nlgwWJ.webp`,import.meta.url).href,r6=new URL(`ogre_bouncer_b_01-MAqyr9uS.webp`,import.meta.url).href,i6=new URL(`ogre_bouncer_b_02-DT9_sToH.webp`,import.meta.url).href,a6=new URL(`ogre_bouncer_b_03-D6yJ9xSw.webp`,import.meta.url).href,o6=new URL(`ogre_bouncer_b_04-B4z0JUzE.webp`,import.meta.url).href,s6=new URL(`ogre_bouncer_b_05-Dgi8C-1l.webp`,import.meta.url).href,c6=new URL(`ogre_bouncer_b_06-CyhMLoVK.webp`,import.meta.url).href,l6=new URL(`ogre_bouncer_b_07-D1L62oCO.webp`,import.meta.url).href,Z=new URL(`ogre_bouncer_b_08-PF4rhdRH.webp`,import.meta.url).href,u6=new URL(`ogre_bouncer_b_09-KSsYQ3mE.webp`,import.meta.url).href,d6=new URL(`ogre_bouncer_b_10-jsNpgET0.webp`,import.meta.url).href,f6=new URL(`ogre_bouncer_b_11-CDajnYKT.webp`,import.meta.url).href,p6=new URL(`ogre_bouncer_b_12-CmKrwFji.webp`,import.meta.url).href,m6=new URL(`skeleton_clerk_a_01-E3JZ4oKx.webp`,import.meta.url).href,h6=new URL(`skeleton_clerk_a_02-CqvJOGPo.webp`,import.meta.url).href,g6=new URL(`skeleton_clerk_a_03-QDZZ8Ii1.webp`,import.meta.url).href,_6=new URL(`skeleton_clerk_a_04-wzO5bhVZ.webp`,import.meta.url).href,v6=new URL(`skeleton_clerk_a_05-NF6Ke0bP.webp`,import.meta.url).href,y6=new URL(`skeleton_clerk_a_06-CM-yJpBg.webp`,import.meta.url).href,b6=new URL(`skeleton_clerk_a_07-q3yv-wjc.webp`,import.meta.url).href,x6=new URL(`skeleton_clerk_a_08-DmsDA5R8.webp`,import.meta.url).href,S6=new URL(`skeleton_clerk_a_09-C5InBsEj.webp`,import.meta.url).href,Q=new URL(`skeleton_clerk_a_10-3l13A93n.webp`,import.meta.url).href,C6=new URL(`skeleton_clerk_a_11-GYpTnmnj.webp`,import.meta.url).href,w6=new URL(`skeleton_clerk_a_12-CwVF94wG.webp`,import.meta.url).href,T6=new URL(`skeleton_clerk_b_01-Dxx48txg.webp`,import.meta.url).href,E6=new URL(`skeleton_clerk_b_02-CVQZm4P0.webp`,import.meta.url).href,eb=new URL(`skeleton_clerk_b_03-YX9qhGFH.webp`,import.meta.url).href,tb=new URL(`skeleton_clerk_b_04-Davnj-xh.webp`,import.meta.url).href,nb=new URL(`skeleton_clerk_b_05-CN_1_-3-.webp`,import.meta.url).href,rb=new URL(`skeleton_clerk_b_06-DCWUyaNd.webp`,import.meta.url).href,ib=new URL(`skeleton_clerk_b_07-CJ1hLJm6.webp`,import.meta.url).href,ab=new URL(`skeleton_clerk_b_08-CCQMDU8m.webp`,import.meta.url).href,ob=new URL(`skeleton_clerk_b_09-1-PI-90Q.webp`,import.meta.url).href,sb=new URL(`skeleton_clerk_b_10-BqNoa5rI.webp`,import.meta.url).href,cb=new URL(`skeleton_clerk_b_11-Dal2yu_Z.webp`,import.meta.url).href,lb=new URL(`skeleton_clerk_b_12-C2nto-oU.webp`,import.meta.url).href,ub=new URL(`slime_intern_a_01-DGF5FgDG.webp`,import.meta.url).href,db=new URL(`slime_intern_a_02-EyDHo7yT.webp`,import.meta.url).href,fb=new URL(`slime_intern_a_03-Dybxc6-O.webp`,import.meta.url).href,pb=new URL(`slime_intern_a_04-DgKVigdg.webp`,import.meta.url).href,mb=new URL(`slime_intern_a_05-LWWY21DE.webp`,import.meta.url).href,hb=new URL(`slime_intern_a_06-YpU_3d_V.webp`,import.meta.url).href,gb=new URL(`slime_intern_a_07-DRH-UzDl.webp`,import.meta.url).href,_b=new URL(`slime_intern_a_08-DE5LO963.webp`,import.meta.url).href,vb=new URL(`slime_intern_a_09-ZIt0lrnP.webp`,import.meta.url).href,yb=new URL(`slime_intern_a_10-BGk21nr0.webp`,import.meta.url).href,bb=new URL(`slime_intern_a_11-C7oi_5eS.webp`,import.meta.url).href,xb=new URL(`slime_intern_a_12-lLP46hHJ.webp`,import.meta.url).href,Sb=new URL(`slime_intern_b_01-CQViyyJ3.webp`,import.meta.url).href,Cb=new URL(`slime_intern_b_02-CAszRCAu.webp`,import.meta.url).href,wb=new URL(`slime_intern_b_03-DLh-Xqtp.webp`,import.meta.url).href,Tb=new URL(`slime_intern_b_04-9I1SwLb8.webp`,import.meta.url).href,Eb=new URL(`slime_intern_b_05-_aO9nCZj.webp`,import.meta.url).href,e8=new URL(`slime_intern_b_06-D_xyeL4a.webp`,import.meta.url).href,t8=new URL(`slime_intern_b_07-ftKrT6_y.webp`,import.meta.url).href,n8=new URL(`slime_intern_b_08-mwgi8WrJ.webp`,import.meta.url).href,r8=new URL(`slime_intern_b_09-D64PHkTG.webp`,import.meta.url).href,i8=new URL(`slime_intern_b_10-DQuCFobd.webp`,import.meta.url).href,a8=new URL(`slime_intern_b_11-BX_R5U5M.webp`,import.meta.url).href,o8=new URL(`slime_intern_b_12-DGo2yVg1.webp`,import.meta.url).href,s8=new URL(`spider_hr_a_01-BnZ0l9v9.webp`,import.meta.url).href,c8=new URL(`spider_hr_a_02-Cjd0PxlG.webp`,import.meta.url).href,l8=new URL(`spider_hr_a_03-CRca9SSj.webp`,import.meta.url).href,u8=new URL(`spider_hr_a_04-DeMIA_YC.webp`,import.meta.url).href,d8=new URL(`spider_hr_a_05-DtM-aFQc.webp`,import.meta.url).href,f8=new URL(`spider_hr_a_06-Bu12kUDK.webp`,import.meta.url).href,p8=new URL(`spider_hr_a_07-D9dsWQ0O.webp`,import.meta.url).href,m8=new URL(`spider_hr_a_08-45yUZVwE.webp`,import.meta.url).href,h8=new URL(`spider_hr_a_09-BLkyOjqu.webp`,import.meta.url).href,g8=new URL(`spider_hr_a_10-OM4w7MMs.webp`,import.meta.url).href,_8=new URL(`spider_hr_a_11-CAALujJp.webp`,import.meta.url).href,v8=new URL(`spider_hr_a_12-B5qei98J.webp`,import.meta.url).href,y8=new URL(`spider_hr_b_01-D8UiyvE-.webp`,import.meta.url).href,b8=new URL(`spider_hr_b_02-D8rOxByW.webp`,import.meta.url).href,x8=new URL(`spider_hr_b_03-BYMedXF1.webp`,import.meta.url).href,S8=new URL(`spider_hr_b_04-CBaqjfSu.webp`,import.meta.url).href,C8=new URL(`spider_hr_b_05-ule3NWhQ.webp`,import.meta.url).href,w8=new URL(`spider_hr_b_06-SII2IsID.webp`,import.meta.url).href,T8=new URL(`spider_hr_b_07-MytIxQkd.webp`,import.meta.url).href,E8=new URL(`spider_hr_b_08-CDJdsgp1.webp`,import.meta.url).href,ex=new URL(`spider_hr_b_09-B9FN7K5E.webp`,import.meta.url).href,tx=new URL(`spider_hr_b_10-C1Y1P00Y.webp`,import.meta.url).href,nx=new URL(`spider_hr_b_11-NwKzto14.webp`,import.meta.url).href,rx=new URL(`spider_hr_b_12-B7uD-28w.webp`,import.meta.url).href,ix=new URL(`v03-adventurers-8cwWZ_JS.webp`,import.meta.url).href,ax=new URL(`v03-branches-CNnNK7gA.webp`,import.meta.url).href,ox=new URL(`v03-doctrines-By_ofapu.webp`,import.meta.url).href,sx=new URL(`v03-effects-BqZqVf5U.webp`,import.meta.url).href,cx=new URL(`v03-employees-BLXNqb_n.webp`,import.meta.url).href,lx=new URL(`v03-gear-2djLOyN3.webp`,import.meta.url).href,ux=new URL(`v03-incidents-BqFIFrUB.webp`,import.meta.url).href,dx=new URL(`v03-oddities-CZ_e4W20.webp`,import.meta.url).href,fx=new URL(`v03-poses-a-qTumezci.webp`,import.meta.url).href,px=new URL(`v03-poses-b-4NCUrGDx.webp`,import.meta.url).href,mx=new URL(`v03-poses-c-DkHUKK17.webp`,import.meta.url).href,hx=new URL(`v03-rooms-Dqh7wd_r.webp`,import.meta.url).href,gx=new URL(`board-atlas-DIXW2Byw.webp`,import.meta.url).href,_x=e((e=>{var t=Symbol.for(`react.transitional.element`);function n(e,n,r){var i=null;if(r!==void 0&&(i=``+r),n.key!==void 0&&(i=``+n.key),`key`in n)for(var a in r={},n)a!==`key`&&(r[a]=n[a]);else r=n;return n=r.ref,{$$typeof:t,type:e,key:i,ref:n===void 0?null:n,props:r}}e.Fragment=Symbol.for(`react.fragment`),e.jsx=n,e.jsxs=n})),$=e(((e,t)=>{t.exports=_x()}))(),vx=Object.assign({"./assets/v03-adventurers.webp":ix,"./assets/v03-branches.webp":ax,"./assets/v03-doctrines.webp":ox,"./assets/v03-effects.webp":sx,"./assets/v03-employees.webp":cx,"./assets/v03-gear.webp":lx,"./assets/v03-incidents.webp":ux,"./assets/v03-oddities.webp":dx,"./assets/v03-poses-a.webp":fx,"./assets/v03-poses-b.webp":px,"./assets/v03-poses-c.webp":mx,"./assets/v03-rooms.webp":hx});function yx({sheet:e,index:t,className:n=``,style:r={}}){let i=vx[`./assets/v03-${e}.webp`],a=(Math.trunc(t)%36+36)%36,o=i?a:a%16,s=i?6:4;return $.jsx(`span`,{"aria-hidden":`true`,className:`atlas-art ${n}`,style:{backgroundImage:`url("${i??gx}")`,backgroundSize:`${s*100}% ${s*100}%`,backgroundPosition:`${o%s*100/(s-1)}% ${Math.floor(o/s)*100/(s-1)}%`,...r}})}var bx={WARRIOR:[`poses-a`,0],MAGE:[`poses-a`,1],PALADIN:[`poses-a`,2],GOBLIN_GUARD:[`poses-a`,3],SPIDER:[`poses-a`,4],MIMIC:[`poses-a`,5],GOBLIN_KING:[`poses-b`,0],TRAP:[`poses-b`,1],SKELETON_CLERK:[`poses-b`,2],SLIME_ARCHIVIST:[`poses-b`,3],WARDEN:[`poses-b`,4],GARGOYLE:[`poses-b`,5],GHOST:[`poses-c`,0],ROGUE:[`poses-c`,1],CLERIC:[`poses-c`,2],RANGER:[`poses-c`,3]},xx=[`anticipate`,`attack`,`recover`,`hit`,`celebrate`,`defeat`];function Sx(e,t){let n=bx[e.toUpperCase()],r=xx.indexOf(t);return n&&r>=0&&function(e){return!!vx[`./assets/v03-${e}.webp`]}(n[0])?{sheet:n[0],index:n[1]*6+r}:void 0}var Cx=Object.assign({"../art/adventurers/barbarian.webp":rs,"../art/adventurers/bard.webp":is,"../art/adventurers/champion_archmage.webp":as,"../art/adventurers/champion_bard.webp":os,"../art/adventurers/champion_paladin.webp":ss,"../art/adventurers/cleric.webp":cs,"../art/adventurers/knight.webp":ls,"../art/adventurers/mage.webp":us,"../art/adventurers/paladin.webp":ds,"../art/adventurers/ranger.webp":fs,"../art/adventurers/rogue.webp":ps,"../art/backgrounds/battle_basement.webp":ms,"../art/backgrounds/battle_crypt.webp":hs,"../art/backgrounds/battle_vault.webp":gs,"../art/backgrounds/bg_blacksmith.webp":_s,"../art/backgrounds/bg_company.webp":vs,"../art/backgrounds/bg_tavern.webp":ys,"../art/icons/gear-armor-0.webp":bs,"../art/icons/gear-armor-1.webp":xs,"../art/icons/gear-armor-10.webp":Ss,"../art/icons/gear-armor-11.webp":Cs,"../art/icons/gear-armor-12.webp":ws,"../art/icons/gear-armor-13.webp":Ts,"../art/icons/gear-armor-14.webp":Es,"../art/icons/gear-armor-15.webp":ec,"../art/icons/gear-armor-16.webp":tc,"../art/icons/gear-armor-17.webp":nc,"../art/icons/gear-armor-18.webp":rc,"../art/icons/gear-armor-19.webp":ic,"../art/icons/gear-armor-2.webp":ac,"../art/icons/gear-armor-3.webp":oc,"../art/icons/gear-armor-4.webp":sc,"../art/icons/gear-armor-5.webp":cc,"../art/icons/gear-armor-6.webp":lc,"../art/icons/gear-armor-7.webp":`data:image/webp;base64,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`,"../art/icons/gear-armor-8.webp":uc,"../art/icons/gear-armor-9.webp":dc,"../art/icons/gear-trinkets-0.webp":fc,"../art/icons/gear-trinkets-1.webp":pc,"../art/icons/gear-trinkets-10.webp":mc,"../art/icons/gear-trinkets-11.webp":hc,"../art/icons/gear-trinkets-12.webp":gc,"../art/icons/gear-trinkets-13.webp":`data:image/webp;base64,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`,"../art/icons/gear-trinkets-14.webp":_c,"../art/icons/gear-trinkets-15.webp":vc,"../art/icons/gear-trinkets-16.webp":yc,"../art/icons/gear-trinkets-17.webp":bc,"../art/icons/gear-trinkets-18.webp":xc,"../art/icons/gear-trinkets-19.webp":Sc,"../art/icons/gear-trinkets-2.webp":Cc,"../art/icons/gear-trinkets-3.webp":wc,"../art/icons/gear-trinkets-4.webp":Tc,"../art/icons/gear-trinkets-5.webp":Ec,"../art/icons/gear-trinkets-6.webp":el,"../art/icons/gear-trinkets-7.webp":tl,"../art/icons/gear-trinkets-8.webp":nl,"../art/icons/gear-trinkets-9.webp":rl,"../art/icons/gear-weapons-0.webp":il,"../art/icons/gear-weapons-1.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-10.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-11.webp":al,"../art/icons/gear-weapons-12.webp":ol,"../art/icons/gear-weapons-13.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-14.webp":sl,"../art/icons/gear-weapons-15.webp":cl,"../art/icons/gear-weapons-16.webp":ll,"../art/icons/gear-weapons-17.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-18.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-19.webp":ul,"../art/icons/gear-weapons-2.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-3.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-4.webp":dl,"../art/icons/gear-weapons-5.webp":fl,"../art/icons/gear-weapons-6.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-7.webp":pl,"../art/icons/gear-weapons-8.webp":`data:image/webp;base64,UklGRo4PAABXRUJQVlA4WAoAAAAQAAAAfwAAfwAAQUxQSBUHAAABDAVt20gJf9jb3T4CETEBnLWi/hlHUCkwbEWKlnbTorbNkCR9f2RzbM+yZ9a2bdu2bdu2bdtj27btroz4/z8zLgpXEZd7TkRMgNza2hxJiW9T2GQIBJMoOJhaaw9PS2tWdX3f+1bVX9VFBhExAfh/aIodIfrNkqgRtXm/J5mIGTzsH0DEDPZexXMaYCqi0BmqhKj1AN/o3zSGypFB+BMqZ/CCT5ntcTClKAGqq0JmcNjlLYCEShgcvoEdW/9HHREASoC6c59rCgpXgnP86BvaAgkBhlqP8laEOT0MBkiA5Ph//fjOITM4VbyfeEcnIKEEd64229r8p8YkQHLCn85nC44I25GWrfdTzksAbP2TZttNV+wK0OG/iHdpPu+AsO22Jhd2Pv/jrDbVv1w1jG3r360/5hf2bJn91B3D1rDQiyqz98M/TG0Am7OlvdiLExXnR24eMkKHKZ5VVa3znk0tol6dqBb16hy2ZsNKiVgrEyosWizO/9g6bNW9SqmKVFCpuOztZkEj/FCufDLH/GQ9GSodImPe9ZzNJclc+mgThJiMSRIDAE95zpIqkEEGUri/ZfMWzVu1btu+bfsWwSCUpqYb7/6Xl0pSDYt0Uq9+A4cMHz56/JQRu4ECAWq5+V6n3f7aj0PnrM+z4i6Qvaoq7Mtm/vOuCUJI2OrVHwYvXJ/74kwqWamqwtYVp27Rg7sEglp+67NMnLOORbSIZVmmUprZ9T+nKcJIOGYOFxwLa3GWZdSrVIvEjb2nAygMoE2fXW5Tx6UqDguyTEVVWMc/1hOEYPZ4bqm1FXgErAgo65yX9yRCQHu+stw5cbVzRSK6+tujaxBU2uqtFY4772JJVhh4dStQUGC2/7LgBCQhc7CPfOZjPYgQVjL7D5FWJSEzWaCr7yYYCgvInD9b8iCB7AFGkjV+uhVgAkPN3rg0E8mIAvBIRf2Ca6qQBMVg4+GX2pEqNf1Axeb+280QUjI1X/jN/k/GJKbYOT/1eEPBIIOHfSpDgFEwQJVARy1c8OuuIApFgiuctV09AjLJrIhmurLXaTUIpME5jc66BTsBjMs8t0tHf37/iS0DQTh8jSs41+TKu2BkqVnt4nH9fnjm5E3rKQwGey7yqXMsSy7Y01NaFxfnC/u8//StJ/dIEErCge+Pmr94+erD6fkm0y8JYOvsy7MPbzxqq1YEEAUCSI566ZNvfvj1wcPXn09WQarm+8e7tEsAEAJa07D7/ocefdK5V9761IycBaBjwKSI8981BUCEIFfVtfrCW7EN2PQJ85zP2IwMgkslAYObvBWpW875pQhQ+YROEMcSi0VE1Plfq4mCZbDLSrHNayxmEZFs9Q4wwSJsPKnQ2OzCnsPCwszW3x20lj+t3NBE7xq7yK/ZS9dKnrHvXwsKl7luti3cS2pnRu7vXvboB39PWLy6sfEQJKGCwS7ztNm4Z3Y845feyzLnWNafX9W6YZ+z7nvnm++OgAkVET2TW4uC2cny788/9rmZ6qwuPhIE1Lbb/thztieE2mCz6ewsXDi3YdBdnet2uWdYo82m7AwiAoBmLcJFaP+zWkmFk8k/v7IrUVW3M76YlvXqBgJAhJATmn6Wp5UaL3vtpmPqAUL97g/0f655CQAUMEOdR+dWcqfCn6d0bkIACNjo3GOrEUGDB7116tvGnAcbUGHTtoigwY7LtFRrFxd/HVtL5QgxJGr2u7dc7NzaGSOe2wQVxNHgXp+yFDs37u3Hj65CXA12WelsCZaVL+/cqR5xJVPzgy8wi6g67nWoQWwTXJFZx6qqks27oSUoMgZbzdOUS/Hn2xIhroSN/8hTZlFV8fMvqkdkyNT96gvOlfl7axDianCmpJJc5E/UxsZQhyG5let82fEgRJUMnvUpe1j4on1sDPZbwyxWcTbqDESWqO5Pn4oCtvX3vY1AcTE4XxyXks4/XVhFiKpBp1G5kzLt370GxIUMXvKWRUttH46rCFE1ODpVc6VsP+iAuBhq/eaq2ZSik08FIaoJHrxqHumG5ztFxuCo9e4L8WOOMIgnmaQKXad6MZb8066geJR8xVtqq+iG26soGkTNdjzjqb9TkZGwDN0ZhGjgiYL3XsvbTubfWYNoGmz940pNZIILv+8Higd9dHVhp+yQLn2mYzwSHJ3apko15vSEEEmiuj6+wShd/ncDomFwaebsTHa6+MiY3JanZodZL4eJR7sR+QZzypaeaigWQM2DsnkCY+WzLqpGPJNtfvFWtJwW9doVFA/CTkO9Y800yzRTFWH3XIuYgLDvQM1YVFVFhZ0uOJkQVcIuny1RZWZ2zjmb/bIxKCqgZI/H+y9Yx6rK6er5U26uQXRrtz338a8HTp23ZPaoPz9/dldQdID67nufe9dzb7x04/F7bVaLSNe27r51z5aEWBOhNFGkAFAx/o8aAFZQOCBSCAAAcCkAnQEqgACAAD5JIo1FIqIhFAsFACgEhLKAa1LQrz9FyFL9uBnuAPMB+u/6S+7r+AHu79AD9gOsT9AD9QOsk/cH2A/49/Uc1Q/l/4O99X928GfAh6X9u/VGxj9OGBv+w8vO9v1O+oF6z/z+8E2S9AL2Y+r/63wytRe9U8YDwyqAH8w/qf/X/u35AfJJ/1+Xr85/yX/l9wT+S/1P/g/372w/Zd+yHsefrkXAcyspyQhwAw4UN5eQjf+bwTQyS8YUohWdrP0uL3IgL9HfkERgYqv+38wq1+Zz8VI2gWUBw5+8bpu8H/6aAReSspMOe+ZCmzIJIVGvry/5mDTaFtQxg1/Q7wDm/NoiWwBdevQn68XFHmcFjxCLwSegtkQJcPHviPXZvfkDtlWuiu3dvXpkWuO/BMoGoQfZLMAuOsPooSOX//lINtrhedH+E0Xvc4FzlmU4AAD+/keAAjOFUeyJ0ZF9VpkmByXAXf1cF8WJ//ZtQgICtwwzdzWA3yqNa1A6K66RnYfX5Rqw1YHScEfPyO66SCdUs//80KXnVVFqL+ZMzq3RNJINM4voIbzI4Kv4sm5LMAyPeLhNVWYy0c6nKMgkkzdsvwFk+5fGkvdwk1L468OnIjAzEm0evloEGVc281HlW3HWuiBcdykwZkKRLtXa0SNbA4MZdG9/GkAM0WFPKVRaBC3FEIXKEkQ9e87Ym/qf9+v5er22g5YOxZXJkfRALKMZtiYtHPYjLBtMF/+D/UUVnsIGl9p+sRYV8gXqBFzX5i5CAa4tHm+yH37m1swhzhclYNhwbOG73yLxLz1xocslM2KOUxyt8wQinJrAV2HU0zecSZKgdTv+Gkm1U1dvW3HsPRHqnME0xRn9mEsFnEnW8XtVenVDikmwVPsyfeyAUHMAebBu5xlwGXb6/HZuIqJDcp2QQW2GftkjGGq6+kMsfHNJTyTichzO+kGgvfEvbmi3FP6AT2QjYTRqpX3XrCl1M/ZrCMQhgmsORznyBmQWhOPoiez7w8VeIS4byvIodwU1qOn8AGtRFnGBYaCSx2czrjtwZ6BI65ZTp0HBADq/of/9S+6RaLg54cNWiLoTmpVVBEKOVh+RNwLtUsliePEd6wbw4FMPwlO1atwC5Q4+JBlQV5VUVszTF0RGEgiPoeCL0nHhS6tDaHY60T8ngsTW+/Bn95h3Q4h5REMKRIYhVV8K80wBPPtk8jOWSx3JUPAguPqilIAYdoOkwJUw/pNIx1khiGLcmAy3pQuuCr0fhVmpHiQxKqC5GSHr40pup8R64rrHBJkaHi4bn5HwmKFkwR6hQulS+lEFovj/s/LzoMjw98NBFDWIO5XMUe7QeYVZ/JGljOvdRAz1kLRC0r6tgo275vtalJ55Z8V0smZ8iqWg5O5RzIky2SUlKu/Rfn5MPtmfxBPupYU9fFKm1htkC4PAh7oQLL1S/J5+WxxkkLT32Iy68fxh16Zw0Ln9MPIHHj4FHlYCn5tc7eWK7b+Vc8BzmbGPBc3iecndONfSr2S9gAjtqxGkPe5jQRcjZ1TqpFxJ/w05vAfWgInvmzOfYfZmQ30CksLS3b12dPUXhJRpC85roqR6r+oVJUgMnPYhjs4vpHx+qjITZX++bfuY+UyxmjUbkYN90Vza21SGMl6hX2roea5wfxwUtWyDrIaM+T9K3bftT9GCVAttf17qVCUzyFpuEqT2zAvZCqBn0ReMRde/ty02Z5JSdXscImFkYLLFf8zBx3yRWdVRMVQwqH5TxwBQ+YHfYtAj+F9m/g9xHVy7r1aqVhRRkGvC7+Pdov2IvyntImAl1urwzoXgxicVNXmkRJll3AZzuMK3pDyxhp1eqvOvgupPXQ1coFSTgDrRIEJuyDavtDQ+cGdK9uPLk9K9yO+wHMksi5qllbeXpyr2CMPLv4GmHPPXXkEPZ/1IflC9VDr6v3jedkAIdV+J2hl3N+iCmdKlepmfvmJCqVTZM1vI0sSPtH4FPr22FfIfaVTTfCPU0CNLqHd8okB+zIaMCsuzcfabsIIPCA0LWgZbUQbD262IObveG3b/Dmdq0cJ9tvxWE/xerS4TWJEQzXmt9jQBS6D+jPq0mqXDz6JJRePKYOvMwTWPoeAmMEqD+GD27pzujtc9HKJkqrIvZJozIUFrKv9JCAqzvue1sua5LwDcuUjESwuNuXogbX1Fm76fdDhjCArFc/r/mpHCXcooaOKOrmwwCSy+C5GXJH/f8mS22PB3hJluioiJt4hpZa2SdOiWIHYqtVbktrHsAE9Jierd0NtUnmhleL4Kx5pX3mw7fhi2IfmiTQTbjur7lr1iIscPDUG8iSvszXeeAPFlW+Lr0lYd85ZEQ5Tvpdeexj3+6w1wvvjNmPzGL5AsP+vFo5mJYJ42aEeFAtpNvKbfO8k9IPYVtMfIp9u61A5frDMz3HFLHcCRrYSuX5YmsHBVh9bCx5EBr/z8b/qM4zya7f9tF1Utz5ueLFHB53R2Rc3LPQ7zP6MtLhXvXXqQAAccyKKuSPXBTGhRppiHSjaqU7UZldk371YEOEFxzo699YCMXKOWmLKdaTD8AMucJaVFEmNbfE10vNIF/RzUpLR5br1HTiLegdB9IvSAZOFmBYPpzSVVLLyPWURK6yqDM8H7H0SbxWQAx+yJsyjcufeob3EyHSm4FWaf5xmZcAvFJ8Qh7hxFVYtkf76T4sK/w4PggYdwi7Js+pIGCESdwaXbtQvaPaqOU4EGhcANV0fLrzU/R2n+Nx1/8RgzNhZ3UvVhxEXBFcr8E7B0mYvXYylCcVNYys0GbQLauNrGTc3JEcqFIJxA0Vx1/wANbpyrBWlPAAAAAAAA`,"../art/icons/gear-weapons-9.webp":`data:image/webp;base64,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`,"../art/icons/ranks-0.webp":ml,"../art/icons/ranks-1.webp":hl,"../art/icons/ranks-10.webp":gl,"../art/icons/ranks-11.webp":_l,"../art/icons/ranks-2.webp":vl,"../art/icons/ranks-3.webp":yl,"../art/icons/ranks-4.webp":bl,"../art/icons/ranks-5.webp":xl,"../art/icons/ranks-6.webp":Sl,"../art/icons/ranks-7.webp":Cl,"../art/icons/ranks-8.webp":wl,"../art/icons/ranks-9.webp":Tl,"../art/icons/ui-0.webp":El,"../art/icons/ui-1.webp":eu,"../art/icons/ui-10.webp":tu,"../art/icons/ui-11.webp":nu,"../art/icons/ui-12.webp":ru,"../art/icons/ui-13.webp":iu,"../art/icons/ui-14.webp":au,"../art/icons/ui-15.webp":ou,"../art/icons/ui-2.webp":F,"../art/icons/ui-3.webp":`data:image/webp;base64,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`,"../art/icons/ui-4.webp":I,"../art/icons/ui-5.webp":su,"../art/icons/ui-6.webp":cu,"../art/icons/ui-7.webp":lu,"../art/icons/ui-8.webp":uu,"../art/icons/ui-9.webp":du,"../art/monsters/goblin_grunt.webp":fu,"../art/monsters/goblin_shaman.webp":pu,"../art/monsters/imp_marketing.webp":mu,"../art/monsters/mimic_accountant.webp":hu,"../art/monsters/ogre_bouncer.webp":gu,"../art/monsters/skeleton_clerk.webp":_u,"../art/monsters/slime_intern.webp":vu,"../art/monsters/spider_hr.webp":yu,"../art/v05/adventurers/barbarian_2.webp":bu,"../art/v05/adventurers/bard_2.webp":xu,"../art/v05/adventurers/cleric_2.webp":Su,"../art/v05/adventurers/knight_2.webp":Cu,"../art/v05/adventurers/mage_2.webp":wu,"../art/v05/adventurers/paladin_2.webp":Tu,"../art/v05/adventurers/ranger_2.webp":Eu,"../art/v05/adventurers/rogue_2.webp":ed,"../art/v05/backgrounds/boss_final.webp":td,"../art/v05/backgrounds/boss_mid.webp":nd,"../art/v05/backgrounds/boss_mini.webp":rd,"../art/v05/backgrounds/company_map.webp":id,"../art/v05/boards/basement.webp":ad,"../art/v05/boards/crypt.webp":od,"../art/v05/boards/foundry.webp":sd,"../art/v05/boards/sewer.webp":cd,"../art/v05/boards/tower.webp":ld,"../art/v05/boards/vault.webp":ud,"../art/v05/characters/barbarian_a_01.webp":dd,"../art/v05/characters/barbarian_a_02.webp":fd,"../art/v05/characters/barbarian_a_03.webp":pd,"../art/v05/characters/barbarian_a_04.webp":md,"../art/v05/characters/barbarian_a_05.webp":hd,"../art/v05/characters/barbarian_a_06.webp":gd,"../art/v05/characters/barbarian_a_07.webp":_d,"../art/v05/characters/barbarian_a_08.webp":vd,"../art/v05/characters/barbarian_a_09.webp":yd,"../art/v05/characters/barbarian_a_10.webp":bd,"../art/v05/characters/barbarian_a_11.webp":xd,"../art/v05/characters/barbarian_a_12.webp":Sd,"../art/v05/characters/barbarian_b_01.webp":Cd,"../art/v05/characters/barbarian_b_02.webp":wd,"../art/v05/characters/barbarian_b_03.webp":Td,"../art/v05/characters/barbarian_b_04.webp":Ed,"../art/v05/characters/barbarian_b_05.webp":ef,"../art/v05/characters/barbarian_b_06.webp":tf,"../art/v05/characters/barbarian_b_07.webp":nf,"../art/v05/characters/barbarian_b_08.webp":rf,"../art/v05/characters/barbarian_b_09.webp":af,"../art/v05/characters/barbarian_b_10.webp":of,"../art/v05/characters/barbarian_b_11.webp":sf,"../art/v05/characters/barbarian_b_12.webp":cf,"../art/v05/characters/bard_a_01.webp":lf,"../art/v05/characters/bard_a_02.webp":uf,"../art/v05/characters/bard_a_03.webp":df,"../art/v05/characters/bard_a_04.webp":ff,"../art/v05/characters/bard_a_05.webp":pf,"../art/v05/characters/bard_a_06.webp":mf,"../art/v05/characters/bard_a_07.webp":hf,"../art/v05/characters/bard_a_08.webp":gf,"../art/v05/characters/bard_a_09.webp":_f,"../art/v05/characters/bard_a_10.webp":vf,"../art/v05/characters/bard_a_11.webp":yf,"../art/v05/characters/bard_a_12.webp":bf,"../art/v05/characters/bard_b_01.webp":xf,"../art/v05/characters/bard_b_02.webp":Sf,"../art/v05/characters/bard_b_03.webp":Cf,"../art/v05/characters/bard_b_04.webp":wf,"../art/v05/characters/bard_b_05.webp":Tf,"../art/v05/characters/bard_b_06.webp":Ef,"../art/v05/characters/bard_b_07.webp":ep,"../art/v05/characters/bard_b_08.webp":tp,"../art/v05/characters/bard_b_09.webp":np,"../art/v05/characters/bard_b_10.webp":rp,"../art/v05/characters/bard_b_11.webp":ip,"../art/v05/characters/bard_b_12.webp":ap,"../art/v05/characters/cleric_a_01.webp":op,"../art/v05/characters/cleric_a_02.webp":sp,"../art/v05/characters/cleric_a_03.webp":cp,"../art/v05/characters/cleric_a_04.webp":lp,"../art/v05/characters/cleric_a_05.webp":up,"../art/v05/characters/cleric_a_06.webp":dp,"../art/v05/characters/cleric_a_07.webp":fp,"../art/v05/characters/cleric_a_08.webp":pp,"../art/v05/characters/cleric_a_09.webp":mp,"../art/v05/characters/cleric_a_10.webp":hp,"../art/v05/characters/cleric_a_11.webp":gp,"../art/v05/characters/cleric_a_12.webp":L,"../art/v05/characters/cleric_b_01.webp":R,"../art/v05/characters/cleric_b_02.webp":_p,"../art/v05/characters/cleric_b_03.webp":vp,"../art/v05/characters/cleric_b_04.webp":yp,"../art/v05/characters/cleric_b_05.webp":bp,"../art/v05/characters/cleric_b_06.webp":xp,"../art/v05/characters/cleric_b_07.webp":Sp,"../art/v05/characters/cleric_b_08.webp":Cp,"../art/v05/characters/cleric_b_09.webp":wp,"../art/v05/characters/cleric_b_10.webp":z,"../art/v05/characters/cleric_b_11.webp":Tp,"../art/v05/characters/cleric_b_12.webp":Ep,"../art/v05/characters/knight_a_01.webp":em,"../art/v05/characters/knight_a_02.webp":tm,"../art/v05/characters/knight_a_03.webp":nm,"../art/v05/characters/knight_a_04.webp":rm,"../art/v05/characters/knight_a_05.webp":im,"../art/v05/characters/knight_a_06.webp":am,"../art/v05/characters/knight_a_07.webp":om,"../art/v05/characters/knight_a_08.webp":sm,"../art/v05/characters/knight_a_09.webp":cm,"../art/v05/characters/knight_a_10.webp":lm,"../art/v05/characters/knight_a_11.webp":um,"../art/v05/characters/knight_a_12.webp":dm,"../art/v05/characters/knight_b_01.webp":fm,"../art/v05/characters/knight_b_02.webp":pm,"../art/v05/characters/knight_b_03.webp":mm,"../art/v05/characters/knight_b_04.webp":hm,"../art/v05/characters/knight_b_05.webp":gm,"../art/v05/characters/knight_b_06.webp":_m,"../art/v05/characters/knight_b_07.webp":vm,"../art/v05/characters/knight_b_08.webp":ym,"../art/v05/characters/knight_b_09.webp":bm,"../art/v05/characters/knight_b_10.webp":xm,"../art/v05/characters/knight_b_11.webp":Sm,"../art/v05/characters/knight_b_12.webp":Cm,"../art/v05/characters/mage_a_01.webp":wm,"../art/v05/characters/mage_a_02.webp":Tm,"../art/v05/characters/mage_a_03.webp":Em,"../art/v05/characters/mage_a_04.webp":eh,"../art/v05/characters/mage_a_05.webp":th,"../art/v05/characters/mage_a_06.webp":nh,"../art/v05/characters/mage_a_07.webp":rh,"../art/v05/characters/mage_a_08.webp":ih,"../art/v05/characters/mage_a_09.webp":ah,"../art/v05/characters/mage_a_10.webp":oh,"../art/v05/characters/mage_a_11.webp":sh,"../art/v05/characters/mage_a_12.webp":ch,"../art/v05/characters/mage_b_01.webp":lh,"../art/v05/characters/mage_b_02.webp":uh,"../art/v05/characters/mage_b_03.webp":dh,"../art/v05/characters/mage_b_04.webp":fh,"../art/v05/characters/mage_b_05.webp":ph,"../art/v05/characters/mage_b_06.webp":mh,"../art/v05/characters/mage_b_07.webp":hh,"../art/v05/characters/mage_b_08.webp":gh,"../art/v05/characters/mage_b_09.webp":_h,"../art/v05/characters/mage_b_10.webp":vh,"../art/v05/characters/mage_b_11.webp":yh,"../art/v05/characters/mage_b_12.webp":bh,"../art/v05/characters/paladin_a_01.webp":xh,"../art/v05/characters/paladin_a_02.webp":Sh,"../art/v05/characters/paladin_a_03.webp":Ch,"../art/v05/characters/paladin_a_04.webp":wh,"../art/v05/characters/paladin_a_05.webp":Th,"../art/v05/characters/paladin_a_06.webp":Eh,"../art/v05/characters/paladin_a_07.webp":eg,"../art/v05/characters/paladin_a_08.webp":tg,"../art/v05/characters/paladin_a_09.webp":ng,"../art/v05/characters/paladin_a_10.webp":rg,"../art/v05/characters/paladin_a_11.webp":ig,"../art/v05/characters/paladin_a_12.webp":ag,"../art/v05/characters/paladin_b_01.webp":og,"../art/v05/characters/paladin_b_02.webp":sg,"../art/v05/characters/paladin_b_03.webp":cg,"../art/v05/characters/paladin_b_04.webp":lg,"../art/v05/characters/paladin_b_05.webp":ug,"../art/v05/characters/paladin_b_06.webp":dg,"../art/v05/characters/paladin_b_07.webp":fg,"../art/v05/characters/paladin_b_08.webp":pg,"../art/v05/characters/paladin_b_09.webp":mg,"../art/v05/characters/paladin_b_10.webp":hg,"../art/v05/characters/paladin_b_11.webp":gg,"../art/v05/characters/paladin_b_12.webp":_g,"../art/v05/characters/ranger_a_01.webp":vg,"../art/v05/characters/ranger_a_02.webp":yg,"../art/v05/characters/ranger_a_03.webp":bg,"../art/v05/characters/ranger_a_04.webp":xg,"../art/v05/characters/ranger_a_05.webp":Sg,"../art/v05/characters/ranger_a_06.webp":Cg,"../art/v05/characters/ranger_a_07.webp":wg,"../art/v05/characters/ranger_a_08.webp":Tg,"../art/v05/characters/ranger_a_09.webp":Eg,"../art/v05/characters/ranger_a_10.webp":e_,"../art/v05/characters/ranger_a_11.webp":t_,"../art/v05/characters/ranger_a_12.webp":n_,"../art/v05/characters/ranger_b_01.webp":r_,"../art/v05/characters/ranger_b_02.webp":i_,"../art/v05/characters/ranger_b_03.webp":a_,"../art/v05/characters/ranger_b_04.webp":o_,"../art/v05/characters/ranger_b_05.webp":s_,"../art/v05/characters/ranger_b_06.webp":c_,"../art/v05/characters/ranger_b_07.webp":l_,"../art/v05/characters/ranger_b_08.webp":u_,"../art/v05/characters/ranger_b_09.webp":d_,"../art/v05/characters/ranger_b_10.webp":f_,"../art/v05/characters/ranger_b_11.webp":p_,"../art/v05/characters/ranger_b_12.webp":m_,"../art/v05/characters/rogue_a_01.webp":h_,"../art/v05/characters/rogue_a_02.webp":g_,"../art/v05/characters/rogue_a_03.webp":__,"../art/v05/characters/rogue_a_04.webp":v_,"../art/v05/characters/rogue_a_05.webp":y_,"../art/v05/characters/rogue_a_06.webp":b_,"../art/v05/characters/rogue_a_07.webp":x_,"../art/v05/characters/rogue_a_08.webp":S_,"../art/v05/characters/rogue_a_09.webp":C_,"../art/v05/characters/rogue_a_10.webp":w_,"../art/v05/characters/rogue_a_11.webp":T_,"../art/v05/characters/rogue_a_12.webp":E_,"../art/v05/characters/rogue_b_01.webp":e1,"../art/v05/characters/rogue_b_02.webp":t1,"../art/v05/characters/rogue_b_03.webp":n1,"../art/v05/characters/rogue_b_04.webp":r1,"../art/v05/characters/rogue_b_05.webp":i1,"../art/v05/characters/rogue_b_06.webp":a1,"../art/v05/characters/rogue_b_07.webp":o1,"../art/v05/characters/rogue_b_08.webp":s1,"../art/v05/characters/rogue_b_09.webp":c1,"../art/v05/characters/rogue_b_10.webp":l1,"../art/v05/characters/rogue_b_11.webp":u1,"../art/v05/characters/rogue_b_12.webp":d1,"../art/v05/characters/special_a_01.webp":f1,"../art/v05/characters/special_a_02.webp":p1,"../art/v05/characters/special_a_03.webp":m1,"../art/v05/characters/special_a_04.webp":h1,"../art/v05/characters/special_a_05.webp":g1,"../art/v05/characters/special_a_06.webp":_1,"../art/v05/characters/special_a_07.webp":v1,"../art/v05/characters/special_a_08.webp":B,"../art/v05/characters/special_a_09.webp":y1,"../art/v05/characters/special_a_10.webp":b1,"../art/v05/characters/special_a_11.webp":x1,"../art/v05/characters/special_a_12.webp":S1,"../art/v05/characters/special_b_01.webp":C1,"../art/v05/characters/special_b_02.webp":w1,"../art/v05/characters/special_b_03.webp":T1,"../art/v05/characters/special_b_04.webp":E1,"../art/v05/characters/special_b_05.webp":e0,"../art/v05/characters/special_b_06.webp":t0,"../art/v05/characters/special_b_07.webp":n0,"../art/v05/characters/special_b_08.webp":r0,"../art/v05/characters/special_b_09.webp":i0,"../art/v05/characters/special_b_10.webp":a0,"../art/v05/characters/special_b_11.webp":o0,"../art/v05/characters/special_b_12.webp":s0,"../art/v05/effects/arcane_memo.webp":c0,"../art/v05/effects/chain_lightning.webp":l0,"../art/v05/effects/fireball.webp":u0,"../art/v05/effects/ice_shard.webp":d0,"../art/v05/effects/meteor.webp":f0,"../art/v05/effects/paper_cut.webp":p0,"../art/v05/effects/poison_cloud.webp":m0,"../art/v05/effects/throwing_stars.webp":h0,"../art/v05/icons/board-0.webp":g0,"../art/v05/icons/board-1.webp":_0,"../art/v05/icons/board-10.webp":v0,"../art/v05/icons/board-11.webp":y0,"../art/v05/icons/board-12.webp":b0,"../art/v05/icons/board-13.webp":x0,"../art/v05/icons/board-14.webp":S0,"../art/v05/icons/board-15.webp":C0,"../art/v05/icons/board-2.webp":w0,"../art/v05/icons/board-3.webp":T0,"../art/v05/icons/board-4.webp":E0,"../art/v05/icons/board-5.webp":ev,"../art/v05/icons/board-6.webp":tv,"../art/v05/icons/board-7.webp":nv,"../art/v05/icons/board-8.webp":rv,"../art/v05/icons/board-9.webp":iv,"../art/v05/icons/traps-0.webp":av,"../art/v05/icons/traps-1.webp":V,"../art/v05/icons/traps-10.webp":ov,"../art/v05/icons/traps-2.webp":sv,"../art/v05/icons/traps-3.webp":cv,"../art/v05/icons/traps-4.webp":lv,"../art/v05/icons/traps-5.webp":uv,"../art/v05/icons/traps-6.webp":dv,"../art/v05/icons/traps-7.webp":fv,"../art/v05/icons/traps-8.webp":pv,"../art/v05/icons/traps-9.webp":mv,"../art/v05/monsters/goblin_grunt_a_01.webp":hv,"../art/v05/monsters/goblin_grunt_a_02.webp":gv,"../art/v05/monsters/goblin_grunt_a_03.webp":_v,"../art/v05/monsters/goblin_grunt_a_04.webp":vv,"../art/v05/monsters/goblin_grunt_a_05.webp":yv,"../art/v05/monsters/goblin_grunt_a_06.webp":bv,"../art/v05/monsters/goblin_grunt_a_07.webp":H,"../art/v05/monsters/goblin_grunt_a_08.webp":xv,"../art/v05/monsters/goblin_grunt_a_09.webp":Sv,"../art/v05/monsters/goblin_grunt_a_10.webp":Cv,"../art/v05/monsters/goblin_grunt_a_11.webp":wv,"../art/v05/monsters/goblin_grunt_a_12.webp":Tv,"../art/v05/monsters/goblin_grunt_b_01.webp":Ev,"../art/v05/monsters/goblin_grunt_b_02.webp":ey,"../art/v05/monsters/goblin_grunt_b_03.webp":ty,"../art/v05/monsters/goblin_grunt_b_04.webp":ny,"../art/v05/monsters/goblin_grunt_b_05.webp":ry,"../art/v05/monsters/goblin_grunt_b_06.webp":iy,"../art/v05/monsters/goblin_grunt_b_07.webp":ay,"../art/v05/monsters/goblin_grunt_b_08.webp":oy,"../art/v05/monsters/goblin_grunt_b_09.webp":sy,"../art/v05/monsters/goblin_grunt_b_10.webp":cy,"../art/v05/monsters/goblin_grunt_b_11.webp":ly,"../art/v05/monsters/goblin_grunt_b_12.webp":uy,"../art/v05/monsters/goblin_shaman_a_01.webp":dy,"../art/v05/monsters/goblin_shaman_a_02.webp":fy,"../art/v05/monsters/goblin_shaman_a_03.webp":py,"../art/v05/monsters/goblin_shaman_a_04.webp":my,"../art/v05/monsters/goblin_shaman_a_05.webp":hy,"../art/v05/monsters/goblin_shaman_a_06.webp":gy,"../art/v05/monsters/goblin_shaman_a_07.webp":_y,"../art/v05/monsters/goblin_shaman_a_08.webp":vy,"../art/v05/monsters/goblin_shaman_a_09.webp":yy,"../art/v05/monsters/goblin_shaman_a_10.webp":by,"../art/v05/monsters/goblin_shaman_a_11.webp":xy,"../art/v05/monsters/goblin_shaman_a_12.webp":Sy,"../art/v05/monsters/goblin_shaman_b_01.webp":Cy,"../art/v05/monsters/goblin_shaman_b_02.webp":wy,"../art/v05/monsters/goblin_shaman_b_03.webp":Ty,"../art/v05/monsters/goblin_shaman_b_04.webp":Ey,"../art/v05/monsters/goblin_shaman_b_05.webp":U,"../art/v05/monsters/goblin_shaman_b_06.webp":W,"../art/v05/monsters/goblin_shaman_b_07.webp":G,"../art/v05/monsters/goblin_shaman_b_08.webp":K,"../art/v05/monsters/goblin_shaman_b_09.webp":q,"../art/v05/monsters/goblin_shaman_b_10.webp":e2,"../art/v05/monsters/goblin_shaman_b_11.webp":t2,"../art/v05/monsters/goblin_shaman_b_12.webp":n2,"../art/v05/monsters/imp_marketing_a_01.webp":r2,"../art/v05/monsters/imp_marketing_a_02.webp":i2,"../art/v05/monsters/imp_marketing_a_03.webp":J,"../art/v05/monsters/imp_marketing_a_04.webp":a2,"../art/v05/monsters/imp_marketing_a_05.webp":o2,"../art/v05/monsters/imp_marketing_a_06.webp":s2,"../art/v05/monsters/imp_marketing_a_07.webp":c2,"../art/v05/monsters/imp_marketing_a_08.webp":l2,"../art/v05/monsters/imp_marketing_a_09.webp":u2,"../art/v05/monsters/imp_marketing_a_10.webp":d2,"../art/v05/monsters/imp_marketing_a_11.webp":f2,"../art/v05/monsters/imp_marketing_a_12.webp":p2,"../art/v05/monsters/imp_marketing_b_01.webp":m2,"../art/v05/monsters/imp_marketing_b_02.webp":h2,"../art/v05/monsters/imp_marketing_b_03.webp":g2,"../art/v05/monsters/imp_marketing_b_04.webp":_2,"../art/v05/monsters/imp_marketing_b_05.webp":Y,"../art/v05/monsters/imp_marketing_b_06.webp":v2,"../art/v05/monsters/imp_marketing_b_07.webp":y2,"../art/v05/monsters/imp_marketing_b_08.webp":b2,"../art/v05/monsters/imp_marketing_b_09.webp":x2,"../art/v05/monsters/imp_marketing_b_10.webp":S2,"../art/v05/monsters/imp_marketing_b_11.webp":C2,"../art/v05/monsters/imp_marketing_b_12.webp":w2,"../art/v05/monsters/mimic_accountant_a_01.webp":T2,"../art/v05/monsters/mimic_accountant_a_02.webp":E2,"../art/v05/monsters/mimic_accountant_a_03.webp":e4,"../art/v05/monsters/mimic_accountant_a_04.webp":t4,"../art/v05/monsters/mimic_accountant_a_05.webp":n4,"../art/v05/monsters/mimic_accountant_a_06.webp":r4,"../art/v05/monsters/mimic_accountant_a_07.webp":i4,"../art/v05/monsters/mimic_accountant_a_08.webp":a4,"../art/v05/monsters/mimic_accountant_a_09.webp":o4,"../art/v05/monsters/mimic_accountant_a_10.webp":s4,"../art/v05/monsters/mimic_accountant_a_11.webp":c4,"../art/v05/monsters/mimic_accountant_a_12.webp":l4,"../art/v05/monsters/mimic_accountant_b_01.webp":u4,"../art/v05/monsters/mimic_accountant_b_02.webp":d4,"../art/v05/monsters/mimic_accountant_b_03.webp":f4,"../art/v05/monsters/mimic_accountant_b_04.webp":p4,"../art/v05/monsters/mimic_accountant_b_05.webp":m4,"../art/v05/monsters/mimic_accountant_b_06.webp":h4,"../art/v05/monsters/mimic_accountant_b_07.webp":g4,"../art/v05/monsters/mimic_accountant_b_08.webp":_4,"../art/v05/monsters/mimic_accountant_b_09.webp":v4,"../art/v05/monsters/mimic_accountant_b_10.webp":y4,"../art/v05/monsters/mimic_accountant_b_11.webp":b4,"../art/v05/monsters/mimic_accountant_b_12.webp":x4,"../art/v05/monsters/office_staff_a_01.webp":S4,"../art/v05/monsters/office_staff_a_02.webp":C4,"../art/v05/monsters/office_staff_a_03.webp":w4,"../art/v05/monsters/office_staff_a_04.webp":T4,"../art/v05/monsters/office_staff_a_05.webp":E4,"../art/v05/monsters/office_staff_a_06.webp":e3,"../art/v05/monsters/office_staff_a_07.webp":t3,"../art/v05/monsters/office_staff_a_08.webp":n3,"../art/v05/monsters/office_staff_a_09.webp":r3,"../art/v05/monsters/office_staff_a_10.webp":i3,"../art/v05/monsters/office_staff_a_11.webp":a3,"../art/v05/monsters/office_staff_a_12.webp":o3,"../art/v05/monsters/office_staff_b_01.webp":s3,"../art/v05/monsters/office_staff_b_02.webp":c3,"../art/v05/monsters/office_staff_b_03.webp":l3,"../art/v05/monsters/office_staff_b_04.webp":u3,"../art/v05/monsters/office_staff_b_05.webp":X,"../art/v05/monsters/office_staff_b_06.webp":d3,"../art/v05/monsters/office_staff_b_07.webp":f3,"../art/v05/monsters/office_staff_b_08.webp":p3,"../art/v05/monsters/office_staff_b_09.webp":m3,"../art/v05/monsters/office_staff_b_10.webp":h3,"../art/v05/monsters/office_staff_b_11.webp":g3,"../art/v05/monsters/office_staff_b_12.webp":_3,"../art/v05/monsters/ogre_bouncer_a_01.webp":v3,"../art/v05/monsters/ogre_bouncer_a_02.webp":y3,"../art/v05/monsters/ogre_bouncer_a_03.webp":b3,"../art/v05/monsters/ogre_bouncer_a_04.webp":x3,"../art/v05/monsters/ogre_bouncer_a_05.webp":S3,"../art/v05/monsters/ogre_bouncer_a_06.webp":C3,"../art/v05/monsters/ogre_bouncer_a_07.webp":w3,"../art/v05/monsters/ogre_bouncer_a_08.webp":T3,"../art/v05/monsters/ogre_bouncer_a_09.webp":E3,"../art/v05/monsters/ogre_bouncer_a_10.webp":e6,"../art/v05/monsters/ogre_bouncer_a_11.webp":t6,"../art/v05/monsters/ogre_bouncer_a_12.webp":n6,"../art/v05/monsters/ogre_bouncer_b_01.webp":r6,"../art/v05/monsters/ogre_bouncer_b_02.webp":i6,"../art/v05/monsters/ogre_bouncer_b_03.webp":a6,"../art/v05/monsters/ogre_bouncer_b_04.webp":o6,"../art/v05/monsters/ogre_bouncer_b_05.webp":s6,"../art/v05/monsters/ogre_bouncer_b_06.webp":c6,"../art/v05/monsters/ogre_bouncer_b_07.webp":l6,"../art/v05/monsters/ogre_bouncer_b_08.webp":Z,"../art/v05/monsters/ogre_bouncer_b_09.webp":u6,"../art/v05/monsters/ogre_bouncer_b_10.webp":d6,"../art/v05/monsters/ogre_bouncer_b_11.webp":f6,"../art/v05/monsters/ogre_bouncer_b_12.webp":p6,"../art/v05/monsters/skeleton_clerk_a_01.webp":m6,"../art/v05/monsters/skeleton_clerk_a_02.webp":h6,"../art/v05/monsters/skeleton_clerk_a_03.webp":g6,"../art/v05/monsters/skeleton_clerk_a_04.webp":_6,"../art/v05/monsters/skeleton_clerk_a_05.webp":v6,"../art/v05/monsters/skeleton_clerk_a_06.webp":y6,"../art/v05/monsters/skeleton_clerk_a_07.webp":b6,"../art/v05/monsters/skeleton_clerk_a_08.webp":x6,"../art/v05/monsters/skeleton_clerk_a_09.webp":S6,"../art/v05/monsters/skeleton_clerk_a_10.webp":Q,"../art/v05/monsters/skeleton_clerk_a_11.webp":C6,"../art/v05/monsters/skeleton_clerk_a_12.webp":w6,"../art/v05/monsters/skeleton_clerk_b_01.webp":T6,"../art/v05/monsters/skeleton_clerk_b_02.webp":E6,"../art/v05/monsters/skeleton_clerk_b_03.webp":eb,"../art/v05/monsters/skeleton_clerk_b_04.webp":tb,"../art/v05/monsters/skeleton_clerk_b_05.webp":nb,"../art/v05/monsters/skeleton_clerk_b_06.webp":rb,"../art/v05/monsters/skeleton_clerk_b_07.webp":ib,"../art/v05/monsters/skeleton_clerk_b_08.webp":ab,"../art/v05/monsters/skeleton_clerk_b_09.webp":ob,"../art/v05/monsters/skeleton_clerk_b_10.webp":sb,"../art/v05/monsters/skeleton_clerk_b_11.webp":cb,"../art/v05/monsters/skeleton_clerk_b_12.webp":lb,"../art/v05/monsters/slime_intern_a_01.webp":ub,"../art/v05/monsters/slime_intern_a_02.webp":db,"../art/v05/monsters/slime_intern_a_03.webp":fb,"../art/v05/monsters/slime_intern_a_04.webp":pb,"../art/v05/monsters/slime_intern_a_05.webp":mb,"../art/v05/monsters/slime_intern_a_06.webp":hb,"../art/v05/monsters/slime_intern_a_07.webp":gb,"../art/v05/monsters/slime_intern_a_08.webp":_b,"../art/v05/monsters/slime_intern_a_09.webp":vb,"../art/v05/monsters/slime_intern_a_10.webp":yb,"../art/v05/monsters/slime_intern_a_11.webp":bb,"../art/v05/monsters/slime_intern_a_12.webp":xb,"../art/v05/monsters/slime_intern_b_01.webp":Sb,"../art/v05/monsters/slime_intern_b_02.webp":Cb,"../art/v05/monsters/slime_intern_b_03.webp":wb,"../art/v05/monsters/slime_intern_b_04.webp":Tb,"../art/v05/monsters/slime_intern_b_05.webp":Eb,"../art/v05/monsters/slime_intern_b_06.webp":e8,"../art/v05/monsters/slime_intern_b_07.webp":t8,"../art/v05/monsters/slime_intern_b_08.webp":n8,"../art/v05/monsters/slime_intern_b_09.webp":r8,"../art/v05/monsters/slime_intern_b_10.webp":i8,"../art/v05/monsters/slime_intern_b_11.webp":a8,"../art/v05/monsters/slime_intern_b_12.webp":o8,"../art/v05/monsters/spider_hr_a_01.webp":s8,"../art/v05/monsters/spider_hr_a_02.webp":c8,"../art/v05/monsters/spider_hr_a_03.webp":l8,"../art/v05/monsters/spider_hr_a_04.webp":u8,"../art/v05/monsters/spider_hr_a_05.webp":d8,"../art/v05/monsters/spider_hr_a_06.webp":f8,"../art/v05/monsters/spider_hr_a_07.webp":p8,"../art/v05/monsters/spider_hr_a_08.webp":m8,"../art/v05/monsters/spider_hr_a_09.webp":h8,"../art/v05/monsters/spider_hr_a_10.webp":g8,"../art/v05/monsters/spider_hr_a_11.webp":_8,"../art/v05/monsters/spider_hr_a_12.webp":v8,"../art/v05/monsters/spider_hr_b_01.webp":y8,"../art/v05/monsters/spider_hr_b_02.webp":b8,"../art/v05/monsters/spider_hr_b_03.webp":x8,"../art/v05/monsters/spider_hr_b_04.webp":S8,"../art/v05/monsters/spider_hr_b_05.webp":C8,"../art/v05/monsters/spider_hr_b_06.webp":w8,"../art/v05/monsters/spider_hr_b_07.webp":T8,"../art/v05/monsters/spider_hr_b_08.webp":E8,"../art/v05/monsters/spider_hr_b_09.webp":ex,"../art/v05/monsters/spider_hr_b_10.webp":tx,"../art/v05/monsters/spider_hr_b_11.webp":nx,"../art/v05/monsters/spider_hr_b_12.webp":rx}),wx=(e,t)=>Cx[`../art/${e}/${t}.webp`],Tx={goblin_grunt:Sx(`GOBLIN_GUARD`,`recover`),slime_intern:Sx(`SLIME_ARCHIVIST`,`recover`),goblin_shaman:Sx(`GOBLIN_KING`,`anticipate`),skeleton_clerk:Sx(`SKELETON_CLERK`,`recover`),mimic_accountant:Sx(`MIMIC`,`recover`),imp_marketing:Sx(`GARGOYLE`,`recover`),ogre_bouncer:Sx(`WARDEN`,`recover`),spider_hr:Sx(`SPIDER`,`recover`)},Ex={knight:Sx(`WARRIOR`,`recover`),mage:Sx(`MAGE`,`recover`),cleric:Sx(`CLERIC`,`recover`),rogue:Sx(`ROGUE`,`recover`),ranger:Sx(`RANGER`,`recover`),barbarian:{sheet:`adventurers`,index:3},bard:{sheet:`adventurers`,index:10},paladin:Sx(`PALADIN`,`recover`),champion_paladin:Sx(`PALADIN`,`anticipate`),champion_archmage:Sx(`MAGE`,`anticipate`),champion_bard:{sheet:`adventurers`,index:11}};function e5({kind:e,id:t,className:n=``,style:r}){let i=wx(e===`monster`?`monsters`:`adventurers`,t);if(i)return $.jsx(`img`,{src:i,alt:``,"aria-hidden":`true`,className:`v4-sprite ${n}`,style:r,draggable:!1});let a=(e===`monster`?Tx:Ex)[t]??{sheet:`employees`,index:0};return $.jsx(yx,{...a,className:`v4-sprite v4-sprite-atlas ${n}`,style:r})}function t5({defId:e,rarity:t,className:n=``}){let r=Tn(e),i=wx(`icons`,`${r.icon.sheet}-${r.icon.cell}`),a=[...e].reduce((e,t)=>e*31+t.charCodeAt(0)>>>0,7)%36;return $.jsx(`span`,{className:`v4-gear-icon rarity-${t} ${n}`,children:i?$.jsx(`img`,{src:i,alt:``,"aria-hidden":`true`,draggable:!1}):$.jsx(yx,{sheet:`gear`,index:a})})}function n5({id:e,children:t}){let n=wx(`backgrounds`,e);return n?$.jsxs(`div`,{className:`v4-scene-banner`,children:[$.jsx(`img`,{src:n,alt:``,"aria-hidden":`true`,draggable:!1}),t]}):null}function r5({id:e}){let t=wx(`backgrounds`,e);return t?$.jsx(`img`,{className:`v4-bg-img`,src:t,alt:``,"aria-hidden":`true`,draggable:!1}):$.jsx(`div`,{className:`v4-bg-fallback v4-bg-${e}`,"aria-hidden":`true`})}var i5=[`gold`,`soul`,`might`,`grit`,`hustle`,`luck`,`sorcery`,`crew`,`tavern`,`blacksmith`,`floor`,`card`,`chest`,`promotion`,`lock`,`speed`],a5={gold:`🪙`,soul:`👻`,might:`💪`,grit:`🛡️`,hustle:`👟`,luck:`🍀`,sorcery:`📖`,crew:`👺`,tavern:`🍺`,blacksmith:`⚒️`,floor:`🪜`,card:`🃏`,chest:`🧰`,promotion:`💼`,lock:`🔒`,speed:`⏩`};function o5({name:e,className:t=``}){let n=wx(`icons`,`ui-${i5.indexOf(e)}`);return n?$.jsx(`img`,{className:`v4-ui-icon ${t}`,src:n,alt:``,"aria-hidden":`true`,draggable:!1}):$.jsx(`span`,{className:`v4-ui-icon v4-ui-emoji ${t}`,"aria-hidden":`true`,children:a5[e]})}function s5({rank:e}){let t=wx(`icons`,`ranks-${e-1}`);return t?$.jsx(`img`,{className:`v4-rank-badge`,src:t,alt:``,"aria-hidden":`true`}):$.jsx(`span`,{className:`v4-rank-badge v4-rank-fallback`,"aria-hidden":`true`,children:e})}var c5=Object.assign({"../art/v05/adventurers/barbarian_2.webp":bu,"../art/v05/adventurers/bard_2.webp":xu,"../art/v05/adventurers/cleric_2.webp":Su,"../art/v05/adventurers/knight_2.webp":Cu,"../art/v05/adventurers/mage_2.webp":wu,"../art/v05/adventurers/paladin_2.webp":Tu,"../art/v05/adventurers/ranger_2.webp":Eu,"../art/v05/adventurers/rogue_2.webp":ed,"../art/v05/backgrounds/boss_final.webp":td,"../art/v05/backgrounds/boss_mid.webp":nd,"../art/v05/backgrounds/boss_mini.webp":rd,"../art/v05/backgrounds/company_map.webp":id,"../art/v05/boards/basement.webp":ad,"../art/v05/boards/crypt.webp":od,"../art/v05/boards/foundry.webp":sd,"../art/v05/boards/sewer.webp":cd,"../art/v05/boards/tower.webp":ld,"../art/v05/boards/vault.webp":ud,"../art/v05/characters/barbarian_a_01.webp":dd,"../art/v05/characters/barbarian_a_02.webp":fd,"../art/v05/characters/barbarian_a_03.webp":pd,"../art/v05/characters/barbarian_a_04.webp":md,"../art/v05/characters/barbarian_a_05.webp":hd,"../art/v05/characters/barbarian_a_06.webp":gd,"../art/v05/characters/barbarian_a_07.webp":_d,"../art/v05/characters/barbarian_a_08.webp":vd,"../art/v05/characters/barbarian_a_09.webp":yd,"../art/v05/characters/barbarian_a_10.webp":bd,"../art/v05/characters/barbarian_a_11.webp":xd,"../art/v05/characters/barbarian_a_12.webp":Sd,"../art/v05/characters/barbarian_b_01.webp":Cd,"../art/v05/characters/barbarian_b_02.webp":wd,"../art/v05/characters/barbarian_b_03.webp":Td,"../art/v05/characters/barbarian_b_04.webp":Ed,"../art/v05/characters/barbarian_b_05.webp":ef,"../art/v05/characters/barbarian_b_06.webp":tf,"../art/v05/characters/barbarian_b_07.webp":nf,"../art/v05/characters/barbarian_b_08.webp":rf,"../art/v05/characters/barbarian_b_09.webp":af,"../art/v05/characters/barbarian_b_10.webp":of,"../art/v05/characters/barbarian_b_11.webp":sf,"../art/v05/characters/barbarian_b_12.webp":cf,"../art/v05/characters/bard_a_01.webp":lf,"../art/v05/characters/bard_a_02.webp":uf,"../art/v05/characters/bard_a_03.webp":df,"../art/v05/characters/bard_a_04.webp":ff,"../art/v05/characters/bard_a_05.webp":pf,"../art/v05/characters/bard_a_06.webp":mf,"../art/v05/characters/bard_a_07.webp":hf,"../art/v05/characters/bard_a_08.webp":gf,"../art/v05/characters/bard_a_09.webp":_f,"../art/v05/characters/bard_a_10.webp":vf,"../art/v05/characters/bard_a_11.webp":yf,"../art/v05/characters/bard_a_12.webp":bf,"../art/v05/characters/bard_b_01.webp":xf,"../art/v05/characters/bard_b_02.webp":Sf,"../art/v05/characters/bard_b_03.webp":Cf,"../art/v05/characters/bard_b_04.webp":wf,"../art/v05/characters/bard_b_05.webp":Tf,"../art/v05/characters/bard_b_06.webp":Ef,"../art/v05/characters/bard_b_07.webp":ep,"../art/v05/characters/bard_b_08.webp":tp,"../art/v05/characters/bard_b_09.webp":np,"../art/v05/characters/bard_b_10.webp":rp,"../art/v05/characters/bard_b_11.webp":ip,"../art/v05/characters/bard_b_12.webp":ap,"../art/v05/characters/cleric_a_01.webp":op,"../art/v05/characters/cleric_a_02.webp":sp,"../art/v05/characters/cleric_a_03.webp":cp,"../art/v05/characters/cleric_a_04.webp":lp,"../art/v05/characters/cleric_a_05.webp":up,"../art/v05/characters/cleric_a_06.webp":dp,"../art/v05/characters/cleric_a_07.webp":fp,"../art/v05/characters/cleric_a_08.webp":pp,"../art/v05/characters/cleric_a_09.webp":mp,"../art/v05/characters/cleric_a_10.webp":hp,"../art/v05/characters/cleric_a_11.webp":gp,"../art/v05/characters/cleric_a_12.webp":L,"../art/v05/characters/cleric_b_01.webp":R,"../art/v05/characters/cleric_b_02.webp":_p,"../art/v05/characters/cleric_b_03.webp":vp,"../art/v05/characters/cleric_b_04.webp":yp,"../art/v05/characters/cleric_b_05.webp":bp,"../art/v05/characters/cleric_b_06.webp":xp,"../art/v05/characters/cleric_b_07.webp":Sp,"../art/v05/characters/cleric_b_08.webp":Cp,"../art/v05/characters/cleric_b_09.webp":wp,"../art/v05/characters/cleric_b_10.webp":z,"../art/v05/characters/cleric_b_11.webp":Tp,"../art/v05/characters/cleric_b_12.webp":Ep,"../art/v05/characters/knight_a_01.webp":em,"../art/v05/characters/knight_a_02.webp":tm,"../art/v05/characters/knight_a_03.webp":nm,"../art/v05/characters/knight_a_04.webp":rm,"../art/v05/characters/knight_a_05.webp":im,"../art/v05/characters/knight_a_06.webp":am,"../art/v05/characters/knight_a_07.webp":om,"../art/v05/characters/knight_a_08.webp":sm,"../art/v05/characters/knight_a_09.webp":cm,"../art/v05/characters/knight_a_10.webp":lm,"../art/v05/characters/knight_a_11.webp":um,"../art/v05/characters/knight_a_12.webp":dm,"../art/v05/characters/knight_b_01.webp":fm,"../art/v05/characters/knight_b_02.webp":pm,"../art/v05/characters/knight_b_03.webp":mm,"../art/v05/characters/knight_b_04.webp":hm,"../art/v05/characters/knight_b_05.webp":gm,"../art/v05/characters/knight_b_06.webp":_m,"../art/v05/characters/knight_b_07.webp":vm,"../art/v05/characters/knight_b_08.webp":ym,"../art/v05/characters/knight_b_09.webp":bm,"../art/v05/characters/knight_b_10.webp":xm,"../art/v05/characters/knight_b_11.webp":Sm,"../art/v05/characters/knight_b_12.webp":Cm,"../art/v05/characters/mage_a_01.webp":wm,"../art/v05/characters/mage_a_02.webp":Tm,"../art/v05/characters/mage_a_03.webp":Em,"../art/v05/characters/mage_a_04.webp":eh,"../art/v05/characters/mage_a_05.webp":th,"../art/v05/characters/mage_a_06.webp":nh,"../art/v05/characters/mage_a_07.webp":rh,"../art/v05/characters/mage_a_08.webp":ih,"../art/v05/characters/mage_a_09.webp":ah,"../art/v05/characters/mage_a_10.webp":oh,"../art/v05/characters/mage_a_11.webp":sh,"../art/v05/characters/mage_a_12.webp":ch,"../art/v05/characters/mage_b_01.webp":lh,"../art/v05/characters/mage_b_02.webp":uh,"../art/v05/characters/mage_b_03.webp":dh,"../art/v05/characters/mage_b_04.webp":fh,"../art/v05/characters/mage_b_05.webp":ph,"../art/v05/characters/mage_b_06.webp":mh,"../art/v05/characters/mage_b_07.webp":hh,"../art/v05/characters/mage_b_08.webp":gh,"../art/v05/characters/mage_b_09.webp":_h,"../art/v05/characters/mage_b_10.webp":vh,"../art/v05/characters/mage_b_11.webp":yh,"../art/v05/characters/mage_b_12.webp":bh,"../art/v05/characters/paladin_a_01.webp":xh,"../art/v05/characters/paladin_a_02.webp":Sh,"../art/v05/characters/paladin_a_03.webp":Ch,"../art/v05/characters/paladin_a_04.webp":wh,"../art/v05/characters/paladin_a_05.webp":Th,"../art/v05/characters/paladin_a_06.webp":Eh,"../art/v05/characters/paladin_a_07.webp":eg,"../art/v05/characters/paladin_a_08.webp":tg,"../art/v05/characters/paladin_a_09.webp":ng,"../art/v05/characters/paladin_a_10.webp":rg,"../art/v05/characters/paladin_a_11.webp":ig,"../art/v05/characters/paladin_a_12.webp":ag,"../art/v05/characters/paladin_b_01.webp":og,"../art/v05/characters/paladin_b_02.webp":sg,"../art/v05/characters/paladin_b_03.webp":cg,"../art/v05/characters/paladin_b_04.webp":lg,"../art/v05/characters/paladin_b_05.webp":ug,"../art/v05/characters/paladin_b_06.webp":dg,"../art/v05/characters/paladin_b_07.webp":fg,"../art/v05/characters/paladin_b_08.webp":pg,"../art/v05/characters/paladin_b_09.webp":mg,"../art/v05/characters/paladin_b_10.webp":hg,"../art/v05/characters/paladin_b_11.webp":gg,"../art/v05/characters/paladin_b_12.webp":_g,"../art/v05/characters/ranger_a_01.webp":vg,"../art/v05/characters/ranger_a_02.webp":yg,"../art/v05/characters/ranger_a_03.webp":bg,"../art/v05/characters/ranger_a_04.webp":xg,"../art/v05/characters/ranger_a_05.webp":Sg,"../art/v05/characters/ranger_a_06.webp":Cg,"../art/v05/characters/ranger_a_07.webp":wg,"../art/v05/characters/ranger_a_08.webp":Tg,"../art/v05/characters/ranger_a_09.webp":Eg,"../art/v05/characters/ranger_a_10.webp":e_,"../art/v05/characters/ranger_a_11.webp":t_,"../art/v05/characters/ranger_a_12.webp":n_,"../art/v05/characters/ranger_b_01.webp":r_,"../art/v05/characters/ranger_b_02.webp":i_,"../art/v05/characters/ranger_b_03.webp":a_,"../art/v05/characters/ranger_b_04.webp":o_,"../art/v05/characters/ranger_b_05.webp":s_,"../art/v05/characters/ranger_b_06.webp":c_,"../art/v05/characters/ranger_b_07.webp":l_,"../art/v05/characters/ranger_b_08.webp":u_,"../art/v05/characters/ranger_b_09.webp":d_,"../art/v05/characters/ranger_b_10.webp":f_,"../art/v05/characters/ranger_b_11.webp":p_,"../art/v05/characters/ranger_b_12.webp":m_,"../art/v05/characters/rogue_a_01.webp":h_,"../art/v05/characters/rogue_a_02.webp":g_,"../art/v05/characters/rogue_a_03.webp":__,"../art/v05/characters/rogue_a_04.webp":v_,"../art/v05/characters/rogue_a_05.webp":y_,"../art/v05/characters/rogue_a_06.webp":b_,"../art/v05/characters/rogue_a_07.webp":x_,"../art/v05/characters/rogue_a_08.webp":S_,"../art/v05/characters/rogue_a_09.webp":C_,"../art/v05/characters/rogue_a_10.webp":w_,"../art/v05/characters/rogue_a_11.webp":T_,"../art/v05/characters/rogue_a_12.webp":E_,"../art/v05/characters/rogue_b_01.webp":e1,"../art/v05/characters/rogue_b_02.webp":t1,"../art/v05/characters/rogue_b_03.webp":n1,"../art/v05/characters/rogue_b_04.webp":r1,"../art/v05/characters/rogue_b_05.webp":i1,"../art/v05/characters/rogue_b_06.webp":a1,"../art/v05/characters/rogue_b_07.webp":o1,"../art/v05/characters/rogue_b_08.webp":s1,"../art/v05/characters/rogue_b_09.webp":c1,"../art/v05/characters/rogue_b_10.webp":l1,"../art/v05/characters/rogue_b_11.webp":u1,"../art/v05/characters/rogue_b_12.webp":d1,"../art/v05/characters/special_a_01.webp":f1,"../art/v05/characters/special_a_02.webp":p1,"../art/v05/characters/special_a_03.webp":m1,"../art/v05/characters/special_a_04.webp":h1,"../art/v05/characters/special_a_05.webp":g1,"../art/v05/characters/special_a_06.webp":_1,"../art/v05/characters/special_a_07.webp":v1,"../art/v05/characters/special_a_08.webp":B,"../art/v05/characters/special_a_09.webp":y1,"../art/v05/characters/special_a_10.webp":b1,"../art/v05/characters/special_a_11.webp":x1,"../art/v05/characters/special_a_12.webp":S1,"../art/v05/characters/special_b_01.webp":C1,"../art/v05/characters/special_b_02.webp":w1,"../art/v05/characters/special_b_03.webp":T1,"../art/v05/characters/special_b_04.webp":E1,"../art/v05/characters/special_b_05.webp":e0,"../art/v05/characters/special_b_06.webp":t0,"../art/v05/characters/special_b_07.webp":n0,"../art/v05/characters/special_b_08.webp":r0,"../art/v05/characters/special_b_09.webp":i0,"../art/v05/characters/special_b_10.webp":a0,"../art/v05/characters/special_b_11.webp":o0,"../art/v05/characters/special_b_12.webp":s0,"../art/v05/effects/arcane_memo.webp":c0,"../art/v05/effects/chain_lightning.webp":l0,"../art/v05/effects/fireball.webp":u0,"../art/v05/effects/ice_shard.webp":d0,"../art/v05/effects/meteor.webp":f0,"../art/v05/effects/paper_cut.webp":p0,"../art/v05/effects/poison_cloud.webp":m0,"../art/v05/effects/throwing_stars.webp":h0,"../art/v05/icons/board-0.webp":g0,"../art/v05/icons/board-1.webp":_0,"../art/v05/icons/board-10.webp":v0,"../art/v05/icons/board-11.webp":y0,"../art/v05/icons/board-12.webp":b0,"../art/v05/icons/board-13.webp":x0,"../art/v05/icons/board-14.webp":S0,"../art/v05/icons/board-15.webp":C0,"../art/v05/icons/board-2.webp":w0,"../art/v05/icons/board-3.webp":T0,"../art/v05/icons/board-4.webp":E0,"../art/v05/icons/board-5.webp":ev,"../art/v05/icons/board-6.webp":tv,"../art/v05/icons/board-7.webp":nv,"../art/v05/icons/board-8.webp":rv,"../art/v05/icons/board-9.webp":iv,"../art/v05/icons/traps-0.webp":av,"../art/v05/icons/traps-1.webp":V,"../art/v05/icons/traps-10.webp":ov,"../art/v05/icons/traps-2.webp":sv,"../art/v05/icons/traps-3.webp":cv,"../art/v05/icons/traps-4.webp":lv,"../art/v05/icons/traps-5.webp":uv,"../art/v05/icons/traps-6.webp":dv,"../art/v05/icons/traps-7.webp":fv,"../art/v05/icons/traps-8.webp":pv,"../art/v05/icons/traps-9.webp":mv,"../art/v05/monsters/goblin_grunt_a_01.webp":hv,"../art/v05/monsters/goblin_grunt_a_02.webp":gv,"../art/v05/monsters/goblin_grunt_a_03.webp":_v,"../art/v05/monsters/goblin_grunt_a_04.webp":vv,"../art/v05/monsters/goblin_grunt_a_05.webp":yv,"../art/v05/monsters/goblin_grunt_a_06.webp":bv,"../art/v05/monsters/goblin_grunt_a_07.webp":H,"../art/v05/monsters/goblin_grunt_a_08.webp":xv,"../art/v05/monsters/goblin_grunt_a_09.webp":Sv,"../art/v05/monsters/goblin_grunt_a_10.webp":Cv,"../art/v05/monsters/goblin_grunt_a_11.webp":wv,"../art/v05/monsters/goblin_grunt_a_12.webp":Tv,"../art/v05/monsters/goblin_grunt_b_01.webp":Ev,"../art/v05/monsters/goblin_grunt_b_02.webp":ey,"../art/v05/monsters/goblin_grunt_b_03.webp":ty,"../art/v05/monsters/goblin_grunt_b_04.webp":ny,"../art/v05/monsters/goblin_grunt_b_05.webp":ry,"../art/v05/monsters/goblin_grunt_b_06.webp":iy,"../art/v05/monsters/goblin_grunt_b_07.webp":ay,"../art/v05/monsters/goblin_grunt_b_08.webp":oy,"../art/v05/monsters/goblin_grunt_b_09.webp":sy,"../art/v05/monsters/goblin_grunt_b_10.webp":cy,"../art/v05/monsters/goblin_grunt_b_11.webp":ly,"../art/v05/monsters/goblin_grunt_b_12.webp":uy,"../art/v05/monsters/goblin_shaman_a_01.webp":dy,"../art/v05/monsters/goblin_shaman_a_02.webp":fy,"../art/v05/monsters/goblin_shaman_a_03.webp":py,"../art/v05/monsters/goblin_shaman_a_04.webp":my,"../art/v05/monsters/goblin_shaman_a_05.webp":hy,"../art/v05/monsters/goblin_shaman_a_06.webp":gy,"../art/v05/monsters/goblin_shaman_a_07.webp":_y,"../art/v05/monsters/goblin_shaman_a_08.webp":vy,"../art/v05/monsters/goblin_shaman_a_09.webp":yy,"../art/v05/monsters/goblin_shaman_a_10.webp":by,"../art/v05/monsters/goblin_shaman_a_11.webp":xy,"../art/v05/monsters/goblin_shaman_a_12.webp":Sy,"../art/v05/monsters/goblin_shaman_b_01.webp":Cy,"../art/v05/monsters/goblin_shaman_b_02.webp":wy,"../art/v05/monsters/goblin_shaman_b_03.webp":Ty,"../art/v05/monsters/goblin_shaman_b_04.webp":Ey,"../art/v05/monsters/goblin_shaman_b_05.webp":U,"../art/v05/monsters/goblin_shaman_b_06.webp":W,"../art/v05/monsters/goblin_shaman_b_07.webp":G,"../art/v05/monsters/goblin_shaman_b_08.webp":K,"../art/v05/monsters/goblin_shaman_b_09.webp":q,"../art/v05/monsters/goblin_shaman_b_10.webp":e2,"../art/v05/monsters/goblin_shaman_b_11.webp":t2,"../art/v05/monsters/goblin_shaman_b_12.webp":n2,"../art/v05/monsters/imp_marketing_a_01.webp":r2,"../art/v05/monsters/imp_marketing_a_02.webp":i2,"../art/v05/monsters/imp_marketing_a_03.webp":J,"../art/v05/monsters/imp_marketing_a_04.webp":a2,"../art/v05/monsters/imp_marketing_a_05.webp":o2,"../art/v05/monsters/imp_marketing_a_06.webp":s2,"../art/v05/monsters/imp_marketing_a_07.webp":c2,"../art/v05/monsters/imp_marketing_a_08.webp":l2,"../art/v05/monsters/imp_marketing_a_09.webp":u2,"../art/v05/monsters/imp_marketing_a_10.webp":d2,"../art/v05/monsters/imp_marketing_a_11.webp":f2,"../art/v05/monsters/imp_marketing_a_12.webp":p2,"../art/v05/monsters/imp_marketing_b_01.webp":m2,"../art/v05/monsters/imp_marketing_b_02.webp":h2,"../art/v05/monsters/imp_marketing_b_03.webp":g2,"../art/v05/monsters/imp_marketing_b_04.webp":_2,"../art/v05/monsters/imp_marketing_b_05.webp":Y,"../art/v05/monsters/imp_marketing_b_06.webp":v2,"../art/v05/monsters/imp_marketing_b_07.webp":y2,"../art/v05/monsters/imp_marketing_b_08.webp":b2,"../art/v05/monsters/imp_marketing_b_09.webp":x2,"../art/v05/monsters/imp_marketing_b_10.webp":S2,"../art/v05/monsters/imp_marketing_b_11.webp":C2,"../art/v05/monsters/imp_marketing_b_12.webp":w2,"../art/v05/monsters/mimic_accountant_a_01.webp":T2,"../art/v05/monsters/mimic_accountant_a_02.webp":E2,"../art/v05/monsters/mimic_accountant_a_03.webp":e4,"../art/v05/monsters/mimic_accountant_a_04.webp":t4,"../art/v05/monsters/mimic_accountant_a_05.webp":n4,"../art/v05/monsters/mimic_accountant_a_06.webp":r4,"../art/v05/monsters/mimic_accountant_a_07.webp":i4,"../art/v05/monsters/mimic_accountant_a_08.webp":a4,"../art/v05/monsters/mimic_accountant_a_09.webp":o4,"../art/v05/monsters/mimic_accountant_a_10.webp":s4,"../art/v05/monsters/mimic_accountant_a_11.webp":c4,"../art/v05/monsters/mimic_accountant_a_12.webp":l4,"../art/v05/monsters/mimic_accountant_b_01.webp":u4,"../art/v05/monsters/mimic_accountant_b_02.webp":d4,"../art/v05/monsters/mimic_accountant_b_03.webp":f4,"../art/v05/monsters/mimic_accountant_b_04.webp":p4,"../art/v05/monsters/mimic_accountant_b_05.webp":m4,"../art/v05/monsters/mimic_accountant_b_06.webp":h4,"../art/v05/monsters/mimic_accountant_b_07.webp":g4,"../art/v05/monsters/mimic_accountant_b_08.webp":_4,"../art/v05/monsters/mimic_accountant_b_09.webp":v4,"../art/v05/monsters/mimic_accountant_b_10.webp":y4,"../art/v05/monsters/mimic_accountant_b_11.webp":b4,"../art/v05/monsters/mimic_accountant_b_12.webp":x4,"../art/v05/monsters/office_staff_a_01.webp":S4,"../art/v05/monsters/office_staff_a_02.webp":C4,"../art/v05/monsters/office_staff_a_03.webp":w4,"../art/v05/monsters/office_staff_a_04.webp":T4,"../art/v05/monsters/office_staff_a_05.webp":E4,"../art/v05/monsters/office_staff_a_06.webp":e3,"../art/v05/monsters/office_staff_a_07.webp":t3,"../art/v05/monsters/office_staff_a_08.webp":n3,"../art/v05/monsters/office_staff_a_09.webp":r3,"../art/v05/monsters/office_staff_a_10.webp":i3,"../art/v05/monsters/office_staff_a_11.webp":a3,"../art/v05/monsters/office_staff_a_12.webp":o3,"../art/v05/monsters/office_staff_b_01.webp":s3,"../art/v05/monsters/office_staff_b_02.webp":c3,"../art/v05/monsters/office_staff_b_03.webp":l3,"../art/v05/monsters/office_staff_b_04.webp":u3,"../art/v05/monsters/office_staff_b_05.webp":X,"../art/v05/monsters/office_staff_b_06.webp":d3,"../art/v05/monsters/office_staff_b_07.webp":f3,"../art/v05/monsters/office_staff_b_08.webp":p3,"../art/v05/monsters/office_staff_b_09.webp":m3,"../art/v05/monsters/office_staff_b_10.webp":h3,"../art/v05/monsters/office_staff_b_11.webp":g3,"../art/v05/monsters/office_staff_b_12.webp":_3,"../art/v05/monsters/ogre_bouncer_a_01.webp":v3,"../art/v05/monsters/ogre_bouncer_a_02.webp":y3,"../art/v05/monsters/ogre_bouncer_a_03.webp":b3,"../art/v05/monsters/ogre_bouncer_a_04.webp":x3,"../art/v05/monsters/ogre_bouncer_a_05.webp":S3,"../art/v05/monsters/ogre_bouncer_a_06.webp":C3,"../art/v05/monsters/ogre_bouncer_a_07.webp":w3,"../art/v05/monsters/ogre_bouncer_a_08.webp":T3,"../art/v05/monsters/ogre_bouncer_a_09.webp":E3,"../art/v05/monsters/ogre_bouncer_a_10.webp":e6,"../art/v05/monsters/ogre_bouncer_a_11.webp":t6,"../art/v05/monsters/ogre_bouncer_a_12.webp":n6,"../art/v05/monsters/ogre_bouncer_b_01.webp":r6,"../art/v05/monsters/ogre_bouncer_b_02.webp":i6,"../art/v05/monsters/ogre_bouncer_b_03.webp":a6,"../art/v05/monsters/ogre_bouncer_b_04.webp":o6,"../art/v05/monsters/ogre_bouncer_b_05.webp":s6,"../art/v05/monsters/ogre_bouncer_b_06.webp":c6,"../art/v05/monsters/ogre_bouncer_b_07.webp":l6,"../art/v05/monsters/ogre_bouncer_b_08.webp":Z,"../art/v05/monsters/ogre_bouncer_b_09.webp":u6,"../art/v05/monsters/ogre_bouncer_b_10.webp":d6,"../art/v05/monsters/ogre_bouncer_b_11.webp":f6,"../art/v05/monsters/ogre_bouncer_b_12.webp":p6,"../art/v05/monsters/skeleton_clerk_a_01.webp":m6,"../art/v05/monsters/skeleton_clerk_a_02.webp":h6,"../art/v05/monsters/skeleton_clerk_a_03.webp":g6,"../art/v05/monsters/skeleton_clerk_a_04.webp":_6,"../art/v05/monsters/skeleton_clerk_a_05.webp":v6,"../art/v05/monsters/skeleton_clerk_a_06.webp":y6,"../art/v05/monsters/skeleton_clerk_a_07.webp":b6,"../art/v05/monsters/skeleton_clerk_a_08.webp":x6,"../art/v05/monsters/skeleton_clerk_a_09.webp":S6,"../art/v05/monsters/skeleton_clerk_a_10.webp":Q,"../art/v05/monsters/skeleton_clerk_a_11.webp":C6,"../art/v05/monsters/skeleton_clerk_a_12.webp":w6,"../art/v05/monsters/skeleton_clerk_b_01.webp":T6,"../art/v05/monsters/skeleton_clerk_b_02.webp":E6,"../art/v05/monsters/skeleton_clerk_b_03.webp":eb,"../art/v05/monsters/skeleton_clerk_b_04.webp":tb,"../art/v05/monsters/skeleton_clerk_b_05.webp":nb,"../art/v05/monsters/skeleton_clerk_b_06.webp":rb,"../art/v05/monsters/skeleton_clerk_b_07.webp":ib,"../art/v05/monsters/skeleton_clerk_b_08.webp":ab,"../art/v05/monsters/skeleton_clerk_b_09.webp":ob,"../art/v05/monsters/skeleton_clerk_b_10.webp":sb,"../art/v05/monsters/skeleton_clerk_b_11.webp":cb,"../art/v05/monsters/skeleton_clerk_b_12.webp":lb,"../art/v05/monsters/slime_intern_a_01.webp":ub,"../art/v05/monsters/slime_intern_a_02.webp":db,"../art/v05/monsters/slime_intern_a_03.webp":fb,"../art/v05/monsters/slime_intern_a_04.webp":pb,"../art/v05/monsters/slime_intern_a_05.webp":mb,"../art/v05/monsters/slime_intern_a_06.webp":hb,"../art/v05/monsters/slime_intern_a_07.webp":gb,"../art/v05/monsters/slime_intern_a_08.webp":_b,"../art/v05/monsters/slime_intern_a_09.webp":vb,"../art/v05/monsters/slime_intern_a_10.webp":yb,"../art/v05/monsters/slime_intern_a_11.webp":bb,"../art/v05/monsters/slime_intern_a_12.webp":xb,"../art/v05/monsters/slime_intern_b_01.webp":Sb,"../art/v05/monsters/slime_intern_b_02.webp":Cb,"../art/v05/monsters/slime_intern_b_03.webp":wb,"../art/v05/monsters/slime_intern_b_04.webp":Tb,"../art/v05/monsters/slime_intern_b_05.webp":Eb,"../art/v05/monsters/slime_intern_b_06.webp":e8,"../art/v05/monsters/slime_intern_b_07.webp":t8,"../art/v05/monsters/slime_intern_b_08.webp":n8,"../art/v05/monsters/slime_intern_b_09.webp":r8,"../art/v05/monsters/slime_intern_b_10.webp":i8,"../art/v05/monsters/slime_intern_b_11.webp":a8,"../art/v05/monsters/slime_intern_b_12.webp":o8,"../art/v05/monsters/spider_hr_a_01.webp":s8,"../art/v05/monsters/spider_hr_a_02.webp":c8,"../art/v05/monsters/spider_hr_a_03.webp":l8,"../art/v05/monsters/spider_hr_a_04.webp":u8,"../art/v05/monsters/spider_hr_a_05.webp":d8,"../art/v05/monsters/spider_hr_a_06.webp":f8,"../art/v05/monsters/spider_hr_a_07.webp":p8,"../art/v05/monsters/spider_hr_a_08.webp":m8,"../art/v05/monsters/spider_hr_a_09.webp":h8,"../art/v05/monsters/spider_hr_a_10.webp":g8,"../art/v05/monsters/spider_hr_a_11.webp":_8,"../art/v05/monsters/spider_hr_a_12.webp":v8,"../art/v05/monsters/spider_hr_b_01.webp":y8,"../art/v05/monsters/spider_hr_b_02.webp":b8,"../art/v05/monsters/spider_hr_b_03.webp":x8,"../art/v05/monsters/spider_hr_b_04.webp":S8,"../art/v05/monsters/spider_hr_b_05.webp":C8,"../art/v05/monsters/spider_hr_b_06.webp":w8,"../art/v05/monsters/spider_hr_b_07.webp":T8,"../art/v05/monsters/spider_hr_b_08.webp":E8,"../art/v05/monsters/spider_hr_b_09.webp":ex,"../art/v05/monsters/spider_hr_b_10.webp":tx,"../art/v05/monsters/spider_hr_b_11.webp":nx,"../art/v05/monsters/spider_hr_b_12.webp":rx}),l5=(e,t)=>c5[`../art/v05/${e}/${t}.webp`],u5={start:0,minion_room:1,trap:2,vault:3,campfire:4,shrine:5,build:6,card_shrine:7,memo:8,corridor:9,mini:10,mid:11,final:12,die:13,alarm:14,sack:15},d5={start:`🚪`,minion_room:`🛡️`,trap:`⚠️`,vault:`💰`,campfire:`🔥`,shrine:`⛩️`,build:`🔨`,card_shrine:`🃏`,memo:`✉️`,corridor:`▫️`,mini:`👹`,mid:`👺`,final:`💀`,die:`🎲`,alarm:`🔔`,sack:`💰`},f5={spikes:0,fire_jet:1,ice_floor:2,lightning_rod:3,poison_gas:4,net:5},p5={spikes:`📌`,fire_jet:`🔥`,ice_floor:`🧊`,lightning_rod:`⚡`,poison_gas:`☠️`,net:`🕸️`},m5={burn:6,freeze:7,shock:8,poison:9,bleed:10},h5={burn:`🔥`,freeze:`❄️`,shock:`⚡`,poison:`🧪`,bleed:`🩸`},g5={throwing_stars:`✴️`,fireball:`🔥`,chain_lightning:`⚡`,ice_shard:`🧊`,poison_cloud:`☁️`,meteor:`☄️`,paper_cut:`📄`,arcane_memo:`📜`},_5=e=>e.replace(/_/g,` `),v5=e=>l5(`characters`,e),y5=e=>l5(`monsters`,e),b5=e=>l5(`adventurers`,e),x5=e=>l5(`effects`,e),S5=e=>u5[e]===void 0?void 0:l5(`icons`,`board-${u5[e]}`),C5=e=>f5[e]===void 0?void 0:l5(`icons`,`traps-${f5[e]}`),w5=e=>m5[e]===void 0?void 0:l5(`icons`,`traps-${m5[e]}`),T5=e=>l5(`boards`,e),E5=e=>l5(`backgrounds`,`boss_${e}`),e7=()=>l5(`backgrounds`,`company_map`);function t7({look:e,classId:t,pose:n=`idle`,className:r=``,style:i}){let a=e?v5(e):void 0;if(a)return $.jsx(`div`,{className:`v5-char v5-char-${n} ${r}`,"data-pose":n,"data-look":e,"aria-hidden":`true`,style:{width:`100%`,aspectRatio:`1`,backgroundImage:`url("${a}")`,backgroundRepeat:`no-repeat`,backgroundSize:`200% 100%`,backgroundPosition:n===`action`?`100% 0%`:`0% 0%`,...i}});let o=e?b5(e):void 0;return $.jsx(`div`,{className:`v5-char v5-char-fallback ${r}`,"data-pose":n,"data-look":e??t,"aria-hidden":`true`,style:{width:`100%`,aspectRatio:`1`,...i},children:o?$.jsx(`img`,{className:`v4-sprite`,src:o,alt:``,draggable:!1}):$.jsx(e5,{kind:`adventurer`,id:t})})}function n7({url:e,look:t,pose:n,kind:r,className:i,style:a}){return $.jsx(`div`,{className:`${r} ${r}-${n} ${i}`,"data-pose":n,"data-look":t,"aria-hidden":`true`,style:{width:`100%`,aspectRatio:`1`,backgroundImage:`url("${e}")`,backgroundRepeat:`no-repeat`,backgroundSize:`200% 100%`,backgroundPosition:n===`action`?`100% 0%`:`0% 0%`,...a}})}function r7({look:e,type:t,pose:n=`idle`,className:r=``,style:i}){let a=e?y5(e):void 0;return a?$.jsx(n7,{url:a,look:e,pose:n,kind:`v5-mon`,className:r,style:i}):$.jsx(`div`,{className:`v5-mon v5-mon-fallback ${r}`,"data-pose":n,"data-look":e??t,"aria-hidden":`true`,style:{width:`100%`,aspectRatio:`1`,...i},children:$.jsx(e5,{kind:`monster`,id:t})})}var i7=new Map(ir.map(e=>[e.id,e.role]));function a7({look:e,pose:t=`idle`,className:n=``,style:r}){let i=y5(e);if(i)return $.jsx(n7,{url:i,look:e,pose:t,kind:`v5-staff`,className:n,style:r});let a=i7.get(e)??`Office staff`;return $.jsx(`span`,{className:`v5-staff v5-staff-fallback ${n}`,"data-pose":t,"data-look":e,role:`img`,"aria-label":a,title:a,style:r,children:`💼`})}var o7=new Set,s7=[];function c7(e){if(typeof Image>`u`)return 0;let t=0;for(let n of e){let e=v5(n);if(!e||o7.has(e))continue;o7.add(e);let r=new Image;r.decoding=`async`,r.src=e,s7.push(r),s7.length>64&&s7.shift(),t+=1}return t}function l7({url:e,fallback:t,name:n,kind:r,className:i=``,style:a}){return e?$.jsx(`img`,{className:`v5-icon v5-icon-${r} ${i}`,src:e,alt:``,"aria-hidden":`true`,draggable:!1,loading:`lazy`,style:a}):$.jsx(`span`,{className:`v5-icon v5-icon-fallback v5-icon-${r} ${i}`,role:`img`,"aria-label":_5(n),title:_5(n),style:a,children:t})}function u7({skill:e,className:t=``,style:n}){return $.jsx(l7,{url:x5(e),fallback:g5[e]??`✨`,name:e,kind:`effect`,className:t,style:n})}function d7({id:e,className:t=``,style:n}){return $.jsx(l7,{url:S5(e),fallback:d5[e]??`▫️`,name:e,kind:`tile`,className:t,style:n})}function f7({trap:e,className:t=``,style:n}){return $.jsx(l7,{url:C5(e),fallback:p5[e]??`⚠️`,name:e,kind:`trap`,className:t,style:n})}function p7({status:e,className:t=``,style:n}){return $.jsx(l7,{url:w5(e),fallback:h5[e]??`•`,name:e,kind:`status`,className:t,style:n})}function m7({roles:e,staffKey:t,line:n,className:r=``}){let i=sr(e,t);return $.jsxs(`div`,{className:`v5-staffcam ${r}`,children:[$.jsx(`span`,{className:`v5-staff-art`,children:$.jsx(a7,{look:i.id})}),$.jsxs(`span`,{className:`v5-staff-copy`,children:[$.jsx(`small`,{children:i.role}),n&&$.jsx(`q`,{children:n})]})]})}var h7=950,g7=e=>Math.max(320,Math.round(h7/e));function _7(e){let t=[];for(let n of e){let e=n.kind===`action`||n.kind===`start`||n.kind===`end`||t.length===0,r=t[t.length-1];e||!r||r.events[0].kind===`end`?t.push({events:[n]}):r.events.push(n)}return t}var v7=null,y7=!0,b7=e=>{y7=e};function x7(){if(!y7||typeof window>`u`)return null;let e=window.AudioContext??window.webkitAudioContext;return e?((v7??=new e).state===`suspended`&&v7.resume(),v7):null}function S7(e,t,n,r,i,a,o){let s=e.createOscillator(),c=e.createGain();s.type=i,s.frequency.setValueAtTime(t,e.currentTime+n),o&&s.frequency.exponentialRampToValueAtTime(o,e.currentTime+n+r),c.gain.setValueAtTime(1e-4,e.currentTime+n),c.gain.exponentialRampToValueAtTime(a,e.currentTime+n+.01),c.gain.exponentialRampToValueAtTime(1e-4,e.currentTime+n+r),s.connect(c).connect(e.destination),s.start(e.currentTime+n),s.stop(e.currentTime+n+r+.02)}function C7(e,t,n,r=0){let i=e.createBuffer(1,Math.floor(e.sampleRate*t),e.sampleRate),a=i.getChannelData(0);for(let e=0;e<a.length;e++)a[e]=(Math.random()*2-1)*(1-e/a.length);let o=e.createBufferSource(),s=e.createGain(),c=e.createBiquadFilter();c.type=`lowpass`,c.frequency.value=1800,s.gain.value=n,o.buffer=i,o.connect(c).connect(s).connect(e.destination),o.start(e.currentTime+r)}function w7(e){let t=x7();if(t)switch(e){case`tap`:S7(t,660,0,.05,`triangle`,.08);break;case`card`:S7(t,520,0,.08,`triangle`,.1),S7(t,780,.06,.1,`triangle`,.1);break;case`hit`:C7(t,.08,.25),S7(t,180,0,.08,`square`,.06,90);break;case`crit`:C7(t,.12,.35),S7(t,880,0,.12,`sawtooth`,.08,440);break;case`ko`:S7(t,300,0,.25,`triangle`,.12,80),C7(t,.2,.15,.05);break;case`heal`:S7(t,523,0,.12,`sine`,.1),S7(t,784,.08,.15,`sine`,.1);break;case`miss`:S7(t,900,0,.08,`sine`,.05,1400);break;case`coin`:S7(t,988,0,.06,`square`,.06),S7(t,1319,.06,.12,`square`,.06);break;case`level`:[523,659,784,1047].forEach((e,n)=>S7(t,e,n*.06,.12,`triangle`,.09));break;case`rankup`:[392,523,659,784,1047,1319].forEach((e,n)=>S7(t,e,n*.09,.3,`triangle`,.11));break;case`win`:[523,659,784].forEach((e,n)=>S7(t,e,n*.1,.25,`triangle`,.1));break;case`lose`:[392,330,262].forEach((e,n)=>S7(t,e,n*.14,.3,`sine`,.1))}}var T7=!0,E7=e=>{T7=e};function e9(e=12){T7&&typeof navigator<`u`&&`vibrate`in navigator&&navigator.vibrate(e)}function t9(e,t,n){let r=n>2&&t%2==1,i=n>2?Math.floor(t/2):t;return{back:r,bottom:r?19:4,inset:1+i*(n>2?21:24)+(r?11:0)}}function n9(e,t,n){let r=t9(e,t,n);return{x:e===`crew`?r.inset+15:100-r.inset-15,y:100-r.bottom-(r.back?22:24)}}var r9=[`burn`,`freeze`,`shock`,`poison`,`bleed`],i9={stun:`Stunned!`,stunned:`Stunned!`,frozen:`Frozen!`,weaken:`ATK ↓`,execute:`Laid off!`,shatter:`SHATTER!`,glacier:`Glacier!`,revive:`Back up!`};function a9({battle:e,speed:t,onDone:n,theme:r=`basement`,bossGate:i}){let a=l.useMemo(()=>_7(e.events),[e]),[o,s]=l.useState(0),[c,u]=l.useState([]),[d,f]=l.useState([]),[p,m]=l.useState(null),[h,g]=l.useState(null),_=l.useRef(!1),v=l.useMemo(()=>new Map(e.units.map((e,t)=>[e.id,t])),[e]),y=l.useMemo(()=>({crew:e.units.filter(e=>e.side===`crew`).length,enemy:e.units.filter(e=>e.side===`enemy`).length}),[e]),b=g7(t);l.useEffect(()=>{s(0),u([]),f([]),m(null),_.current=!1},[e]),l.useEffect(()=>{if(o>=a.length-1){let e=window.setTimeout(()=>{_.current||(_.current=!0,n())},900);return()=>window.clearTimeout(e)}let e=window.setTimeout(()=>s(e=>e+1),b);return()=>window.clearTimeout(e)},[o,a.length,b,n]),l.useEffect(()=>{let t=a[o];if(!t)return;let n=[],r=[],i=null,s=!1,c=t.events[0]?.kind===`action`?t.events[0]:void 0,l=c?.actor?v.get(c.actor):void 0,d=new Set;for(let a of t.events){let t=a.target?v.get(a.target):void 0;if(t===void 0)continue;let u=`${o}:${a.i}`,f=te.includes(a.special)?a.special:void 0;if(a.kind===`damage`&&l!==void 0&&a.actor===c?.actor&&t!==l){if(f)d.has(`${f}:${t}`)||(d.add(`${f}:${t}`),r.push({key:u,from:l,to:t,skill:f,kind:`skill`}));else if(!r.some(e=>e.to===t&&!e.skill)){let n=e.units[l],i=n.side===`enemy`?he[n.kind]?.attack===`magic`||n.kind===`ranger`:pe[n.kind]?.attack===`magic`;r.push({key:u,from:l,to:t,kind:i?n.kind===`ranger`?`arrow`:`orb`:`slash`})}}if(a.kind===`damage`)n.push({key:u,unit:t,text:`−${j(a.amount??0)}`,kind:a.crit?`crit`:`damage`}),a.crit&&(s=!0),i=a.crit?`crit`:i??`hit`;else if(a.kind===`heal`)n.push({key:u,unit:t,text:`+${j(a.amount??0)}`,kind:`heal`}),i??=`heal`;else if(a.kind===`miss`)n.push({key:u,unit:t,text:`Dodged!`,kind:`miss`}),i??=`miss`;else if(a.kind===`status`&&a.special&&a.special!==`haste_party`){let e=r9.includes(a.special)?a.special:void 0;n.push({key:u,unit:t,text:e?``:i9[a.special]??``,kind:`status`,status:e})}else a.kind===`ko`&&(i=`ko`)}i&&(w7(i),i===`crit`||i===`ko`)&&e9(i===`ko`?25:14),(s||l!==void 0&&e.units[l].kind===`ogre_bouncer`&&t.events.some(e=>e.kind===`damage`))&&g(`s${o}`);let p=c?.special;p&&l!==void 0&&m({key:`b${o}`,text:o9(e,l,p)}),n.length&&u(e=>[...e,...n.filter(e=>e.text||e.status)]),r.length&&f(e=>[...e,...r])},[o,a,v,e]),l.useEffect(()=>{if(!p)return;let e=window.setTimeout(()=>m(null),800);return()=>window.clearTimeout(e)},[p]),l.useEffect(()=>{if(!h)return;let e=window.setTimeout(()=>g(null),360);return()=>window.clearTimeout(e)},[h]);let x=a[o],ee=x?.events.at(-1)?.hp??e.events[0].hp,S=x?.events[0]?.kind===`action`?x.events[0].actor:void 0,ne=new Set(x?.events.filter(e=>e.kind===`damage`&&(e.amount??0)>0).map(e=>e.target)),C=new Set(x?.events.filter(e=>e.kind===`damage`&&e.crit).map(e=>e.target)),re=new Set(x?.events.filter(e=>e.kind===`heal`).map(e=>e.target)),ie=x?.events.find(e=>e.kind===`damage`||e.kind===`heal`||e.kind===`ko`||e.kind===`status`)?.text??x?.events[0]?.text??``,ae=i?E5(i):void 0,oe={"--beat":`${b}ms`,"--fx":`650ms`};return $.jsxs(`section`,{className:`v4-battle`,"aria-label":`Auto battle`,children:[$.jsxs(`div`,{className:`v4-arena v5-arena ${h?`v5-shake`:``}`,"data-speed":t,style:oe,children:[ae?$.jsx(`img`,{className:`v4-bg-img`,src:ae,alt:``,"aria-hidden":`true`,draggable:!1}):$.jsx(r5,{id:`battle_${r}`}),e.units.map((e,t)=>{let n=(ee[t]??0)>0,r=S===e.id,i=e.side===`enemy`?he[e.kind]?.attack===`magic`||e.kind===`ranger`:pe[e.kind]?.attack===`magic`,a=[`v4-fighter`,`v4-${e.side}`,t9(e.side,e.slot,y[e.side]).back?`v5-back`:`v5-front`,e.boss?`v4-boss`:``,n?``:`v4-ko v5-ko`,r?i?`v5-cast`:`v5-lunge`:``,ne.has(e.id)?C.has(e.id)?`v5-hit v5-crit-hit`:`v5-hit`:``,re.has(e.id)?`v5-healed`:``].filter(Boolean).join(` `);return $.jsxs(`div`,{"data-fighter":e.id,"data-kind":e.kind,className:a,style:{...function(e,t,n){let r=t9(e,t,n),i=r.back?10+t:30+t,a=n<=2?`clamp(96px, 30%, 136px)`:n===3?`clamp(84px, 26%, 120px)`:`clamp(76px, 23%, 108px)`;return e===`crew`?{bottom:`${r.bottom}%`,left:`${r.inset}%`,zIndex:i,width:a}:{bottom:`${r.bottom}%`,right:`${r.inset}%`,zIndex:i,width:a}}(e.side,e.slot,y[e.side]),"--idle-delay":`${t*173%900}ms`},children:[$.jsxs(`div`,{className:`v4-fighter-body`,children:[$.jsx(`div`,{className:`v5-breathe`,children:e.side===`enemy`&&e.look?$.jsx(t7,{look:e.look,classId:he[e.kind]?e.kind:`knight`,pose:r&&n?`action`:`idle`}):e.side===`crew`?$.jsx(r7,{look:e.look,type:e.kind,pose:r&&n?`action`:`idle`}):$.jsx(e5,{kind:`adventurer`,id:e.kind})}),re.has(e.id)&&$.jsxs(`span`,{className:`v5-heal-sparkles`,"aria-hidden":`true`,children:[$.jsx(`i`,{}),$.jsx(`i`,{}),$.jsx(`i`,{})]}),!n&&e.side===`enemy`&&$.jsx(`span`,{className:`v5-soul`,"aria-label":`${e.name}'s soul, collected`,children:$.jsx(o5,{name:`soul`})})]},r||ne.has(e.id)||re.has(e.id)?`b${o}`:`idle`),$.jsx(`div`,{className:`v4-hpbar`,"aria-label":`${e.name} HP`,children:$.jsx(`i`,{style:{width:`${Math.max(0,Math.min(100,(ee[t]??0)/e.maxHp*100))}%`}})}),$.jsx(`span`,{className:`v4-fighter-name`,children:e.name}),c.filter(e=>e.unit===t).map(e=>$.jsx(`span`,{className:`v4-float v4-float-${e.kind}`,style:{animationDuration:`650ms`},onAnimationEnd:()=>u(t=>t.filter(t=>t.key!==e.key)),children:e.status?$.jsx(p7,{status:e.status}):e.text},e.key))]},e.id)}),d.map(t=>{let n=e.units[t.from],r=e.units[t.to],i=n9(n.side,n.slot,y[n.side]),a=n9(r.side,r.slot,y[r.side]),o={"--x0":`${i.x}%`,"--y0":`${i.y}%`,"--x1":`${a.x}%`,"--y1":`${a.y}%`,"--flip":n.side===`enemy`?`-1`:`1`,animationDuration:`${Math.min(650,Math.max(260,b*.8))}ms`};return $.jsx(`span`,{className:`v5-shot v5-shot-${t.kind}`,"data-from":n.kind,style:o,"aria-hidden":`true`,onAnimationEnd:()=>f(e=>e.filter(e=>e.key!==t.key)),children:t.skill?$.jsx(u7,{skill:t.skill}):$.jsx(`i`,{})},t.key)}),p&&$.jsx(`div`,{className:`v4-special-banner`,style:{animationDuration:`800ms`},children:p.text},p.key)]}),$.jsx(`p`,{className:`v4-battle-caption`,"aria-live":`polite`,children:ie}),$.jsx(`div`,{className:`v4-battle-progress`,children:$.jsx(`i`,{style:{width:`${o/Math.max(1,a.length-1)*100}%`}})})]})}function o9(e,t,n){if(te.includes(n))return yr(n).name;let r=e.units[t];return r.side===`crew`&&pe[r.kind]?En(r.kind).specialName:he[r.kind]?er(r.kind).specialName:`Special!`}function s9(e){let t=Math.max(4,Math.ceil(e/2)+2),n=Math.max(3,Math.min(t-3,Math.floor(t*.38))),r=t-n,i=[];for(let e=r-1;e>=0;e--)i.push({x:0,y:e});for(let e=1;e<n;e++)i.push({x:e,y:0});for(let e=1;e<r;e++)i.push({x:n-1,y:e});for(let e=n-2;e>=1;e--)i.push({x:e,y:r-1});return{cols:n,rows:r,cells:i.slice(0,e)}}var c9={hp:`HP`,atk:`attack`,def:`defence`,mag:`magic`,res:`resistance`,spd:`speed`,crit:`crit chance`,critdmg:`crit damage`,dodge:`dodge`,goldfind:`gold find`},l9={hp:`HP`,atk:`ATK`,def:`DEF`,mag:`MAG`,res:`RES`,spd:`SPD`,crit:`CRIT`,critdmg:`C.DMG`,dodge:`DODGE`,goldfind:`GOLD`},u9={tank:`Tank`,bruiser:`Bruiser`,caster:`Caster`,support:`Support`};function d9(e){let t=e.value;switch(e.type){case`stat_pct`:return e.stat===`crit`||e.stat===`dodge`?`+${t} ${c9[e.stat]}`:`+${t}% ${c9[e.stat??`atk`]}`;case`heal_after_wave`:return`Heal ${t}% HP after each wave`;case`revive_once`:return`Revive one fallen monster at ${t}% HP`;case`lifesteal`:return`Heal for ${t}% of damage dealt`;case`thorns`:return`Reflect ${t}% of damage taken`;case`gold_pct`:return`+${t}% gold this shift`;case`souls_pct`:return`+${t}% souls this shift`;case`double_strike_chance`:return`${t}% chance to strike twice`;case`shield_start`:return`Start each wave with a ${t}% HP shield`;case`execute_below`:return`Knock out adventurers below ${t}% HP`}}function f9(e){return Object.entries(ce[e]).map(([e,t])=>e===`crit`||e===`critdmg`||e===`dodge`?`+${t} ${c9[e]}`:e===`goldfind`?`+${t}% gold find`:`×${(1+t/100).toFixed(2)} ${c9[e]}`).join(` · `)+` per level`}var p9=66,m9={mini:`Mini-boss`,mid:`Mid-boss`,final:`Final boss`},h9=e=>[`basement`,`crypt`,`vault`].includes(e)?e:e===`sewer`?`basement`:e===`foundry`?`crypt`:`vault`;function g9({company:e,act:t,speed:n,onSpeed:r}){let i=e.raid,a=k(e,i.dungeon),o=a.tiles.length,s=l.useMemo(()=>s9(o),[o]),[c,u]=l.useState(i.pos),[d,f]=l.useState({kind:`settled`}),[p,m]=l.useState(null),[h,g]=l.useState(!1),[_,v]=l.useState(i.turn===0),y=l.useRef(i.turn),b=l.useRef(i.pos),x=d.kind===`settled`,ee=Math.max(90,Math.round(210/n));l.useEffect(()=>{c7(i.heroes.map(e=>e.look))},[i.heroes]);let te=l.useRef(n);te.current=n,l.useEffect(()=>{if(i.turn===y.current)return;y.current=i.turn;let e=i.log.filter(e=>e.turn===i.turn).at(-1),t=b.current;if(b.current=i.pos,e?.roll){f({kind:`dice`,value:e.roll}),w7(`card`);let n=function(e,t,n){return Array.from({length:Math.max(0,t)},(t,r)=>(e+r+1)%n)}(t,e.roll,o);window.setTimeout(()=>f(e=>e.kind===`dice`?{kind:`hop`,path:n,step:0}:e),Math.max(380,Math.round(700/te.current)))}else u(i.pos),e&&(m({key:i.turn,text:e.text,kind:e.kind}),e.kind===`boss`&&(w7(`crit`),e9(30))),f({kind:`pause`})},[i.turn,i.pos,i.log,o]),l.useEffect(()=>{if(d.kind!==`hop`)return;if(d.step>=d.path.length){let e=i.log.filter(e=>e.turn===i.turn).at(-1);f(i.stage===`roll`?{kind:`settled`}:{kind:`pause`}),e&&(m({key:i.turn,text:e.text,kind:e.kind}),e.lap&&w7(`coin`),e.kind===`minion_room`&&i.stage===`battle`&&w7(`crit`));return}let e=window.setTimeout(()=>{u(d.path[d.step]),w7(`tap`),f({...d,step:d.step+1})},ee);return()=>window.clearTimeout(e)},[d,ee,i.log,i.turn,i.stage]),l.useEffect(()=>{if(d.kind!==`pause`)return;let e=window.setTimeout(()=>f({kind:`settled`}),Math.max(550,Math.round(1100/n)));return()=>window.clearTimeout(e)},[d,n]),l.useEffect(()=>{if(!p)return;let e=window.setTimeout(()=>m(null),Math.max(1400,2600/n));return()=>window.clearTimeout(e)},[p,n]);let S=l.useCallback(()=>{v(!1),t(e=>e.raid?.stage===`roll`?oo(e):e)},[t]);l.useEffect(()=>{if(!h||!x||i.stage!==`roll`||_)return;let e=window.setTimeout(S,Math.max(450,1100/n));return()=>window.clearTimeout(e)},[h,x,i.stage,i.turn,S,n,_]);let ne=l.useCallback(()=>t(e=>e.raid?.stage===`battle`?ao(e):e,`tap`),[t]),C=ht(a),re=i.gatesDone<3?C[i.gatesDone]:null,ie=x&&i.stage===`roll`&&!i.netted&&!(re!==null&&i.turn+1>=re)?new Set([1,2,3,4,5,6].map(e=>(i.pos+e)%o)):new Set;return $.jsxs(`div`,{className:`v5-raid`,children:[$.jsx(v9,{r:i}),$.jsx(y9,{r:i,gates:C}),$.jsx(b9,{company:e,r:i,grid:s,shown:c,reach:ie,theme:a.theme,hopping:d.kind===`hop`}),p&&$.jsx(`div`,{className:`v5-landing v5-landing-${p.kind}`,role:`status`,children:p.text},p.key),$.jsxs(`div`,{className:`v5-raid-controls`,children:[$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>{window.confirm(`Leave this raid? It counts as a loss, but nothing is stolen.`)&&t(bo)},children:`Leave`}),$.jsxs(`button`,{type:`button`,className:`v5-roll ${d.kind===`dice`?`rolling`:``}`,disabled:!x||i.stage!==`roll`,onClick:S,"aria-label":`Roll the die`,children:[$.jsx(_9,{value:d.kind===`dice`?d.value:i.log.at(-1)?.roll??1,rolling:d.kind===`dice`}),$.jsx(`span`,{children:re!==null&&i.turn+1>=re?`Boss!`:`Roll`})]}),$.jsxs(`div`,{className:`v5-raid-toggles`,children:[$.jsxs(`label`,{className:`v5-auto`,children:[$.jsx(`input`,{type:`checkbox`,checked:h,onChange:e=>g(e.target.checked)}),` Auto`]}),$.jsx(`div`,{className:`v4-speed`,role:`group`,"aria-label":`Speed`,children:[1,2,4].map(e=>$.jsxs(`button`,{type:`button`,"aria-pressed":n===e,onClick:()=>r(e),children:[e,`×`]},e))})]})]}),_&&i.turn===0&&$.jsx(x9,{r:i,onGo:()=>{v(!1),w7(`card`)}}),x&&i.stage===`battle`&&i.battle&&$.jsxs(`div`,{className:`v5-overlay v5-battle-overlay`,children:[$.jsxs(`header`,{className:`v5-battle-head`,children:[$.jsx(`b`,{children:i.context?.kind===`boss`?_r.board.bosses[i.context.gate]:br(`minion_room`).name}),$.jsx(`span`,{children:i.info.name})]}),$.jsx(a9,{battle:i.battle,speed:n,onDone:ne,theme:h9(a.theme),bossGate:i.context?.kind===`boss`?i.context.gate:void 0}),$.jsxs(`div`,{className:`v4-battle-controls`,children:[$.jsx(`div`,{className:`v4-speed`,role:`group`,"aria-label":`Battle speed`,children:[1,2,4].map(e=>$.jsxs(`button`,{type:`button`,"aria-pressed":n===e,onClick:()=>r(e),children:[e,`×`]},e))}),$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:ne,children:`Skip ›`})]})]}),x&&i.stage===`pick`&&$.jsx(S9,{r:i,act:t}),x&&i.stage===`build`&&$.jsx(w9,{company:e,r:i,act:t}),x&&i.stage===`memo`&&$.jsx(E9,{r:i,act:t})]})}function _9({value:e,rolling:t}){let n={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};return $.jsx(`span`,{className:`v5-die ${t?`tumble`:``}`,"aria-hidden":`true`,children:Array.from({length:9},(t,r)=>$.jsx(`i`,{className:n[e]?.includes(r)?`on`:``},r))})}function v9({r:e}){return $.jsxs(`section`,{className:`v5-party`,"aria-label":`Raiding party`,children:[$.jsxs(`div`,{className:`v5-party-name`,children:[$.jsx(`b`,{children:e.info.name}),$.jsx(`small`,{children:e.info.goal})]}),$.jsx(`div`,{className:`v5-party-heroes`,children:e.heroes.map(e=>$.jsxs(`div`,{className:`v5-hero-chip ${e.hp<=0?`down`:``}`,children:[$.jsxs(`div`,{className:`v5-hero-portrait`,children:[$.jsx(t7,{look:e.look,classId:e.classId,pose:`idle`}),e.hp<=0&&$.jsx(`span`,{className:`v5-soul small`,"aria-label":`Soul collected`,children:$.jsx(o5,{name:`soul`})})]}),$.jsx(`span`,{className:`v5-hero-name`,children:e.name}),$.jsx(`div`,{className:`v4-hpbar`,children:$.jsx(`i`,{style:{width:`${Math.max(0,Math.min(100,e.hp/e.maxHp*100))}%`}})}),$.jsx(`span`,{className:`v5-hero-status`,children:e.pending.map(e=>$.jsx(p7,{status:e},e))})]},e.id))}),$.jsxs(`div`,{className:`v5-party-meta`,children:[$.jsxs(`span`,{title:`Loot sack`,children:[$.jsx(d7,{id:`sack`}),` `,j(e.sack)]}),$.jsxs(`span`,{title:`Laps`,children:[`Lap `,e.laps+1]}),Object.entries(e.skills).map(([e,t])=>$.jsxs(`span`,{className:`v5-skill-chip`,title:yr(e).name,children:[$.jsx(u7,{skill:e}),` `,t]},e))]})]})}function y9({r:e,gates:t}){let n=t[2],r=Math.min(100,e.turn/n*100);return $.jsxs(`div`,{className:`v5-alarm`,"aria-label":`Boss alarm: turn ${e.turn} of ${n}`,children:[$.jsx(d7,{id:`alarm`,className:`v5-alarm-bell`}),$.jsxs(`div`,{className:`v5-alarm-track`,children:[$.jsx(`i`,{style:{width:`${r}%`}}),[`mini`,`mid`,`final`].map((r,i)=>$.jsx(`span`,{className:`v5-alarm-gate ${e.gatesDone>i?`done`:``}`,style:{left:`${t[i]/n*100}%`},title:`${m9[r]} at turn ${t[i]}`,children:$.jsx(d7,{id:r})},r))]}),$.jsxs(`small`,{children:[e.turn,`/`,n]})]})}function b9({company:e,r:t,grid:n,shown:r,reach:i,theme:a,hopping:o}){let s=k(e,t.dungeon),c=l.useRef(null),[u,d]=l.useState({w:360,h:420});l.useLayoutEffect(()=>{let e=c.current;if(!e)return;let t=()=>d({w:e.clientWidth,h:e.clientHeight});t();let n=typeof ResizeObserver<`u`?new ResizeObserver(t):null;return n?.observe(e),()=>n?.disconnect()},[]);let f=n.cols*p9,p=n.rows*p9,m=n.cells[r]??n.cells[0],h=(e,t,n)=>t>n?(t+n)/2:Math.min(n,Math.max(t,e)),g=h(u.w/2-(m.x+.5)*p9,u.w-f,0),_=h(u.h/2-(m.y+.5)*p9,u.h-p,0),v=t.heroes.find(e=>e.hp>0)??t.heroes[0],y=T5(a);return $.jsx(`div`,{className:`v5-board-viewport`,ref:c,children:$.jsxs(`div`,{className:`v5-board`,style:{width:f,height:p,transform:`translate(${g}px, ${_}px)`},children:[y&&$.jsx(`img`,{className:`v5-board-bg`,src:y,alt:``,"aria-hidden":`true`,draggable:!1,style:{left:p9*.5,top:p9*.5,width:f-p9,height:p-p9}}),$.jsxs(`div`,{className:`v5-board-center`,style:{left:p9,top:p9,width:f-132,height:p-132},children:[$.jsx(`b`,{children:vr(s.theme).name}),$.jsx(`small`,{children:t.replay?`Replay raid`:`Raid ${t.raidNo} of ${xe(t.dungeon)}`})]}),s.tiles.map((e,a)=>{let o=n.cells[a],c=e.kind===`minion_room`?s.rooms[String(a)]??[]:[],l=c.filter(e=>(t.monsterHp[e]??1)>0).length,u=(a-t.pos+s.tiles.length)%s.tiles.length;return $.jsxs(`div`,{className:`v5-tile v5-tile-${e.kind} ${i.has(a)?`reach`:``} ${a===r?`here`:``}`,style:{left:o.x*p9,top:o.y*p9,width:p9,height:p9},title:e.kind===`trap`?xr(e.trap??`spikes`).name:br(e.kind).name,children:[e.kind===`trap`?$.jsx(f7,{trap:e.trap??`spikes`}):$.jsx(d7,{id:e.kind}),(e.kind===`trap`||e.kind===`minion_room`)&&e.level>1&&$.jsx(`span`,{className:`v5-tile-level`,children:e.level}),e.kind===`minion_room`&&$.jsxs(`span`,{className:`v5-tile-staff ${c.length&&!l?`empty`:``}`,children:[l,`/`,c.length]}),i.has(a)&&$.jsx(`span`,{className:`v5-tile-step`,children:u})]},a)}),$.jsxs(`div`,{className:`v5-token ${o?`hop`:``}`,style:{transform:`translate(${m.x*p9+4}px, ${m.y*p9-10}px)`},children:[$.jsx(t7,{look:v.look,classId:v.classId,pose:`idle`}),$.jsx(`span`,{className:`v5-token-count`,children:Ta(t).length})]})]})})}function x9({r:e,onGo:t}){return $.jsxs(`div`,{className:`v5-overlay v5-intro`,role:`dialog`,"aria-label":`A raiding party arrives`,children:[$.jsx(`small`,{children:e.info.champion?`Champion party`:e.info.story?`Story party`:`Raiding party`}),$.jsx(`h2`,{children:e.info.name}),$.jsx(`p`,{className:`v5-intro-goal`,children:e.info.goal}),$.jsx(`div`,{className:`v5-intro-heroes`,children:e.heroes.map((e,t)=>$.jsxs(`figure`,{style:{animationDelay:`${t*120}ms`},children:[$.jsx(t7,{look:e.look,classId:e.classId,pose:`action`}),$.jsxs(`figcaption`,{children:[$.jsx(`b`,{children:e.name}),$.jsxs(`small`,{children:[`Lv `,e.level,` `,A.adventurers.classes.find(t=>t.id===e.classId)?.name??e.classId]}),$.jsx(`q`,{children:e.line})]})]},e.id))}),$.jsx(`blockquote`,{children:e.info.intro}),$.jsx(`button`,{type:`button`,className:`v4-primary v4-big`,onClick:t,children:`Open the doors`})]})}function S9({r:e,act:t}){return $.jsx(`div`,{className:`v5-overlay v5-sheet-overlay`,children:$.jsxs(`div`,{className:`v5-sheet`,children:[$.jsx(`h3`,{children:`Card shrine — teach your monsters a trick`}),$.jsx(`div`,{className:`v4-cards`,children:(e.offer??[]).flatMap((n,r)=>{if(uo(n)){let i=fo(n),a=e.skills[i]??0,o=yr(i),s=a+1>=5;return[$.jsxs(`button`,{type:`button`,className:`v4-card v5-skill-card ${s?`evolve`:``}`,style:{animationDelay:`${r*90}ms`},onClick:()=>t(e=>po(e,n),`card`),children:[$.jsx(u7,{skill:i,className:`v5-card-art`}),$.jsx(`span`,{className:`v4-card-rarity`,children:a?s?`Evolve!`:`Lv ${a} → ${a+1}`:`New skill`}),$.jsx(`strong`,{children:s?o.evolvedName:o.name}),$.jsx(`small`,{children:s?o.evolvedFlavor:o.flavor})]},n)]}let i=A.cards.find(e=>e.id===n);return i?[$.jsxs(`button`,{type:`button`,className:`v4-card rarity-card-${i.rarity}`,style:{animationDelay:`${r*90}ms`},onClick:()=>t(e=>po(e,n),`card`),children:[$.jsx(`span`,{className:`v4-card-rarity`,children:i.rarity}),$.jsx(`strong`,{children:i.name}),$.jsx(`span`,{className:`v4-card-effect`,children:d9(i.effect)}),$.jsx(`small`,{children:i.flavor})]},n)]:[]})})]})})}function C9(e,t,n){let r=k(e,t);if(n.kind===`fortify`)return`Fortify the ${m9[n.gate].toLowerCase()} room: +25% stats this raid`;let i=r.tiles[n.tile];return n.kind===`add_trap`?`Build: ${xr(n.trap).name} in the corridor (tile ${n.tile})`:i?.kind===`trap`?`Upgrade ${xr(i.trap??`spikes`).name} (tile ${n.tile}) to Lv ${(i.level??1)+1}`:`Upgrade minion room (tile ${n.tile}) to Lv ${(i?.level??1)+1}`}function w9({company:e,r:t,act:n}){return $.jsx(`div`,{className:`v5-overlay v5-sheet-overlay`,children:$.jsxs(`div`,{className:`v5-sheet`,children:[$.jsxs(`h3`,{children:[$.jsx(d7,{id:`build`}),` Build site — free upgrade`]}),$.jsx(`div`,{className:`v5-options`,children:(t.build??[]).map((r,i)=>$.jsxs(`button`,{type:`button`,className:`v5-option`,onClick:()=>n(e=>ho(e,i),`level`),children:[r.kind===`add_trap`?$.jsx(f7,{trap:r.trap}):r.kind===`fortify`?$.jsx(d7,{id:r.gate}):$.jsx(d7,{id:k(e,t.dungeon).tiles[r.tile]?.kind??`build`}),$.jsx(`span`,{children:C9(e,t.dungeon,r)})]},i))})]})})}var T9={gold_gain:`Gain gold`,gold_loss:`Lose gold`,party_heal:`Heroes heal`,party_damage:`Heroes take damage`,party_buff:`Heroes get stronger`,monster_heal:`Monsters heal`,trap_upgrade:`Traps level up`,card_draw:`Draw a card`,soul_gain:`Gain souls`,nothing:`Nothing happens`};function E9({r:e,act:t}){let n=_r.memos.find(t=>t.id===e.memo)??_r.memos[0];return $.jsx(`div`,{className:`v5-overlay v5-sheet-overlay`,children:$.jsxs(`div`,{className:`v5-sheet v5-memo`,children:[$.jsx(m7,{roles:[`mailroom`,`courier`],staffKey:`memo:${e.turn}`,line:`Memo for management. Sign here, please.`,className:`compact`}),$.jsx(`h3`,{children:n.title}),$.jsx(`p`,{children:n.text}),$.jsx(`div`,{className:`v5-options`,children:n.choices.map((e,n)=>$.jsxs(`button`,{type:`button`,className:`v5-option`,onClick:()=>t(e=>go(e,n),`card`),children:[$.jsx(`b`,{children:e.label}),$.jsxs(`small`,{children:[T9[e.effect],e.effect!==`nothing`&&e.effect!==`card_draw`?` (${e.value})`:``]})]},n))})]})})}var eS={mini:`Mini-boss room`,mid:`Mid-boss room`,final:`Dungeon Heart (final boss)`},tS=e=>E(e.n,vr(e.theme).name);function nS({company:e,act:t,speed:n,onSpeed:r}){let[i,a]=l.useState({kind:`map`});return e.raid?$.jsx(g9,{company:e,act:t,speed:n,onSpeed:r}):e.lastOutcome?$.jsx(cS,{company:e,act:t,openStations:e=>{t(xo),a({kind:`stations`,n:e})}}):i.kind===`stations`?$.jsx(aS,{company:e,act:t,n:i.n,onBack:()=>a({kind:`map`})}):i.kind===`build`?$.jsx(sS,{company:e,act:t,n:i.n,onBack:()=>a({kind:`map`})}):$.jsx(iS,{company:e,act:t,open:(e,t)=>a({kind:e,n:t})})}function rS(e=5e3){let[t,n]=l.useState(()=>Date.now());return l.useEffect(()=>{let t=window.setInterval(()=>n(Date.now()),e);return()=>window.clearInterval(t)},[e]),t}function iS({company:e,act:t,open:n}){let r=rS(),i=e7(),a=ft(e.rank),o=[...e.dungeons].reverse();return $.jsxs(`div`,{className:`v4-screen v5-map`,children:[i&&$.jsx(`img`,{className:`v5-map-bg`,src:i,alt:``,"aria-hidden":`true`,draggable:!1}),$.jsxs(`header`,{className:`v5-map-head`,children:[$.jsx(`h2`,{children:`Dungeon portfolio`}),$.jsxs(`p`,{children:[e.counters.raidsWon,` raids repelled · performance review: `,e.counters.raidsWon>=a?`passed ✓`:`${e.counters.raidsWon}/${a} raids`]})]}),e.counters.raidsWon===0&&$.jsxs(`section`,{className:`v5-welcome`,children:[$.jsx(m7,{roles:[`executive assistant`],staffKey:`promo-a`,line:`Welcome aboard, Intern. Adventurers are queuing at the door.`,className:`compact`}),$.jsxs(`ol`,{children:[$.jsxs(`li`,{children:[$.jsx(`b`,{children:`Station`}),` your monsters: boss rooms fight every raid, minion rooms fight when the party lands there.`]}),$.jsxs(`li`,{children:[$.jsx(`b`,{children:`Open for raids`}),` and roll the party around the board. The boss alarm drags them to your bosses.`]}),$.jsxs(`li`,{children:[$.jsx(`b`,{children:`Spend the loot`}),`: Company training, Tavern hires, and Build upgrades. Then do it again, bigger.`]})]})]}),$.jsx(`div`,{className:`v5-dungeon-list`,children:o.map(i=>{let a=xe(i.n),o=_t(i).length,s=tn(e,i,r),c=!i.cleared;return $.jsxs(`article`,{className:`v5-dungeon-card ${i.cleared?`cleared`:`frontier`}`,"data-theme":i.theme,children:[$.jsxs(`header`,{children:[$.jsxs(`span`,{className:`v5-dungeon-num`,children:[`#`,i.n]}),$.jsxs(`div`,{children:[$.jsx(`h3`,{children:tS(i)}),$.jsx(`small`,{children:vr(i.theme).description})]}),i.cleared&&$.jsx(`span`,{className:`v5-cleared-badge`,children:`Cleared`})]}),$.jsx(`div`,{className:`v5-raid-pips`,"aria-label":`${Math.min(i.raidsWon,a)} of ${a} raids won`,children:Array.from({length:Math.min(a,30)},(e,t)=>$.jsx(`i`,{className:t<i.raidsWon?`won`:t===i.raidsWon&&c?`next`:``,"data-champion":t===a-1?``:void 0},t))}),$.jsxs(`p`,{className:`v5-dungeon-meta`,children:[c?`Raid ${Math.min(a,i.raidsWon+1)} of ${a}${i.raidsWon+1>=a?` — the champion party!`:``}`:`${i.raidsWon} raids repelled`,` · `,o,` monster`,o===1?``:`s`,` on staff`,i.raidsLost?` · ${i.raidsLost} lost`:``]}),c&&o<3&&$.jsx(`p`,{className:`v5-warning`,children:o===0?`Nobody is stationed here — the heroes would walk straight in.`:`Only ${o} monster${o===1?``:`s`} on duty. Station more (or hire at the Tavern) before opening.`}),i.cleared&&(i.manager?$.jsxs(`div`,{className:`v5-manager`,children:[$.jsx(m7,{roles:[`manager`,`executive`,`archivist`,`inspector`,`finance`],staffKey:`manager:${i.n}`,className:`compact v5-manager-cameo`}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:vr(i.theme).managerName}),` `,$.jsx(`small`,{children:vr(i.theme).managerTitle})]}),$.jsxs(`button`,{type:`button`,className:`v4-secondary`,disabled:s.gold<=0&&s.souls<=0&&i.lastClaim<=r,onClick:()=>t(e=>function(e,t,n,r){let i=k(e,t),a=tn(e,i,n),o=xt(e,{...i,lastClaim:Number.isFinite(n)?Math.max(n,0):i.lastClaim});return a.hours?r({...o,gold:o.gold+a.gold,souls:o.souls+a.souls},_t(i),a.xp):o}(e,i.n,Date.now(),la),`coin`),children:[`Collect `,$.jsx(o5,{name:`gold`}),j(s.gold),s.souls>0&&$.jsxs($.Fragment,{children:[` `,$.jsx(o5,{name:`soul`}),j(s.souls)]})]})]}):$.jsxs(`div`,{className:`v5-manager hire`,children:[$.jsxs(`span`,{children:[`Hire `,$.jsx(`b`,{children:vr(i.theme).managerName}),` to run this dungeon for passive income.`]}),$.jsxs(`button`,{type:`button`,className:`v4-secondary`,disabled:e.gold<ot(i.n),onClick:()=>t(e=>en(e,i.n,Date.now()),`coin`),children:[`Hire `,$.jsx(o5,{name:`gold`}),j(ot(i.n))]})]})),$.jsxs(`div`,{className:`v5-dungeon-actions`,children:[$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>n(`stations`,i.n),children:`Stations`}),$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>n(`build`,i.n),children:`Build`}),$.jsx(`button`,{type:`button`,className:c?`v4-primary`:`v4-secondary`,disabled:!o,onClick:()=>t(e=>eo(e,i.n),`card`),children:c?`Open for raids`:`Replay raid`})]})]},i.n)})})]})}function aS({company:e,act:t,n,onBack:r}){let i=k(e,n),[a,o]=l.useState(null),s=[{kind:`boss`,gate:`final`},{kind:`boss`,gate:`mid`},{kind:`boss`,gate:`mini`},...Object.keys(i.rooms).map(e=>({kind:`room`,tile:Number(e)})).sort((e,t)=>e.tile-t.tile)],c=e=>e.kind===`boss`?i.bosses[e.gate]:i.rooms[String(e.tile)]??[];return $.jsxs(`div`,{className:`v4-screen v5-stations`,children:[$.jsxs(`header`,{className:`v5-sub-head`,children:[$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:r,children:`‹ Map`}),$.jsxs(`h2`,{children:[tS(i),` · Stations`]})]}),$.jsx(m7,{roles:[`security`],staffKey:`stations`,line:`Rotas are posted. Nobody guards two doors at once.`,className:`compact`}),$.jsx(`p`,{className:`v4-muted`,children:`Each monster guards one post in one dungeon. Boss rooms fight every raid; minion rooms fight when the party lands on them. Knocked-out monsters stay down until the raid ends.`}),$.jsx(`div`,{className:`v5-post-list`,children:s.map(t=>{let n=c(t),r=yt(i,t,e.rank),a=t.kind===`boss`?t.gate:`room-${t.tile}`;return $.jsxs(`button`,{type:`button`,className:`v5-post ${t.kind}`,onClick:()=>o(t),children:[$.jsx(d7,{id:t.kind===`boss`?t.gate:`minion_room`}),$.jsx(`span`,{className:`v5-post-name`,children:t.kind===`boss`?eS[t.gate]:`Minion room · tile ${t.tile} · Lv ${i.tiles[t.tile]?.level??1}`}),$.jsx(`span`,{className:`v5-post-slots`,children:Array.from({length:r},(t,r)=>{let i=e.monsters.find(e=>e.uid===n[r]);return $.jsx(`span`,{className:`v5-slot`,children:i?$.jsx(r7,{look:i.look,type:i.type}):$.jsx(`i`,{children:`+`})},r)})})]},a)})}),a&&$.jsx(oS,{company:e,act:t,d:i,post:a,onClose:()=>o(null),current:c(a)})]})}function oS({company:e,act:t,d:n,post:r,current:i,onClose:a}){let o=yt(n,r,e.rank),[s,c]=l.useState(i),u=e=>c(t=>t.includes(e)?t.filter(t=>t!==e):t.length<o?[...t,e]:t),d=[...e.monsters].sort((t,n)=>di(e,n).atk+di(e,n).mag-(di(e,t).atk+di(e,t).mag));return $.jsx(`div`,{className:`v4-sheet-backdrop`,onClick:a,children:$.jsxs(`div`,{className:`v4-sheet v5-post-editor`,role:`dialog`,"aria-label":`Assign monsters`,onClick:e=>e.stopPropagation(),children:[$.jsx(`h2`,{children:r.kind===`boss`?eS[r.gate]:`Minion room (tile ${r.tile})`}),$.jsxs(`p`,{className:`v4-muted`,children:[s.length,`/`,o,` slots. Picking a monster moves it here from its current post.`]}),$.jsx(`div`,{className:`v5-roster`,children:d.map(t=>{let n=s.includes(t.uid),r=di(e,t);return $.jsxs(`button`,{type:`button`,className:`v5-roster-row ${n?`on`:``}`,"aria-pressed":n,onClick:()=>u(t.uid),children:[$.jsx(`span`,{className:`v5-portrait`,children:$.jsx(r7,{look:t.look,type:t.type})}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:t.name??En(t.type).name}),` `,$.jsxs(`small`,{children:[En(t.type).name,` · Lv `,t.level]}),$.jsx(`br`,{}),$.jsx(`small`,{children:n?`Assigned here`:function(e,t){let n=vt(e,t);return n?`${tS(k(e,n.n))} · ${n.post.kind===`boss`?eS[n.post.gate].split(` (`)[0]:`room ${n.post.tile}`}`:`Break room`}(e,t.uid)})]}),$.jsxs(`small`,{className:`v5-roster-stats`,children:[`❤ `,j(r.hp),` ⚔ `,j(Math.max(r.atk,r.mag))]}),Object.values(t.gear).length>0&&$.jsx(`span`,{className:`v5-roster-gear`,children:Object.values(t.gear).map(t=>{let n=e.inventory.find(e=>e.uid===t);return n?$.jsx(t5,{defId:n.defId,rarity:n.rarity},t):null})})]},t.uid)})}),$.jsx(`button`,{type:`button`,className:`v4-primary`,onClick:()=>{t(e=>Ct(e,n.n,r,s),`tap`),a()},children:`Save stations`})]})})}function sS({company:e,act:t,n,onBack:r}){let i=k(e,n),[a,o]=l.useState(null),s=i.tiles.map((e,t)=>({t:e,i:t})).filter(({t:e})=>e.kind===`minion_room`||e.kind===`trap`||e.kind===`corridor`);return $.jsxs(`div`,{className:`v4-screen v5-build`,children:[$.jsxs(`header`,{className:`v5-sub-head`,children:[$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:r,children:`‹ Map`}),$.jsxs(`h2`,{children:[tS(i),` · Build`]})]}),$.jsx(m7,{roles:[`maintenance`],staffKey:`build`,line:`Point me at a corridor and I’ll make it dangerous.`,className:`compact`}),$.jsx(`p`,{className:`v4-muted`,children:`Upgrades are permanent for this dungeon. Rooms gain +4% monster stats per level and extra guard slots at Lv 5 and 15; traps hit harder. Higher levels also raise a manager’s income.`}),$.jsx(`div`,{className:`v5-build-list`,children:s.map(({t:r,i:a})=>{if(r.kind===`corridor`){let t=rt(n,Tt(i));return $.jsxs(`div`,{className:`v5-build-row corridor`,children:[$.jsx(d7,{id:`corridor`}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:`Empty corridor`}),$.jsxs(`small`,{children:[`Tile `,a]})]}),$.jsxs(`button`,{type:`button`,className:`v4-secondary`,disabled:e.gold<t,onClick:()=>o(a),children:[`Build trap `,$.jsx(o5,{name:`gold`}),j(t)]})]},a)}let s=nt(r.kind,r.level,n),c=r.kind===`trap`?xr(r.trap??`spikes`).name:`Minion room (${O(r.level)} slot${O(r.level)>1?`s`:``})`;return $.jsxs(`div`,{className:`v5-build-row ${r.kind}`,children:[r.kind===`trap`?$.jsx(f7,{trap:r.trap??`spikes`}):$.jsx(d7,{id:`minion_room`}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:c}),$.jsxs(`small`,{children:[`Tile `,a,` · Lv `,r.level]})]}),$.jsxs(`button`,{type:`button`,className:`v4-secondary`,disabled:e.gold<s,onClick:()=>t(e=>wt(e,n,a),`level`),children:[`Lv `,r.level+1,` `,$.jsx(o5,{name:`gold`}),j(s)]})]},a)})}),$.jsxs(`p`,{className:`v4-muted`,children:[`Boss rooms hold `,tt(`mini`,e.rank),`/`,tt(`mid`,e.rank),`/`,tt(`final`,e.rank),` monsters at your rank; promotions add more.`]}),a!==null&&$.jsx(`div`,{className:`v4-sheet-backdrop`,onClick:()=>o(null),children:$.jsxs(`div`,{className:`v4-sheet`,role:`dialog`,"aria-label":`Choose a trap`,onClick:e=>e.stopPropagation(),children:[$.jsx(`h2`,{children:`Choose a trap`}),$.jsx(`div`,{className:`v5-options`,children:ee.map(e=>$.jsxs(`button`,{type:`button`,className:`v5-option`,onClick:()=>{t(t=>Et(t,n,a,e),`level`),o(null)},children:[$.jsx(f7,{trap:e}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:xr(e).name}),$.jsx(`small`,{children:xr(e).description})]})]},e))})]})})]})}function cS({company:e,act:t,openStations:n}){let r=e.lastOutcome,i=k(e,r.dungeon),a=r.newDungeon??r.dungeon,o=_t(k(e,a)).length>0;return $.jsx(`div`,{className:`v4-screen v5-outcome ${r.won?`won`:`lost`}`,children:$.jsxs(`div`,{className:`v5-outcome-card`,children:[$.jsxs(`small`,{children:[tS(i),` · `,r.partyName]}),$.jsx(`h2`,{children:r.won?`Raid repelled!`:r.abandoned?`Raid abandoned`:`The heroes got away with it`}),$.jsxs(`blockquote`,{children:[`“`,r.line,`”`]}),r.won?$.jsxs($.Fragment,{children:[$.jsxs(`dl`,{className:`v4-earned`,children:[$.jsxs(`div`,{children:[$.jsxs(`dt`,{children:[$.jsx(o5,{name:`gold`}),` Gold`]}),$.jsxs(`dd`,{children:[`+`,j(r.gold)]})]}),$.jsxs(`div`,{children:[$.jsxs(`dt`,{children:[$.jsx(o5,{name:`soul`}),` Souls`]}),$.jsxs(`dd`,{children:[`+`,j(r.souls)]})]}),$.jsxs(`div`,{children:[$.jsx(`dt`,{children:`XP`}),$.jsxs(`dd`,{children:[`+`,j(r.xp)]})]})]}),r.items.length>0&&$.jsx(`div`,{className:`v5-loot-pour`,"aria-label":`Looted gear`,children:r.items.map((e,t)=>$.jsx(`span`,{style:{animationDelay:`${t*110}ms`},children:$.jsx(t5,{defId:e.defId,rarity:e.rarity})},t))})]}):$.jsxs($.Fragment,{children:[r.items.length>0&&$.jsxs($.Fragment,{children:[$.jsxs(`p`,{className:`v4-muted`,children:[`But the heroes your monsters downed dropped their gear (and their souls: +`,j(r.souls),`):`]}),$.jsx(`div`,{className:`v5-loot-pour`,"aria-label":`Dropped gear`,children:r.items.map((e,t)=>$.jsx(`span`,{style:{animationDelay:`${t*110}ms`},children:$.jsx(t5,{defId:e.defId,rarity:e.rarity})},t))})]}),!r.abandoned&&$.jsxs(`p`,{className:`v5-theft`,children:[`They stole `,$.jsx(o5,{name:`gold`}),j(r.stolenGold),r.stolenItem&&$.jsxs($.Fragment,{children:[` and your `,$.jsx(t5,{defId:r.stolenItem.defId,rarity:r.stolenItem.rarity}),` `,r.stolenItem.rarity,` treasure`]}),`.`]}),$.jsxs(`p`,{className:`v4-muted`,children:[`Your monsters kept `,j(r.xp),` XP. Same party next time — upgrade, restation, and try again.`]})]}),r.won&&r.items.length>0&&$.jsx(m7,{roles:[`appraiser`],staffKey:`appraiser`,line:`${r.items.length} piece${r.items.length===1?``:`s`} of gear logged into the vault.`,className:`compact`}),!r.won&&!r.abandoned&&$.jsx(m7,{roles:[`security`],staffKey:`stations`,line:`In my defence, they had a very convincing clipboard.`,className:`compact`}),r.cleared&&$.jsxs(`p`,{className:`v4-unlock`,children:[`Dungeon cleared! `,r.newDungeon?`${tS(k(e,r.newDungeon))} is now open, and`:``,` you can hire a manager to run `,tS(i),` for passive income.`]}),$.jsxs(`div`,{className:`v5-outcome-actions`,children:[$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>t(xo,`tap`),children:`Back to the map`}),o?$.jsx(`button`,{type:`button`,className:`v4-primary`,onClick:()=>t(e=>eo(xo(e),a),`card`),children:r.newDungeon?`Next dungeon`:`Next raid`}):$.jsx(`button`,{type:`button`,className:`v4-primary`,onClick:()=>n(a),children:`Staff the new dungeon`})]})]})})}var lS=e=>[...e].sort((e,t)=>ie.indexOf(t.rarity)-ie.indexOf(e.rarity)||t.level-e.level||e.defId.localeCompare(t.defId));function uS(e){return Object.entries(oi(Tn(e.defId).statProfile,e.rarity,e.level)).map(([e,t])=>`+${e===`crit`||e===`dodge`||e===`critdmg`||e===`goldfind`?t.toFixed(1):j(Math.round(t))} ${l9[e]}`).join(`  `)}function dS(e,t,n){for(let r=0;r<n;r++){let n=e.inventory.find(e=>e.uid===t);if(n.level>=100||e.gold<ii(n.level,n.rarity))break;e=ga(e,t)}return e}function fS({company:e,act:t}){let[n,r]=l.useState(null);if(e.rank<_e.blacksmith)return $.jsxs(`div`,{className:`v4-screen v4-smith-locked`,children:[$.jsx(n5,{id:`bg_blacksmith`}),$.jsx(m7,{roles:[`forge`],staffKey:`smith`,line:`Forge’s cold till you make Manager. Union rules.`}),$.jsxs(`div`,{className:`v4-locked-card`,children:[$.jsx(o5,{name:`blacksmith`,className:`big`}),$.jsx(`h2`,{children:`The Blacksmith`}),$.jsx(`p`,{children:A.company.buildings.blacksmithLocked}),$.jsxs(`p`,{children:[$.jsx(o5,{name:`lock`}),` Opens at `,tr(_e.blacksmith),` (rank `,_e.blacksmith,`). Loot you collect is safe in storage — equip it from the Crew tab.`]}),$.jsxs(`p`,{className:`v4-muted`,children:[e.inventory.length,` item`,e.inventory.length===1?``:`s`,` in storage`]})]})]});let i=e.inventory.find(e=>e.uid===n)??null,a=i&&e.monsters.find(e=>Object.values(e.gear).includes(i.uid)),o=i&&Tn(i.defId),s=i?ii(i.level,i.rarity):0,c=i?_a(e,i.uid).length>=2&&i.rarity!==`absurd`:!1;return $.jsxs(`div`,{className:`v4-screen v4-smith`,children:[$.jsx(n5,{id:`bg_blacksmith`}),$.jsx(m7,{roles:[`forge`],staffKey:`smith`,line:`Three of a kind? I can make that one shinier.`}),$.jsxs(`p`,{className:`v4-muted`,children:[A.company.buildings.blacksmith,` Merge three of the same item and rarity into the next rarity. Copies another monster is wearing are never used up.`]}),i&&o&&$.jsxs(`section`,{className:`v4-item-detail rarity-${i.rarity}`,children:[$.jsx(t5,{defId:i.defId,rarity:i.rarity,className:`big`}),$.jsxs(`div`,{className:`v4-item-copy`,children:[$.jsxs(`small`,{className:`v4-rarity-label`,children:[i.rarity,` · `,o.slot]}),$.jsx(`h3`,{children:o.name}),$.jsx(`p`,{children:o.description}),$.jsxs(`p`,{className:`v4-item-stats`,children:[`Lv `,i.level,`/`,100,` · `,uS(i)]}),a&&$.jsxs(`p`,{className:`v4-muted`,children:[`Equipped by `,En(a.type).name]})]}),$.jsxs(`div`,{className:`v4-item-actions`,children:[$.jsxs(`button`,{type:`button`,className:`v4-buy`,disabled:i.level>=100||e.gold<s,onClick:()=>t(e=>ga(e,i.uid),`level`),children:[`Level up · `,$.jsx(o5,{name:`gold`}),` `,j(s)]}),$.jsx(`button`,{type:`button`,className:`v4-buy-max`,disabled:i.level>=100||e.gold<s,onClick:()=>t(e=>dS(e,i.uid,10),`level`),children:`+10`}),$.jsxs(`button`,{type:`button`,className:`v4-secondary`,disabled:!c,onClick:()=>t(e=>va(e,i.uid),`rankup`),children:[`Merge (`,1+_a(e,i.uid).length,`/3 spare copies)`]}),$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>t(e=>ya(e,i.uid),`tap`),children:i.locked?`Unlock`:`Lock`}),$.jsxs(`button`,{type:`button`,className:`v4-secondary`,disabled:!!i.locked||!!a,onClick:()=>{r(null),t(e=>function(e,t){let n=e.inventory.find(e=>e.uid===t)??P(`No such item.`);return n.locked&&P(`Unlock the item before selling it.`),da(e,t)&&P(`Unequip the item before selling it.`),{...fa(e,[t]),gold:e.gold+ua(n)}}(e,i.uid),`coin`)},children:[`Sell · `,j(ua(i))]})]})]}),$.jsxs(`div`,{className:`v4-inventory`,role:`list`,"aria-label":`Storage`,children:[lS(e.inventory).map(e=>$.jsxs(`button`,{type:`button`,role:`listitem`,className:`v4-inv-cell ${n===e.uid?`selected`:``}`,onClick:()=>r(e.uid),"aria-label":`${Tn(e.defId).name}, ${e.rarity}, level ${e.level}`,children:[$.jsx(t5,{defId:e.defId,rarity:e.rarity}),$.jsxs(`small`,{children:[`Lv `,e.level]}),e.locked&&$.jsx(`span`,{className:`v4-inv-lock`,children:`🔒`})]},e.uid)),!e.inventory.length&&$.jsx(`p`,{className:`v4-muted`,children:`No loot yet. Adventurers drop gear when your crew defeats them.`})]})]})}function pS(e,t){let n=vt(e,t);if(!n)return`Break room (not stationed)`;let r=k(e,n.n),i=n.post.kind===`boss`?{mini:`Mini-boss room`,mid:`Mid-boss room`,final:`Dungeon Heart`}[n.post.gate]:`Minion room ${n.post.tile}`;return`${E(r.n,vr(r.theme).name)} · ${i}`}var mS=e=>A.adventurers.personalities.find(t=>t.id===e)?.name??``;function hS({company:e,monster:t,selected:n,onSelect:r}){let i=di(e,t),a=pe[t.type],o=t.level>=ve(e.rank);return $.jsxs(`button`,{type:`button`,className:`v4-monster-card ${n?`selected`:``}`,onClick:r,children:[$.jsx(`span`,{className:`v5-portrait`,children:$.jsx(r7,{look:t.look,type:t.type})}),$.jsxs(`span`,{className:`v4-monster-copy`,children:[$.jsxs(`strong`,{children:[t.name??En(t.type).name,` `,$.jsxs(`small`,{className:`v5-type-tag`,children:[En(t.type).name,t.personality?` · ${mS(t.personality)}`:``]})]}),$.jsxs(`small`,{children:[u9[a.role],` · Lv `,t.level,o?` (max for rank)`:``,` · `,pS(e,t.uid)]}),$.jsx(`span`,{className:`v4-meter thin`,children:$.jsx(`i`,{style:{width:`${o?100:t.xp/ca(t.level)*100}%`}})}),$.jsxs(`small`,{className:`v4-stat-line`,children:[`HP `,j(i.hp),` · `,a.attack===`magic`?`MAG ${j(i.mag)}`:`ATK ${j(i.atk)}`,` · DEF `,j(i.def),` · SPD `,Math.round(i.spd)]})]}),$.jsx(`span`,{className:`v4-gear-mini`,children:h.map(n=>{let r=t.gear[n],i=r&&e.inventory.find(e=>e.uid===r);return i?$.jsx(t5,{defId:i.defId,rarity:i.rarity},n):$.jsx(`i`,{className:`v4-empty-slot`,"aria-label":`No ${n}`},n)})})]})}function gS({company:e,act:t,onNotice:n=()=>{}}){let[r,i]=l.useState(null),[a,o]=l.useState(null),s=e.monsters.find(e=>e.uid===r),c=s?vt(e,s.uid):null,u=t=>{let n=e.inventory.find(e=>e.uid===t);return ae[n.rarity]*(1+.1*(n.level-1))},d=[...e.monsters].sort((t,n)=>+!vt(e,t.uid)-!vt(e,n.uid)||n.level-t.level);return $.jsxs(`div`,{className:`v4-screen v4-crew`,children:[$.jsxs(`h3`,{className:`v4-section-title`,children:[`Monsters `,$.jsxs(`small`,{children:[e.monsters.length,` on payroll · station them from a dungeon’s Stations screen`]})]}),$.jsx(`div`,{className:`v4-monster-list`,children:d.map(t=>$.jsx(hS,{company:e,monster:t,selected:r===t.uid,onSelect:()=>{i(r===t.uid?null:t.uid),o(null)}},t.uid))}),s&&$.jsxs(`section`,{className:`v4-monster-detail`,children:[$.jsx(`p`,{className:`v4-muted`,children:En(s.type).description}),$.jsx(`div`,{className:`v4-detail-actions`,children:$.jsx(`button`,{type:`button`,className:`v4-secondary`,disabled:!c||e.raid?.dungeon===c.n,onClick:()=>t(e=>function(e,t){let n=vt(e,t);return n?(St(e,n.n)&&pt(`Stations are locked while a raid is in progress here.`),{...e,dungeons:e.dungeons.map(e=>bt(e,[t]))}):e}(e,s.uid),`tap`),children:`Send to break room`})}),$.jsx(`div`,{className:`v4-gear-slots`,children:h.map(t=>{let n=s.gear[t],r=n&&e.inventory.find(e=>e.uid===n);return $.jsxs(`button`,{type:`button`,className:`v4-gear-slot ${a===t?`selected`:``}`,onClick:()=>o(a===t?null:t),children:[r?$.jsx(t5,{defId:r.defId,rarity:r.rarity}):$.jsx(`i`,{className:`v4-empty-slot`}),$.jsxs(`span`,{children:[$.jsx(`small`,{children:t}),$.jsx(`b`,{children:r?Tn(r.defId).name:`Empty`}),r&&$.jsxs(`small`,{children:[`Lv `,r.level,` · `,uS(r)]})]})]},t)})}),a&&$.jsxs(`div`,{className:`v4-gear-picker`,role:`list`,children:[s.gear[a]&&$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>{t(e=>ma(e,s.uid,a),`tap`),o(null)},children:`Unequip`}),(()=>{let r=t=>e.monsters.find(e=>Object.values(e.gear).includes(t)),i=e.inventory.filter(e=>Tn(e.defId).slot===a&&e.uid!==s.gear[a]).sort((e,t)=>u(t.uid)-u(e.uid)),c=i.filter(e=>!r(e.uid)).slice(0,30),l=i.filter(e=>r(e.uid)).slice(0,30),d=e=>{let i=r(e.uid),a=i?i.name??En(i.type).name:``;return $.jsxs(`button`,{type:`button`,role:`listitem`,className:`v4-pick-item rarity-${e.rarity} ${i?`v5-worn`:``}`,onClick:()=>{t(t=>pa(t,s.uid,e.uid),`tap`),i&&n(`${Tn(e.defId).name} moved from ${a} to ${s.name??En(s.type).name}.`),o(null)},children:[$.jsx(t5,{defId:e.defId,rarity:e.rarity}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:Tn(e.defId).name}),$.jsxs(`small`,{children:[e.rarity,` · Lv `,e.level,` · `,uS(e)]})]}),i&&$.jsxs(`span`,{className:`v5-worn-by`,children:[$.jsx(`span`,{className:`v5-portrait tiny`,children:$.jsx(r7,{look:i.look,type:i.type})}),$.jsxs(`small`,{children:[`Take from `,a]})]})]},e.uid)};return $.jsxs($.Fragment,{children:[$.jsxs(`h4`,{className:`v5-pick-head`,children:[`Available `,$.jsx(`small`,{children:c.length})]}),c.length?c.map(d):$.jsxs(`p`,{className:`v4-muted`,children:[`No spare `,a,`s — everything is being worn.`]}),l.length>0&&$.jsxs($.Fragment,{children:[$.jsxs(`h4`,{className:`v5-pick-head`,children:[`Worn by other monsters `,$.jsx(`small`,{children:`equipping takes it off them`})]}),l.map(d)]})]})})(),!e.inventory.some(e=>Tn(e.defId).slot===a)&&$.jsxs(`p`,{className:`v4-muted`,children:[`No `,a,`s yet — defeat adventurers to loot some.`]})]})]})]})}function _S(e,t){for(let n=0;n<1e3;n++){let n=e.attributes[t]+1;if(n>ti(e.rank)||e.gold<ei(n,e.rank))break;e=ea(e,t)}return e}function vS({company:e,act:t}){let n=ti(e.rank),r=f.reduce((t,r)=>t+Math.min(e.attributes[r],n)-Math.min(e.attributes[r],ti(e.rank-1)),0),i=ft(e.rank),a=ni(e.attributes,e.rank)&&e.counters.raidsWon>=i&&e.rank<12;return $.jsxs(`div`,{className:`v4-screen v4-company`,children:[$.jsx(n5,{id:`bg_company`}),$.jsx(m7,{roles:[`payroll`],staffKey:`payroll`,line:`Training invoices go through me. The first one’s on the house.`,className:`compact`}),$.jsxs(`section`,{className:`v4-rank-card`,children:[$.jsx(s5,{rank:e.rank}),$.jsxs(`div`,{className:`v4-rank-copy`,children:[$.jsxs(`small`,{children:[`Rank `,e.rank]}),$.jsx(`h2`,{children:tr(e.rank)}),$.jsx(`div`,{className:`v4-meter`,"aria-label":`${r} of 50 levels this rank`,children:$.jsx(`i`,{style:{width:`${r/50*100}%`}})}),$.jsxs(`p`,{children:[r,`/50 training levels · Review: `,i,` raids won `,e.counters.raidsWon>=i?`✓`:`(${e.counters.raidsWon} so far)`]})]}),$.jsx(`button`,{type:`button`,className:`v4-primary ${a?`v4-glow`:``}`,disabled:!a,onClick:()=>t(ta,`rankup`),children:e.rank>=12?`Top of the ladder`:a?`Promote to ${tr(e.rank+1)}`:`Promotion`})]}),$.jsxs(`h3`,{className:`v4-section-title`,children:[`Company training `,$.jsx(`small`,{children:`applies to every monster`})]}),$.jsx(`ul`,{className:`v4-attr-list`,children:f.map(r=>{let i=e.attributes[r],a=i>=n,o=ei(i+1,e.rank),s=A.company.attributes.find(e=>e.id===r);return $.jsxs(`li`,{className:`v4-attr`,children:[$.jsx(o5,{name:r}),$.jsxs(`div`,{className:`v4-attr-copy`,children:[$.jsxs(`strong`,{children:[s?.name??r,` `,$.jsxs(`span`,{children:[`Lv `,i,`/`,n]})]}),$.jsx(`small`,{children:f9(r)}),$.jsx(`div`,{className:`v4-meter thin`,children:$.jsx(`i`,{style:{width:`${(i-ti(e.rank-1))/10*100}%`}})})]}),$.jsxs(`div`,{className:`v4-attr-buy`,children:[$.jsx(`button`,{type:`button`,className:`v4-buy`,disabled:a||e.gold<o,onClick:()=>t(e=>ea(e,r),`coin`),children:a?`Capped`:o===0?`Free`:$.jsxs($.Fragment,{children:[$.jsx(o5,{name:`gold`}),` `,j(o)]})}),!a&&$.jsx(`button`,{type:`button`,className:`v4-buy-max`,disabled:e.gold<o,onClick:()=>t(e=>_S(e,r),`coin`),children:`Max`})]})]},r)})}),$.jsxs(`h3`,{className:`v4-section-title`,children:[`Soul fine-tuning `,$.jsx(`small`,{children:`permanent, one stat at a time`})]}),e.rank<_e.soulTuning?$.jsxs(`p`,{className:`v4-locked`,children:[$.jsx(o5,{name:`lock`}),` Unlocks at `,tr(_e.soulTuning),` (rank `,_e.soulTuning,`). Souls you collect now are saved.`]}):$.jsx(`ul`,{className:`v4-soul-list`,children:p.map(n=>{let r=e.soulLevels[n],i=ri(r+1),a=le[n],o=na(n),s=o!==null&&r>=o;return $.jsxs(`li`,{children:[$.jsxs(`span`,{children:[c9[n],` `,$.jsxs(`small`,{children:[`Lv `,r,o===null?``:`/${o}`,` · +`,a,n===`crit`||n===`critdmg`||n===`dodge`?``:`%`,` each`]})]}),$.jsx(`button`,{type:`button`,className:`v4-buy small`,disabled:s||e.souls<i,onClick:()=>t(e=>ra(e,n),`heal`),children:s?`Capped`:$.jsxs($.Fragment,{children:[$.jsx(o5,{name:`soul`}),` `,j(i)]})})]},n)})})]})}function yS({company:e,act:t}){let n=ai(e.monsters.length),r=A.floors.tavern,i=r.barkeepLines[e.tavern.refresh%r.barkeepLines.length];return $.jsxs(`div`,{className:`v4-screen v4-tavern`,children:[$.jsx(n5,{id:`bg_tavern`}),$.jsx(m7,{roles:[`hr recruiter`,`recruiter`],staffKey:`recruiter`,line:`Every hire reports to the first open post. I do the paperwork.`,className:`compact`}),$.jsxs(`div`,{className:`v4-tavern-board`,children:[$.jsx(`h2`,{children:r.boardTitle}),$.jsxs(`p`,{children:[`“`,i,`”`]}),$.jsxs(`small`,{children:[e.monsters.length,` on staff · new hires report to the first open post · new faces after every raid`]})]}),$.jsx(`div`,{className:`v4-candidates`,children:e.tavern.candidates.map((r,i)=>{let a=En(r),o=pe[r],s=aa(e)[i],c=A.adventurers.personalities.find(e=>e.id===s.personality);return $.jsxs(`article`,{"data-candidate":r,className:`v4-candidate`,children:[$.jsx(`span`,{className:`v5-portrait big`,children:$.jsx(r7,{look:s.look,type:r,pose:`action`})}),$.jsxs(`div`,{className:`v4-candidate-copy`,children:[$.jsxs(`strong`,{children:[s.name,` `,$.jsxs(`small`,{className:`v5-type-tag`,children:[`the `,a.name]})]}),$.jsxs(`small`,{children:[u9[o.role],` · `,o.attack===`magic`?`magic`:`physical`,c?` · ${c.name}: ${c.description}`:``]}),$.jsxs(`p`,{children:[$.jsxs(`b`,{children:[a.specialName,`:`]}),` `,a.specialFlavor]}),$.jsx(`q`,{children:a.hireLines[0]})]}),$.jsxs(`button`,{type:`button`,className:`v4-buy`,disabled:e.gold<n,onClick:()=>t(e=>sa(e,i),`coin`),children:[`Hire · `,n===0?`Free`:$.jsxs($.Fragment,{children:[$.jsx(o5,{name:`gold`}),` `,j(n)]})]})]},`${r}-${i}`)})})]})}var bS=[{id:`dungeons`,label:`Dungeons`,icon:`floor`},{id:`crew`,label:`Crew`,icon:`crew`},{id:`company`,label:`Company`,icon:`promotion`},{id:`blacksmith`,label:`Blacksmith`,icon:`blacksmith`},{id:`tavern`,label:`Tavern`,icon:`tavern`}],xS=`dungeon-architect:v04:settings`,SS=()=>`company-${Array.from(crypto.getRandomValues(new Uint32Array(2)),e=>e.toString(16)).join(``)}`;function CS(){if(typeof window>`u`)return{company:ur(`ssr`),error:null};let e=ts(window.localStorage);return e.status===`ok`?{company:e.company,error:null}:e.status===`error`?{company:ur(SS()),error:e.message}:{company:ur(SS()),error:null}}var wS=class extends l.Component{state={error:null};static getDerivedStateFromError(e){return{error:e}}backupAndReset=()=>{try{let e=window.localStorage.getItem(So);e&&window.localStorage.setItem(`${So}:backup-${Date.now()}`,e),window.localStorage.removeItem(So)}catch{}window.location.reload()};render(){return this.state.error?$.jsx(`main`,{className:`v4-app`,children:$.jsx(`div`,{className:`v4-content`,children:$.jsxs(`div`,{className:`v4-locked-card`,role:`alert`,children:[$.jsx(`h2`,{children:`The dungeon tripped over its own paperwork`}),$.jsxs(`p`,{children:[`Something went wrong: `,this.state.error.message]}),$.jsx(`p`,{children:`Your save is untouched. Try reloading first. If it keeps happening, back up the save and start a fresh company (the backup stays on this device).`}),$.jsx(`button`,{type:`button`,className:`v4-primary`,onClick:()=>window.location.reload(),children:`Reload`}),$.jsx(`button`,{type:`button`,className:`v4-secondary danger`,onClick:this.backupAndReset,children:`Back up save and start fresh`})]})})}):this.props.children}},TS=document.getElementById(`root`);if(!TS)throw Error(`Missing application root`);u.createRoot(TS).render($.jsx(l.StrictMode,{children:$.jsx(wS,{children:$.jsx(function(){let[{company:e,error:t},n]=l.useState(CS),[r,i]=l.useState(`dungeons`),[a,o]=l.useState(null),[s,c]=l.useState(null),[u,d]=l.useState([]),[f,p]=l.useState(!1),[m,h]=l.useState(()=>{try{return{sound:!0,haptics:!0,speed:1,...JSON.parse(window.localStorage.getItem(xS)??`{}`)}}catch{return{sound:!0,haptics:!0,speed:1}}}),g=l.useRef(!!t);l.useEffect(()=>{b7(m.sound),E7(m.haptics);try{window.localStorage.setItem(xS,JSON.stringify(m))}catch{}},[m]),l.useEffect(()=>{if(!g.current)try{ns(window.localStorage,e)}catch{o(`Progress could not be saved on this device.`)}},[e]),l.useEffect(()=>{if(!a)return;let e=window.setTimeout(()=>o(null),2600);return()=>window.clearTimeout(e)},[a]);let _=l.useCallback((e,t)=>{n(n=>{try{let r=e(n.company);r.rank>n.company.rank&&window.setTimeout(()=>c(r.rank),0);let i=r.monsters.filter(e=>(n.company.monsters.find(t=>t.uid===e.uid)?.level??e.level)<e.level),a=i.length>0;return a&&window.setTimeout(()=>d(e=>[...e,...i.slice(0,3).map(e=>({key:`${e.uid}:${e.level}:${Date.now()}`,uid:e.uid,level:e.level}))].slice(-3)),0),t&&w7(a?`level`:t),e9(8),{...n,company:r}}catch(e){return window.setTimeout(()=>o(e.message),0),w7(`miss`),n}})},[]),v=!!e.raid;return $.jsxs(`main`,{className:`v4-app`,children:[$.jsxs(`header`,{className:`v4-header`,children:[$.jsxs(`div`,{className:`v4-header-rank`,children:[$.jsx(s5,{rank:e.rank}),$.jsxs(`span`,{children:[$.jsxs(`small`,{children:[`Rank `,e.rank]}),$.jsx(`b`,{children:tr(e.rank)})]})]}),$.jsxs(`div`,{className:`v4-wallet`,children:[$.jsxs(`span`,{"aria-label":`Gold ${e.gold}`,children:[$.jsx(o5,{name:`gold`}),j(e.gold)]}),$.jsxs(`span`,{"aria-label":`Souls ${e.souls}`,children:[$.jsx(o5,{name:`soul`}),j(e.souls)]})]}),$.jsx(`button`,{type:`button`,className:`v4-icon-button`,"aria-label":`Settings`,onClick:()=>p(!0),children:`⚙`})]}),$.jsxs(`div`,{className:`v4-content`,children:[t&&$.jsxs(`div`,{className:`v4-banner`,role:`alert`,children:[`Your saved company couldn’t be read (`,t,`). It has not been changed. Playing here won’t save until you start a new company in Settings.`]}),r===`dungeons`&&$.jsx(nS,{company:e,act:_,speed:m.speed,onSpeed:e=>h(t=>({...t,speed:e}))}),r===`crew`&&$.jsx(gS,{company:e,act:_,onNotice:o}),r===`company`&&$.jsx(vS,{company:e,act:_}),r===`blacksmith`&&$.jsx(fS,{company:e,act:_}),r===`tavern`&&$.jsx(yS,{company:e,act:_})]}),$.jsx(`nav`,{className:`v4-tabs`,"aria-label":`Main`,children:bS.map(t=>{let n=t.id===`blacksmith`&&e.rank<_e.blacksmith,a=v&&t.id===`dungeons`&&r!==`dungeons`;return $.jsxs(`button`,{type:`button`,"aria-current":r===t.id?`page`:void 0,className:n?`locked`:``,onClick:()=>{w7(`tap`),i(t.id)},children:[$.jsx(o5,{name:n?`lock`:t.icon}),$.jsx(`span`,{children:t.label}),a&&$.jsx(`i`,{className:`v4-tab-dot`,"aria-label":`Raid in progress`})]},t.id)})}),a&&$.jsx(`div`,{className:`v4-toast`,role:`status`,children:a}),u.length>0&&$.jsx(`div`,{className:`v5-levelups`,"aria-live":`polite`,children:u.map(t=>{let n=e.monsters.find(e=>e.uid===t.uid);return n?$.jsxs(`div`,{className:`v5-levelup`,onAnimationEnd:()=>d(e=>e.filter(e=>e.key!==t.key)),children:[$.jsx(`span`,{className:`v5-portrait`,children:$.jsx(r7,{look:n.look,type:n.type,pose:`action`})}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:n.name??En(n.type).name}),$.jsxs(`small`,{children:[`reached level `,t.level,`!`]})]})]},t.key):null})}),s&&$.jsxs(`div`,{className:`v4-ceremony`,role:`dialog`,"aria-label":`Promotion`,children:[$.jsx(`div`,{className:`v4-confetti`,"aria-hidden":`true`,children:Array.from({length:24},(e,t)=>$.jsx(`i`,{style:{"--i":t}},t))}),$.jsx(s5,{rank:s}),$.jsxs(`div`,{className:`v5-applause`,children:[$.jsx(m7,{roles:[`executive assistant`],staffKey:`promo-a`,className:`compact`}),$.jsx(m7,{roles:[`pr executive`],staffKey:`promo-b`,className:`compact`})]}),$.jsx(`small`,{children:`Promotion`}),$.jsx(`h2`,{children:tr(s)}),$.jsx(`p`,{children:A.company.ranks.find(e=>e.rank===s)?.promotionSpeech}),s===_e.soulTuning&&$.jsx(`p`,{className:`v4-unlock`,children:`Unlocked: soul fine-tuning and +1 slot in every boss room!`}),s===_e.blacksmith&&$.jsx(`p`,{className:`v4-unlock`,children:`Unlocked: the Blacksmith — level up and merge your gear!`}),s===5&&$.jsx(`p`,{className:`v4-unlock`,children:`Unlocked: +1 boss-room slot and rarer tavern hires!`}),s===4&&$.jsx(`p`,{className:`v4-unlock`,children:`Unlocked: managers bank up to 12 hours of passive income!`}),$.jsx(`button`,{type:`button`,className:`v4-primary v4-big`,onClick:()=>c(null),children:`Back to work`})]}),f&&$.jsx(`div`,{className:`v4-sheet-backdrop`,onClick:()=>p(!1),children:$.jsxs(`div`,{className:`v4-sheet`,role:`dialog`,"aria-label":`Settings`,onClick:e=>e.stopPropagation(),children:[$.jsx(`h2`,{children:`Settings`}),$.jsxs(`label`,{className:`v4-toggle`,children:[$.jsx(`input`,{type:`checkbox`,checked:m.sound,onChange:e=>h(t=>({...t,sound:e.target.checked}))}),` Sound effects`]}),$.jsxs(`label`,{className:`v4-toggle`,children:[$.jsx(`input`,{type:`checkbox`,checked:m.haptics,onChange:e=>h(t=>({...t,haptics:e.target.checked}))}),` Vibration`]}),$.jsx(`p`,{className:`v4-muted`,children:`Dungeon Architect v0.5 · Raid Board prototype.`}),$.jsx(`button`,{type:`button`,className:`v4-secondary danger`,onClick:function(){if(window.confirm(`Start a brand-new company? Your current progress on this device will be replaced.`)){try{let e=window.localStorage.getItem(So);e&&window.localStorage.setItem(`${So}:backup`,e)}catch{}g.current=!1,n({company:ur(SS()),error:null}),p(!1),i(`dungeons`)}},children:`Start a new company`}),$.jsx(`button`,{type:`button`,className:`v4-primary`,onClick:()=>p(!1),children:`Done`})]})})]})},{})})}));