var e=(e,t)=>()=>(t||(e((t={exports:{}}).exports,t,t.exports),e=null),t.exports);(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var t=e((e=>{var t=Symbol.for(`react.transitional.element`),n=Symbol.for(`react.portal`),r=Symbol.for(`react.fragment`),i=Symbol.for(`react.strict_mode`),a=Symbol.for(`react.profiler`),o=Symbol.for(`react.consumer`),s=Symbol.for(`react.context`),c=Symbol.for(`react.forward_ref`),l=Symbol.for(`react.suspense`),u=Symbol.for(`react.memo`),d=Symbol.for(`react.lazy`),f=Symbol.for(`react.activity`),p=Symbol.for(`react.view_transition`),m=Symbol.iterator,h={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},g=Object.assign,_={};function v(e,t,n){this.props=e,this.context=t,this.refs=_,this.updater=n||h}v.prototype.isReactComponent={},v.prototype.setState=function(e,t){if(typeof e!=`object`&&typeof e!=`function`&&e!=null)throw Error(`takes an object of state variables to update or a function which returns an object of state variables.`);this.updater.enqueueSetState(this,e,t,`setState`)},v.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,`forceUpdate`)};function y(){}y.prototype=v.prototype;function b(e,t,n){this.props=e,this.context=t,this.refs=_,this.updater=n||h}var x=b.prototype=new y;x.constructor=b,g(x,v.prototype),x.isPureReactComponent=!0;var ee=Array.isArray;function te(){}var S={H:null,A:null,T:null,S:null},C=Object.prototype.hasOwnProperty;function w(e,n,r){var i=r.ref;return{$$typeof:t,type:e,key:n,ref:i===void 0?null:i,props:r}}function T(e){return typeof e==`object`&&!!e&&e.$$typeof===t}var ne=/\/+/g;function E(e,t){return typeof e==`object`&&e&&e.key!=null?function(e){var t={"=":`=0`,":":`=2`};return`$`+e.replace(/[=:]/g,function(e){return t[e]})}(``+e.key):t.toString(36)}function re(e){switch(e.status){case`fulfilled`:return e.value;case`rejected`:throw e.reason;default:switch(typeof e.status==`string`?e.then(te,te):(e.status=`pending`,e.then(function(t){e.status===`pending`&&(e.status=`fulfilled`,e.value=t)},function(t){e.status===`pending`&&(e.status=`rejected`,e.reason=t)})),e.status){case`fulfilled`:return e.value;case`rejected`:throw e.reason}}throw e}function D(e,r,i,a,o){var s=typeof e;(s===`undefined`||s===`boolean`)&&(e=null);var c=!1;if(e===null)c=!0;else switch(s){case`bigint`:case`string`:case`number`:c=!0;break;case`object`:switch(e.$$typeof){case t:case n:c=!0;break;case d:return c=e._init,D(c(e._payload),r,i,a,o)}}if(c)return o=o(e),c=a===``?`.`+E(e,0):a,ee(o)?(i=``,c!=null&&(i=c.replace(ne,`$&/`)+`/`),D(o,r,i,``,function(e){return e})):o!=null&&(T(o)&&(o=function(e,t){return w(e.type,t,e.props)}(o,i+(o.key==null||e&&e.key===o.key?``:(``+o.key).replace(ne,`$&/`)+`/`)+c)),r.push(o)),1;c=0;var l=a===``?`.`:a+`:`;if(ee(e))for(var u=0;u<e.length;u++)a=e[u],s=l+E(a,u),c+=D(a,r,i,s,o);else if(typeof(u=function(e){return typeof e!=`object`||!e?null:typeof(e=m&&e[m]||e[`@@iterator`])==`function`?e:null}(e))==`function`)for(e=u.call(e),u=0;!(a=e.next()).done;)a=a.value,s=l+E(a,u++),c+=D(a,r,i,s,o);else if(s===`object`){if(typeof e.then==`function`)return D(re(e),r,i,a,o);throw r=String(e),Error(`Objects are not valid as a React child (found: `+(r===`[object Object]`?`object with keys {`+Object.keys(e).join(`, `)+`}`:r)+`). If you meant to render a collection of children, use an array instead.`)}return c}function O(e,t,n){if(e==null)return e;var r=[],i=0;return D(e,r,``,``,function(e){return t.call(n,e,i++)}),r}function ie(e){if(e._status===-1){var t=(0,e._result)();t.then(function(n){(e._status===0||e._status===-1)&&(e._status=1,e._result=n,t.status===void 0&&(t.status=`fulfilled`,t.value=n))},function(n){(e._status===0||e._status===-1)&&(e._status=2,e._result=n,t.status===void 0&&(t.status=`rejected`,t.reason=n))}),e._status===-1&&(e._status=0,e._result=t)}if(e._status===1)return e._result.default;throw e._result}var ae=typeof reportError==`function`?reportError:function(e){if(typeof window==`object`&&typeof window.ErrorEvent==`function`){var t=new window.ErrorEvent(`error`,{bubbles:!0,cancelable:!0,message:typeof e==`object`&&e&&typeof e.message==`string`?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process==`object`&&typeof process.emit==`function`){process.emit(`uncaughtException`,e);return}console.error(e)};function oe(e){var t=S.T,n={};n.types=t===null?null:t.types,S.T=n;try{var r=e(),i=S.S;i!==null&&i(n,r),typeof r==`object`&&r&&typeof r.then==`function`&&r.then(te,ae)}catch(e){ae(e)}finally{t!==null&&n.types!==null&&(t.types=n.types),S.T=t}}function se(e){var t=S.T;if(t!==null){var n=t.types;n===null?t.types=[e]:n.indexOf(e)===-1&&n.push(e)}else oe(se.bind(null,e))}var ce={map:O,forEach:function(e,t,n){O(e,function(){t.apply(this,arguments)},n)},count:function(e){var t=0;return O(e,function(){t++}),t},toArray:function(e){return O(e,function(e){return e})||[]},only:function(e){if(!T(e))throw Error(`React.Children.only expected to receive a single React element child.`);return e}};e.Activity=f,e.Children=ce,e.Component=v,e.Fragment=r,e.Profiler=a,e.PureComponent=b,e.StrictMode=i,e.Suspense=l,e.ViewTransition=p,e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=S,e.__COMPILER_RUNTIME={__proto__:null,c:function(e){return S.H.useMemoCache(e)}},e.addTransitionType=se,e.cache=function(e){return function(){return e.apply(null,arguments)}},e.cacheSignal=function(){return null},e.cloneElement=function(e,t,n){if(e==null)throw Error(`The argument must be a React element, but you passed `+e+`.`);var r=g({},e.props),i=e.key;if(t!=null)for(a in t.key!==void 0&&(i=``+t.key),t)!C.call(t,a)||a===`key`||a===`__self`||a===`__source`||a===`ref`&&t.ref===void 0||(r[a]=t[a]);var a=arguments.length-2;if(a===1)r.children=n;else if(1<a){for(var o=Array(a),s=0;s<a;s++)o[s]=arguments[s+2];r.children=o}return w(e.type,i,r)},e.createContext=function(e){return e={$$typeof:s,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null},e.Provider=e,e.Consumer={$$typeof:o,_context:e},e},e.createElement=function(e,t,n){var r,i={},a=null;if(t!=null)for(r in t.key!==void 0&&(a=``+t.key),t)C.call(t,r)&&r!==`key`&&r!==`__self`&&r!==`__source`&&(i[r]=t[r]);var o=arguments.length-2;if(o===1)i.children=n;else if(1<o){for(var s=Array(o),c=0;c<o;c++)s[c]=arguments[c+2];i.children=s}if(e&&e.defaultProps)for(r in o=e.defaultProps)i[r]===void 0&&(i[r]=o[r]);return w(e,a,i)},e.createRef=function(){return{current:null}},e.forwardRef=function(e){return{$$typeof:c,render:e}},e.isValidElement=T,e.lazy=function(e){return{$$typeof:d,_payload:{_status:-1,_result:e},_init:ie}},e.memo=function(e,t){return{$$typeof:u,type:e,compare:t===void 0?null:t}},e.startTransition=oe,e.unstable_useCacheRefresh=function(){return S.H.useCacheRefresh()},e.use=function(e){return S.H.use(e)},e.useActionState=function(e,t,n){return S.H.useActionState(e,t,n)},e.useCallback=function(e,t){return S.H.useCallback(e,t)},e.useContext=function(e){return S.H.useContext(e)},e.useDebugValue=function(){},e.useDeferredValue=function(e,t){return S.H.useDeferredValue(e,t)},e.useEffect=function(e,t){return S.H.useEffect(e,t)},e.useEffectEvent=function(e){return S.H.useEffectEvent(e)},e.useId=function(){return S.H.useId()},e.useImperativeHandle=function(e,t,n){return S.H.useImperativeHandle(e,t,n)},e.useInsertionEffect=function(e,t){return S.H.useInsertionEffect(e,t)},e.useLayoutEffect=function(e,t){return S.H.useLayoutEffect(e,t)},e.useMemo=function(e,t){return S.H.useMemo(e,t)},e.useOptimistic=function(e,t){return S.H.useOptimistic(e,t)},e.useReducer=function(e,t,n){return S.H.useReducer(e,t,n)},e.useRef=function(e){return S.H.useRef(e)},e.useState=function(e){return S.H.useState(e)},e.useSyncExternalStore=function(e,t,n){return S.H.useSyncExternalStore(e,t,n)},e.useTransition=function(){return S.H.useTransition()},e.version=`19.3.1`})),n=e(((e,n)=>{n.exports=t()})),r=e((e=>{function t(e,t){var n=e.length;for(e.push(t);0<n;){var r=n-1>>>1,a=e[r];if(0<i(a,t))e[r]=t,e[n]=a,n=r;else break}}function n(e){return e.length===0?null:e[0]}function r(e){if(e.length===0)return null;var t=e[0],n=e.pop();if(n!==t){e[0]=n;for(var r=0,a=e.length,o=a>>>1;r<o;){var s=2*(r+1)-1,c=e[s],l=s+1,u=e[l];if(0>i(c,n))l<a&&0>i(u,c)?(e[r]=u,e[l]=n,r=l):(e[r]=c,e[s]=n,r=s);else if(l<a&&0>i(u,n))e[r]=u,e[l]=n,r=l;else break}}return t}function i(e,t){var n=e.sortIndex-t.sortIndex;return n===0?e.id-t.id:n}if(e.unstable_now=void 0,typeof performance==`object`&&typeof performance.now==`function`){var a=performance;e.unstable_now=function(){return a.now()}}else{var o=Date,s=o.now();e.unstable_now=function(){return o.now()-s}}var c=[],l=[],u=1,d=null,f=3,p=!1,m=!1,h=!1,g=!1,_=typeof setTimeout==`function`?setTimeout:null,v=typeof clearTimeout==`function`?clearTimeout:null,y=typeof setImmediate<`u`?setImmediate:null;function b(e){for(var i=n(l);i!==null;){if(i.callback===null)r(l);else if(i.startTime<=e)r(l),i.sortIndex=i.expirationTime,t(c,i);else break;i=n(l)}}function x(e){if(h=!1,b(e),!m){if(n(c)!==null)m=!0,ee||(ee=!0,ne());else{var t=n(l);t!==null&&D(x,t.startTime-e)}}}var ee=!1,te=-1,S=5,C=-1;function w(){return g?!0:!(e.unstable_now()-C<S)}function T(){if(g=!1,ee){var t=e.unstable_now();C=t;var i=!0;try{e:{m=!1,h&&(h=!1,v(te),te=-1),p=!0;var a=f;try{t:{for(b(t),d=n(c);d!==null&&!(d.expirationTime>t&&w());){var o=d.callback;if(typeof o==`function`){d.callback=null,f=d.priorityLevel;var s=o(d.expirationTime<=t);if(t=e.unstable_now(),typeof s==`function`){d.callback=s,b(t),i=!0;break t}d===n(c)&&r(c),b(t)}else r(c);d=n(c)}if(d!==null)i=!0;else{var u=n(l);u!==null&&D(x,u.startTime-t),i=!1}}break e}finally{d=null,f=a,p=!1}i=void 0}}finally{i?ne():ee=!1}}}var ne;if(typeof y==`function`)ne=function(){y(T)};else if(typeof MessageChannel<`u`){var E=new MessageChannel,re=E.port2;E.port1.onmessage=T,ne=function(){re.postMessage(null)}}else ne=function(){_(T,0)};function D(t,n){te=_(function(){t(e.unstable_now())},n)}e.unstable_IdlePriority=5,e.unstable_ImmediatePriority=1,e.unstable_LowPriority=4,e.unstable_NormalPriority=3,e.unstable_Profiling=null,e.unstable_UserBlockingPriority=2,e.unstable_cancelCallback=function(e){e.callback=null},e.unstable_forceFrameRate=function(e){0>e||125<e?console.error(`forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported`):S=0<e?Math.floor(1e3/e):5},e.unstable_getCurrentPriorityLevel=function(){return f},e.unstable_next=function(e){switch(f){case 1:case 2:case 3:var t=3;break;default:t=f}var n=f;f=t;try{return e()}finally{f=n}},e.unstable_requestPaint=function(){g=!0},e.unstable_runWithPriority=function(e,t){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var n=f;f=e;try{return t()}finally{f=n}},e.unstable_scheduleCallback=function(r,i,a){var o=e.unstable_now();switch(typeof a==`object`&&a?(a=a.delay,a=typeof a==`number`&&0<a?o+a:o):a=o,r){case 1:var s=-1;break;case 2:s=250;break;case 5:s=0x3fffffff;break;case 4:s=1e4;break;default:s=5e3}return s=a+s,r={id:u++,callback:i,priorityLevel:r,startTime:a,expirationTime:s,sortIndex:-1},a>o?(r.sortIndex=a,t(l,r),n(c)===null&&r===n(l)&&(h?(v(te),te=-1):h=!0,D(x,a-o))):(r.sortIndex=s,t(c,r),m||p||(m=!0,ee||(ee=!0,ne()))),r},e.unstable_shouldYield=w,e.unstable_wrapCallback=function(e){var t=f;return function(){var n=f;f=t;try{return e.apply(this,arguments)}finally{f=n}}}})),i=e(((e,t)=>{t.exports=r()})),a=e((e=>{var t=n();function r(e){var t=`https://react.dev/errors/`+e;if(1<arguments.length){t+=`?args[]=`+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+=`&args[]=`+encodeURIComponent(arguments[n])}return`Minified React error #`+e+`; visit `+t+` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`}function i(){}var a={d:{f:i,r:function(){throw Error(r(522))},D:i,C:i,L:i,m:i,X:i,S:i,M:i},p:0,findDOMNode:null},o=Symbol.for(`react.portal`),s=Symbol.for(`react.recoverable`),c=Symbol.for(`react.optimistic_key`),l=t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function u(e,t){if(e===`font`)return``;if(typeof t==`string`)return t===`use-credentials`?t:``}e.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=a,e.browser=function(e){return{$$typeof:s,_reason:e}},e.createPortal=function(e,t){var n=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)throw Error(r(299));return function(e,t,n){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:o,key:r==null?null:r===c?c:``+r,children:e,containerInfo:t,implementation:n}}(e,t,null,n)},e.flushSync=function(e){var t=l.T,n=a.p;try{if(l.T=null,a.p=2,e)return e()}finally{l.T=t,a.p=n,a.d.f()}},e.preconnect=function(e,t){typeof e==`string`&&(t?(t=t.crossOrigin,t=typeof t==`string`?t===`use-credentials`?t:``:void 0):t=null,a.d.C(e,t))},e.prefetchDNS=function(e){typeof e==`string`&&a.d.D(e)},e.preinit=function(e,t){if(typeof e==`string`&&t&&typeof t.as==`string`){var n=t.as,r=u(n,t.crossOrigin),i=typeof t.integrity==`string`?t.integrity:void 0,o=typeof t.fetchPriority==`string`?t.fetchPriority:void 0;n===`style`?a.d.S(e,typeof t.precedence==`string`?t.precedence:void 0,{crossOrigin:r,integrity:i,fetchPriority:o}):n===`script`&&a.d.X(e,{crossOrigin:r,integrity:i,fetchPriority:o,nonce:typeof t.nonce==`string`?t.nonce:void 0})}},e.preinitModule=function(e,t){if(typeof e==`string`){if(typeof t==`object`&&t){if(t.as==null||t.as===`script`){var n=u(t.as,t.crossOrigin);a.d.M(e,{crossOrigin:n,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0,fetchPriority:typeof t.fetchPriority==`string`?t.fetchPriority:void 0})}}else t??a.d.M(e)}},e.preload=function(e,t){if(typeof e==`string`&&typeof t==`object`&&t&&typeof t.as==`string`){var n=t.as,r=u(n,t.crossOrigin);a.d.L(e,n,{crossOrigin:r,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0,type:typeof t.type==`string`?t.type:void 0,fetchPriority:typeof t.fetchPriority==`string`?t.fetchPriority:void 0,referrerPolicy:typeof t.referrerPolicy==`string`?t.referrerPolicy:void 0,imageSrcSet:typeof t.imageSrcSet==`string`?t.imageSrcSet:void 0,imageSizes:typeof t.imageSizes==`string`?t.imageSizes:void 0,media:typeof t.media==`string`?t.media:void 0})}},e.preloadModule=function(e,t){if(typeof e==`string`){if(t){var n=u(t.as,t.crossOrigin);a.d.m(e,{as:typeof t.as==`string`&&t.as!==`script`?t.as:void 0,crossOrigin:n,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0,fetchPriority:typeof t.fetchPriority==`string`?t.fetchPriority:void 0})}else a.d.m(e)}},e.requestFormReset=function(e){a.d.r(e)},e.unstable_batchedUpdates=function(e,t){return e(t)},e.useFormState=function(e,t,n){return l.H.useFormState(e,t,n)},e.useFormStatus=function(){return l.H.useHostTransitionStatus()},e.version=`19.3.1`})),o=e(((e,t)=>{function n(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE==`function`)try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n)}catch(e){console.error(e)}}n(),t.exports=a()})),s=e((e=>{var t=i(),r=n(),a=o();function s(e){var t=`https://react.dev/errors/`+e;if(1<arguments.length){t+=`?args[]=`+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+=`&args[]=`+encodeURIComponent(arguments[n])}return`Minified React error #`+e+`; visit `+t+` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`}function c(e){for(var t=e,n=t;n&&!n.alternate;)(t=n).flags&4098&&(e=t.return),n=t.return;for(;t.return;)t=t.return;return t.tag===3?e:null}function l(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate)!==null&&(t=e.memoizedState),t!==null)return t.dehydrated}return null}function u(e){if(e.tag===31){var t=e.memoizedState;if(t===null&&(e=e.alternate)!==null&&(t=e.memoizedState),t!==null)return t.dehydrated}return null}function d(e){if(c(e)!==e)throw Error(s(188))}function f(e){var t=e.alternate;if(!t){if((t=c(e))===null)throw Error(s(188));return t===e?e:null}for(var n=e,r=t;;){var i=n.return;if(i===null)break;var a=i.alternate;if(a===null){if((r=i.return)!==null){n=r;continue}break}if(i.child===a.child){for(a=i.child;a;){if(a===n)return d(i),e;if(a===r)return d(i),t;a=a.sibling}throw Error(s(188))}if(n.return!==r.return)n=i,r=a;else{for(var o=!1,l=i.child;l;){if(l===n){o=!0,n=i,r=a;break}if(l===r){o=!0,r=i,n=a;break}l=l.sibling}if(!o){for(l=a.child;l;){if(l===n){o=!0,n=a,r=i;break}if(l===r){o=!0,r=a,n=i;break}l=l.sibling}if(!o)throw Error(s(189))}}if(n.alternate!==r)throw Error(s(190))}if(n.tag!==3)throw Error(s(188));return n.stateNode.current===n?e:t}function p(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e;for(e=e.child;e!==null;){if((t=p(e))!==null)return t;e=e.sibling}return null}function m(e,t,n,r,i,a){for(;e!==null;){if((e.tag===5||e.tag===27||e.tag===6)&&n(e,r,i,a)||(e.tag!==22||e.memoizedState===null)&&(t||e.tag!==5&&e.tag!==27)&&m(e.child,t,n,r,i,a))return!0;e=e.sibling}return!1}function h(e){for(e=e.return;e!==null;){if(e.tag===3||e.tag===5||e.tag===27)return e;e=e.return}return null}function g(e){var t=!1;for(e=e.return;e!==null&&(e.tag===4&&(t=!0),e.tag!==3&&e.tag!==5&&e.tag!==27);)e=e.return;return t}function _(e){var t=[null,null],n=h(e);return n===null||v(t,e,n.child,{foundSelf:!1}),t}function v(e,t,n,r){for(;n!==null;){if(n===t)r.foundSelf=!0;else if(n.tag===5||n.tag===27||n.tag===6){if(r.foundSelf)return e[1]=n,!0;e[0]=n}else if((n.tag!==22||n.memoizedState===null)&&v(e,t,n.child,r))return!0;n=n.sibling}return!1}function y(e){switch(e.tag){case 5:case 27:case 6:return e.stateNode;case 3:return e.stateNode.containerInfo;default:throw Error(s(559))}}var b=null,x=null;function ee(e,t,n){return e===n||e===t&&(b=e,!0)}function te(e,t,n){return e===n?(x=e,!1):e===t&&(x!==null&&(b=e),!0)}function S(e){if(e===null)return null;do e=e===null?null:e.return;while(e&&e.tag!==5&&e.tag!==27&&e.tag!==3);return e||null}function C(e,t,n){for(var r=0,i=e;i;i=n(i))r++;i=0;for(var a=t;a;a=n(a))i++;for(;0<r-i;)e=n(e),r--;for(;0<i-r;)t=n(t),i--;for(;r--;){if(e===t||t!==null&&e===t.alternate)return e;e=n(e),t=n(t)}return null}var w=Object.assign,T=Symbol.for(`react.element`),ne=Symbol.for(`react.transitional.element`),E=Symbol.for(`react.portal`),re=Symbol.for(`react.fragment`),D=Symbol.for(`react.strict_mode`),O=Symbol.for(`react.profiler`),ie=Symbol.for(`react.consumer`),ae=Symbol.for(`react.context`),oe=Symbol.for(`react.forward_ref`),se=Symbol.for(`react.suspense`),ce=Symbol.for(`react.suspense_list`),le=Symbol.for(`react.memo`),ue=Symbol.for(`react.lazy`),de=Symbol.for(`react.activity`),fe=Symbol.for(`react.legacy_hidden`),pe=Symbol.for(`react.memo_cache_sentinel`),me=Symbol.for(`react.view_transition`),he=Symbol.for(`react.recoverable`),ge=Symbol.iterator;function _e(e){return typeof e!=`object`||!e?null:typeof(e=ge&&e[ge]||e[`@@iterator`])==`function`?e:null}var ve=Symbol.for(`react.client.reference`);function ye(e){if(e==null)return null;if(typeof e==`function`)return e.$$typeof===ve?null:e.displayName||e.name||null;if(typeof e==`string`)return e;switch(e){case re:return`Fragment`;case O:return`Profiler`;case D:return`StrictMode`;case se:return`Suspense`;case ce:return`SuspenseList`;case de:return`Activity`;case me:return`ViewTransition`}if(typeof e==`object`)switch(e.$$typeof){case E:return`Portal`;case ae:return e.displayName||`Context`;case ie:return(e._context.displayName||`Context`)+`.Consumer`;case oe:var t=e.render;return e=e.displayName,e||=(e=t.displayName||t.name||``)===``?`ForwardRef`:`ForwardRef(`+e+`)`;case le:return(t=e.displayName||null)===null?ye(e.type)||`Memo`:t;case ue:t=e._payload,e=e._init;try{return ye(e(t))}catch{}}return null}var be=Array.isArray,k=r.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,A=a.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,xe={pending:!1,data:null,method:null,action:null},Se=[],Ce=-1;function we(e){return{current:e}}function Te(e){0>Ce||(e.current=Se[Ce],Se[Ce]=null,Ce--)}function j(e,t){Ce++,Se[Ce]=e.current,e.current=t}var Ee=we(null),et=we(null),tt=we(null),nt=we(null);function rt(e,t){switch(j(tt,t),j(et,e),j(Ee,null),t.nodeType){case 9:case 11:e=(e=t.documentElement)&&(e=e.namespaceURI)?ib(e):0;break;default:if(e=t.tagName,t=t.namespaceURI)t=ib(t),e=ab(t,e);else switch(e){case`svg`:e=1;break;case`math`:e=2;break;default:e=0}}Te(Ee),j(Ee,e)}function M(){Te(Ee),Te(et),Te(tt)}function it(e){var t=e.memoizedState;t!==null&&(_5._currentValue=t.memoizedState,j(nt,e)),t=Ee.current;var n=ab(t,e.type);t!==n&&(j(et,e),j(Ee,n))}function at(e){et.current===e&&(Te(Ee),Te(et)),nt.current===e&&(Te(nt),_5._currentValue=xe)}var ot,st;function ct(e){if(ot===void 0)try{throw Error()}catch(e){var t=e.stack.trim().match(/\n( *(at )?)/);ot=t&&t[1]||``,st=-1<e.stack.indexOf(`
    at`)?` (<anonymous>)`:-1<e.stack.indexOf(`@`)?`@unknown:0:0`:``}return`
`+ot+e+st}var lt=!1;function ut(e,t){if(!e||lt)return``;lt=!0;var n=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var r={DetermineComponentFrameRoot:function(){try{if(t){var n=function(){throw Error()};if(Object.defineProperty(n.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==`object`&&Reflect.construct){try{Reflect.construct(n,[])}catch(e){var r=e}Reflect.construct(e,[],n)}else{try{n.call()}catch(e){r=e}n=!1;try{var i=Object.getOwnPropertyDescriptor(e.prototype,`props`);Object.defineProperty(e.prototype,"props",{configurable:!0,set:function(){throw Error()}}),n=!0,new e}finally{n&&(i===void 0?delete e.prototype.props:Object.defineProperty(e.prototype,"props",i))}}}else{try{throw Error()}catch(e){r=e}(n=e())&&typeof n.catch==`function`&&n.catch(function(){})}}catch(e){if(e&&r&&typeof e.stack==`string`)return[e.stack,r.stack]}return[null,null]}};r.DetermineComponentFrameRoot.displayName=`DetermineComponentFrameRoot`;var i=Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot,`name`);i&&i.configurable&&Object.defineProperty(r.DetermineComponentFrameRoot,"name",{value:`DetermineComponentFrameRoot`});var a=r.DetermineComponentFrameRoot(),o=a[0],s=a[1];if(o&&s){var c=o.split(`
`),l=s.split(`
`);for(i=r=0;r<c.length&&!c[r].includes(`DetermineComponentFrameRoot`);)r++;for(;i<l.length&&!l[i].includes(`DetermineComponentFrameRoot`);)i++;if(r===c.length||i===l.length)for(r=c.length-1,i=l.length-1;1<=r&&0<=i&&c[r]!==l[i];)i--;for(;1<=r&&0<=i;r--,i--)if(c[r]!==l[i]){if(r!==1||i!==1)do if(r--,i--,0>i||c[r]!==l[i]){var u=`
`+c[r].replace(` at new `,` at `);return e.displayName&&u.includes(`<anonymous>`)&&(u=u.replace(`<anonymous>`,e.displayName)),u}while(1<=r&&0<=i);break}}}finally{lt=!1,Error.prepareStackTrace=n}return(n=e?e.displayName||e.name:``)?ct(n):``}function dt(e,t){switch(e.tag){case 26:case 27:case 5:return ct(e.type);case 16:return ct(`Lazy`);case 13:return e.child!==t&&t!==null?ct(`Suspense Fallback`):ct(`Suspense`);case 19:return ct(`SuspenseList`);case 0:case 15:return ut(e.type,!1);case 11:return ut(e.type.render,!1);case 1:return ut(e.type,!0);case 31:return ct(`Activity`);case 30:return ct(`ViewTransition`);default:return``}}function ft(e){try{var t=``,n=null;do t+=dt(e,n),n=e,e=e.return;while(e);return t}catch(e){return`
Error generating stack: `+e.message+`
`+e.stack}}var pt=Object.prototype.hasOwnProperty,mt=t.unstable_scheduleCallback,ht=t.unstable_cancelCallback,gt=t.unstable_shouldYield,_t=t.unstable_requestPaint,vt=t.unstable_now,yt=t.unstable_getCurrentPriorityLevel,bt=t.unstable_ImmediatePriority,xt=t.unstable_UserBlockingPriority,St=t.unstable_NormalPriority,Ct=t.unstable_LowPriority,wt=t.unstable_IdlePriority,Tt=t.log,Et=t.unstable_setDisableYieldValue,en=null,tn=null;function nn(e){if(typeof Tt==`function`&&Et(e),tn&&typeof tn.setStrictMode==`function`)try{tn.setStrictMode(en,e)}catch{}}var rn=Math.clz32?Math.clz32:function(e){return(e>>>=0)==0?32:31-(an(e)/on|0)|0},an=Math.log,on=Math.LN2,sn=256,cn=262144,ln=4194304;function un(e){var t=e&42;if(t!==0)return t;switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return e&-e;case 262144:case 524288:case 1048576:case 2097152:return e&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return e&62914560;case 67108864:return 67108864;case 0x8000000:return 0x8000000;case 268435456:return 268435456;case 536870912:return 536870912;case 0x40000000:return 0;default:return e}}function dn(e,t,n){var r=e.pendingLanes;if(r===0)return 0;var i=0,a=e.suspendedLanes,o=e.pingedLanes;e=e.warmLanes;var s=r&0x7ffffff;return s===0?(s=r&~a)===0?o===0?n||(n=r&~e)!==0&&(i=un(n)):i=un(o):i=un(s):(r=s&~a)===0?(o&=s)===0?n||(n=s&~e)!==0&&(i=un(n)):i=un(o):i=un(r),i===0?0:t!==0&&t!==i&&(t&a)===0&&(a=i&-i,n=t&-t,a>=n||a===32&&n&4194048)?t:i}function fn(e,t){return(e.pendingLanes&~(e.suspendedLanes&~e.pingedLanes)&t)===0}function pn(e,t){t&8&&(t|=t&32);var n=e.entangledLanes;if(n!==0)for(e=e.entanglements,n&=t;0<n;){var r=31-rn(n),i=1<<r;t|=e[r],n&=~i}return t}function mn(e,t){switch(e){case 1:case 2:case 4:case 8:case 64:return t+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5e3;default:return-1}}function hn(){var e=ln;return!((ln<<=1)&62914560)&&(ln=4194304),e}function gn(e){for(var t=[],n=0;31>n;n++)t.push(e);return t}function _n(e,t){e.pendingLanes|=t,t!==268435456&&(e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0)}function vn(e,t,n,r,i,a){var o=e.pendingLanes;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0,e.expiredLanes&=n,e.entangledLanes&=n,e.errorRecoveryDisabledLanes&=n,e.shellSuspendCounter=0;var s=e.entanglements,c=e.expirationTimes,l=e.hiddenUpdates;for(n=o&~n;0<n;){var u=31-rn(n),d=1<<u;s[u]=0,c[u]=-1;var f=l[u];if(f!==null)for(l[u]=null,u=0;u<f.length;u++){var p=f[u];p!==null&&(p.lane&=-536870913)}n&=~d}r!==0&&yn(e,r,0),a!==0&&i===0&&e.tag!==0&&(e.suspendedLanes|=a&~(o&~t))}function yn(e,t,n){e.pendingLanes|=t,e.suspendedLanes&=~t;var r=31-rn(t);e.entangledLanes|=t,e.entanglements[r]=e.entanglements[r]|0x40000000|n&261930}function bn(e,t){var n=e.entangledLanes|=t;for(e=e.entanglements;n;){var r=31-rn(n),i=1<<r;i&t|e[r]&t&&(e[r]|=t),n&=~i}}function xn(e,t){var n=t&-t;return((n=n&42?1:Sn(n))&(e.suspendedLanes|t))===0?n:0}function Sn(e){switch(e){case 2:e=1;break;case 8:e=4;break;case 32:e=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:e=128;break;case 268435456:e=0x8000000;break;default:e=0}return e}function Cn(e){return e&=-e,2<e?8<e?e&0x7ffffff?32:268435456:8:2}function wn(){var e=A.p;return e===0?(e=window.event)===void 0?32:a7(e.type):e}function Tn(e,t){var n=A.p;try{return A.p=e,t()}finally{A.p=n}}var En=Math.random().toString(36).slice(2),er=`__reactFiber$`+En,tr=`__reactProps$`+En,nr=`__reactContainer$`+En,rr=`__reactEvents$`+En,ir=`__reactListeners$`+En,ar=`__reactHandles$`+En,or=`__reactResources$`+En,sr=`__reactMarker$`+En,cr=`__reactLoad$`+En;function lr(e){delete e[er],delete e[tr],delete e[ir],delete e[ar]}function ur(e){var t;if(t=e[er])return t;for(var n=e.parentNode;n;){if(t=n[nr]||n[er]){if(n=t.alternate,t.child!==null||n!==null&&n.child!==null)for(e=ax(e);e!==null;){if(n=e[er])return n;e=ax(e)}return t}e=n,n=e.parentNode}return null}function dr(e){if(e=e[er]||e[nr]){var t=e.tag;if(t===5||t===6||t===13||t===31||t===26||t===27||t===3)return e}return null}function fr(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e.stateNode;throw Error(s(33))}function pr(e){var t=e[or];return t||=e[or]={hoistableStyles:new Map,hoistableScripts:new Map}}function N(e){e[sr]=!0}function mr(e){e[cr]=void 0}var hr=new Set,gr={};function _r(e,t){vr(e,t),vr(e+`Capture`,t)}function vr(e,t){for(gr[e]=t,e=0;e<t.length;e++)hr.add(t[e])}var yr=RegExp(`^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$`),br={},xr={};function Sr(e){return pt.call(xr,e)?!0:pt.call(br,e)?!1:yr.test(e)?xr[e]=!0:(br[e]=!0,!1)}var P=!1;function Cr(){var e=P;return P=!1,e}function wr(e,t,n){if(Sr(t)){if(n===null)e.removeAttribute(t);else{switch(typeof n){case`undefined`:case`function`:case`symbol`:e.removeAttribute(t);return;case`boolean`:var r=t.toLowerCase().slice(0,5);if(r!==`data-`&&r!==`aria-`){e.removeAttribute(t);return}}e.setAttribute(t,n)}}}function Tr(e,t,n){if(n===null)e.removeAttribute(t);else{switch(typeof n){case`undefined`:case`function`:case`symbol`:case`boolean`:e.removeAttribute(t);return}e.setAttribute(t,n)}}function Er(e,t,n,r){if(r===null)e.removeAttribute(n);else{switch(typeof r){case`undefined`:case`function`:case`symbol`:case`boolean`:e.removeAttribute(n);return}e.setAttributeNS(t,n,r)}}function ei(e){switch(typeof e){case`bigint`:case`boolean`:case`number`:case`string`:case`undefined`:case`object`:return e;default:return``}}function ti(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()===`input`&&(t===`checkbox`||t===`radio`)}function ni(e,t,n){var r=Object.getOwnPropertyDescriptor(e.constructor.prototype,t);if(!e.hasOwnProperty(t)&&r!==void 0&&typeof r.get==`function`&&typeof r.set==`function`){var i=r.get,a=r.set;return Object.defineProperty(e,t,{configurable:!0,get:function(){return i.call(this)},set:function(e){n=``+e,a.call(this,e)}}),Object.defineProperty(e,t,{enumerable:r.enumerable}),{getValue:function(){return n},setValue:function(e){n=``+e},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function ri(e){if(!e._valueTracker){var t=ti(e)?`checked`:`value`;e._valueTracker=ni(e,t,``+e[t])}}function ii(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var n=t.getValue(),r=``;return e&&(r=ti(e)?e.checked?`true`:`false`:e.value),(e=r)!==n&&(t.setValue(e),!0)}var ai=/[\n"\\]/g;function oi(e){return e.replace(ai,function(e){return`\\`+e.charCodeAt(0).toString(16)+` `})}function si(e,t,n,r,i,a,o,s){e.name=``,o!=null&&typeof o!=`function`&&typeof o!=`symbol`&&typeof o!=`boolean`?e.type=o:e.removeAttribute(`type`),t==null?o!==`submit`&&o!==`reset`||e.removeAttribute(`value`):o===`number`?(t===0&&e.value===``||e.value!=t)&&(e.value=``+ei(t)):e.value!==``+ei(t)&&(e.value=``+ei(t)),t==null?n==null?r!=null&&e.removeAttribute(`value`):li(e,ei(n)):o===`number`&&e.value==t?li(e,ei(e.value)):li(e,ei(t)),i==null&&a!=null&&(e.defaultChecked=!!a),i!=null&&(e.checked=i&&typeof i!=`function`&&typeof i!=`symbol`),s!=null&&typeof s!=`function`&&typeof s!=`symbol`&&typeof s!=`boolean`?e.name=``+ei(s):e.removeAttribute(`name`)}function ci(e,t,n,r,i,a,o,s){if(a!=null&&typeof a!=`function`&&typeof a!=`symbol`&&typeof a!=`boolean`&&(e.type=a),t!=null||n!=null){if(!(a!==`submit`&&a!==`reset`||t!=null)){ri(e);return}n=n==null?``:``+ei(n),t=t==null?n:``+ei(t),s||t===e.value||(e.value=t),e.defaultValue=t}r??=i,r=typeof r!=`function`&&typeof r!=`symbol`&&!!r,e.checked=s?e.checked:!!r,e.defaultChecked=!!r,o!=null&&typeof o!=`function`&&typeof o!=`symbol`&&typeof o!=`boolean`&&(e.name=o),ri(e)}function li(e,t){e.defaultValue!==``+t&&(e.defaultValue=``+t)}function ui(e,t,n,r){if(e=e.options,t){t={};for(var i=0;i<n.length;i++)t[`$`+n[i]]=!0;for(n=0;n<e.length;n++)i=t.hasOwnProperty(`$`+e[n].value),e[n].selected!==i&&(e[n].selected=i),i&&r&&(e[n].defaultSelected=!0)}else{for(n=``+ei(n),t=null,i=0;i<e.length;i++){if(e[i].value===n){e[i].selected=!0,r&&(e[i].defaultSelected=!0);return}t!==null||e[i].disabled||(t=e[i])}t!==null&&(t.selected=!0)}}function di(e,t,n){t!=null&&((t=``+ei(t))!==e.value&&(e.value=t),n==null)?e.defaultValue!==t&&(e.defaultValue=t):e.defaultValue=n==null?``:``+ei(n)}function fi(e,t,n,r){if(t==null){if(r!=null){if(n!=null)throw Error(s(92));if(be(r)){if(1<r.length)throw Error(s(93));r=r[0]}n=r}t=n??=``}n=ei(t),e.defaultValue=n,(r=e.textContent)===n&&r!==``&&r!==null&&(e.value=r),ri(e)}function pi(e,t){if(t){var n=e.firstChild;if(n&&n===e.lastChild&&n.nodeType===3){n.nodeValue=t;return}}e.textContent=t}var mi=new Set(`animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp`.split(` `));function hi(e,t,n){var r=t.indexOf(`--`)===0;n==null||typeof n==`boolean`||n===``?r?e.setProperty(t,``):t===`float`?e.cssFloat=``:e[t]=``:r?e.setProperty(t,n):typeof n!=`number`||n===0||mi.has(t)?t===`float`?e.cssFloat=n:e[t]=(``+n).trim():e[t]=n+`px`}function gi(e,t,n){if(t!=null&&typeof t!=`object`)throw Error(s(62));if(e=e.style,n!=null){for(var r in n)!n.hasOwnProperty(r)||t!=null&&t.hasOwnProperty(r)||(r.indexOf(`--`)===0?e.setProperty(r,``):r===`float`?e.cssFloat=``:e[r]=``,P=!0);for(var i in t)r=t[i],t.hasOwnProperty(i)&&n[i]!==r&&(hi(e,i,r),P=!0)}else for(var a in t)t.hasOwnProperty(a)&&hi(e,a,t[a])}function _i(e){if(e.indexOf(`-`)===-1)return!1;switch(e){case`annotation-xml`:case`color-profile`:case`font-face`:case`font-face-src`:case`font-face-uri`:case`font-face-format`:case`font-face-name`:case`missing-glyph`:return!1;default:return!0}}var vi=new Map([[`acceptCharset`,`accept-charset`],[`htmlFor`,`for`],[`httpEquiv`,`http-equiv`],[`crossOrigin`,`crossorigin`],[`accentHeight`,`accent-height`],[`alignmentBaseline`,`alignment-baseline`],[`arabicForm`,`arabic-form`],[`baselineShift`,`baseline-shift`],[`capHeight`,`cap-height`],[`clipPath`,`clip-path`],[`clipRule`,`clip-rule`],[`colorInterpolation`,`color-interpolation`],[`colorInterpolationFilters`,`color-interpolation-filters`],[`colorProfile`,`color-profile`],[`colorRendering`,`color-rendering`],[`dominantBaseline`,`dominant-baseline`],[`enableBackground`,`enable-background`],[`fillOpacity`,`fill-opacity`],[`fillRule`,`fill-rule`],[`floodColor`,`flood-color`],[`floodOpacity`,`flood-opacity`],[`fontFamily`,`font-family`],[`fontSize`,`font-size`],[`fontSizeAdjust`,`font-size-adjust`],[`fontStretch`,`font-stretch`],[`fontStyle`,`font-style`],[`fontVariant`,`font-variant`],[`fontWeight`,`font-weight`],[`glyphName`,`glyph-name`],[`glyphOrientationHorizontal`,`glyph-orientation-horizontal`],[`glyphOrientationVertical`,`glyph-orientation-vertical`],[`horizAdvX`,`horiz-adv-x`],[`horizOriginX`,`horiz-origin-x`],[`imageRendering`,`image-rendering`],[`letterSpacing`,`letter-spacing`],[`lightingColor`,`lighting-color`],[`markerEnd`,`marker-end`],[`markerMid`,`marker-mid`],[`markerStart`,`marker-start`],[`maskType`,`mask-type`],[`overlinePosition`,`overline-position`],[`overlineThickness`,`overline-thickness`],[`paintOrder`,`paint-order`],[`panose-1`,`panose-1`],[`pointerEvents`,`pointer-events`],[`renderingIntent`,`rendering-intent`],[`shapeRendering`,`shape-rendering`],[`stopColor`,`stop-color`],[`stopOpacity`,`stop-opacity`],[`strikethroughPosition`,`strikethrough-position`],[`strikethroughThickness`,`strikethrough-thickness`],[`strokeDasharray`,`stroke-dasharray`],[`strokeDashoffset`,`stroke-dashoffset`],[`strokeLinecap`,`stroke-linecap`],[`strokeLinejoin`,`stroke-linejoin`],[`strokeMiterlimit`,`stroke-miterlimit`],[`strokeOpacity`,`stroke-opacity`],[`strokeWidth`,`stroke-width`],[`textAnchor`,`text-anchor`],[`textDecoration`,`text-decoration`],[`textRendering`,`text-rendering`],[`transformOrigin`,`transform-origin`],[`underlinePosition`,`underline-position`],[`underlineThickness`,`underline-thickness`],[`unicodeBidi`,`unicode-bidi`],[`unicodeRange`,`unicode-range`],[`unitsPerEm`,`units-per-em`],[`vAlphabetic`,`v-alphabetic`],[`vHanging`,`v-hanging`],[`vIdeographic`,`v-ideographic`],[`vMathematical`,`v-mathematical`],[`vectorEffect`,`vector-effect`],[`vertAdvY`,`vert-adv-y`],[`vertOriginX`,`vert-origin-x`],[`vertOriginY`,`vert-origin-y`],[`wordSpacing`,`word-spacing`],[`writingMode`,`writing-mode`],[`xmlnsXlink`,`xmlns:xlink`],[`xHeight`,`x-height`]]),yi=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function bi(e){return yi.test(``+e)?`javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')`:e}function xi(){}var Si=null;function Ci(e){return(e=e.target||e.srcElement||window).correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var wi=null,Ti=null;function Ei(e){var t=dr(e);if(t&&(e=t.stateNode)){var n=e[tr]||null;switch(e=t.stateNode,t.type){case`input`:if(si(e,n.value,n.defaultValue,n.defaultValue,n.checked,n.defaultChecked,n.type,n.name),t=n.name,n.type===`radio`&&t!=null){for(n=e;n.parentNode;)n=n.parentNode;for(n=n.querySelectorAll(`input[name="`+oi(``+t)+`"][type="radio"]`),t=0;t<n.length;t++){var r=n[t];if(r!==e&&r.form===e.form){var i=r[tr]||null;if(!i)throw Error(s(90));si(r,i.value,i.defaultValue,i.defaultValue,i.checked,i.defaultChecked,i.type,i.name)}}for(t=0;t<n.length;t++)(r=n[t]).form===e.form&&ii(r)}break;case`textarea`:di(e,n.value,n.defaultValue);break;case`select`:(t=n.value)!=null&&ui(e,!!n.multiple,t,!1)}}}var ea=!1;function F(e,t,n){if(ea)return e(t,n);ea=!0;try{return e(t)}finally{if(ea=!1,(wi!==null||Ti!==null)&&(c4(),wi&&(t=wi,e=Ti,Ti=wi=null,Ei(t),e)))for(t=0;t<e.length;t++)Ei(e[t])}}function I(e,t){var n=e.stateNode;if(n===null)return null;var r=n[tr]||null;if(r===null)return null;switch(n=r[t],t){case`onClick`:case`onClickCapture`:case`onDoubleClick`:case`onDoubleClickCapture`:case`onMouseDown`:case`onMouseDownCapture`:case`onMouseMove`:case`onMouseMoveCapture`:case`onMouseUp`:case`onMouseUpCapture`:case`onMouseEnter`:(r=!r.disabled)||(e=e.type,r=e!==`button`&&e!==`input`&&e!==`select`&&e!==`textarea`),e=!r;break;default:e=!1}if(e)return null;if(n&&typeof n!=`function`)throw Error(s(231,t,typeof n));return n}var ta=typeof window<`u`&&window.document!==void 0&&window.document.createElement!==void 0,na=!1;if(ta)try{var ra={};Object.defineProperty(ra,"passive",{get:function(){na=!0}}),window.addEventListener(`test`,ra,ra),window.removeEventListener(`test`,ra,ra)}catch{na=!1}var ia=null,aa=null,oa=null;function sa(){if(oa)return oa;var e,t=aa,n=t.length,r,i=`value`in ia?ia.value:ia.textContent,a=i.length;for(e=0;e<n&&t[e]===i[e];e++);var o=n-e;for(r=1;r<=o&&t[n-r]===i[a-r];r++);return oa=i.slice(e,1<r?1-r:void 0)}function ca(e){var t=e.keyCode;return`charCode`in e?(e=e.charCode)===0&&t===13&&(e=13):e=t,e===10&&(e=13),32<=e||e===13?e:0}function la(){return!0}function ua(){return!1}function da(e){function t(t,n,r,i,a){for(var o in this._reactName=t,this._targetInst=r,this.type=n,this.nativeEvent=i,this.target=a,this.currentTarget=null,e)e.hasOwnProperty(o)&&(t=e[o],this[o]=t?t(i):i[o]);return this.isDefaultPrevented=(i.defaultPrevented==null?!1===i.returnValue:i.defaultPrevented)?la:ua,this.isPropagationStopped=ua,this}return w(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var e=this.nativeEvent;e&&(e.preventDefault?e.preventDefault():typeof e.returnValue!=`unknown`&&(e.returnValue=!1),this.isDefaultPrevented=la)},stopPropagation:function(){var e=this.nativeEvent;e&&(e.stopPropagation?e.stopPropagation():typeof e.cancelBubble!=`unknown`&&(e.cancelBubble=!0),this.isPropagationStopped=la)},persist:function(){},isPersistent:la}),t}var fa={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},pa=da(fa),ma=w({},fa,{view:0,detail:0}),ha=da(ma),ga,_a,va,ya=w({},ma,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:ro,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return`movementX`in e?e.movementX:(e!==va&&(va&&e.type===`mousemove`?(ga=e.screenX-va.screenX,_a=e.screenY-va.screenY):_a=ga=0,va=e),ga)},movementY:function(e){return`movementY`in e?e.movementY:_a}}),ba=da(ya),xa=da(w({},ya,{dataTransfer:0})),Sa=da(w({},ma,{relatedTarget:0})),Ca=da(w({},fa,{animationName:0,elapsedTime:0,pseudoElement:0})),wa=da(w({},fa,{clipboardData:function(e){return`clipboardData`in e?e.clipboardData:window.clipboardData}})),Ta=da(w({},fa,{data:0})),Ea={Esc:`Escape`,Spacebar:` `,Left:`ArrowLeft`,Up:`ArrowUp`,Right:`ArrowRight`,Down:`ArrowDown`,Del:`Delete`,Win:`OS`,Menu:`ContextMenu`,Apps:`ContextMenu`,Scroll:`ScrollLock`,MozPrintableKey:`Unidentified`},eo={8:`Backspace`,9:`Tab`,12:`Clear`,13:`Enter`,16:`Shift`,17:`Control`,18:`Alt`,19:`Pause`,20:`CapsLock`,27:`Escape`,32:` `,33:`PageUp`,34:`PageDown`,35:`End`,36:`Home`,37:`ArrowLeft`,38:`ArrowUp`,39:`ArrowRight`,40:`ArrowDown`,45:`Insert`,46:`Delete`,112:`F1`,113:`F2`,114:`F3`,115:`F4`,116:`F5`,117:`F6`,118:`F7`,119:`F8`,120:`F9`,121:`F10`,122:`F11`,123:`F12`,144:`NumLock`,145:`ScrollLock`,224:`Meta`},to={Alt:`altKey`,Control:`ctrlKey`,Meta:`metaKey`,Shift:`shiftKey`};function no(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=to[e])?!!t[e]:!1}function ro(){return no}var io=da(w({},ma,{key:function(e){if(e.key){var t=Ea[e.key]||e.key;if(t!==`Unidentified`)return t}return e.type===`keypress`?(e=ca(e))===13?`Enter`:String.fromCharCode(e):e.type===`keydown`||e.type===`keyup`?eo[e.keyCode]||`Unidentified`:``},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:ro,charCode:function(e){return e.type===`keypress`?ca(e):0},keyCode:function(e){return e.type===`keydown`||e.type===`keyup`?e.keyCode:0},which:function(e){return e.type===`keypress`?ca(e):e.type===`keydown`||e.type===`keyup`?e.keyCode:0}})),ao=da(w({},ya,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0})),oo=da(w({},fa,{submitter:0})),so=da(w({},ma,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:ro})),co=da(w({},fa,{propertyName:0,elapsedTime:0,pseudoElement:0})),lo=da(w({},ya,{deltaX:function(e){return`deltaX`in e?e.deltaX:`wheelDeltaX`in e?-e.wheelDeltaX:0},deltaY:function(e){return`deltaY`in e?e.deltaY:`wheelDeltaY`in e?-e.wheelDeltaY:`wheelDelta`in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0})),uo=da(w({},fa,{newState:0,oldState:0,source:0})),fo=[9,13,27,32],po=ta&&`CompositionEvent`in window,mo=null;ta&&`documentMode`in document&&(mo=document.documentMode);var ho=ta&&`TextEvent`in window&&!mo,go=ta&&(!po||mo&&8<mo&&11>=mo),_o=` `,vo=!1;function yo(e,t){switch(e){case`keyup`:return fo.indexOf(t.keyCode)!==-1;case`keydown`:return t.keyCode!==229;case`keypress`:case`mousedown`:case`focusout`:return!0;default:return!1}}function bo(e){return typeof(e=e.detail)==`object`&&`data`in e?e.data:null}var xo=!1;function So(e,t){switch(e){case`compositionend`:return bo(t);case`keypress`:return t.which===32?(vo=!0,_o):null;case`textInput`:return(e=t.data)===_o&&vo?null:e;default:return null}}function Co(e,t){if(xo)return e===`compositionend`||!po&&yo(e,t)?(e=sa(),oa=aa=ia=null,xo=!1,e):null;switch(e){case`paste`:return null;case`keypress`:if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case`compositionend`:return go&&t.locale!==`ko`?null:t.data;default:return null}}var wo={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function To(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t===`input`?!!wo[e.type]:t===`textarea`}function Eo(e,t,n,r){wi?Ti?Ti.push(r):Ti=[r]:wi=r,t=m6(t,`onChange`),0<t.length&&(n=new pa(`onChange`,`change`,null,n,r),e.push({event:n,listeners:t}))}var es=null,ts=null;function ns(e){c6(e,0)}function rs(e){if(ii(fr(e)))return e}function is(e,t){if(e===`change`)return t}var as=!1;if(ta){var os;if(ta){var ss=`oninput`in document;if(!ss){var cs=document.createElement(`div`);cs.setAttribute(`oninput`,`return;`),ss=typeof cs.oninput==`function`}os=ss}else os=!1;as=os&&(!document.documentMode||9<document.documentMode)}function ls(){es&&(es.detachEvent(`onpropertychange`,us),ts=es=null)}function us(e){if(e.propertyName===`value`&&rs(ts)){var t=[];Eo(t,ts,e,Ci(e)),F(ns,t)}}function ds(e,t,n){e===`focusin`?(ls(),es=t,ts=n,es.attachEvent(`onpropertychange`,us)):e===`focusout`&&ls()}function fs(e){if(e===`selectionchange`||e===`keyup`||e===`keydown`)return rs(ts)}function ps(e,t){if(e===`click`)return rs(t)}function ms(e,t){if(e===`input`||e===`change`)return rs(t)}var hs=typeof Object.is==`function`?Object.is:function(e,t){return e===t&&(e!==0||1/e==1/t)||e!==e&&t!==t};function gs(e,t){if(hs(e,t))return!0;if(typeof e!=`object`||!e||typeof t!=`object`||!t)return!1;var n=Object.keys(e),r=Object.keys(t);if(n.length!==r.length)return!1;for(r=0;r<n.length;r++){var i=n[r];if(!pt.call(t,i)||!hs(e[i],t[i]))return!1}return!0}function _s(e){if((e||=typeof document<`u`?document:void 0)===void 0)return null;try{return e.activeElement||e.body}catch{return e.body}}function vs(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function ys(e,t){var n=vs(e);e=0;for(var r;n;){if(n.nodeType===3){if(r=e+n.textContent.length,e<=t&&r>=t)return{node:n,offset:t-e};e=r}e:{for(;n;){if(n.nextSibling){n=n.nextSibling;break e}n=n.parentNode}n=void 0}n=vs(n)}}function bs(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?bs(e,t.parentNode):`contains`in e?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function xs(e){e=e!=null&&e.ownerDocument!=null&&e.ownerDocument.defaultView!=null?e.ownerDocument.defaultView:window;for(var t=_s(e.document);t instanceof e.HTMLIFrameElement;){try{var n=typeof t.contentWindow.location.href==`string`}catch{n=!1}if(n)e=t.contentWindow;else break;t=_s(e.document)}return t}function Ss(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t===`input`&&(e.type===`text`||e.type===`search`||e.type===`tel`||e.type===`url`||e.type===`password`)||t===`textarea`||e.contentEditable===`true`)}var Cs=ta&&`documentMode`in document&&11>=document.documentMode,ws=null,Ts=null,L=null,Es=!1;function ec(e,t,n){var r=n.window===n?n.document:n.nodeType===9?n:n.ownerDocument;Es||ws==null||ws!==_s(r)||(r=ws,`selectionStart`in r&&Ss(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),L&&gs(L,r)||(L=r,r=m6(Ts,`onSelect`),0<r.length&&(t=new pa(`onSelect`,`select`,null,t,n),e.push({event:t,listeners:r}),t.target=ws)))}function tc(e,t){var n={};return n[e.toLowerCase()]=t.toLowerCase(),n[`Webkit`+e]=`webkit`+t,n[`Moz`+e]=`moz`+t,n}var nc={animationend:tc(`Animation`,`AnimationEnd`),animationiteration:tc(`Animation`,`AnimationIteration`),animationstart:tc(`Animation`,`AnimationStart`),transitionrun:tc(`Transition`,`TransitionRun`),transitionstart:tc(`Transition`,`TransitionStart`),transitioncancel:tc(`Transition`,`TransitionCancel`),transitionend:tc(`Transition`,`TransitionEnd`)},rc={},ic={};ta&&(ic=document.createElement(`div`).style,`AnimationEvent`in window||(delete nc.animationend.animation,delete nc.animationiteration.animation,delete nc.animationstart.animation),`TransitionEvent`in window||delete nc.transitionend.transition);function ac(e){if(rc[e])return rc[e];if(!nc[e])return e;var t=nc[e],n;for(n in t)if(t.hasOwnProperty(n)&&n in ic)return rc[e]=t[n];return e}var oc=ac(`animationend`),sc=ac(`animationiteration`),cc=ac(`animationstart`),lc=ac(`transitionrun`),uc=ac(`transitionstart`),dc=ac(`transitioncancel`),fc=ac(`transitionend`),pc=new Map,mc=`abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel`.split(` `);mc.push(`scrollEnd`);function hc(e,t){pc.set(e,t),_r(t,[e])}var gc=0;function _c(e,t){if(e.name!=null&&e.name!==`auto`)return e.name;if(t.autoName!==null)return t.autoName;e=g2.identifierPrefix;var n=gc++;return e=`_`+e+`t_`+n.toString(32)+`_`,t.autoName=e}function vc(e){if(e==null||typeof e==`string`)return e;var t=null,n=w2;if(n!==null)for(var r=0;r<n.length;r++){var i=e[n[r]];if(i!=null){if(i===`none`)return`none`;t=t==null?i:t+(` `+i)}}return t??e.default}function yc(e,t){return e=vc(e),(t=vc(t))==null?e===`auto`?null:e:t===`auto`?null:t}var bc=typeof reportError==`function`?reportError:function(e){if(typeof window==`object`&&typeof window.ErrorEvent==`function`){var t=new window.ErrorEvent(`error`,{bubbles:!0,cancelable:!0,message:typeof e==`object`&&e&&typeof e.message==`string`?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process==`object`&&typeof process.emit==`function`){process.emit(`uncaughtException`,e);return}console.error(e)},xc=[],Sc=0,Cc=0;function wc(){for(var e=Sc,t=Cc=Sc=0;t<e;){var n=xc[t];xc[t++]=null;var r=xc[t];xc[t++]=null;var i=xc[t];xc[t++]=null;var a=xc[t];if(xc[t++]=null,r!==null&&i!==null){var o=r.pending;o===null?i.next=i:(i.next=o.next,o.next=i),r.pending=i}a!==0&&tl(n,i,a)}}function Tc(e,t,n,r){xc[Sc++]=e,xc[Sc++]=t,xc[Sc++]=n,xc[Sc++]=r,Cc|=r,e.lanes|=r,(e=e.alternate)!==null&&(e.lanes|=r)}function Ec(e,t,n,r){return Tc(e,t,n,r),nl(e)}function el(e,t){return Tc(e,null,null,t),nl(e)}function tl(e,t,n){e.lanes|=n;var r=e.alternate;r!==null&&(r.lanes|=n);for(var i=!1,a=e.return;a!==null;)a.childLanes|=n,(r=a.alternate)!==null&&(r.childLanes|=n),a.tag===22&&((e=a.stateNode)===null||e._visibility&1||(i=!0)),e=a,a=a.return;return e.tag===3?(a=e.stateNode,i&&t!==null&&(i=31-rn(n),e=a.hiddenUpdates,(r=e[i])===null?e[i]=[t]:r.push(t),t.lane=n|536870912),a):null}function nl(e){if(50<T2)throw T2=0,E2=null,Error(s(185));for(var t=e.return;t!==null;)e=t,t=e.return;return e.tag===3?e.stateNode:null}var rl={};function il(e,t,n,r){this.tag=e,this.key=n,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function al(e,t,n,r){return new il(e,t,n,r)}function ol(e){return!(!(e=e.prototype)||!e.isReactComponent)}function sl(e,t){var n=e.alternate;return n===null?(n=al(e.tag,t,e.key,e.mode),n.elementType=e.elementType,n.type=e.type,n.stateNode=e.stateNode,n.alternate=e,e.alternate=n):(n.pendingProps=t,n.type=e.type,n.flags=0,n.subtreeFlags=0,n.deletions=null),n.flags=e.flags&0x47f00000,n.childLanes=e.childLanes,n.lanes=e.lanes,n.child=e.child,n.memoizedProps=e.memoizedProps,n.memoizedState=e.memoizedState,n.updateQueue=e.updateQueue,t=e.dependencies,n.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},n.sibling=e.sibling,n.index=e.index,n.ref=e.ref,n.refCleanup=e.refCleanup,n}function cl(e,t){e.flags&=0x47f00002;var n=e.alternate;return n===null?(e.childLanes=0,e.lanes=t,e.child=null,e.subtreeFlags=0,e.memoizedProps=null,e.memoizedState=null,e.updateQueue=null,e.dependencies=null,e.stateNode=null):(e.childLanes=n.childLanes,e.lanes=n.lanes,e.child=n.child,e.subtreeFlags=0,e.deletions=null,e.memoizedProps=n.memoizedProps,e.memoizedState=n.memoizedState,e.updateQueue=n.updateQueue,e.type=n.type,t=n.dependencies,e.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext}),e}function ll(e,t,n,r,i,a){var o=0;if(typeof(r=e)==`function`)ol(r)&&(o=1);else if(typeof r==`string`)o=r5(e,n,Ee.current)?26:e===`html`||e===`head`||e===`body`?27:5;else e:switch(r){case de:return e=al(31,n,t,i),e.elementType=de,e.lanes=a,e;case re:return ul(n.children,i,a,t);case D:o=8,i|=24;break;case O:return e=al(12,n,t,i|2),e.elementType=O,e.lanes=a,e;case se:return e=al(13,n,t,i),e.elementType=se,e.lanes=a,e;case ce:return e=al(19,n,t,i),e.elementType=ce,e.lanes=a,e;case fe:case me:return e=i|32,e=al(30,n,t,e),e.elementType=me,e.lanes=a,e.stateNode={autoName:null,paired:null,clones:null,ref:null},e;default:if(typeof r==`object`&&r)switch(r.$$typeof){case ae:o=10;break e;case ie:o=9;break e;case oe:o=11;break e;case le:o=14;break e;case ue:o=16,r=null;break e}o=29,n=Error(s(130,e===null?`null`:typeof e,``)),r=null}return t=al(o,n,t,i),t.elementType=e,t.type=r,t.lanes=a,t}function ul(e,t,n,r){return e=al(7,e,r,t),e.lanes=n,e}function dl(e,t,n){return e=al(6,e,null,t),e.lanes=n,e}function fl(e){var t=al(18,null,null,0);return t.stateNode=e,t}function pl(e,t,n){return t=al(4,e.children===null?[]:e.children,e.key,t),t.lanes=n,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}var ml=new WeakMap;function hl(e,t){if(typeof e==`object`&&e){var n=ml.get(e);return n===void 0?(t={value:e,source:t,stack:ft(t)},ml.set(e,t),t):n}return{value:e,source:t,stack:ft(t)}}var gl=[],_l=0,vl=null,yl=0,bl=[],xl=0,Sl=null,Cl=1,wl=``;function Tl(e,t){gl[_l++]=yl,gl[_l++]=vl,vl=e,yl=t}function El(e,t,n){bl[xl++]=Cl,bl[xl++]=wl,bl[xl++]=Sl,Sl=e;var r=Cl;e=wl;var i=32-rn(r)-1;r&=~(1<<i),n+=1;var a=32-rn(t)+i;if(30<a){var o=i-i%5;a=(r&(1<<o)-1).toString(32),r>>=o,i-=o,Cl=1<<32-rn(t)+i|n<<i|r,wl=a+e}else Cl=1<<a|n<<i|r,wl=e}function eu(e){e.return!==null&&(Tl(e,1),El(e,1,0))}function tu(e){for(;e===vl;)vl=gl[--_l],gl[_l]=null,yl=gl[--_l],gl[_l]=null;for(;e===Sl;)Sl=bl[--xl],bl[xl]=null,wl=bl[--xl],bl[xl]=null,Cl=bl[--xl],bl[xl]=null}function nu(e,t){bl[xl++]=Cl,bl[xl++]=wl,bl[xl++]=Sl,Cl=t.id,wl=t.overflow,Sl=e}var ru=null,iu=null,R=!1,au=null,ou=!1,su=Error(s(519));function cu(e){throw mu(hl(Error(s(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?`text`:`HTML`,``)),e)),su}function lu(e){var t=e.stateNode,n=e.type,r=e.memoizedProps;switch(t[er]=e,t[tr]=r,n){case`dialog`:Q(`cancel`,t),Q(`close`,t);break;case`iframe`:case`object`:case`embed`:Q(`load`,t);break;case`video`:case`audio`:for(n=0;n<o6.length;n++)Q(o6[n],t);break;case`source`:Q(`error`,t);break;case`img`:case`image`:case`link`:Q(`error`,t),Q(`load`,t);break;case`details`:Q(`toggle`,t);break;case`input`:Q(`invalid`,t),ci(t,r.value,r.defaultValue,r.checked,r.defaultChecked,r.type,r.name,!0);break;case`select`:Q(`invalid`,t);break;case`textarea`:Q(`invalid`,t),fi(t,r.value,r.defaultValue,r.children)}typeof(n=r.children)!=`string`&&typeof n!=`number`&&typeof n!=`bigint`||t.textContent===``+n||!0===r.suppressHydrationWarning||b6(t.textContent,n)?(r.popover!=null&&(Q(`beforetoggle`,t),Q(`toggle`,t)),r.onScroll!=null&&Q(`scroll`,t),r.onScrollEnd!=null&&Q(`scrollend`,t),r.onClick!=null&&(t.onclick=xi),t=!0):t=!1,t||cu(e,!0)}function uu(e){for(ru=e.return;ru;)switch(ru.tag){case 5:case 31:case 13:ou=!1;return;case 27:case 3:ou=!0;return;default:ru=ru.return}}function du(e){if(e!==ru)return!1;if(!R)return uu(e),R=!0,!1;var t=e.tag,n;if((n=t!==3&&t!==27)&&((n=t===5)&&(n=e.type,n=n===`form`||n===`button`||sb(e.type,e.memoizedProps)),n=!n),n&&iu&&cu(e),uu(e),t===13){if(e=e.memoizedState,!(e=e===null?null:e.dehydrated))throw Error(s(317));iu=ix(e)}else if(t===31){if(e=e.memoizedState,!(e=e===null?null:e.dehydrated))throw Error(s(317));iu=ix(e)}else t===27?(t=iu,hb(e.type)?(e=rx,rx=null,iu=e):iu=t):iu=ru?nx(e.stateNode.nextSibling):null;return!0}function fu(){iu=ru=null,R=!1}function pu(){var e=au;return e!==null&&(c2===null?c2=e:c2.push.apply(c2,e),au=null),e}function mu(e){au===null?au=[e]:au.push(e)}var hu=we(null),gu=null,_u=null;function vu(e,t,n){j(hu,t._currentValue),t._currentValue=n}function yu(e){e._currentValue=hu.current,Te(hu)}function bu(e,t,n){for(;e!==null;){var r=e.alternate;if((e.childLanes&t)===t?r!==null&&(r.childLanes&t)!==t&&(r.childLanes|=t):(e.childLanes|=t,r!==null&&(r.childLanes|=t)),e===n)break;e=e.return}}function xu(e,t,n,r){var i=e.child;for(i!==null&&(i.return=e);i!==null;){var a=i.dependencies;if(a!==null){var o=i.child;a=a.firstContext;e:for(;a!==null;){var c=a;a=i;for(var l=0;l<t.length;l++)if(c.context===t[l]){a.lanes|=n,(c=a.alternate)!==null&&(c.lanes|=n),bu(a.return,n,e),r||(o=null);break e}a=c.next}}else if(i.tag===18){if((o=i.return)===null)throw Error(s(341));o.lanes|=n,(a=o.alternate)!==null&&(a.lanes|=n),bu(o,n,e),o=null}else i.tag===13&&i.memoizedState!==null&&i.memoizedState.dehydrated===null?(i.lanes|=n,(o=i.alternate)!==null&&(o.lanes|=n),bu(i.return,n,e),o=i.child,o=o===null?null:o.sibling):o=i.child;if(o!==null)o.return=i;else for(o=i;o!==null;){if(o===e){o=null;break}if((i=o.sibling)!==null){i.return=o.return,o=i;break}o=o.return}i=o}}function z(e,t,n,r){e=null;for(var i=t,a=!1;i!==null;){if(!a){if(i.flags&524288)a=!0;else if(i.flags&262144)break}if(i.tag===10){var o=i.alternate;if(o===null)throw Error(s(387));if((o=o.memoizedProps)!==null){var c=i.type;hs(i.pendingProps.value,o.value)||(e===null?e=[c]:e.push(c))}}else if(i===nt.current){if((o=i.alternate)===null)throw Error(s(387));o.memoizedState.memoizedState!==i.memoizedState.memoizedState&&(e===null?e=[_5]:e.push(_5))}i=i.return}return e!==null&&xu(t,e,n,r),t.flags|=262144,e!==null}function Su(e){for(e=e.firstContext;e!==null;){if(!hs(e.context._currentValue,e.memoizedValue))return!0;e=e.next}return!1}function Cu(e){gu=e,_u=null,(e=e.dependencies)!==null&&(e.firstContext=null)}function wu(e){return Eu(gu,e)}function Tu(e,t){return gu===null&&Cu(e),Eu(e,t)}function Eu(e,t){var n=t._currentValue;if(t={context:t,memoizedValue:n,next:null},_u===null){if(e===null)throw Error(s(308));_u=t,e.dependencies={lanes:0,firstContext:t},e.flags|=524288}else _u=_u.next=t;return n}var ed=typeof AbortController<`u`?AbortController:function(){var e=[],t=this.signal={aborted:!1,addEventListener:function(t,n){e.push(n)}};this.abort=function(){t.aborted=!0,e.forEach(function(e){return e()})}},td=t.unstable_scheduleCallback,nd=t.unstable_NormalPriority,rd={$$typeof:ae,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function id(){return{controller:new ed,data:new Map,refCount:0}}function ad(e){e.refCount--,e.refCount===0&&td(nd,function(){e.controller.abort()})}function od(e,t){if(e.pendingLanes&4194048){var n=e.transitionTypes;for(n===null&&(n=e.transitionTypes=[]),e=0;e<t.length;e++){var r=t[e];n.indexOf(r)===-1&&n.push(r)}}}var sd=null,cd=null,ld=0,ud=0,dd=null;function fd(e,t){if(cd===null){var n=cd=[];ld=0,ud=t6(),dd={status:`pending`,value:void 0,then:function(e){n.push(e)}}}return ld++,t.then(pd,pd),t}function pd(){if(--ld===0&&(sd=null,cd!==null)){dd!==null&&(dd.status=`fulfilled`);var e=cd;cd=null,ud=0,dd=null;for(var t=0;t<e.length;t++)(0,e[t])()}}function md(e,t){var n=[],r={status:`pending`,value:null,reason:null,then:function(e){n.push(e)}};return e.then(function(){r.status=`fulfilled`,r.value=t;for(var e=0;e<n.length;e++)(0,n[e])(t)},function(e){for(r.status=`rejected`,r.reason=e,e=0;e<n.length;e++)(0,n[e])(void 0)}),r}var hd=k.S;k.S=function(e,t){if(d2=vt(),typeof t==`object`&&t&&typeof t.then==`function`&&fd(e,t),sd!==null)for(var n=h3;n!==null;)od(n,sd),n=n.next;if((n=e.types)!==null){for(var r=h3;r!==null;)od(r,n),r=r.next;if(ud!==0){(r=sd)===null&&(r=sd=[]);for(var i=0;i<n.length;i++){var a=n[i];r.indexOf(a)===-1&&r.push(a)}}}hd!==null&&hd(e,t)};var gd=we(null);function _d(){var e=gd.current;return e===null?xy.pooledCache:e}function vd(e,t){t===null?j(gd,gd.current):j(gd,t.pool)}function yd(){var e=_d();return e===null?null:{parent:rd._currentValue,pool:e}}var bd=Error(s(460)),xd=Error(s(474)),Sd=Error(s(542)),Cd={then:function(){}};function wd(e){return(e=e.status)===`fulfilled`||e===`rejected`}function Td(e,t,n){switch((n=e[n])===void 0?e.push(t):n!==t&&(t.then(xi,xi),t=n),t.status){case`fulfilled`:return t.value;case`rejected`:throw e=t.reason,nf(e),e===void 0&&!(`reason`in t)?Error(s(600)):e;default:if(typeof t.status==`string`)t.then(xi,xi);else{if((e=xy)!==null&&100<e.shellSuspendCounter)throw Error(s(482));e=t,e.status=`pending`,e.then(function(e){if(t.status===`pending`){var n=t;n.status=`fulfilled`,n.value=e}},function(e){if(t.status===`pending`){var n=t;n.status=`rejected`,n.reason=e}})}switch(t.status){case`fulfilled`:return t.value;case`rejected`:throw e=t.reason,nf(e),e}throw ef=t,bd}}function Ed(e){try{return(0,e._init)(e._payload)}catch(e){throw typeof e==`object`&&e&&typeof e.then==`function`?(ef=e,bd):e}}var ef=null;function tf(){if(ef===null)throw Error(s(459));var e=ef;return ef=null,e}function nf(e){if(e===bd||e===Sd)throw Error(s(483))}var rf=null,af=0;function of(e){var t=af;return af+=1,rf===null&&(rf=[]),Td(rf,e,t)}function sf(e,t){t=t.props.ref,e.ref=t===void 0?null:t}function cf(e,t){throw t.$$typeof===T?Error(s(525)):(e=Object.prototype.toString.call(t),Error(s(31,e===`[object Object]`?`object with keys {`+Object.keys(t).join(`, `)+`}`:e)))}function lf(e){function t(t,n){if(e){var r=t.deletions;r===null?(t.deletions=[n],t.flags|=16):r.push(n)}}function n(n,r){if(!e)return null;for(;r!==null;)t(n,r),r=r.sibling;return null}function r(e){for(var t=new Map;e!==null;)e.key===null?t.set(e.index,e):t.set(e.key,e),e=e.sibling;return t}function i(e,t){return e=sl(e,t),e.index=0,e.sibling=null,e}function a(t,n,r){return t.index=r,e?(r=t.alternate)===null?(t.flags|=0x8000002,n):(r=r.index)<n?(t.flags|=2,n):r:(t.flags|=1048576,n)}function o(t){return e&&t.alternate===null&&(t.flags|=0x8000002),t}function c(e,t,n,r){return t===null||t.tag!==6?(t=dl(n,e.mode,r),t.return=e,t):(t=i(t,n),t.return=e,t)}function l(e,t,n,r){var a=n.type;return a===re?(e=d(e,t,n.props.children,r,n.key),sf(e,n),e):t!==null&&(t.elementType===a||typeof a==`object`&&a&&a.$$typeof===ue&&Ed(a)===t.type)?(t=i(t,n.props),sf(t,n),t.return=e,t):(t=ll(n.type,n.key,n.props,null,e.mode,r),sf(t,n),t.return=e,t)}function u(e,t,n,r){return t===null||t.tag!==4||t.stateNode.containerInfo!==n.containerInfo||t.stateNode.implementation!==n.implementation?(t=pl(n,e.mode,r),t.return=e,t):(t=i(t,n.children||[]),t.return=e,t)}function d(e,t,n,r,a){return t===null||t.tag!==7?(t=ul(n,e.mode,r,a),t.return=e,t):(t=i(t,n),t.return=e,t)}function f(e,t,n){if(typeof t==`string`&&t!==``||typeof t==`number`||typeof t==`bigint`)return t=dl(``+t,e.mode,n),t.return=e,t;if(typeof t==`object`&&t){switch(t.$$typeof){case ne:return n=ll(t.type,t.key,t.props,null,e.mode,n),sf(n,t),n.return=e,n;case E:return t=pl(t,e.mode,n),t.return=e,t;case ue:return t=Ed(t),f(e,t,n)}if(be(t)||_e(t))return t=ul(t,e.mode,n,null),t.return=e,t;if(typeof t.then==`function`)return f(e,of(t),n);if(t.$$typeof===ae)return f(e,Tu(e,t),n);cf(e,t)}return null}function p(e,t,n,r){var i=t===null?null:t.key;if(typeof n==`string`&&n!==``||typeof n==`number`||typeof n==`bigint`)return i===null?c(e,t,``+n,r):null;if(typeof n==`object`&&n){switch(n.$$typeof){case ne:return n.key===i?l(e,t,n,r):null;case E:return n.key===i?u(e,t,n,r):null;case ue:return n=Ed(n),p(e,t,n,r)}if(be(n)||_e(n))return i===null?d(e,t,n,r,null):null;if(typeof n.then==`function`)return p(e,t,of(n),r);if(n.$$typeof===ae)return p(e,t,Tu(e,n),r);cf(e,n)}return null}function m(e,t,n,r,i){if(typeof r==`string`&&r!==``||typeof r==`number`||typeof r==`bigint`)return e=e.get(n)||null,c(t,e,``+r,i);if(typeof r==`object`&&r){switch(r.$$typeof){case ne:return e=e.get(r.key===null?n:r.key)||null,l(t,e,r,i);case E:return e=e.get(r.key===null?n:r.key)||null,u(t,e,r,i);case ue:return r=Ed(r),m(e,t,n,r,i)}if(be(r)||_e(r))return e=e.get(n)||null,d(t,e,r,i,null);if(typeof r.then==`function`)return m(e,t,n,of(r),i);if(r.$$typeof===ae)return m(e,t,n,Tu(t,r),i);cf(t,r)}return null}function h(i,o,s,c){for(var l=null,u=null,d=o,h=o=0,g=null;d!==null&&h<s.length;h++){d.index>h?(g=d,d=null):g=d.sibling;var _=p(i,d,s[h],c);if(_===null){d===null&&(d=g);break}e&&d&&_.alternate===null&&t(i,d),o=a(_,o,h),u===null?l=_:u.sibling=_,u=_,d=g}if(h===s.length)return n(i,d),R&&Tl(i,h),l;if(d===null){for(;h<s.length;h++)(d=f(i,s[h],c))!==null&&(o=a(d,o,h),u===null?l=d:u.sibling=d,u=d);return R&&Tl(i,h),l}for(d=r(d);h<s.length;h++)(g=m(d,i,h,s[h],c))!==null&&(e&&(_=g.alternate)!==null&&d.delete(_.key===null?h:_.key),o=a(g,o,h),u===null?l=g:u.sibling=g,u=g);return e&&d.forEach(function(e){return t(i,e)}),R&&Tl(i,h),l}function g(i,o,c,l){if(c==null)throw Error(s(151));for(var u=null,d=null,h=o,g=o=0,_=null,v=c.next();h!==null&&!v.done;g++,v=c.next()){h.index>g?(_=h,h=null):_=h.sibling;var y=p(i,h,v.value,l);if(y===null){h===null&&(h=_);break}e&&h&&y.alternate===null&&t(i,h),o=a(y,o,g),d===null?u=y:d.sibling=y,d=y,h=_}if(v.done)return n(i,h),R&&Tl(i,g),u;if(h===null){for(;!v.done;g++,v=c.next())(v=f(i,v.value,l))!==null&&(o=a(v,o,g),d===null?u=v:d.sibling=v,d=v);return R&&Tl(i,g),u}for(h=r(h);!v.done;g++,v=c.next())(v=m(h,i,g,v.value,l))!==null&&(e&&(_=v.alternate)!==null&&h.delete(_.key===null?g:_.key),o=a(v,o,g),d===null?u=v:d.sibling=v,d=v);return e&&h.forEach(function(e){return t(i,e)}),R&&Tl(i,g),u}function _(e,r,a,c){if(typeof a==`object`&&a&&a.type===re&&a.key===null&&a.props.ref===void 0&&(a=a.props.children),typeof a==`object`&&a){switch(a.$$typeof){case ne:e:{for(var l=a.key;r!==null;){if(r.key===l){if((l=a.type)===re){if(r.tag===7){n(e,r.sibling),c=i(r,a.props.children),sf(c,a),c.return=e,e=c;break e}}else if(r.elementType===l||typeof l==`object`&&l&&l.$$typeof===ue&&Ed(l)===r.type){n(e,r.sibling),c=i(r,a.props),sf(c,a),c.return=e,e=c;break e}n(e,r);break}t(e,r),r=r.sibling}a.type===re?(c=ul(a.props.children,e.mode,c,a.key),sf(c,a),c.return=e,e=c):(c=ll(a.type,a.key,a.props,null,e.mode,c),sf(c,a),c.return=e,e=c)}return o(e);case E:e:{for(l=a.key;r!==null;){if(r.key===l){if(r.tag===4&&r.stateNode.containerInfo===a.containerInfo&&r.stateNode.implementation===a.implementation){n(e,r.sibling),c=i(r,a.children||[]),c.return=e,e=c;break e}n(e,r);break}t(e,r),r=r.sibling}c=pl(a,e.mode,c),c.return=e,e=c}return o(e);case ue:return a=Ed(a),_(e,r,a,c)}if(be(a))return h(e,r,a,c);if(_e(a)){if(typeof(l=_e(a))!=`function`)throw Error(s(150));return a=l.call(a),g(e,r,a,c)}if(typeof a.then==`function`)return _(e,r,of(a),c);if(a.$$typeof===ae)return _(e,r,Tu(e,a),c);cf(e,a)}return typeof a==`string`&&a!==``||typeof a==`number`||typeof a==`bigint`?(a=``+a,r!==null&&r.tag===6?(n(e,r.sibling),c=i(r,a),c.return=e,e=c):(n(e,r),c=dl(a,e.mode,c),c.return=e,e=c),o(e)):n(e,r)}return function(e,t,n,r){try{af=0;var i=_(e,t,n,r);return rf=null,i}catch(t){if(t===bd||t===Sd)throw t;var a=al(29,t,null,e.mode);return a.lanes=r,a.return=e,a}}}var uf=lf(!0),df=lf(!1),ff=!1;function pf(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function mf(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,callbacks:null})}function hf(e){return{lane:e,tag:0,payload:null,callback:null,next:null}}function gf(e,t,n){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,Y&2){var i=r.pending;return i===null?t.next=t:(t.next=i.next,i.next=t),r.pending=t,t=nl(e),tl(e,null,n),t}return Tc(e,r,t,n),nl(e)}function _f(e,t,n){if((t=t.updateQueue)!==null&&(t=t.shared,n&4194048)){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,bn(e,n)}}function vf(e,t){var n=e.updateQueue,r=e.alternate;if(r!==null&&(r=r.updateQueue,n===r)){var i=null,a=null;if((n=n.firstBaseUpdate)!==null){do{var o={lane:n.lane,tag:n.tag,payload:n.payload,callback:null,next:null};a===null?i=a=o:a=a.next=o,n=n.next}while(n!==null);a===null?i=a=t:a=a.next=t}else i=a=t;n={baseState:r.baseState,firstBaseUpdate:i,lastBaseUpdate:a,shared:r.shared,callbacks:r.callbacks},e.updateQueue=n}else(e=n.lastBaseUpdate)===null?n.firstBaseUpdate=t:e.next=t,n.lastBaseUpdate=t}var yf=!1;function bf(){if(yf){var e=dd;if(e!==null)throw e}}function xf(e,t,n,r){yf=!1;var i=e.updateQueue;ff=!1;var a=i.firstBaseUpdate,o=i.lastBaseUpdate,s=i.shared.pending;if(s!==null){i.shared.pending=null;var c=s,l=c.next;c.next=null,o===null?a=l:o.next=l,o=c;var u=e.alternate;u!==null&&(u=u.updateQueue,(s=u.lastBaseUpdate)!==o&&(s===null?u.firstBaseUpdate=l:s.next=l,u.lastBaseUpdate=c))}if(a!==null){var d=i.baseState;o=0,u=l=c=null,s=a;do{var f=s.lane&-536870913,p=f!==s.lane;if(p?(Z&f)===f:(r&f)===f){f!==0&&f===ud&&(yf=!0),u!==null&&(u=u.next={lane:0,tag:s.tag,payload:s.payload,callback:null,next:null});e:{var m=e,h=s;f=t;var g=n;switch(h.tag){case 1:if(typeof(m=h.payload)==`function`){d=m.call(g,d,f);break e}d=m;break e;case 3:m.flags=m.flags&-65537|128;case 0:if(m=h.payload,(f=typeof m==`function`?m.call(g,d,f):m)==null)break e;d=w({},d,f);break e;case 2:ff=!0}}(f=s.callback)!==null&&(e.flags|=64,p&&(e.flags|=8192),(p=i.callbacks)===null?i.callbacks=[f]:p.push(f))}else p={lane:f,tag:s.tag,payload:s.payload,callback:s.callback,next:null},u===null?(l=u=p,c=d):u=u.next=p,o|=f;if((s=s.next)===null){if((s=i.shared.pending)===null)break;p=s,s=p.next,p.next=null,i.lastBaseUpdate=p,i.shared.pending=null}}while(1);u===null&&(c=d),i.baseState=c,i.firstBaseUpdate=l,i.lastBaseUpdate=u,a===null&&(i.shared.lanes=0),n2|=o,e.lanes=o,e.memoizedState=d}}function Sf(e,t){if(typeof e!=`function`)throw Error(s(191,e));e.call(t)}function Cf(e,t){var n=e.callbacks;if(n!==null)for(e.callbacks=null,e=0;e<n.length;e++)Sf(n[e],t)}var wf=we(null),Tf=we(0);function Ef(e,t){e=e2,j(Tf,e),j(wf,t),e2=e|t.baseLanes}function ep(){j(Tf,e2),j(wf,wf.current)}function tp(){e2=Tf.current,Te(wf),Te(Tf)}var np=we(null),rp=null;function ip(e){var t=e.alternate;j(lp,lp.current&1),j(np,e),rp===null&&(t===null||wf.current!==null||t.memoizedState!==null)&&(rp=e)}function ap(e){j(lp,lp.current),j(np,e),rp===null&&(rp=e)}function op(e){e.tag===22?(j(lp,lp.current),j(np,e),rp===null&&(rp=e)):sp()}function sp(){j(lp,lp.current),j(np,np.current)}function cp(e){Te(np),rp===e&&(rp=null),Te(lp)}var lp=we(0);function up(e,t){j(np,np.current),j(lp,t)}function dp(e){Te(lp),Te(np),rp===e&&(rp=null)}function fp(e){for(var t=e;t!==null;){if(t.tag===13){var n=t.memoizedState;if(n!==null&&((n=n.dehydrated)===null||E8(n)||ex(n)))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!==`independent`){if(t.flags&128)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var pp=0,B=null,V=null,mp=null,hp=!1,gp=!1,_p=!1,vp=0,yp=0,bp=null,xp=0;function H(){throw Error(s(321))}function Sp(e,t){if(t===null)return!1;for(var n=0;n<t.length&&n<e.length;n++)if(!hs(e[n],t[n]))return!1;return!0}function Cp(e,t,n,r,i,a){return pp=a,B=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,k.H=e===null||e.memoizedState===null?fg:pg,_p=!1,a=n(r,i),_p=!1,gp&&(a=Tp(t,n,r,i)),wp(e),a}function wp(e){k.H=dg;var t=V!==null&&V.next!==null;if(pp=0,mp=V=B=null,hp=!1,yp=0,bp=null,t)throw Error(s(300));e===null||r_||(e=e.dependencies)!==null&&Su(e)&&(r_=!0)}function Tp(e,t,n,r){B=e;var i=0;do{if(gp&&(bp=null),yp=0,gp=!1,25<=i)throw Error(s(301));if(i+=1,mp=V=null,e.updateQueue!=null){var a=e.updateQueue;a.lastEffect=null,a.events=null,a.stores=null,a.memoCache!=null&&(a.memoCache.index=0)}k.H=mg,a=t(n,r)}while(gp);return a}function Ep(){var e=k.H,t=e.useState()[0];return t=typeof t.then==`function`?om(t):t,e=e.useState()[0],(V===null?null:V.memoizedState)!==e&&(B.flags|=1024),t}function em(){var e=vp!==0;return vp=0,e}function tm(e,t,n){t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~n}function nm(e){if(hp){for(e=e.memoizedState;e!==null;){var t=e.queue;t!==null&&(t.pending=null),e=e.next}hp=!1}pp=0,mp=V=B=null,gp=!1,yp=vp=0,bp=null}function rm(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return mp===null?B.memoizedState=mp=e:mp=mp.next=e,mp}function im(){if(V===null){var e=B.alternate;e=e===null?null:e.memoizedState}else e=V.next;var t=mp===null?B.memoizedState:mp.next;if(t!==null)mp=t,V=e;else{if(e===null)throw B.alternate===null?Error(s(467)):Error(s(310));V=e,e={memoizedState:V.memoizedState,baseState:V.baseState,baseQueue:V.baseQueue,queue:V.queue,next:null},mp===null?B.memoizedState=mp=e:mp=mp.next=e}return mp}function am(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function om(e){var t=yp;return yp+=1,bp===null&&(bp=[]),e=Td(bp,e,t),t=B,(mp===null?t.memoizedState:mp.next)===null&&(t=t.alternate,k.H=t===null||t.memoizedState===null?fg:pg),e}function sm(e){if(typeof e==`object`&&e){if(typeof e.then==`function`)return om(e);if(e.$$typeof===he)return;if(e.$$typeof===ae)return wu(e)}throw Error(s(438,String(e)))}function cm(e){var t=null,n=B.updateQueue;if(n!==null&&(t=n.memoCache),t==null){var r=B.alternate;r!==null&&(r=r.updateQueue)!==null&&(r=r.memoCache)!=null&&(t={data:r.data.map(function(e){return e.slice()}),index:0})}if(t??={data:[],index:0},n===null&&(n=am(),B.updateQueue=n),n.memoCache=t,(n=t.data[t.index])===void 0)for(n=t.data[t.index]=Array(e),r=0;r<e;r++)n[r]=pe;return t.index++,n}function lm(e,t){return typeof t==`function`?t(e):t}function um(e){return dm(im(),V,e)}function dm(e,t,n){var r=e.queue;if(r===null)throw Error(s(311));r.lastRenderedReducer=n;var i=e.baseQueue,a=r.pending;if(a!==null){if(i!==null){var o=i.next;i.next=a.next,a.next=o}t.baseQueue=i=a,r.pending=null}if(a=e.baseState,i===null)e.memoizedState=a;else{t=i.next;var c=o=null,l=null,u=t,d=!1;do{var f=u.lane&-536870913;if(f===u.lane?(pp&f)===f:(Z&f)===f){var p=u.revertLane;if(p===0)l!==null&&(l=l.next={lane:0,revertLane:0,gesture:null,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null}),f===ud&&(d=!0);else if((pp&p)===p){u=u.next,p===ud&&(d=!0);continue}else f={lane:0,revertLane:u.revertLane,gesture:null,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null},l===null?(c=l=f,o=a):l=l.next=f,B.lanes|=p,n2|=p;f=u.action,_p&&n(a,f),a=u.hasEagerState?u.eagerState:n(a,f)}else p={lane:f,revertLane:u.revertLane,gesture:u.gesture,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null},l===null?(c=l=p,o=a):l=l.next=p,B.lanes|=f,n2|=f;u=u.next}while(u!==null&&u!==t);if(l===null?o=a:l.next=c,!hs(a,e.memoizedState)&&(r_=!0,d&&(n=dd)!==null))throw n;e.memoizedState=a,e.baseState=o,e.baseQueue=l,r.lastRenderedState=a}return i===null&&(r.lanes=0),[e.memoizedState,r.dispatch]}function fm(e){var t=im(),n=t.queue;if(n===null)throw Error(s(311));n.lastRenderedReducer=e;var r=n.dispatch,i=n.pending,a=t.memoizedState;if(i!==null){n.pending=null;var o=i=i.next;do a=e(a,o.action),o=o.next;while(o!==i);hs(a,t.memoizedState)||(r_=!0),t.memoizedState=a,t.baseQueue===null&&(t.baseState=a),n.lastRenderedState=a}return[a,r]}function pm(e,t,n){var r=B,i=im(),a=R;if(a){if(n===void 0)throw Error(s(407));n=n()}else n=t();var o=!hs((V||i).memoizedState,n);if(o&&(i.memoizedState=n,r_=!0),i=i.queue,uh(gm.bind(null,r,i,e),[e]),e=i.getSnapshot!==t||o||mp!==null&&!!(mp.memoizedState.tag&1),ah(e?9:8,{destroy:void 0},hm.bind(null,r,i,n,t),null),e){if(r.flags|=2048,xy===null)throw Error(s(349));a||pp&127||mm(r,t,n)}return n}function mm(e,t,n){e.flags|=16384,e={getSnapshot:t,value:n},(t=B.updateQueue)===null?(t=am(),B.updateQueue=t,t.stores=[e]):(n=t.stores)===null?t.stores=[e]:n.push(e)}function hm(e,t,n,r){t.value=n,t.getSnapshot=r,_m(t)&&vm(e)}function gm(e,t,n){return n(function(){_m(t)&&vm(e)})}function _m(e){var t=e.getSnapshot;e=e.value;try{var n=t();return!hs(e,n)}catch{return!0}}function vm(e){var t=el(e,2);t!==null&&r4(t,e,2)}function ym(e){var t=rm();if(typeof e==`function`){var n=e;if(e=n(),_p){nn(!0);try{n()}finally{nn(!1)}}}return t.memoizedState=t.baseState=e,t.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:lm,lastRenderedState:e},t}function bm(e,t,n,r){return e.baseState=n,dm(e,V,typeof r==`function`?r:lm)}function xm(e,t,n,r,i){if(cg(e))throw Error(s(485));if((e=t.action)!==null){var a={payload:i,action:e,next:null,isTransition:!0,status:`pending`,value:null,reason:null,listeners:[],then:function(e){a.listeners.push(e)}};k.T===null?a.isTransition=!1:n(!0),r(a),(n=t.pending)===null?(a.next=t.pending=a,Sm(t,a)):(a.next=n.next,t.pending=n.next=a)}}function Sm(e,t){var n=t.action,r=t.payload,i=e.state;if(t.isTransition){var a=k.T,o={};o.types=a===null?null:a.types,k.T=o;try{var s=n(i,r),c=k.S;c!==null&&c(o,s),Cm(e,t,s)}catch(n){Tm(e,t,n)}finally{a!==null&&o.types!==null&&(a.types=o.types),k.T=a}}else try{a=n(i,r),Cm(e,t,a)}catch(n){Tm(e,t,n)}}function Cm(e,t,n){typeof n==`object`&&n&&typeof n.then==`function`?n.then(function(n){wm(e,t,n)},function(n){return Tm(e,t,n)}):wm(e,t,n)}function wm(e,t,n){t.status=`fulfilled`,t.value=n,Em(t),e.state=n,(t=e.pending)!==null&&((n=t.next)===t?e.pending=null:(n=n.next,t.next=n,Sm(e,n)))}function Tm(e,t,n){var r=e.pending;if(e.pending=null,r!==null){r=r.next;do t.status=`rejected`,t.reason=n,Em(t),t=t.next;while(t!==r)}e.action=null}function Em(e){e=e.listeners;for(var t=0;t<e.length;t++)(0,e[t])()}function eh(e,t){return t}function U(e,t){if(R){var n=xy.formState;if(n!==null){e:{var r=B;if(R){if(iu){t:{for(var i=iu,a=ou;i.nodeType!==8;)if(!a||(i=nx(i.nextSibling))===null){i=null;break t}a=i.data,i=a===`F!`||a===`F`?i:null}if(i){iu=nx(i.nextSibling),r=i.data===`F!`;break e}}cu(r)}r=!1}r&&(t=n[0])}}return n=rm(),n.memoizedState=n.baseState=t,r={pending:null,lanes:0,dispatch:null,lastRenderedReducer:eh,lastRenderedState:t},n.queue=r,n=ag.bind(null,B,r),r.dispatch=n,r=ym(!1),a=sg.bind(null,B,!1,r.queue),r=rm(),i={state:t,dispatch:null,action:e,pending:null},r.queue=i,n=xm.bind(null,B,i,a,n),i.dispatch=n,r.memoizedState=e,[t,n,!1]}function th(e){return nh(im(),V,e)}function nh(e,t,n){if(t=dm(e,t,eh)[0],e=um(lm)[0],typeof t==`object`&&t&&typeof t.then==`function`)try{var r=om(t)}catch(e){throw e===bd?Sd:e}else r=t;t=im();var i=t.queue,a=i.dispatch;return n!==t.memoizedState&&(B.flags|=2048,ah(9,{destroy:void 0},rh.bind(null,i,n),null)),[r,a,e]}function rh(e,t){e.action=t}function ih(e){var t=im(),n=V;if(n!==null)return nh(t,n,e);im(),t=t.memoizedState,n=im();var r=n.queue.dispatch;return n.memoizedState=e,[t,r,!1]}function ah(e,t,n,r){return e={tag:e,create:n,deps:r,inst:t,next:null},(t=B.updateQueue)===null&&(t=am(),B.updateQueue=t),(n=t.lastEffect)===null?t.lastEffect=e.next=e:(r=n.next,n.next=e,e.next=r,t.lastEffect=e),e}function oh(){return im().memoizedState}function sh(e,t,n,r){var i=rm();B.flags|=e,i.memoizedState=ah(1|t,{destroy:void 0},n,r===void 0?null:r)}function ch(e,t,n,r){var i=im();r=r===void 0?null:r;var a=i.memoizedState.inst;V!==null&&r!==null&&Sp(r,V.memoizedState.deps)?i.memoizedState=ah(t,a,n,r):(B.flags|=e,i.memoizedState=ah(1|t,a,n,r))}function lh(e,t){sh(8390656,8,e,t)}function uh(e,t){ch(2048,8,e,t)}function dh(e){B.flags|=4;var t=B.updateQueue;if(t===null)t=am(),B.updateQueue=t,t.events=[e];else{var n=t.events;n===null?t.events=[e]:n.push(e)}}function fh(e){var t=im().memoizedState;return dh({ref:t,nextImpl:e}),function(){if(Y&2)throw Error(s(440));return t.impl.apply(void 0,arguments)}}function ph(e,t){return ch(4,2,e,t)}function mh(e,t){return ch(4,4,e,t)}function hh(e,t){if(typeof t==`function`){e=e();var n=t(e);return function(){typeof n==`function`?n():t(null)}}if(t!=null)return e=e(),t.current=e,function(){t.current=null}}function gh(e,t,n){n=n==null?null:n.concat([e]),ch(4,4,hh.bind(null,t,e),n)}function _h(){}function vh(e,t){var n=im();t=t===void 0?null:t;var r=n.memoizedState;return t!==null&&Sp(t,r[1])?r[0]:(n.memoizedState=[e,t],e)}function yh(e,t){var n=im();t=t===void 0?null:t;var r=n.memoizedState;if(t!==null&&Sp(t,r[1]))return r[0];if(r=e(),_p){nn(!0);try{e()}finally{nn(!1)}}return n.memoizedState=[r,t],r}function bh(e,t,n){return n===void 0||pp&0x40000000&&!(Z&261930)?e.memoizedState=t:(e.memoizedState=n,e=t4(),B.lanes|=e,n2|=e,n)}function xh(e,t,n,r){return hs(n,t)?n:wf.current===null?!(pp&106)||pp&0x40000000&&!(Z&261930)?(r_=!0,e.memoizedState=n):(e=t4(),B.lanes|=e,n2|=e,t):(e=bh(e,n,r),hs(e,t)||(r_=!0),e)}function Sh(e,t,n,r,i){var a=A.p;A.p=a!==0&&8>a?a:8;var o=k.T,s={};s.types=o===null?null:o.types,k.T=s,sg(e,!1,t,n);try{var c=i(),l=k.S;l!==null&&l(s,c),typeof c==`object`&&c&&typeof c.then==`function`?og(e,t,md(c,r),e4(e)):og(e,t,r,e4(e))}catch(n){og(e,t,{then:function(){},status:`rejected`,reason:n},e4())}finally{A.p=a,o!==null&&s.types!==null&&(o.types=s.types),k.T=o}}function Ch(){}function wh(e,t,n,r){if(e.tag!==5)throw Error(s(476));Sh(e,Th(e).queue,t,xe,n===null?Ch:function(){return Eh(e),n(r)})}function Th(e){var t=e.memoizedState;if(t!==null)return t;t={memoizedState:xe,baseState:xe,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:lm,lastRenderedState:xe},next:null};var n={};return t.next={memoizedState:n,baseState:n,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:lm,lastRenderedState:n},next:null},e.memoizedState=t,(e=e.alternate)!==null&&(e.memoizedState=t),t}function Eh(e){var t=Th(e);t.next===null&&(t=e.alternate.memoizedState),og(e,t.next.queue,{},e4())}function eg(){return wu(_5)}function tg(){return im().memoizedState}function ng(){return im().memoizedState}function rg(e){for(var t=e.return;t!==null;){switch(t.tag){case 24:case 3:var n=e4();e=hf(n);var r=gf(t,e,n);r!==null&&(r4(r,t,n),_f(r,t,n)),t={cache:id()},e.payload=t;return}t=t.return}}function ig(e,t,n){var r=e4();n={lane:r,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null},cg(e)?lg(t,n):(n=Ec(e,t,n,r))!==null&&(r4(n,e,r),ug(n,t,r))}function ag(e,t,n){og(e,t,n,e4())}function og(e,t,n,r){var i={lane:r,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null};if(cg(e))lg(t,i);else{var a=e.alternate;if(e.lanes===0&&(a===null||a.lanes===0)&&(a=t.lastRenderedReducer)!==null)try{var o=t.lastRenderedState,s=a(o,n);if(i.hasEagerState=!0,i.eagerState=s,hs(s,o))return Tc(e,t,i,0),xy===null&&wc(),!1}catch{}if((n=Ec(e,t,i,r))!==null)return r4(n,e,r),ug(n,t,r),!0}return!1}function sg(e,t,n,r){if(r={lane:2,revertLane:t6(),gesture:null,action:r,hasEagerState:!1,eagerState:null,next:null},cg(e)){if(t)throw Error(s(479))}else(t=Ec(e,n,r,2))!==null&&r4(t,e,2)}function cg(e){var t=e.alternate;return e===B||t!==null&&t===B}function lg(e,t){gp=hp=!0;var n=e.pending;n===null?t.next=t:(t.next=n.next,n.next=t),e.pending=t}function ug(e,t,n){if(n&4194048){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,bn(e,n)}}var dg={readContext:wu,use:sm,useCallback:H,useContext:H,useEffect:H,useImperativeHandle:H,useLayoutEffect:H,useInsertionEffect:H,useMemo:H,useReducer:H,useRef:H,useState:H,useDebugValue:H,useDeferredValue:H,useTransition:H,useSyncExternalStore:H,useId:H,useHostTransitionStatus:H,useFormState:H,useActionState:H,useOptimistic:H,useMemoCache:H,useCacheRefresh:H,useEffectEvent:H},fg={readContext:wu,use:sm,useCallback:function(e,t){return rm().memoizedState=[e,t===void 0?null:t],e},useContext:wu,useEffect:lh,useImperativeHandle:function(e,t,n){n=n==null?null:n.concat([e]),sh(4194308,4,hh.bind(null,t,e),n)},useLayoutEffect:function(e,t){return sh(4194308,4,e,t)},useInsertionEffect:function(e,t){sh(4,2,e,t)},useMemo:function(e,t){var n=rm();t=t===void 0?null:t;var r=e();if(_p){nn(!0);try{e()}finally{nn(!1)}}return n.memoizedState=[r,t],r},useReducer:function(e,t,n){var r=rm();if(n!==void 0){var i=n(t);if(_p){nn(!0);try{n(t)}finally{nn(!1)}}}else i=t;return r.memoizedState=r.baseState=i,e={pending:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:i},r.queue=e,e=e.dispatch=ig.bind(null,B,e),[r.memoizedState,e]},useRef:function(e){var t=rm();return e={current:e},t.memoizedState=e},useState:function(e){e=ym(e);var t=e.queue,n=ag.bind(null,B,t);return t.dispatch=n,[e.memoizedState,n]},useDebugValue:_h,useDeferredValue:function(e,t){return bh(rm(),e,t)},useTransition:function(){var e=ym(!1);return e=Sh.bind(null,B,e.queue,!0,!1),rm().memoizedState=e,[!1,e]},useSyncExternalStore:function(e,t,n){var r=B,i=rm();if(R){if(n===void 0)throw Error(s(407));n=n()}else{if(n=t(),xy===null)throw Error(s(349));Z&127||mm(r,t,n)}i.memoizedState=n;var a={value:n,getSnapshot:t};return i.queue=a,lh(gm.bind(null,r,a,e),[e]),r.flags|=2048,ah(9,{destroy:void 0},hm.bind(null,r,a,n,t),null),n},useId:function(){var e=rm(),t=xy.identifierPrefix;if(R){var n=wl,r=Cl;n=(r&~(1<<32-rn(r)-1)).toString(32)+n,t=`_`+t+`R_`+n,n=vp++,0<n&&(t+=`H`+n.toString(32)),t+=`_`}else n=xp++,t=`_`+t+`r_`+n.toString(32)+`_`;return e.memoizedState=t},useHostTransitionStatus:eg,useFormState:U,useActionState:U,useOptimistic:function(e){var t=rm();t.memoizedState=t.baseState=e;var n={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return t.queue=n,t=sg.bind(null,B,!0,n),n.dispatch=t,[e,t]},useMemoCache:cm,useCacheRefresh:function(){return rm().memoizedState=rg.bind(null,B)},useEffectEvent:function(e){var t=rm(),n={impl:e};return t.memoizedState=n,function(){if(Y&2)throw Error(s(440));return n.impl.apply(void 0,arguments)}}},pg={readContext:wu,use:sm,useCallback:vh,useContext:wu,useEffect:uh,useImperativeHandle:gh,useInsertionEffect:ph,useLayoutEffect:mh,useMemo:yh,useReducer:um,useRef:oh,useState:function(){return um(lm)},useDebugValue:_h,useDeferredValue:function(e,t){return xh(im(),V.memoizedState,e,t)},useTransition:function(){var e=um(lm)[0],t=im().memoizedState;return[typeof e==`boolean`?e:om(e),t]},useSyncExternalStore:pm,useId:tg,useHostTransitionStatus:eg,useFormState:th,useActionState:th,useOptimistic:function(e,t){return bm(im(),V,e,t)},useMemoCache:cm,useCacheRefresh:ng,useEffectEvent:fh},mg={readContext:wu,use:sm,useCallback:vh,useContext:wu,useEffect:uh,useImperativeHandle:gh,useInsertionEffect:ph,useLayoutEffect:mh,useMemo:yh,useReducer:fm,useRef:oh,useState:function(){return fm(lm)},useDebugValue:_h,useDeferredValue:function(e,t){var n=im();return V===null?bh(n,e,t):xh(n,V.memoizedState,e,t)},useTransition:function(){var e=fm(lm)[0],t=im().memoizedState;return[typeof e==`boolean`?e:om(e),t]},useSyncExternalStore:pm,useId:tg,useHostTransitionStatus:eg,useFormState:ih,useActionState:ih,useOptimistic:function(e,t){var n=im();return V===null?(n.baseState=e,[e,n.queue.dispatch]):bm(n,V,e,t)},useMemoCache:cm,useCacheRefresh:ng,useEffectEvent:fh};function hg(e,t,n,r){t=e.memoizedState,n=n(r,t),n=n==null?t:w({},t,n),e.memoizedState=n,e.lanes===0&&(e.updateQueue.baseState=n)}var gg={enqueueSetState:function(e,t,n){e=e._reactInternals;var r=e4(),i=hf(r);i.payload=t,n!=null&&(i.callback=n),(t=gf(e,i,r))!==null&&(r4(t,e,r),_f(t,e,r))},enqueueReplaceState:function(e,t,n){e=e._reactInternals;var r=e4(),i=hf(r);i.tag=1,i.payload=t,n!=null&&(i.callback=n),(t=gf(e,i,r))!==null&&(r4(t,e,r),_f(t,e,r))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var n=e4(),r=hf(n);r.tag=2,t!=null&&(r.callback=t),(t=gf(e,r,n))!==null&&(r4(t,e,n),_f(t,e,n))}};function _g(e,t,n,r,i,a,o){return typeof(e=e.stateNode).shouldComponentUpdate==`function`?e.shouldComponentUpdate(r,a,o):t.prototype&&t.prototype.isPureReactComponent?!gs(n,r)||!gs(i,a):!0}function vg(e,t,n,r){e=t.state,typeof t.componentWillReceiveProps==`function`&&t.componentWillReceiveProps(n,r),typeof t.UNSAFE_componentWillReceiveProps==`function`&&t.UNSAFE_componentWillReceiveProps(n,r),t.state!==e&&gg.enqueueReplaceState(t,t.state,null)}function yg(e,t){var n=t;if(`ref`in t)for(var r in n={},t)r!==`ref`&&(n[r]=t[r]);if(e=e.defaultProps)for(var i in n===t&&(n=w({},n)),e)n[i]===void 0&&(n[i]=e[i]);return n}function bg(e){bc(e)}function xg(e){console.error(e)}function Sg(e){bc(e)}function Cg(e,t){try{(0,e.onUncaughtError)(t.value,{componentStack:t.stack})}catch(e){setTimeout(function(){throw e})}}function wg(e,t,n){try{(0,e.onCaughtError)(n.value,{componentStack:n.stack,errorBoundary:t.tag===1?t.stateNode:null})}catch(e){setTimeout(function(){throw e})}}function Tg(e,t,n){return n=hf(n),n.tag=3,n.payload={element:null},n.callback=function(){Cg(e,t)},n}function Eg(e){return e=hf(e),e.tag=3,e}function e_(e,t,n,r){var i=n.type.getDerivedStateFromError;if(typeof i==`function`){var a=r.value;e.payload=function(){return i(a)},e.callback=function(){wg(t,n,r)}}var o=n.stateNode;o!==null&&typeof o.componentDidCatch==`function`&&(e.callback=function(){wg(t,n,r),typeof i!=`function`&&(m2===null?m2=new Set([this]):m2.add(this));var e=r.stack;this.componentDidCatch(r.value,{componentStack:e===null?``:e})})}function t_(e,t,n,r,i){if(n.flags|=32768,typeof r==`object`&&r&&typeof r.then==`function`){if((t=n.alternate)!==null&&z(t,n,i,!0),(n=np.current)!==null){switch(n.tag){case 31:case 13:case 19:return rp===null?h4():n.alternate===null&&t2===0&&(t2=3),n.flags&=-257,n.flags|=65536,n.lanes=i,r===Cd?n.flags|=16384:((t=n.updateQueue)===null?n.updateQueue=new Set([r]):t.add(r),u3(e,r,i)),!1;case 22:return n.flags|=65536,r===Cd?n.flags|=16384:((t=n.updateQueue)===null?(t={transitions:null,markerInstances:null,retryQueue:new Set([r])},n.updateQueue=t):(n=t.retryQueue)===null?t.retryQueue=new Set([r]):n.add(r),u3(e,r,i)),!1}throw Error(s(435,n.tag))}return u3(e,r,i),h4(),!1}if(R)return(t=np.current)===null?(r!==su&&(t=Error(s(423),{cause:r}),mu(hl(t,n))),e=e.current.alternate,e.flags|=65536,i&=-i,e.lanes|=i,r=hl(r,n),i=Tg(e.stateNode,r,i),vf(e,i),t2!==4&&(t2=2)):(!(t.flags&65536)&&(t.flags|=256),t.flags|=65536,t.lanes=i,r!==su&&(e=Error(s(422),{cause:r}),mu(hl(e,n)))),!1;var a=Error(s(520),{cause:r});if(a=hl(a,n),s2===null?s2=[a]:s2.push(a),t2!==4&&(t2=2),t===null)return!0;r=hl(r,n),n=t;do{switch(n.tag){case 3:return n.flags|=65536,e=i&-i,n.lanes|=e,e=Tg(n.stateNode,r,e),vf(n,e),!1;case 1:if(t=n.type,a=n.stateNode,!(n.flags&128)&&(typeof t.getDerivedStateFromError==`function`||a!==null&&typeof a.componentDidCatch==`function`&&(m2===null||!m2.has(a))))return n.flags|=65536,i&=-i,n.lanes|=i,i=Eg(i),e_(i,e,n,r),vf(n,i),!1;break;case 22:if(n.memoizedState!==null)return n.flags|=65536,!1}n=n.return}while(n!==null);return!1}var n_=Error(s(461)),r_=!1;function i_(e,t,n,r){t.child=e===null?df(t,null,n,r):uf(t,e.child,n,r)}function a_(e,t,n,r,i){n=n.render;var a=t.ref;if(`ref`in r){var o={};for(var s in r)s!==`ref`&&(o[s]=r[s])}else o=r;return Cu(t),r=Cp(e,t,n,o,a,i),s=em(),e!==null&&!r_?(tm(e,t,i),o1(e,t,i)):(R&&s&&eu(t),t.flags|=1,i_(e,t,r,i),t.child)}function o_(e,t,n,r,i){if(e===null){var a=n.type;return typeof a==`function`&&!ol(a)&&a.defaultProps===void 0&&n.compare===null?(t.tag=15,t.type=a,s_(e,t,a,r,i)):(e=ll(n.type,null,r,t,t.mode,i),e.ref=t.ref,e.return=t,t.child=e)}if(a=e.child,!s1(e,i)){var o=a.memoizedProps;if(n=n.compare,n=n===null?gs:n,n(o,r)&&e.ref===t.ref)return o1(e,t,i)}return t.flags|=1,e=sl(a,r),e.ref=t.ref,e.return=t,t.child=e}function s_(e,t,n,r,i){if(e!==null){var a=e.memoizedProps;if(gs(a,r)&&e.ref===t.ref){if(r_=!1,t.pendingProps=r=a,s1(e,i))e.flags&131072&&(r_=!0);else return t.lanes=e.lanes,o1(e,t,i)}}return h_(e,t,n,r,i)}function c_(e,t,n,r){var i=r.children,a=e===null?null:e.memoizedState;if(e===null&&t.stateNode===null&&(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),r.mode===`hidden`){if(t.flags&128){if(a=a===null?n:a.baseLanes|n,e!==null){for(r=t.child=e.child,i=0;r!==null;)i=i|r.lanes|r.childLanes,r=r.sibling;r=i&~a}else r=0,t.child=null;return u_(e,t,a,n,r)}if(n&536870912)t.memoizedState={baseLanes:0,cachePool:null},e!==null&&vd(t,a===null?null:a.cachePool),a===null?ep():Ef(t,a),op(t);else return r=t.lanes=536870912,u_(e,t,a===null?n:a.baseLanes|n,n,r)}else a===null?(e!==null&&vd(t,null),ep(),sp()):(vd(t,a.cachePool),Ef(t,a),sp(),t.memoizedState=null);return i_(e,t,i,n),t.child}function l_(e,t){return e!==null&&e.tag===22||t.stateNode!==null||(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),t.sibling}function u_(e,t,n,r,i){var a=_d();return a=a===null?null:{parent:rd._currentValue,pool:a},t.memoizedState={baseLanes:n,cachePool:a},e!==null&&vd(t,null),ep(),op(t),e!==null&&z(e,t,r,!0),t.childLanes=i,null}function d_(e,t){return t=w_({mode:t.mode,children:t.children},e.mode),t.ref=e.ref,e.child=t,t.return=e,t}function f_(e,t,n){return uf(t,e.child,null,n),e=d_(t,t.pendingProps),e.flags|=2,cp(t),t.memoizedState=null,e}function p_(e,t,n){var r=t.pendingProps,i=!!(t.flags&128);if(t.flags&=-129,e===null){if(R){if(r.mode===`hidden`)return e=d_(t,r),t.lanes=536870912,e.memoizedState={baseLanes:0,cachePool:null},l_(null,e);if(ap(t),(e=iu)?(e=T8(e,ou),(e=e!==null&&e.data===`&`?e:null)!==null&&(t.memoizedState={dehydrated:e,treeContext:Sl===null?null:{id:Cl,overflow:wl},retryLane:536870912,hydrationErrors:null},n=fl(e),n.return=t,t.child=n,ru=t,iu=null)):e=null,e===null)throw cu(t);return t.lanes=536870912,null}return d_(t,r)}var a=e.memoizedState;if(a!==null){var o=a.dehydrated;if(ap(t),i){if(t.flags&256)t.flags&=-257,t=f_(e,t,n);else if(t.memoizedState!==null)t.child=e.child,t.flags|=128,t=null;else throw Error(s(558))}else if(r_||z(e,t,n,!1),i=(n&e.childLanes)!==0,r_||i){if(wf.current===null){if((r=xy)!==null&&(o=xn(r,n))!==0&&o!==a.retryLane)throw a.retryLane=o,el(e,o),r4(r,e,o),n_;h4()}t=f_(e,t,n)}else e=a.treeContext,iu=nx(o.nextSibling),ru=t,R=!0,au=null,ou=!1,e!==null&&nu(t,e),t=d_(t,r),t.flags|=0x8001000;return t}return e=sl(e.child,{mode:r.mode,children:r.children}),e.ref=t.ref,t.child=e,e.return=t,e}function m_(e,t){var n=t.ref;if(n===null)e!==null&&e.ref!==null&&(t.flags|=4194816);else{if(typeof n!=`function`&&typeof n!=`object`)throw Error(s(284));(e===null||e.ref!==n)&&(t.flags|=4194816)}}function h_(e,t,n,r,i){return Cu(t),n=Cp(e,t,n,r,void 0,i),r=em(),e!==null&&!r_?(tm(e,t,i),o1(e,t,i)):(R&&r&&eu(t),t.flags|=1,i_(e,t,n,i),t.child)}function g_(e,t,n,r,i,a){return Cu(t),t.updateQueue=null,n=Tp(t,r,n,i),wp(e),r=em(),e!==null&&!r_?(tm(e,t,a),o1(e,t,a)):(R&&r&&eu(t),t.flags|=1,i_(e,t,n,a),t.child)}function __(e,t,n,r,i){if(Cu(t),t.stateNode===null){var a=rl,o=n.contextType;typeof o==`object`&&o&&(a=wu(o)),a=new n(r,a),t.memoizedState=a.state!==null&&a.state!==void 0?a.state:null,a.updater=gg,t.stateNode=a,a._reactInternals=t,a=t.stateNode,a.props=r,a.state=t.memoizedState,a.refs={},pf(t),o=n.contextType,a.context=typeof o==`object`&&o?wu(o):rl,a.state=t.memoizedState,typeof(o=n.getDerivedStateFromProps)==`function`&&(hg(t,n,o,r),a.state=t.memoizedState),typeof n.getDerivedStateFromProps==`function`||typeof a.getSnapshotBeforeUpdate==`function`||typeof a.UNSAFE_componentWillMount!=`function`&&typeof a.componentWillMount!=`function`||(o=a.state,typeof a.componentWillMount==`function`&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount==`function`&&a.UNSAFE_componentWillMount(),o!==a.state&&gg.enqueueReplaceState(a,a.state,null),xf(t,r,a,i),bf(),a.state=t.memoizedState),typeof a.componentDidMount==`function`&&(t.flags|=4194308),r=!0}else if(e===null){a=t.stateNode;var s=t.memoizedProps,c=yg(n,s);a.props=c;var l=a.context,u=n.contextType;o=rl,typeof u==`object`&&u&&(o=wu(u));var d=n.getDerivedStateFromProps;u=typeof d==`function`||typeof a.getSnapshotBeforeUpdate==`function`,s=t.pendingProps!==s,u||typeof a.UNSAFE_componentWillReceiveProps!=`function`&&typeof a.componentWillReceiveProps!=`function`||(s||l!==o)&&vg(t,a,r,o),ff=!1;var f=t.memoizedState;a.state=f,xf(t,r,a,i),bf(),l=t.memoizedState,s||f!==l||ff?(typeof d==`function`&&(hg(t,n,d,r),l=t.memoizedState),(c=ff||_g(t,n,c,r,f,l,o))?(u||typeof a.UNSAFE_componentWillMount!=`function`&&typeof a.componentWillMount!=`function`||(typeof a.componentWillMount==`function`&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount==`function`&&a.UNSAFE_componentWillMount()),typeof a.componentDidMount==`function`&&(t.flags|=4194308)):(typeof a.componentDidMount==`function`&&(t.flags|=4194308),t.memoizedProps=r,t.memoizedState=l),a.props=r,a.state=l,a.context=o,r=c):(typeof a.componentDidMount==`function`&&(t.flags|=4194308),r=!1)}else{a=t.stateNode,mf(e,t),o=t.memoizedProps,u=yg(n,o),a.props=u,d=t.pendingProps,f=a.context,l=n.contextType,c=rl,typeof l==`object`&&l&&(c=wu(l)),s=n.getDerivedStateFromProps,(l=typeof s==`function`||typeof a.getSnapshotBeforeUpdate==`function`)||typeof a.UNSAFE_componentWillReceiveProps!=`function`&&typeof a.componentWillReceiveProps!=`function`||(o!==d||f!==c)&&vg(t,a,r,c),ff=!1,f=t.memoizedState,a.state=f,xf(t,r,a,i),bf();var p=t.memoizedState;o!==d||f!==p||ff||e!==null&&e.dependencies!==null&&Su(e.dependencies)?(typeof s==`function`&&(hg(t,n,s,r),p=t.memoizedState),(u=ff||_g(t,n,u,r,f,p,c)||e!==null&&e.dependencies!==null&&Su(e.dependencies))?(l||typeof a.UNSAFE_componentWillUpdate!=`function`&&typeof a.componentWillUpdate!=`function`||(typeof a.componentWillUpdate==`function`&&a.componentWillUpdate(r,p,c),typeof a.UNSAFE_componentWillUpdate==`function`&&a.UNSAFE_componentWillUpdate(r,p,c)),typeof a.componentDidUpdate==`function`&&(t.flags|=4),typeof a.getSnapshotBeforeUpdate==`function`&&(t.flags|=1024)):(typeof a.componentDidUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof a.getSnapshotBeforeUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),t.memoizedProps=r,t.memoizedState=p),a.props=r,a.state=p,a.context=c,r=u):(typeof a.componentDidUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof a.getSnapshotBeforeUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),r=!1)}return a=r,m_(e,t),r=!!(t.flags&128),a||r?(a=t.stateNode,n=r&&typeof n.getDerivedStateFromError!=`function`?null:a.render(),t.flags|=1,e!==null&&r?(t.child=uf(t,e.child,null,i),t.child=uf(t,null,n,i)):i_(e,t,n,i),t.memoizedState=a.state,e=t.child):e=o1(e,t,i),e}function v_(e,t,n,r){return fu(),t.flags|=256,i_(e,t,n,r),t.child}var y_={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function b_(e){return{baseLanes:e,cachePool:yd()}}function x_(e,t,n){return e=e===null?0:e.childLanes&~n,t&&(e|=a2),e}function S_(e,t,n){var r=t.pendingProps,i=!1,a=!!(t.flags&128),o;if((o=a)||(o=e!==null&&e.memoizedState===null?!1:!!(lp.current&2)),o&&(i=!0,t.flags&=-129),o=!!(t.flags&32),t.flags&=-33,e===null){if(R){if(i?ip(t):sp(),(e=iu)?(e=T8(e,ou),(e=e!==null&&e.data!==`&`?e:null)!==null&&(t.memoizedState={dehydrated:e,treeContext:Sl===null?null:{id:Cl,overflow:wl},retryLane:536870912,hydrationErrors:null},n=fl(e),n.return=t,t.child=n,ru=t,iu=null)):e=null,e===null)throw cu(t);return t.lanes=ex(e)?32:536870912,null}return a=r.children,r=r.fallback,i?(sp(),i=t.mode,a=w_({mode:`hidden`,children:a},i),r=ul(r,i,n,null),a.return=t,r.return=t,a.sibling=r,t.child=a,r=t.child,r.memoizedState=b_(n),r.childLanes=x_(e,o,n),t.memoizedState=y_,l_(null,r)):(ip(t),C_(t,a))}var s=e.memoizedState;if(s!==null){var c=s.dehydrated;if(c!==null)return E_(e,t,a,o,r,c,s,n)}return i?(sp(),i=r.fallback,a=t.mode,s=e.child,c=s.sibling,r=sl(s,{mode:`hidden`,children:r.children}),r.subtreeFlags=s.subtreeFlags&0x47f00000,c===null?(i=ul(i,a,n,null),i.flags|=2):i=sl(c,i),i.return=t,r.return=t,r.sibling=i,t.child=r,l_(null,r),r=t.child,(i=e.child.memoizedState)===null?i=b_(n):((a=i.cachePool)===null?a=yd():(s=rd._currentValue,a=a.parent===s?a:{parent:s,pool:s}),i={baseLanes:i.baseLanes|n,cachePool:a}),r.memoizedState=i,r.childLanes=x_(e,o,n),t.memoizedState=y_,l_(e.child,r)):(ip(t),n=e.child,e=n.sibling,n=sl(n,{mode:`visible`,children:r.children}),n.return=t,n.sibling=null,e!==null&&((o=t.deletions)===null?(t.deletions=[e],t.flags|=16):o.push(e)),t.child=n,t.memoizedState=null,n)}function C_(e,t){return t=w_({mode:`visible`,children:t},e.mode),t.return=e,e.child=t}function w_(e,t){return e=al(22,e,null,t),e.lanes=0,e}function T_(e,t,n){return uf(t,e.child,null,n),e=C_(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function E_(e,t,n,r,i,a,o,c){if(n)return t.flags&256?(ip(t),t.flags&=-257,T_(e,t,c)):t.memoizedState===null?(sp(),a=i.fallback,o=t.mode,i=w_({mode:`visible`,children:i.children},o),a=ul(a,o,c,null),a.flags|=2,i.return=t,a.return=t,i.sibling=a,t.child=i,uf(t,e.child,null,c),i=t.child,i.memoizedState=b_(c),i.childLanes=x_(e,r,c),t.memoizedState=y_,l_(null,i)):(sp(),t.child=e.child,t.flags|=128,null);if(ip(t),ex(a)){if(r=a.nextSibling&&a.nextSibling.dataset)var l=r.dgst;return(r=l)!==``&&(i=Error(s(419)),i.stack=``,i.digest=r,mu({value:i,source:null,stack:null})),T_(e,t,c)}if(r_||z(e,t,c,!1),r=(c&e.childLanes)!==0,r_||r){if(wf.current!==null)return T_(e,t,c);if((r=xy)!==null&&(i=xn(r,c))!==0&&i!==o.retryLane)throw o.retryLane=i,el(e,i),r4(r,e,i),n_;return E8(a)||h4(),T_(e,t,c)}return E8(a)?(t.flags|=192,t.child=e.child,null):(e=o.treeContext,iu=nx(a.nextSibling),ru=t,R=!0,au=null,ou=!1,e!==null&&nu(t,e),t=C_(t,i.children),t.flags|=0x8001000,t)}function e1(e,t,n){e.lanes|=t;var r=e.alternate;r!==null&&(r.lanes|=t),bu(e.return,t,n)}function t1(e){for(var t=null;e!==null;){var n=e.alternate;n!==null&&fp(n)===null&&(t=e),e=e.sibling}return t}function n1(e,t,n,r,i,a){var o=e.memoizedState;o===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:r,tail:n,tailMode:i,treeForkCount:a}:(o.isBackwards=t,o.rendering=null,o.renderingStartTime=0,o.last=r,o.tail=n,o.tailMode=i,o.treeForkCount=a)}function r1(e){var t=e.child;for(e.child=null;t!==null;){var n=t.sibling;t.sibling=e.child,e.child=t,t=n}}function i1(e,t,n){var r=t.pendingProps,i=r.revealOrder,a=r.tail;r=r.children;var o=lp.current;if(t.flags&128)return up(t,o),null;var s=!!(o&2);if(s?(o=o&1|2,t.flags|=128):o&=1,up(t,o),i===`backwards`&&e!==null?(r1(e),i_(e,t,r,n),r1(e)):i_(e,t,r,n),r=R?yl:0,!s&&e!==null&&e.flags&128)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&e1(e,n,t);else if(e.tag===19)e1(e,n,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}switch(i){case`backwards`:(n=t1(t.child))===null?(i=t.child,t.child=null):(i=n.sibling,n.sibling=null,r1(t)),n1(t,!0,i,null,a,r);break;case`unstable_legacy-backwards`:for(n=null,i=t.child,t.child=null;i!==null;){if((e=i.alternate)!==null&&fp(e)===null){t.child=i;break}e=i.sibling,i.sibling=n,n=i,i=e}n1(t,!0,n,null,a,r);break;case`together`:n1(t,!1,null,null,void 0,r);break;case`independent`:t.memoizedState=null;break;default:(n=t1(t.child))===null?(i=t.child,t.child=null):(i=n.sibling,n.sibling=null),n1(t,!1,i,n,a,r)}return t.child}function a1(e,t,n){var r=t.pendingProps;return vu(t,t.type,r.value),i_(e,t,r.children,n),t.child}function o1(e,t,n){if(e!==null&&(t.dependencies=e.dependencies),n2|=t.lanes,(n&t.childLanes)===0){if(e!==null){if(z(e,t,n,!1),(n&t.childLanes)===0)return null}else return null}if(e!==null&&t.child!==e.child)throw Error(s(153));if(t.child!==null){for(e=t.child,n=sl(e,e.pendingProps),t.child=n,n.return=t;e.sibling!==null;)e=e.sibling,n=n.sibling=sl(e,e.pendingProps),n.return=t;n.sibling=null}return t.child}function s1(e,t){return(e.lanes&t)!==0||!!((e=e.dependencies)!==null&&Su(e))}function c1(e,t,n){switch(t.tag){case 3:rt(t,t.stateNode.containerInfo),vu(t,rd,e.memoizedState.cache),fu();break;case 27:case 5:it(t);break;case 4:rt(t,t.stateNode.containerInfo);break;case 10:vu(t,t.type,t.memoizedProps.value);break;case 31:if(t.memoizedState!==null)return t.flags|=128,ap(t),null;break;case 13:var r=t.memoizedState;if(r!==null){if(r.dehydrated!==null)return ip(t),t.flags|=128,null;r=z(e,t,n,!1);var i=t.child.childLanes;return r||(n&i)!==0?S_(e,t,n):(ip(t),(e=o1(e,t,n))===null?null:e.sibling)}ip(t);break;case 19:if(t.flags&128)return i1(e,t,n);if(i=!!(e.flags&128),r=(n&t.childLanes)!==0,r||=(z(e,t,n,!1),(n&t.childLanes)!==0),i){if(r)return i1(e,t,n);t.flags|=128}if((i=t.memoizedState)!==null&&(i.rendering=null,i.tail=null,i.lastEffect=null),up(t,lp.current),r)break;return null;case 22:return t.lanes=0,c_(e,t,n,t.pendingProps);case 24:vu(t,rd,e.memoizedState.cache)}return o1(e,t,n)}function l1(e,t,n){if(e!==null){if(e.memoizedProps!==t.pendingProps)r_=!0;else{if(!s1(e,n)&&!(t.flags&128))return r_=!1,c1(e,t,n);r_=!!(e.flags&131072)}}else r_=!1,R&&t.flags&1048576&&El(t,yl,t.index);switch(t.lanes=0,t.tag){case 16:e:{var r=t.pendingProps;if(e=Ed(t.elementType),t.type=e,typeof e==`function`)ol(e)?(r=yg(e,r),t.tag=1,t=__(null,t,e,r,n)):(t.tag=0,t=h_(null,t,e,r,n));else{if(e!=null){var i=e.$$typeof;if(i===oe){t.tag=11,t=a_(null,t,e,r,n);break e}if(i===le){t.tag=14,t=o_(null,t,e,r,n);break e}if(i===ae){t.tag=10,t.type=e,t=a1(null,t,n);break e}}throw t=ye(e)||e,Error(s(306,t,``))}}return t;case 0:return h_(e,t,t.type,t.pendingProps,n);case 1:return r=t.type,i=yg(r,t.pendingProps),__(e,t,r,i,n);case 3:e:{if(rt(t,t.stateNode.containerInfo),e===null)throw Error(s(387));r=t.pendingProps;var a=t.memoizedState;i=a.element,mf(e,t),xf(t,r,null,n);var o=t.memoizedState;if(r=o.cache,vu(t,rd,r),r!==a.cache&&xu(t,[rd],n,!0),bf(),r=o.element,a.isDehydrated){if(a={element:r,isDehydrated:!1,cache:o.cache},t.updateQueue.baseState=a,t.memoizedState=a,t.flags&256){t=v_(e,t,r,n);break e}if(r!==i){i=hl(Error(s(424)),t),mu(i),t=v_(e,t,r,n);break e}for(e=(e=t.stateNode.containerInfo).nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e,iu=nx(e.firstChild),ru=t,R=!0,au=null,ou=!0,n=df(t,null,r,n),t.child=n;n;)n.flags=n.flags&-3|0x8001000,n=n.sibling}else{if(fu(),r===i){t=o1(e,t,n);break e}i_(e,t,r,n)}t=t.child}return t;case 26:return m_(e,t),e===null?(n=gx(t.type,null,t.pendingProps,null))?t.memoizedState=n:R||(t.stateNode=ob(t.type,t.pendingProps,tt.current,t)):t.memoizedState=gx(t.type,e.memoizedProps,t.pendingProps,e.memoizedState),null;case 27:return it(t),e===null&&R&&(r=t.stateNode=sx(t.type,t.pendingProps,tt.current),ru=t,ou=!0,i=iu,hb(t.type)?(rx=i,iu=nx(r.firstChild)):iu=i),i_(e,t,t.pendingProps.children,n),m_(e,t),e===null&&(t.flags|=4194304),t.child;case 5:return e===null&&R&&((i=r=iu)&&((r=C8(r,t.type,t.pendingProps,ou))===null?i=!1:(t.stateNode=r,ru=t,iu=nx(r.firstChild),ou=!1,i=!0)),i||cu(t)),it(t),i=t.type,a=t.pendingProps,o=e===null?null:e.memoizedProps,r=a.children,sb(i,a)?r=null:o!==null&&sb(i,o)&&(t.flags|=32),t.memoizedState!==null&&(i=Cp(e,t,Ep,null,null,n),_5._currentValue=i),m_(e,t),i_(e,t,r,n),t.child;case 6:return e===null&&R&&((e=n=iu)&&((n=w8(n,t.pendingProps,ou))===null?e=!1:(t.stateNode=n,ru=t,iu=null,e=!0)),e||cu(t)),null;case 13:return S_(e,t,n);case 4:return rt(t,t.stateNode.containerInfo),r=t.pendingProps,e===null?t.child=uf(t,null,r,n):i_(e,t,r,n),t.child;case 11:return a_(e,t,t.type,t.pendingProps,n);case 7:return r=t.pendingProps,m_(e,t),i_(e,t,r,n),t.child;case 8:case 12:return i_(e,t,t.pendingProps.children,n),t.child;case 10:return a1(e,t,n);case 9:return i=t.type._context,r=t.pendingProps.children,Cu(t),i=wu(i),r=r(i),t.flags|=1,i_(e,t,r,n),t.child;case 14:return o_(e,t,t.type,t.pendingProps,n);case 15:return s_(e,t,t.type,t.pendingProps,n);case 19:return i1(e,t,n);case 31:return p_(e,t,n);case 22:return c_(e,t,n,t.pendingProps);case 24:return Cu(t),r=wu(rd),e===null?((i=_d())===null&&(i=xy,a=id(),i.pooledCache=a,a.refCount++,a!==null&&(i.pooledCacheLanes|=n),i=a),t.memoizedState={parent:r,cache:i},pf(t),vu(t,rd,i)):((e.lanes&n)!==0&&(mf(e,t),xf(t,null,null,n),bf()),i=e.memoizedState,a=t.memoizedState,i.parent===r?(r=a.cache,vu(t,rd,r),r!==i.cache&&xu(t,[rd],n,!0)):(i={parent:r,cache:r},t.memoizedState=i,t.lanes===0&&(t.memoizedState=t.updateQueue.baseState=i),vu(t,rd,r))),i_(e,t,t.pendingProps.children,n),t.child;case 30:return t.stateNode===null&&(t.stateNode={autoName:null,paired:null,clones:null,ref:null}),(r=t.pendingProps).name!=null&&r.name!==`auto`?t.flags|=e===null?18882560:18874368:R&&eu(t),e!==null&&e.memoizedProps.name!==r.name?t.flags|=4194816:m_(e,t),i_(e,t,r.children,n),t.child;case 29:throw t.pendingProps}throw Error(s(156,t.tag))}function u1(e){e.flags|=4}function d1(e,t,n,r,i){var a;if((a=!!(e.mode&32))&&(a=n===null?i5(t,r):i5(t,r)&&(r.src!==n.src||r.srcSet!==n.srcSet)),a){if(e.flags|=16777216,(i&335544128)===i){if(e.stateNode.complete)e.flags|=8192;else if(f4())e.flags|=8192;else throw ef=Cd,xd}}else e.flags&=-16777217}function f1(e,t){if(t.type!==`stylesheet`||t.state.loading&4)e.flags&=-16777217;else if(e.flags|=16777216,!a5(t)){if(f4())e.flags|=8192;else throw ef=Cd,xd}}function p1(e,t){t!==null&&(e.flags|=4),e.flags&16384&&(t=e.tag===22?536870912:hn(),e.lanes|=t,o2|=t)}function m1(e,t){if(!R)switch(e.tailMode){case`visible`:break;case`collapsed`:for(var n=e.tail,r=null;n!==null;)n.alternate!==null&&(r=n),n=n.sibling;r===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null;break;default:for(t=e.tail,n=null;t!==null;)t.alternate!==null&&(n=t),t=t.sibling;n===null?e.tail=null:n.sibling=null}}function W(e){var t=e.alternate!==null&&e.alternate.child===e.child,n=0,r=0;if(t)for(var i=e.child;i!==null;)n|=i.lanes|i.childLanes,r|=i.subtreeFlags&0x47f00000,r|=i.flags&0x47f00000,i.return=e,i=i.sibling;else for(i=e.child;i!==null;)n|=i.lanes|i.childLanes,r|=i.subtreeFlags,r|=i.flags,i.return=e,i=i.sibling;return e.subtreeFlags|=r,e.childLanes=n,t}function h1(e,t,n){var r=t.pendingProps;switch(tu(t),t.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:case 1:return W(t),null;case 3:return n=t.stateNode,r=null,e!==null&&(r=e.memoizedState.cache),t.memoizedState.cache!==r&&(t.flags|=2048),yu(rd),M(),n.pendingContext&&(n.context=n.pendingContext,n.pendingContext=null),(e===null||e.child===null)&&(du(t)?u1(t):e===null||e.memoizedState.isDehydrated&&!(t.flags&256)||(t.flags|=1024,pu())),W(t),null;case 26:var i=t.type,a=t.memoizedState;return e===null?(u1(t),a===null?(W(t),d1(t,i,null,r,n)):(W(t),f1(t,a))):a?a===e.memoizedState?(W(t),t.flags&=-16777217):(u1(t),W(t),f1(t,a)):((e=e.memoizedProps)!==r&&u1(t),W(t),d1(t,i,e,r,n)),null;case 27:if(at(t),n=tt.current,i=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==r&&u1(t);else{if(!r){if(t.stateNode===null)throw Error(s(166));return W(t),t.subtreeFlags&=-33554433,null}e=Ee.current,du(t)?lu(t,e):(e=sx(i,r,n),t.stateNode=e,u1(t))}return W(t),t.subtreeFlags&=-33554433,null;case 5:if(at(t),i=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==r&&u1(t);else{if(!r){if(t.stateNode===null)throw Error(s(166));return W(t),t.subtreeFlags&=-33554433,null}if(a=Ee.current,du(t))lu(t,a);else{var o=rb(tt.current);switch(a){case 1:a=o.createElementNS(`http://www.w3.org/2000/svg`,i);break;case 2:a=o.createElementNS(`http://www.w3.org/1998/Math/MathML`,i);break;default:switch(i){case`svg`:a=o.createElementNS(`http://www.w3.org/2000/svg`,i);break;case`math`:a=o.createElementNS(`http://www.w3.org/1998/Math/MathML`,i);break;case`script`:a=o.createElement(`div`),a.innerHTML=`<script><\/script>`,a=a.removeChild(a.firstChild);break;case`select`:a=typeof r.is==`string`?o.createElement(`select`,{is:r.is}):o.createElement(`select`),r.multiple?a.multiple=!0:r.size&&(a.size=r.size);break;default:a=typeof r.is==`string`?o.createElement(i,{is:r.is}):o.createElement(i)}}a[er]=t,a[tr]=r;e:for(o=t.child;o!==null;){if(o.tag===5||o.tag===6)a.appendChild(o.stateNode);else if(o.tag!==4&&o.tag!==27&&o.child!==null){o.child.return=o,o=o.child;continue}if(o===t)break;for(;o.sibling===null;){if(o.return===null||o.return===t)break e;o=o.return}o.sibling.return=o.return,o=o.sibling}switch(t.stateNode=a,C6(a,i,r),i){case`button`:case`input`:case`select`:case`textarea`:r=!!r.autoFocus;break;case`img`:r=!0;break;default:r=!1}r&&u1(t)}}return W(t),t.subtreeFlags&=-33554433,d1(t,t.type,e===null?null:e.memoizedProps,t.pendingProps,n),null;case 6:if(e&&t.stateNode!=null)e.memoizedProps!==r&&u1(t);else{if(typeof r!=`string`&&t.stateNode===null)throw Error(s(166));if(e=tt.current,du(t)){if(e=t.stateNode,n=t.memoizedProps,r=null,(i=ru)!==null)switch(i.tag){case 27:case 5:r=i.memoizedProps}e[er]=t,(e=!!(e.nodeValue===n||r!==null&&!0===r.suppressHydrationWarning||b6(e.nodeValue,n)))||cu(t,!0)}else e=rb(e).createTextNode(r),e[er]=t,t.stateNode=e}return W(t),null;case 31:if(n=t.memoizedState,e===null||e.memoizedState!==null){if(r=du(t),n!==null){if(e===null){if(!r)throw Error(s(318));if(e=t.memoizedState,!(e=e===null?null:e.dehydrated))throw Error(s(557));e[er]=t}else fu(),!(t.flags&128)&&(t.memoizedState=null),t.flags|=4;W(t),e=!1}else n=pu(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=n),e=!0;if(!e)return t.flags&256?(cp(t),t):(cp(t),null);if(t.flags&128)throw Error(s(558))}return W(t),null;case 13:if(r=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(i=du(t),r!==null&&r.dehydrated!==null){if(e===null){if(!i)throw Error(s(318));if(i=t.memoizedState,!(i=i===null?null:i.dehydrated))throw Error(s(317));i[er]=t}else fu(),!(t.flags&128)&&(t.memoizedState=null),t.flags|=4;W(t),i=!1}else i=pu(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=i),i=!0;if(!i)return t.flags&256?(cp(t),t):(cp(t),null)}return cp(t),t.flags&128?(t.lanes=n,t):(n=r!==null,e=e!==null&&e.memoizedState!==null,n&&(r=t.child,i=null,r.alternate!==null&&r.alternate.memoizedState!==null&&r.alternate.memoizedState.cachePool!==null&&(i=r.alternate.memoizedState.cachePool.pool),a=null,r.memoizedState!==null&&r.memoizedState.cachePool!==null&&(a=r.memoizedState.cachePool.pool),a!==i&&(r.flags|=2048)),n!==e&&n&&(t.child.flags|=8192),p1(t,t.updateQueue),W(t),null);case 4:return M(),e===null&&u6(t.stateNode.containerInfo),t.flags|=67108864,W(t),null;case 10:return yu(t.type),W(t),null;case 19:if(dp(t),(r=t.memoizedState)===null)return W(t),null;if(i=!!(t.flags&128),(a=r.rendering)===null){if(i)m1(r,!1);else{if(t2!==0||e!==null&&e.flags&128)for(e=t.child;e!==null;){if((a=fp(e))!==null){for(t.flags|=128,m1(r,!1),e=a.updateQueue,t.updateQueue=e,p1(t,e),t.subtreeFlags=0,e=n,n=t.child;n!==null;)cl(n,e),n=n.sibling;return up(t,lp.current&1|2),R&&Tl(t,r.treeForkCount),t.child}e=e.sibling}r.tail!==null&&vt()>f2&&(t.flags|=128,i=!0,m1(r,!1),t.lanes=4194304)}}else{if(!i){if((e=fp(a))!==null){if(t.flags|=128,i=!0,e=e.updateQueue,t.updateQueue=e,p1(t,e),m1(r,!0),r.tail===null&&r.tailMode!==`collapsed`&&r.tailMode!==`visible`&&!a.alternate&&!R)return W(t),null}else 2*vt()-r.renderingStartTime>f2&&n!==536870912&&(t.flags|=128,i=!0,m1(r,!1),t.lanes=4194304)}r.isBackwards?(a.sibling=t.child,t.child=a):((e=r.last)===null?t.child=a:e.sibling=a,r.last=a)}if(r.tail!==null){e=r.tail;e:{for(n=e;n!==null;){if(n.alternate!==null){n=!1;break e}n=n.sibling}n=!0}return r.rendering=e,r.tail=e.sibling,r.renderingStartTime=vt(),e.sibling=null,a=lp.current,a=i?a&1|2:a&1,r.tailMode===`visible`||r.tailMode===`collapsed`||!n||R?up(t,a):(n=a,j(np,t),j(lp,n),rp===null&&(rp=t)),R&&Tl(t,r.treeForkCount),e}return W(t),null;case 22:case 23:return cp(t),tp(),r=t.memoizedState!==null,e===null?r&&(t.flags|=8192):e.memoizedState!==null!==r&&(t.flags|=8192),r?n&536870912&&!(t.flags&128)&&(W(t),t.subtreeFlags&6&&(t.flags|=8192)):W(t),(n=t.updateQueue)!==null&&p1(t,n.retryQueue),n=null,e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),r=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(r=t.memoizedState.cachePool.pool),r!==n&&(t.flags|=2048),e!==null&&Te(gd),null;case 24:return n=null,e!==null&&(n=e.memoizedState.cache),t.memoizedState.cache!==n&&(t.flags|=2048),yu(rd),W(t),null;case 25:return null;case 30:return t.flags|=33554432,W(t),null}throw Error(s(156,t.tag))}function g1(e,t){switch(tu(t),t.tag){case 1:return(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 3:return yu(rd),M(),(e=t.flags)&65536&&!(e&128)?(t.flags=e&-65537|128,t):null;case 26:case 27:case 5:return at(t),null;case 31:if(t.memoizedState!==null){if(cp(t),t.alternate===null)throw Error(s(340));fu()}return(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 13:if(cp(t),(e=t.memoizedState)!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(s(340));fu()}return(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 19:return dp(t),(e=t.flags)&65536?(t.flags=e&-65537|128,(e=t.memoizedState)!==null&&(e.rendering=null,e.tail=null),t.flags|=4,t):null;case 4:return M(),null;case 10:return yu(t.type),null;case 22:case 23:return cp(t),tp(),e!==null&&Te(gd),(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 24:return yu(rd),null;default:return null}}function _1(e,t){switch(tu(t),t.tag){case 3:yu(rd),M();break;case 26:case 27:case 5:at(t);break;case 4:M();break;case 31:t.memoizedState!==null&&cp(t);break;case 13:cp(t);break;case 19:dp(t);break;case 10:yu(t.type);break;case 22:case 23:cp(t),tp(),e!==null&&Te(gd);break;case 24:yu(rd)}}function v1(e,t){try{var n=t.updateQueue,r=n===null?null:n.lastEffect;if(r!==null){var i=r.next;n=i;do{if((n.tag&e)===e){r=void 0;var a=n.create,o=n.inst;r=a(),o.destroy=r}n=n.next}while(n!==i)}}catch(e){l3(t,t.return,e)}}function y1(e,t,n){try{var r=t.updateQueue,i=r===null?null:r.lastEffect;if(i!==null){var a=i.next;r=a;do{if((r.tag&e)===e){var o=r.inst,s=o.destroy;if(s!==void 0){o.destroy=void 0,i=t;var c=n,l=s;try{l()}catch(e){l3(i,c,e)}}}r=r.next}while(r!==a)}}catch(e){l3(t,t.return,e)}}function b1(e){var t=e.updateQueue;if(t!==null){var n=e.stateNode;try{Cf(t,n)}catch(t){l3(e,e.return,t)}}}function x1(e,t,n){n.props=yg(e.type,e.memoizedProps),n.state=e.memoizedState;try{n.componentWillUnmount()}catch(n){l3(e,t,n)}}function S1(e,t){try{var n=e.ref;if(n!==null){switch(e.tag){case 26:case 27:case 5:var r=e.stateNode;break;case 30:var i=e.stateNode,a=_c(e.memoizedProps,i);(i.ref===null||i.ref.name!==a)&&(i.ref=e8(a)),r=i.ref;break;case 7:if(e.stateNode===null){var o=new t8(e);m(e.child,!1,v8,o,void 0,void 0),e.stateNode=o}r=e.stateNode;break;default:r=e.stateNode}typeof n==`function`?e.refCleanup=n(r):n.current=r}}catch(n){l3(e,t,n)}}function C1(e,t){var n=e.ref,r=e.refCleanup;if(n!==null){if(typeof r==`function`)try{r()}catch(n){l3(e,t,n)}finally{e.refCleanup=null,(e=e.alternate)!=null&&(e.refCleanup=null)}else if(typeof n==`function`)try{n(null)}catch(n){l3(e,t,n)}else n.current=null}}function w1(e,t){if((e.tag===5||e.tag===27||e.tag===6)&&e.alternate===null&&t!==null)for(var n=0;n<t.length;n++)b8(e.stateNode,t[n])}function T1(e){for(var t=e.return;t!==null&&(t0(t)&&b8(e.stateNode,t.stateNode),!e0(t));)t=t.return}function E1(e){for(var t=e.return;t!==null&&(t0(t)&&x8(e.stateNode,t.stateNode),!e0(t));)t=t.return}function e0(e){return e.tag===5||e.tag===3||e.tag===27}function t0(e){return e&&e.tag===7&&e.stateNode!==null}function n0(e){var t=e.type,n=e.memoizedProps,r=e.stateNode;try{switch(t){case`button`:case`input`:case`select`:case`textarea`:n.autoFocus&&r.focus();break;case`img`:n.src?r.src=n.src:n.srcSet&&(r.srcset=n.srcSet)}}catch(t){l3(e,e.return,t)}}function r0(e,t,n){try{var r=e.stateNode;T6(r,e.type,n,t),r[tr]=t}catch(t){l3(e,e.return,t)}}function i0(e){return e.tag===5||e.tag===3||e.tag===26||e.tag===27&&hb(e.type)||e.tag===4}function a0(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||i0(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.tag===27&&hb(e.type)||e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function o0(e,t,n,r){var i=e.tag;if(i===5||i===6)i=e.stateNode,t?(n.nodeType===9?n.body:n.nodeName===`HTML`?n.ownerDocument.body:n).insertBefore(i,t):((t=n.nodeType===9?n.body:n.nodeName===`HTML`?n.ownerDocument.body:n).appendChild(i),(n=n._reactRootContainer)!=null||t.onclick!==null||(t.onclick=xi)),w1(e,r),P=!0;else if(i!==4&&(i===27&&(w1(e,r),r=null,hb(e.type)&&(n=e.stateNode,t=null)),(e=e.child)!==null))for(o0(e,t,n,r),e=e.sibling;e!==null;)o0(e,t,n,r),e=e.sibling}function s0(e,t,n,r){var i=e.tag;if(i===5||i===6)i=e.stateNode,t?n.insertBefore(i,t):n.appendChild(i),w1(e,r),P=!0;else if(i!==4&&(i===27&&(w1(e,r),r=null,hb(e.type)&&(n=e.stateNode)),(e=e.child)!==null))for(s0(e,t,n,r),e=e.sibling;e!==null;)s0(e,t,n,r),e=e.sibling}function c0(e){var t=e.stateNode,n=e.memoizedProps;try{for(var r=e.type,i=t.attributes;i.length;)t.removeAttributeNode(i[0]);C6(t,r,n),t[er]=e,t[tr]=n}catch(t){l3(e,e.return,t)}}var l0=!1,u0=null;function d0(e){(e.tag===30||e.subtreeFlags&33554432)&&(l0=!0)}var f0=null;function p0(){var e=f0;return f0=null,e}var m0=0;function h0(e,t,n,r,i){return m0=0,g0(e.child,t,n,r,i)}function g0(e,t,n,r,i){for(var a=!1;e!==null;){if(e.tag===5){var o=e.stateNode;if(r!==null){var s=xb(o);r.push(s),s.view&&(a=!0)}else a||xb(o).view&&(a=!0);l0=!0,vb(o,m0===0?t:t+`_`+m0,n),m0++}else e.tag===22&&e.memoizedState!==null||e.tag===30&&i||g0(e.child,t,n,r,i)&&(a=!0);e=e.sibling}return a}function _0(e,t){for(;e!==null;)e.tag===5?yb(e.stateNode,e.memoizedProps):e.tag===22&&e.memoizedState!==null||e.tag===30&&t||_0(e.child,t),e=e.sibling}function v0(e){if(e.subtreeFlags&18874368)for(e=e.child;e!==null;){if((e.tag!==22||e.memoizedState===null)&&(v0(e),e.tag===30&&e.flags&18874368&&e.stateNode.paired)){var t=e.memoizedProps;if(t.name==null||t.name===`auto`)throw Error(s(544));var n=t.name;(t=yc(t.default,t.share))!==`none`&&(h0(e,n,t,null,!1)||_0(e.child,!1))}e=e.sibling}}function y0(e,t){if(e.tag===30){var n=e.stateNode,r=e.memoizedProps,i=_c(r,n),a=yc(r.default,n.paired?r.share:r.enter);a===`none`?v0(e):h0(e,i,a,null,!1)?(v0(e),n.paired||t||n4(e,r.onEnter)):_0(e.child,!1)}else if(e.subtreeFlags&33554432)for(e=e.child;e!==null;)y0(e,t),e=e.sibling;else v0(e)}function b0(e){if(u0!==null&&u0.size!==0){var t=u0;if(e.subtreeFlags&18874368)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&e.flags&18874368){var n=e.memoizedProps,r=n.name;if(r!=null&&r!==`auto`){var i=t.get(r);if(i!==void 0){var a=yc(n.default,n.share);if(a!==`none`&&(h0(e,r,a,null,!1)?(a=e.stateNode,i.paired=a,a.paired=i,n4(e,n.onShare)):_0(e.child,!1)),t.delete(r),t.size===0)break}}}b0(e)}e=e.sibling}}}function x0(e){if(e.tag===30){var t=e.memoizedProps,n=_c(t,e.stateNode),r=u0===null?void 0:u0.get(n),i=yc(t.default,r===void 0?t.exit:t.share);i!==`none`&&(h0(e,n,i,null,!1)?r===void 0?n4(e,t.onExit):(i=e.stateNode,r.paired=i,i.paired=r,u0.delete(n),n4(e,t.onShare)):_0(e.child,!1)),u0!==null&&b0(e)}else if(e.subtreeFlags&33554432)for(e=e.child;e!==null;)x0(e),e=e.sibling;else u0!==null&&b0(e)}function S0(e){for(e=e.child;e!==null;){if(e.tag===30){var t=e.memoizedProps,n=_c(t,e.stateNode);t=yc(t.default,t.update),e.flags&=-5,t!==`none`&&h0(e,n,t,e.memoizedState=[],!1)}else e.subtreeFlags&33554432&&S0(e);e=e.sibling}}function C0(e){if(e.subtreeFlags&18874368)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&e.flags&18874368){var t=e.stateNode;t.paired!==null&&(t.paired=null,_0(e.child,!1))}C0(e)}e=e.sibling}}function w0(e){if(e.tag===30)e.stateNode.paired=null,_0(e.child,!1),C0(e);else if(e.subtreeFlags&33554432)for(e=e.child;e!==null;)w0(e),e=e.sibling;else C0(e)}function T0(e){for(e=e.child;e!==null;)e.tag===30?_0(e.child,!1):e.subtreeFlags&33554432&&T0(e),e=e.sibling}function E0(e,t,n,r,i,a,o){for(var s=!1;t!==null;){if(t.tag===5){var c=t.stateNode;if(a!==null&&m0<a.length){var l=a[m0],u=xb(c);(l.view||u.view)&&(s=!0);var d;if(d=!(e.flags&4)){if(u.clip)d=!0;else{d=l.rect;var f=u.rect;d=d.y!==f.y||d.x!==f.x||d.height!==f.height||d.width!==f.width}}d&&(e.flags|=4),u.abs?u=!l.abs:(l=l.rect,u=u.rect,u=l.height!==u.height||l.width!==u.width),u&&(e.flags|=32)}else e.flags|=32;e.flags&4&&vb(c,m0===0?n:n+`_`+m0,i),s&&e.flags&4||(f0===null&&(f0=[]),f0.push(c,m0===0?r:r+`_`+m0,t.memoizedProps)),m0++}else(t.tag!==22||t.memoizedState===null)&&(t.tag===30&&o?e.flags|=t.flags&32:E0(e,t.child,n,r,i,a,o)&&(s=!0));t=t.sibling}return s}function G(e,t){for(e=e.child;e!==null;){if(e.tag===30){var n=e.memoizedProps,r=e.stateNode,i=_c(n,r),a=yc(n.default,n.update);if(t){r=r.clones;var o=r===null?null:r.map(Sb)}else o=e.memoizedState,e.memoizedState=null;r=e;var s=e.child;m0=0,i=E0(r,s,i,i,a,o,!1),e.flags&4&&i&&(t||n4(e,n.onUpdate))}else e.subtreeFlags&33554432&&G(e,t);e=e.sibling}}var K=!1,q=!1,ev=!1,tv=!1,nv=typeof WeakSet==`function`?WeakSet:Set,J=null,rv=!1,iv=!1,av=!1,ov=!1;function sv(e,t,n){if(e=e.containerInfo,tb=T5,e=xs(e),Ss(e)){if(`selectionStart`in e)var r={start:e.selectionStart,end:e.selectionEnd};else e:{r=(r=e.ownerDocument)&&r.defaultView||window;var i=r.getSelection&&r.getSelection();if(i&&i.rangeCount!==0){r=i.anchorNode;var a=i.anchorOffset,o=i.focusNode;i=i.focusOffset;try{r.nodeType,o.nodeType}catch{r=null;break e}var s=0,c=-1,l=-1,u=0,d=0,f=e,p=null;t:for(;;){for(var m;f!==r||a!==0&&f.nodeType!==3||(c=s+a),f!==o||i!==0&&f.nodeType!==3||(l=s+i),f.nodeType===3&&(s+=f.nodeValue.length),(m=f.firstChild)!==null;)p=f,f=m;for(;;){if(f===e)break t;if(p===r&&++u===a&&(c=s),p===o&&++d===i&&(l=s),(m=f.nextSibling)!==null)break;f=p,p=f.parentNode}f=m}r=c===-1||l===-1?null:{start:c,end:l}}else r=null}r||={start:0,end:0}}else r=null;for(nb={focusedElem:e,selectionRange:r},T5=!1,n=(n&335544064)===n,J=t,t=n?9270:1024;J!==null;){if(e=J,n&&(r=e.deletions)!==null)for(a=0;a<r.length;a++)n&&x0(r[a]);if(e.alternate===null&&e.flags&2)n&&d0(e),cv(n);else{if(e.tag===22){if(r=e.alternate,e.memoizedState!==null){r!==null&&r.memoizedState===null&&n&&x0(r),cv(n);continue}if(r!==null&&r.memoizedState!==null){n&&d0(e),cv(n);continue}}r=e.child,(e.subtreeFlags&t)!==0&&r!==null?(r.return=e,J=r):(n&&S0(e),cv(n))}}u0=null}function cv(e){for(;J!==null;){var t=J,n=e,r=t.alternate,i=t.flags;switch(t.tag){case 0:case 11:case 15:break;case 1:if(i&1024&&r!==null){n=void 0,i=r.memoizedProps,r=r.memoizedState;var a=t.stateNode;try{var o=yg(t.type,i);n=a.getSnapshotBeforeUpdate(o,r),a.__reactInternalSnapshotBeforeUpdate=n}catch(e){l3(t,t.return,e)}}break;case 3:if(i&1024){if(r=t.stateNode.containerInfo,(n=r.nodeType)===9)S8(r);else if(n===1)switch(r.nodeName){case`HEAD`:case`HTML`:case`BODY`:S8(r);break;default:r.textContent=``}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;case 30:n&&r!==null&&(n=_c(r.memoizedProps,r.stateNode),i=t.memoizedProps,(i=yc(i.default,i.update))!==`none`&&h0(r,n,i,r.memoizedState=[],!0));break;default:if(i&1024)throw Error(s(163))}if((r=t.sibling)!==null){r.return=t.return,J=r;break}J=t.return}}function lv(e,t,n){var r=n.flags;switch(n.tag){case 0:case 11:case 15:ny(e,n),r&4&&v1(5,n);break;case 1:if(ny(e,n),r&4){if(e=n.stateNode,t===null)try{e.componentDidMount()}catch(e){l3(n,n.return,e)}else{var i=yg(n.type,t.memoizedProps);t=t.memoizedState;try{e.componentDidUpdate(i,t,e.__reactInternalSnapshotBeforeUpdate)}catch(e){l3(n,n.return,e)}}}r&64&&b1(n),r&512&&S1(n,n.return);break;case 3:if(ny(e,n),r&64&&(e=n.updateQueue)!==null){if(t=null,n.child!==null)switch(n.child.tag){case 27:case 5:case 1:t=n.child.stateNode}try{Cf(e,t)}catch(e){l3(n,n.return,e)}}break;case 27:t===null&&r&4&&c0(n);case 26:case 5:ny(e,n),t===null&&r&4&&n0(n),r&512&&S1(n,n.return);break;case 12:ny(e,n);break;case 31:ny(e,n),r&4&&vv(e,n);break;case 13:ny(e,n),r&4&&yv(e,n),r&64&&(e=n.memoizedState)!==null&&(e=e.dehydrated)!==null&&(n=p3.bind(null,n),tx(e,n));break;case 22:if(!(r=n.memoizedState!==null||K)){var a=t!==null&&t.memoizedState!==null||q;t=K,i=q,K=r,(q=a)&&!i?(r=2,n.subtreeFlags&8772&&(r|=1),iy(e,n,r)):ny(e,n),K=t,q=i}break;case 30:ny(e,n),r&512&&S1(n,n.return);break;case 7:r&512&&S1(n,n.return);default:ny(e,n)}}function uv(e,t){for(e=e.child;e!==null;)dv(e,t),e=e.sibling}function dv(e,t){switch(e.tag){case 5:case 26:try{var n=e.stateNode;if(t){var r=n.style;typeof r.setProperty==`function`?r.setProperty(`display`,`none`,`important`):r.display=`none`}else{var i=e.stateNode,a=e.memoizedProps.style,o=a!=null&&a.hasOwnProperty(`display`)?a.display:null;i.style.display=o==null||typeof o==`boolean`?``:(``+o).trim()}}catch(t){l3(e,e.return,t)}fv(e,t);break;case 6:try{e.stateNode.nodeValue=t?``:e.memoizedProps,P=!0}catch(t){l3(e,e.return,t)}break;case 18:try{var s=e.stateNode;t?_b(s,!0):_b(e.stateNode,!1)}catch(t){l3(e,e.return,t)}break;case 22:case 23:e.memoizedState===null&&uv(e,t);break;default:uv(e,t)}}function fv(e,t){if(e.subtreeFlags&67108864)for(e=e.child;e!==null;){e:{var n=e,r=t;switch(n.tag){case 4:dv(n,r);break e;case 22:n.memoizedState===null&&fv(n,r);break e;default:fv(n,r)}}e=e.sibling}}function pv(e){var t=e.alternate;t!==null&&(e.alternate=null,pv(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode)!==null&&lr(t),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}var mv=null,hv=!1;function gv(e,t,n){for(n=n.child;n!==null;)_v(e,t,n),n=n.sibling}function _v(e,t,n){if(tn&&typeof tn.onCommitFiberUnmount==`function`)try{tn.onCommitFiberUnmount(en,n)}catch{}switch(n.tag){case 26:q||C1(n,t),gv(e,t,n),n.memoizedState?n.memoizedState.count--:n.stateNode&&!q&&(n=n.stateNode).parentNode.removeChild(n);break;case 27:q||C1(n,t),E1(n);var r=mv,i=hv;hb(n.type)&&(mv=n.stateNode,hv=!1),gv(e,t,n),cx(n.stateNode,n.type,n.memoizedProps),mv=r,hv=i;break;case 5:q||C1(n,t),E1(n);case 6:if(n.tag===6&&E1(n),r=mv,i=hv,mv=null,gv(e,t,n),mv=r,hv=i,mv!==null){if(hv)try{(mv.nodeType===9?mv.body:mv.nodeName===`HTML`?mv.ownerDocument.body:mv).removeChild(n.stateNode),P=!0}catch(e){l3(n,t,e)}else try{mv.removeChild(n.stateNode),P=!0}catch(e){l3(n,t,e)}}break;case 18:mv!==null&&(hv?(e=mv,gb(e.nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e,n.stateNode),w7(e)):gb(mv,n.stateNode));break;case 4:r=mv,i=hv,mv=n.stateNode.containerInfo,hv=!0,gv(e,t,n),mv=r,hv=i;break;case 0:case 11:case 14:case 15:y1(2,n,t),q||y1(4,n,t),gv(e,t,n);break;case 1:q||(C1(n,t),typeof(r=n.stateNode).componentWillUnmount==`function`&&x1(n,t,r)),gv(e,t,n);break;case 21:gv(e,t,n);break;case 22:q=(r=q)||n.memoizedState!==null,gv(e,t,n),q=r;break;case 30:C1(n,t),gv(e,t,n);break;case 7:q||C1(n,t),gv(e,t,n);break;default:gv(e,t,n)}}function vv(e,t){if(t.memoizedState===null&&(e=t.alternate)!==null&&(e=e.memoizedState)!==null){e=e.dehydrated;try{w7(e)}catch(e){l3(t,t.return,e)}}}function yv(e,t){if(t.memoizedState===null&&(e=t.alternate)!==null&&(e=e.memoizedState)!==null&&(e=e.dehydrated)!==null)try{w7(e)}catch(e){l3(t,t.return,e)}}function bv(e){switch(e.tag){case 31:case 13:case 19:var t=e.stateNode;return t===null&&(t=e.stateNode=new nv),t;case 22:return e=e.stateNode,(t=e._retryCache)===null&&(t=e._retryCache=new nv),t;default:throw Error(s(435,e.tag))}}function xv(e,t){var n=bv(e);t.forEach(function(t){if(!n.has(t)){n.add(t);var r=m3.bind(null,e,t);t.then(r,r)}})}function Sv(e,t,n){var r=t.deletions;if(r!==null)for(var i=0;i<r.length;i++){var a=r[i],o=e,c=t,l=c;e:for(;l!==null;){switch(l.tag){case 27:if(hb(l.type)){mv=l.stateNode,hv=!1;break e}break;case 5:mv=l.stateNode,hv=!1;break e;case 3:case 4:mv=l.stateNode.containerInfo,hv=!0;break e}l=l.return}if(mv===null)throw Error(s(160));_v(o,c,a),mv=null,hv=!1,(o=a.alternate)!==null&&(o.return=null),a.return=null}if(t.subtreeFlags&13886)for(t=t.child;t!==null;)wv(t,e,n),t=t.sibling}var Cv=null;function wv(e,t,n){var r=e.alternate,i=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:if(i&4&&(r=e.updateQueue,(r=r===null?null:r.events)!==null))for(var a=0;a<r.length;a++){var o=r[a];o.ref.impl=o.nextImpl}Sv(t,e,n),Tv(e),i&4&&(y1(3,e,e.return),v1(3,e),y1(5,e,e.return));break;case 1:Sv(t,e,n),Tv(e),i&512&&(q||r===null||C1(r,r.return)),i&64&&K&&(e=e.updateQueue)!==null&&(t=e.callbacks)!==null&&(n=e.shared.hiddenCallbacks,e.shared.hiddenCallbacks=n===null?t:n.concat(t));break;case 26:if(a=Cv,Sv(t,e,n),Tv(e),i&512&&(q||r===null||C1(r,r.return)),i&4){if(i=r===null?null:r.memoizedState,n=e.memoizedState,r===null){if(n===null){if(e.stateNode===null){if(K)e.stateNode=ob(e.type,e.memoizedProps,t.containerInfo,e);else{e:{t=e.type,n=e.memoizedProps,i=a.ownerDocument||a;t:switch(t){case`title`:(!(r=i.getElementsByTagName(`title`)[0])||r[sr]||r[er]||r.namespaceURI===`http://www.w3.org/2000/svg`||r.hasAttribute(`itemprop`))&&(r=i.createElement(t),i.head.insertBefore(r,i.querySelector(`head > title`))),C6(r,t,n),r[er]=e,N(r),t=r;break e;case`link`:if(a=t5(`link`,`href`,i).get(t+(n.href||``))){for(o=0;o<a.length;o++)if((r=a[o]).getAttribute(`href`)===(n.href==null||n.href===``?null:n.href)&&r.getAttribute(`rel`)===(n.rel==null?null:n.rel)&&r.getAttribute(`title`)===(n.title==null?null:n.title)&&r.getAttribute(`crossorigin`)===(n.crossOrigin==null?null:n.crossOrigin)){a.splice(o,1);break t}}r=i.createElement(t),C6(r,t,n),i.head.appendChild(r);break;case`meta`:if(a=t5(`meta`,`content`,i).get(t+(n.content||``))){for(o=0;o<a.length;o++)if((r=a[o]).getAttribute(`content`)===(n.content==null?null:``+n.content)&&r.getAttribute(`name`)===(n.name==null?null:n.name)&&r.getAttribute(`property`)===(n.property==null?null:n.property)&&r.getAttribute(`http-equiv`)===(n.httpEquiv==null?null:n.httpEquiv)&&r.getAttribute(`charset`)===(n.charSet==null?null:n.charSet)){a.splice(o,1);break t}}r=i.createElement(t),C6(r,t,n),i.head.appendChild(r);break;default:throw Error(s(468,t))}r[er]=e,N(r),t=r}e.stateNode=t}}else K||n5(a,e.type,e.stateNode)}else e.stateNode=Cx(a,n,e.memoizedProps)}else i===n?n===null&&e.stateNode!==null&&r0(e,e.memoizedProps,r.memoizedProps):(i===null?(t=r.stateNode)===null||q||t.parentNode.removeChild(t):i.count--,n===null?K||n5(a,e.type,e.stateNode):Cx(a,n,e.memoizedProps))}break;case 27:Sv(t,e,n),Tv(e),i&512&&(q||r===null||C1(r,r.return)),r!==null&&i&4&&r0(e,e.memoizedProps,r.memoizedProps);break;case 5:if(a=ev,ev=!1,Sv(t,e,n),ev=a,Tv(e),i&512&&(q||r===null||C1(r,r.return)),e.flags&32){t=e.stateNode;try{pi(t,``),P=!0}catch(t){l3(e,e.return,t)}}i&4&&e.stateNode!=null&&(t=e.memoizedProps,r0(e,t,r===null?t:r.memoizedProps)),i&1024&&(tv=!0);break;case 6:if(Sv(t,e,n),Tv(e),i&4){if(e.stateNode===null)throw Error(s(162));t=e.memoizedProps,n=e.stateNode;try{n.nodeValue=t,P=!0}catch(t){l3(e,e.return,t)}}break;case 3:if(P=!1,e5=null,a=Cv,Cv=fx(t.containerInfo),Sv(t,e,n),Cv=a,Tv(e),i&4&&r!==null&&r.memoizedState.isDehydrated)try{w7(t.containerInfo)}catch(t){l3(e,e.return,t)}tv&&(tv=!1,Ev(e)),P=!1;break;case 4:i=ev,ev=K,r=Cr(),a=Cv,Cv=fx(e.stateNode.containerInfo),Sv(t,e,n),Tv(e),Cv=a,P&&iv&&(av=!0),P=r,ev=i;break;case 12:Sv(t,e,n),Tv(e);break;case 31:Sv(t,e,n),Tv(e),i&4&&(t=e.updateQueue)!==null&&(e.updateQueue=null,xv(e,t));break;case 13:Sv(t,e,n),Tv(e),e.child.flags&8192&&e.memoizedState!==null!=(r!==null&&r.memoizedState!==null)&&(u2=vt()),i&4&&(t=e.updateQueue)!==null&&(e.updateQueue=null,xv(e,t));break;case 22:a=e.memoizedState!==null,o=r!==null&&r.memoizedState!==null;var c=K,l=q,u=ev;K=c||a,ev=u||a,q=l||o,Sv(t,e,n),q=l,ev=u,K=c,Tv(e),i&8192&&(t=e.stateNode,t._visibility=a?t._visibility&-2:t._visibility|1,!a||r===null||o||K||q||(t=o||q,n=K,r=q,K=a||K,q=t,ry(e,2),K=n,q=r),!a&&ev||uv(e,a)),i&4&&(t=e.updateQueue)!==null&&(n=t.retryQueue)!==null&&(t.retryQueue=null,xv(e,n));break;case 19:Sv(t,e,n),Tv(e),i&4&&(t=e.updateQueue)!==null&&(e.updateQueue=null,xv(e,t));break;case 30:i&512&&(q||r===null||C1(r,r.return)),i=Cr(),a=iv,o=(n&335544064)===n,c=e.memoizedProps,iv=o&&yc(c.default,c.update)!==`none`,Sv(t,e,n),Tv(e),o&&r!==null&&P&&(e.flags|=4),iv=a,P=i;break;case 21:break;case 7:i&512&&(q||r===null||C1(r,r.return)),r&&r.stateNode!==null&&(r.stateNode._fragmentFiber=e);default:Sv(t,e,n),Tv(e)}}function Tv(e){var t=e.flags;if(t&2){try{for(var n,r=e.return;r!==null;){if(i0(r)){n=r;break}r=r.return}r=null;for(var i=e.return;i!==null;){if(t0(i)){var a=i.stateNode;r===null?r=[a]:r.push(a)}if(e0(i))break;i=i.return}var o=r;if(n==null)throw Error(s(160));switch(n.tag){case 27:var c=n.stateNode;s0(e,a0(e),c,o);break;case 5:var l=n.stateNode;n.flags&32&&(pi(l,``),n.flags&=-33),s0(e,a0(e),l,o);break;case 3:case 4:var u=n.stateNode.containerInfo;o0(e,a0(e),u,o);break;default:throw Error(s(161))}}catch(t){l3(e,e.return,t)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function Ev(e){if(e.subtreeFlags&1024)for(e=e.child;e!==null;){var t=e;Ev(t),t.tag===5&&t.flags&1024&&(t=t.stateNode,T5=!0,t.reset(),T5=!1),e=e.sibling}}function ey(e,t){if(t.subtreeFlags&9270)for(t=t.child;t!==null;)ty(t,e),t=t.sibling;else G(t,!1)}function ty(e,t){var n=e.alternate;if(n===null)y0(e,!1);else switch(e.tag){case 3:if(ov=rv=!1,p0(),ey(t,e),!rv&&!av){if((e=f0)!==null)for(var r=0;r<e.length;r+=3){n=e[r];var i=e[r+1];yb(n,e[r+2]),(n=n.ownerDocument.documentElement)!==null&&n.animate({opacity:[0,0],pointerEvents:[`none`,`none`]},{duration:0,fill:`forwards`,pseudoElement:`::view-transition-group(`+i+`)`})}e=t.containerInfo,(e=e.nodeType===9?e.documentElement:e.ownerDocument.documentElement)!==null&&e.style.viewTransitionName===``&&(e.style.viewTransitionName=`none`,e.animate({opacity:[0,0],pointerEvents:[`none`,`none`]},{duration:0,fill:`forwards`,pseudoElement:`::view-transition-group(root)`}),e.animate({width:[0,0],height:[0,0]},{duration:0,fill:`forwards`,pseudoElement:`::view-transition`})),ov=!0}f0=null;break;case 5:ey(t,e);break;case 4:r=rv,rv=!1,ey(t,e),rv&&(av=!0),rv=r;break;case 22:e.memoizedState===null&&(n.memoizedState===null?ey(t,e):y0(e,!1));break;case 30:r=rv,i=p0(),rv=!1,ey(t,e),rv&&(e.flags|=4);var a=e.memoizedProps,o=e.stateNode;t=_c(a,o),o=_c(n.memoizedProps,o);var s=yc(a.default,a.update);s===`none`?t=!1:(a=n.memoizedState,n.memoizedState=null,n=e.child,m0=0,t=E0(e,n,t,o,s,a,!0),m0!==(a===null?0:a.length)&&(e.flags|=32)),e.flags&4&&t?(n4(e,e.memoizedProps.onUpdate),f0=i):i!==null&&(i.push.apply(i,f0),f0=i),rv=e.flags&32?!0:r;break;default:ey(t,e)}}function ny(e,t){if(t.subtreeFlags&8772)for(t=t.child;t!==null;)lv(e,t.alternate,t),t=t.sibling}function ry(e,t){for(e=e.child;e!==null;){var n=e,r=t;switch(n.tag){case 0:case 11:case 14:case 15:y1(4,n,n.return),ry(n,r);break;case 1:C1(n,n.return);var i=n.stateNode;typeof i.componentWillUnmount==`function`&&x1(n,n.return,i),ry(n,r);break;case 27:r&2&&cx(n.stateNode,n.type,n.memoizedProps);case 5:C1(n,n.return),n.tag!==5&&n.tag!==27||E1(n),ry(n,r);break;case 6:E1(n);break;case 26:C1(n,n.return),i=n.stateNode,n.memoizedState!==null||i===null||q||i.parentNode.removeChild(i),ry(n,r);break;case 22:n.memoizedState===null&&ry(n,r);break;case 30:C1(n,n.return),ry(n,r);break;case 7:C1(n,n.return);default:ry(n,r)}e=e.sibling}}function iy(e,t,n){for(n=t.subtreeFlags&8772?n:n&-2,t=t.child;t!==null;){var r=t.alternate,i=e,a=t,o=a.flags,s=!!(n&1);switch(a.tag){case 0:case 11:case 15:iy(i,a,n),v1(4,a);break;case 1:if(iy(i,a,n),r=a,typeof(i=r.stateNode).componentDidMount==`function`)try{i.componentDidMount()}catch(e){l3(r,r.return,e)}if(r=a,(i=r.updateQueue)!==null){var c=r.stateNode;try{var l=i.shared.hiddenCallbacks;if(l!==null)for(i.shared.hiddenCallbacks=null,i=0;i<l.length;i++)Sf(l[i],c)}catch(e){l3(r,r.return,e)}}s&&o&64&&b1(a),S1(a,a.return);break;case 27:n&2&&c0(a);case 5:a.tag!==5&&a.tag!==27||T1(a),iy(i,a,n),s&&r===null&&o&4&&n0(a),S1(a,a.return);break;case 6:T1(a);break;case 26:c=a.stateNode,a.memoizedState!==null||c===null||K||n5(fx(c.ownerDocument),a.type,c),iy(i,a,n),s&&r===null&&o&4&&n0(a),S1(a,a.return);break;case 12:iy(i,a,n);break;case 31:iy(i,a,n),s&&o&4&&vv(i,a);break;case 13:iy(i,a,n),s&&o&4&&yv(i,a);break;case 22:a.memoizedState===null&&iy(i,a,n),S1(a,a.return);break;case 30:iy(i,a,n),S1(a,a.return);break;case 7:S1(a,a.return);default:iy(i,a,n)}t=t.sibling}}function ay(e,t){var n=null;e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),e=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(e=t.memoizedState.cachePool.pool),e!==n&&(e!=null&&e.refCount++,n!=null&&ad(n))}function oy(e,t){e=null,t.alternate!==null&&(e=t.alternate.memoizedState.cache),(t=t.memoizedState.cache)!==e&&(t.refCount++,e!=null&&ad(e))}function sy(e,t,n,r){var i=(n&335544064)===n;if(t.subtreeFlags&(i?10262:10256))for(t=t.child;t!==null;)cy(e,t,n,r),t=t.sibling;else i&&T0(t)}function cy(e,t,n,r){var i=(n&335544064)===n;i&&t.alternate===null&&t.return!==null&&t.return.alternate!==null&&w0(t);var a=t.flags;switch(t.tag){case 0:case 11:case 15:sy(e,t,n,r),a&2048&&v1(9,t);break;case 1:sy(e,t,n,r);break;case 3:sy(e,t,n,r),i&&ov&&(e=e.containerInfo,(e=e.nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e).style.viewTransitionName===`root`&&(e.style.viewTransitionName=``),(e=e.ownerDocument.documentElement)!==null&&e.style.viewTransitionName===`none`&&(e.style.viewTransitionName=``)),a&2048&&(a=null,t.alternate!==null&&(a=t.alternate.memoizedState.cache),(t=t.memoizedState.cache)!==a&&(t.refCount++,a!=null&&ad(a)));break;case 12:if(a&2048){sy(e,t,n,r),a=t.stateNode;try{var o=t.memoizedProps,s=o.id,c=o.onPostCommit;typeof c==`function`&&c(s,t.alternate===null?`mount`:`update`,a.passiveEffectDuration,-0)}catch(e){l3(t,t.return,e)}}else sy(e,t,n,r);break;case 31:case 13:sy(e,t,n,r);break;case 23:break;case 22:o=t.stateNode,s=t.alternate,t.memoizedState===null?(i&&s!==null&&s.memoizedState!==null&&w0(t),o._visibility&2?sy(e,t,n,r):(o._visibility|=2,ly(e,t,n,r,!!(t.subtreeFlags&10256)||!1))):(i&&s!==null&&s.memoizedState===null&&w0(s),o._visibility&2?sy(e,t,n,r):uy(e,t)),a&2048&&ay(s,t);break;case 24:sy(e,t,n,r),a&2048&&oy(t.alternate,t);break;case 30:i&&(a=t.alternate)!==null&&(_0(a.child,!0),_0(t.child,!0)),sy(e,t,n,r);break;default:sy(e,t,n,r)}}function ly(e,t,n,r,i){for(i&&=!!(t.subtreeFlags&10256)||!1,t=t.child;t!==null;){var a=e,o=t,s=n,c=r,l=o.flags;switch(o.tag){case 0:case 11:case 15:ly(a,o,s,c,i),v1(8,o);break;case 23:break;case 22:var u=o.stateNode;o.memoizedState===null?(u._visibility|=2,ly(a,o,s,c,i)):u._visibility&2?ly(a,o,s,c,i):uy(a,o),i&&l&2048&&ay(o.alternate,o);break;case 24:ly(a,o,s,c,i),i&&l&2048&&oy(o.alternate,o);break;default:ly(a,o,s,c,i)}t=t.sibling}}function uy(e,t){if(t.subtreeFlags&10256)for(t=t.child;t!==null;){var n=e,r=t,i=r.flags;switch(r.tag){case 22:uy(n,r),i&2048&&ay(r.alternate,r);break;case 24:uy(n,r),i&2048&&oy(r.alternate,r);break;default:uy(n,r)}t=t.sibling}}var dy=8192;function fy(e,t,n){if(e.subtreeFlags&dy)for(e=e.child;e!==null;)py(e,t,n),e=e.sibling}function py(e,t,n){switch(e.tag){case 26:fy(e,t,n),e.flags&dy&&(e.memoizedState===null?(e=e.stateNode,(t&335544128)===t&&s5(n,e)):c5(n,Cv,e.memoizedState,e.memoizedProps));break;case 5:fy(e,t,n),e.flags&dy&&(e=e.stateNode,(t&335544128)===t&&s5(n,e));break;case 3:case 4:var r=Cv;Cv=fx(e.stateNode.containerInfo),fy(e,t,n),Cv=r;break;case 22:e.memoizedState===null&&((r=e.alternate)!==null&&r.memoizedState!==null?(r=dy,dy=16777216,fy(e,t,n),dy=r):fy(e,t,n));break;case 30:if((e.flags&dy)!==0&&(r=e.memoizedProps.name)!=null&&r!==`auto`){var i=e.stateNode;i.paired=null,u0===null&&(u0=new Map),u0.set(r,i)}fy(e,t,n);break;default:fy(e,t,n)}}function my(e){var t=e.alternate;if(t!==null&&(e=t.child)!==null){t.child=null;do t=e.sibling,e.sibling=null,e=t;while(e!==null)}}function hy(e){var t=e.deletions;if(e.flags&16){if(t!==null)for(var n=0;n<t.length;n++){var r=t[n];J=r,vy(r,e)}my(e)}if(e.subtreeFlags&10256)for(e=e.child;e!==null;)gy(e),e=e.sibling}function gy(e){switch(e.tag){case 0:case 11:case 15:hy(e),e.flags&2048&&y1(9,e,e.return);break;case 3:case 12:hy(e);break;case 22:var t=e.stateNode;e.memoizedState!==null&&t._visibility&2&&(e.return===null||e.return.tag!==13)?(t._visibility&=-3,_y(e)):hy(e);break;default:hy(e)}}function _y(e){var t=e.deletions;if(e.flags&16){if(t!==null)for(var n=0;n<t.length;n++){var r=t[n];J=r,vy(r,e)}my(e)}for(e=e.child;e!==null;){switch((t=e).tag){case 0:case 11:case 15:y1(8,t,t.return),_y(t);break;case 22:(n=t.stateNode)._visibility&2&&(n._visibility&=-3,_y(t));break;default:_y(t)}e=e.sibling}}function vy(e,t){for(;J!==null;){var n=J;switch(n.tag){case 0:case 11:case 15:y1(8,n,t);break;case 23:case 22:if(n.memoizedState!==null&&n.memoizedState.cachePool!==null){var r=n.memoizedState.cachePool.pool;r!=null&&r.refCount++}break;case 24:ad(n.memoizedState.cache)}if((r=n.child)!==null)r.return=n,J=r;else for(n=e;J!==null;){r=J;var i=r.sibling,a=r.return;if(pv(r),r===n){J=null;break}if(i!==null){i.return=a,J=i;break}J=a}}}var yy={getCacheForType:function(e){var t=wu(rd),n=t.data.get(e);return n===void 0&&(n=e(),t.data.set(e,n)),n},cacheSignal:function(){return wu(rd).controller.signal}},by=typeof WeakMap==`function`?WeakMap:Map,Y=0,xy=null,X=null,Z=0,Sy=0,Cy=null,wy=!1,Ty=!1,Ey=!1,e2=0,t2=0,n2=0,r2=0,i2=0,a2=0,o2=0,s2=null,c2=null,l2=!1,u2=0,d2=0,f2=1/0,p2=null,m2=null,h2=0,g2=null,_2=null,v2=0,y2=0,b2=null,x2=null,S2=null,C2=null,w2=null,T2=0,E2=null;function e4(){return Y&2&&Z!==0?Z&-Z:k.T===null?wn():t6()}function t4(){if(a2===0){if(!(Z&536870912)||R){var e=cn;!((cn<<=1)&3932160)&&(cn=262144),a2=e}else a2=536870912}return(e=np.current)!==null&&(e.flags|=32),a2}function n4(e,t){if(t!=null){var n=e.stateNode,r=n.ref;r===null&&(r=n.ref=e8(_c(e.memoizedProps,n))),C2===null&&(C2=[]),C2.push(t.bind(null,r))}}function r4(e,t,n){(e===xy&&(Sy===2||Sy===9)||e.cancelPendingCommit!==null)&&(u4(e,0),s4(e,Z,a2,!1)),_n(e,n),Y&2&&e===xy||(e===xy&&(!(Y&2)&&(r2|=n),t2===4&&s4(e,Z,a2,!1)),x3(e))}function i4(e,t,n){if(Y&6)throw Error(s(327));var r=!n&&!(t&127)&&(t&e.expiredLanes)===0||fn(e,t),i=r?v4(e,t):g4(e,t,!0),a=r;do{if(i===0){Ty&&!r&&s4(e,t,0,!1);break}if(n=e.current.alternate,a&&!o4(n))i=g4(e,t,!1),a=!1;else{if(i===2){if(a=t,e.errorRecoveryDisabledLanes&a)var o=0;else o=e.pendingLanes&-536870913,o=o===0?o&536870912?536870912:0:o;if(o!==0){t=o;e:{var c=e;i=s2;var l=c.current.memoizedState.isDehydrated;if(l&&(u4(c,o).flags|=256),(o=g4(c,o,!1))!==2&&o!==6){if(Ey&&!l){c.errorRecoveryDisabledLanes|=a,r2|=a,i=4;break e}a=c2,c2=i,a!==null&&(c2===null?c2=a:c2.push.apply(c2,a))}i=o}if(a=!1,i!==2)continue}}if(i===1){u4(e,0),s4(e,t,0,!0);break}e:{switch(r=e,a=i){case 0:case 1:throw Error(s(345));case 4:if((t&4194048)!==t&&(t&62914560)!==t)break;case 6:s4(r,t,a2,!wy);break e;case 2:c2=null;break;case 3:case 5:break;default:throw Error(s(329))}if((t&62914560)===t&&(i=u2+300-vt(),10<i)){if(s4(r,t,a2,!wy),dn(r,0,!0)!==0)break e;v2=t,r.timeoutHandle=lb(a4.bind(null,r,n,c2,p2,l2,t,a2,r2,o2,wy,a,`Throttled`,-0,0),i);break e}a4(r,n,c2,p2,l2,t,a2,r2,o2,wy,a,null,-0,0)}break}}while(1);x3(e)}function a4(e,t,n,r,i,a,o,s,c,l,u,d,f,p){e.timeoutHandle=-1;var m=t.subtreeFlags,h=(a&335544064)===a;d=null,(h||m&8192||(m&16785408)==16785408)&&(d={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:xi},u0=null,py(t,a,d),h&&(m=d,h=e.containerInfo,(h=(h.nodeType===9?h:h.ownerDocument).__reactViewTransition)!=null&&(m.count++,m.waitingForViewTransition=!0,m=f5.bind(m),h.finished.then(m,m))),m=(a&62914560)===a?u2-vt():(a&4194048)===a?d2-vt():0,(m=u5(d,m))!==null)?(v2=a,e.cancelPendingCommit=m(T4.bind(null,e,t,a,n,r,i,o,s,c,l,u,d,null,f,p)),s4(e,a,o,!l)):T4(e,t,a,n,r,i,o,s,c,l,u,d)}function o4(e){for(var t=e;;){var n=t.tag;if((n===0||n===11||n===15)&&t.flags&16384&&(n=t.updateQueue)!==null&&(n=n.stores)!==null)for(var r=0;r<n.length;r++){var i=n[r],a=i.getSnapshot;i=i.value;try{if(!hs(a(),i))return!1}catch{return!1}}if(n=t.child,t.subtreeFlags&16384&&n!==null)n.return=t,t=n;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function s4(e,t,n,r){t=pn(e,t),t&=~i2,t&=~r2,e.suspendedLanes|=t,e.pingedLanes&=~t,r&&(e.warmLanes|=t),r=e.expirationTimes;for(var i=t;0<i;){var a=31-rn(i),o=1<<a;r[a]=-1,i&=~o}n!==0&&yn(e,n,t)}function c4(){return Y&6?!0:(S3(0,!1),!1)}function l4(){if(X!==null){if(Sy===0)var e=X.return;else e=X,_u=gu=null,nm(e),rf=null,af=0,e=X;for(;e!==null;)_1(e.alternate,e),e=e.return;X=null}}function u4(e,t){var n=e.timeoutHandle;return n!==-1&&(e.timeoutHandle=-1,ub(n)),(n=e.cancelPendingCommit)!==null&&(e.cancelPendingCommit=null,n()),v2=0,l4(),xy=e,X=n=sl(e.current,null),Z=t,Sy=0,Cy=null,wy=!1,Ty=fn(e,t),Ey=!1,o2=a2=i2=r2=n2=t2=0,c2=s2=null,l2=!1,e2=pn(e,t),wc(),n}function d4(e,t){B=null,k.H=dg,t===bd||t===Sd?(t=tf(),Sy=3):t===xd?(t=tf(),Sy=4):Sy=t===n_?8:typeof t==`object`&&t&&typeof t.then==`function`?6:1,Cy=t,X===null&&(t2=1,Cg(e,hl(t,e.current)))}function f4(){var e=np.current;return e===null?!0:(Z&4194048)===Z?rp===null:(Z&62914560)===Z||Z&536870912?e===rp:!1}function p4(){var e=k.H;return k.H=dg,e===null?dg:e}function m4(){var e=k.A;return k.A=yy,e}function h4(){t2=4,wy||(Z&4194048)!==Z&&np.current!==null||(Ty=!0),!(n2&0x7ffffff)&&!(r2&0x7ffffff)||xy===null||s4(xy,Z,a2,!1)}function g4(e,t,n){var r=Y;Y|=2;var i=p4(),a=m4();(xy!==e||Z!==t)&&(p2=null,u4(e,t)),t=!1;var o=t2;e:do try{if(Sy!==0&&X!==null){var s=X,c=Cy;switch(Sy){case 8:l4(),o=6;break e;case 3:case 2:case 9:case 6:np.current===null&&(t=!0);var l=Sy;if(Sy=0,Cy=null,S4(e,s,c,l),n&&Ty){o=0;break e}break;default:l=Sy,Sy=0,Cy=null,S4(e,s,c,l)}}_4(),o=t2;break}catch(t){d4(e,t)}while(1);return t&&e.shellSuspendCounter++,_u=gu=null,Y=r,k.H=i,k.A=a,X===null&&(xy=null,Z=0,wc()),o}function _4(){for(;X!==null;)b4(X)}function v4(e,t){var n=Y;Y|=2;var r=p4(),i=m4();xy!==e||Z!==t?(p2=null,f2=vt()+500,u4(e,t)):Ty=fn(e,t);e:do try{if(Sy!==0&&X!==null){t=X;var a=Cy;t:switch(Sy){case 1:Sy=0,Cy=null,S4(e,t,a,1);break;case 2:case 9:if(wd(a)){Sy=0,Cy=null,x4(t);break}t=function(){Sy!==2&&Sy!==9||xy!==e||(Sy=7),x3(e)},a.then(t,t);break e;case 3:Sy=7;break e;case 4:Sy=5;break e;case 7:wd(a)?(Sy=0,Cy=null,x4(t)):(Sy=0,Cy=null,S4(e,t,a,7));break;case 5:var o=null;switch(X.tag){case 26:o=X.memoizedState;case 5:case 27:var c=X;if(o?a5(o):c.stateNode.complete){Sy=0,Cy=null;var l=c.sibling;if(l!==null)X=l;else{var u=c.return;u===null?X=null:(X=u,C4(u))}break t}}Sy=0,Cy=null,S4(e,t,a,5);break;case 6:Sy=0,Cy=null,S4(e,t,a,6);break;case 8:l4(),t2=6;break e;default:throw Error(s(462))}}y4();break}catch(t){d4(e,t)}while(1);return _u=gu=null,k.H=r,k.A=i,Y=n,X===null?(xy=null,Z=0,wc(),t2):0}function y4(){for(;X!==null&&!gt();)b4(X)}function b4(e){var t=l1(e.alternate,e,e2);e.memoizedProps=e.pendingProps,t===null?C4(e):X=t}function x4(e){var t=e,n=t.alternate;switch(t.tag){case 15:case 0:t=g_(n,t,t.pendingProps,t.type,void 0,Z);break;case 11:t=g_(n,t,t.pendingProps,t.type.render,t.ref,Z);break;case 5:nm(t);var r=t;r===ru&&(R?(uu(r),r.tag===5&&r.stateNode!=null&&(iu=r.stateNode)):(uu(r),R=!0));default:_1(n,t),t=X=cl(t,e2),t=l1(n,t,e2)}e.memoizedProps=e.pendingProps,t===null?C4(e):X=t}function S4(e,t,n,r){_u=gu=null,nm(t),rf=null,af=0;var i=t.return;try{if(t_(e,i,t,n,Z)){t2=1,Cg(e,hl(n,e.current)),X=null;return}}catch(t){if(i!==null)throw X=i,t;t2=1,Cg(e,hl(n,e.current)),X=null;return}t.flags&32768?(R||r===1?e=!0:Ty||Z&536870912?e=!1:(wy=e=!0,(r===2||r===9||r===3||r===6)&&(r=np.current)!==null&&r.tag===13&&(r.flags|=16384)),w4(t,e)):C4(t)}function C4(e){var t=e;do{if(t.flags&32768){w4(t,wy);return}e=t.return;var n=h1(t.alternate,t,e2);if(n!==null){X=n;return}if((t=t.sibling)!==null){X=t;return}X=t=e}while(t!==null);t2===0&&(t2=5)}function w4(e,t){do{var n=g1(e.alternate,e);if(n!==null){n.flags&=32767,X=n;return}if((n=e.return)!==null&&(n.flags|=32768,n.subtreeFlags=0,n.deletions=null),!t&&(e=e.sibling)!==null){X=e;return}X=e=n}while(e!==null);t2=6,X=null}function T4(e,t,n,r,i,a,o,c,l,u,d,f){e.cancelPendingCommit=null;do o3();while(h2!==0);if(Y&6)throw Error(s(327));if(t!==null){if(t===e.current)throw Error(s(177));e===xy&&(X=xy=null,Z=0),_2=t,g2=e,v2=n,b2=i,x2=r,E4(e,t,n,o,c,l,f)}}function E4(e,t,n,r,i,a,o){var s=t.lanes|t.childLanes;if(y2=s,s|=Cc,vn(e,n,s,r,i,a),C2=null,(n&335544064)===n?(w2=function(e){var t=e.transitionTypes;return e.transitionTypes=null,t}(e),r=10262):(w2=null,r=10256),(t.subtreeFlags&r)!==0||(t.flags&r)!==0?(e.callbackNode=null,e.callbackPriority=0,function(e,t){return mt(e,t)}(St,function(){return s3(),null})):(e.callbackNode=null,e.callbackPriority=0),l0=!1,r=!!(t.flags&13878),t.subtreeFlags&13878||r){r=k.T,k.T=null,i=A.p,A.p=2,a=Y,Y|=4;try{sv(e,t,n)}finally{Y=a,A.p=i,k.T=r}}h2=1,l0?S2=Tb(o,e.containerInfo,w2,n3,r3,t3,i3,s3,e3,null,null):(n3(),r3(),i3())}function e3(e){h2!==0&&(0,g2.onRecoverableError)(e,{componentStack:null})}function t3(){h2===3&&(h2=0,ty(_2,g2),h2=4)}function n3(){if(h2===1){h2=0;var e=g2,t=_2,n=v2,r=!!(t.flags&13878);if(t.subtreeFlags&13878||r){r=k.T,k.T=null;var i=A.p;A.p=2;var a=Y;Y|=4;try{iv=av=!1,wv(t,e,n),n=nb;var o=xs(e.containerInfo),s=n.focusedElem,c=n.selectionRange;if(o!==s&&s&&s.ownerDocument&&bs(s.ownerDocument.documentElement,s)){if(c!==null&&Ss(s)){var l=c.start,u=c.end;if(u===void 0&&(u=l),`selectionStart`in s)s.selectionStart=l,s.selectionEnd=Math.min(u,s.value.length);else{var d=s.ownerDocument||document,f=d&&d.defaultView||window;if(f.getSelection){var p=f.getSelection(),m=s.textContent.length,h=Math.min(c.start,m),g=c.end===void 0?h:Math.min(c.end,m);!p.extend&&h>g&&(o=g,g=h,h=o);var _=ys(s,h),v=ys(s,g);if(_&&v&&(p.rangeCount!==1||p.anchorNode!==_.node||p.anchorOffset!==_.offset||p.focusNode!==v.node||p.focusOffset!==v.offset)){var y=d.createRange();y.setStart(_.node,_.offset),p.removeAllRanges(),h>g?(p.addRange(y),p.extend(v.node,v.offset)):(y.setEnd(v.node,v.offset),p.addRange(y))}}}}for(d=[],p=s;p=p.parentNode;)p.nodeType===1&&d.push({element:p,left:p.scrollLeft,top:p.scrollTop});for(typeof s.focus==`function`&&s.focus(),s=0;s<d.length;s++){var b=d[s];b.element.scrollLeft=b.left,b.element.scrollTop=b.top}}T5=!!tb,nb=tb=null}finally{Y=a,A.p=i,k.T=r}}e.current=t,h2=2}}function r3(){if(h2===2){h2=0;var e=g2,t=_2,n=!!(t.flags&8772);if(t.subtreeFlags&8772||n){n=k.T,k.T=null;var r=A.p;A.p=2;var i=Y;Y|=4;try{lv(e,t.alternate,t)}finally{Y=i,A.p=r,k.T=n}}h2=3}}function i3(){if(h2===4||h2===3){h2=0;var e=S2;S2=null,_t();var t=g2,n=_2,r=v2,i=x2,a=(r&335544064)===r?10262:10256;if((n.subtreeFlags&a)!==0||(n.flags&a)!==0?h2=5:(h2=0,_2=g2=null,a3(t,t.pendingLanes)),(a=t.pendingLanes)===0&&(m2=null),Cn(r),n=n.stateNode,tn&&typeof tn.onCommitFiberRoot==`function`)try{tn.onCommitFiberRoot(en,n,void 0,(n.current.flags&128)==128)}catch{}if(i!==null){n=k.T,a=A.p,A.p=2,k.T=null;try{for(var o=t.onRecoverableError,s=0;s<i.length;s++){var c=i[s];o(c.value,{componentStack:c.stack})}}finally{k.T=n,A.p=a}}if(i=C2,o=w2,w2=null,i!==null&&(C2=null,o===null&&(o=[]),e!==null))for(c=0;c<i.length;c++)(n=(0,i[c])(o))!==void 0&&e.finished.finally(n);v2&3&&o3(),x3(t),a=t.pendingLanes,r&261930&&a&42?t===E2?T2++:(T2=0,E2=t):(T2=0,E2=null),S3(0,!1)}}function a3(e,t){(e.pooledCacheLanes&=t)===0&&(t=e.pooledCache)!=null&&(e.pooledCache=null,ad(t))}function o3(){return S2!==null&&(S2.skipTransition(),S2=null),n3(),r3(),i3(),s3()}function s3(){if(h2!==5)return!1;var e=g2,t=y2;y2=0;var n=Cn(v2),r=k.T,i=A.p;try{A.p=32>n?32:n,k.T=null,n=b2,b2=null;var a=g2,o=v2;if(h2=0,_2=g2=null,v2=0,Y&6)throw Error(s(331));var c=Y;if(Y|=4,gy(a.current),cy(a,a.current,o,n),Y=c,S3(0,!1),tn&&typeof tn.onPostCommitFiberRoot==`function`)try{tn.onPostCommitFiberRoot(en,a)}catch{}return!0}finally{A.p=i,k.T=r,a3(e,t)}}function c3(e,t,n){t=hl(n,t),t=Tg(e.stateNode,t,2),(e=gf(e,t,2))!==null&&(_n(e,2),x3(e))}function l3(e,t,n){if(e.tag===3)c3(e,e,n);else for(;t!==null;){if(t.tag===3){c3(t,e,n);break}if(t.tag===1){var r=t.stateNode;if(typeof t.type.getDerivedStateFromError==`function`||typeof r.componentDidCatch==`function`&&(m2===null||!m2.has(r))){e=hl(n,e),n=Eg(2),(r=gf(t,n,2))!==null&&(e_(n,r,t,e),_n(r,2),x3(r));break}}t=t.return}}function u3(e,t,n){var r=e.pingCache;if(r===null){r=e.pingCache=new by;var i=new Set;r.set(t,i)}else(i=r.get(t))===void 0&&(i=new Set,r.set(t,i));i.has(n)||(Ey=!0,i.add(n),e=d3.bind(null,e,t,n),t.then(e,e))}function d3(e,t,n){var r=e.pingCache;r!==null&&r.delete(t),e.pingedLanes|=e.suspendedLanes&n,e.warmLanes&=~n,xy===e&&(Z&n)===n&&(t2===4||t2===3&&(Z&62914560)===Z&&300>vt()-u2?Y&2?i2|=n:u4(e,0):i2|=n,o2===Z&&(o2=0)),x3(e)}function f3(e,t){t===0&&(t=hn()),(e=el(e,t))!==null&&(_n(e,t),x3(e))}function p3(e){var t=e.memoizedState,n=0;t!==null&&(n=t.retryLane),f3(e,n)}function m3(e,t){var n=0;switch(e.tag){case 31:case 13:var r=e.stateNode,i=e.memoizedState;i!==null&&(n=i.retryLane);break;case 19:r=e.stateNode;break;case 22:r=e.stateNode._retryCache;break;default:throw Error(s(314))}r!==null&&r.delete(t),f3(e,n)}var h3=null,g3=null,_3=!1,v3=!1,y3=!1,b3=0;function x3(e){e!==g3&&e.next===null&&(g3===null?h3=g3=e:g3=g3.next=e),v3=!0,_3||(_3=!0,pb(function(){Y&6?mt(bt,C3):w3()}))}function S3(e,t){if(!y3&&v3){y3=!0;do for(var n=!1,r=h3;r!==null;){if(!t){if(e!==0){var i=r.pendingLanes;if(i===0)var a=0;else{var o=r.suspendedLanes,s=r.pingedLanes;a=(1<<31-rn(42|e)+1)-1,a&=i&~(o&~s),a=a&0xc000095?a&0xc000095|1:a?a|2:0}a!==0&&(n=!0,e6(r,a))}else a=Z,!((a=dn(r,r===xy?a:0,r.cancelPendingCommit!==null||r.timeoutHandle!==-1))&3)||fn(r,a)||(n=!0,e6(r,a))}r=r.next}while(n);y3=!1}}function C3(){w3()}function w3(){v3=_3=!1;var e=0;b3!==0&&function(){var e=window.event;return e&&e.type===`popstate`?e!==cb&&(cb=e,!0):(cb=null,!1)}()&&(e=b3);for(var t=vt(),n=null,r=h3;r!==null;){var i=r.next,a=T3(r,t);a===0?(r.next=null,n===null?h3=i:n.next=i,i===null&&(g3=n)):(n=r,(e!==0||a&3)&&(v3=!0)),r=i}h2!==0&&h2!==5||S3(e,!1),b3!==0&&(b3=0)}function T3(e,t){for(var n=e.suspendedLanes,r=e.pingedLanes,i=e.expirationTimes,a=e.pendingLanes&-62914561;0<a;){var o=31-rn(a),s=1<<o,c=i[o];c===-1?((s&n)===0||(s&r)!==0)&&(i[o]=mn(s,t)):c<=t&&(e.expiredLanes|=s),a&=~s}if(t=xy,n=Z,n=dn(e,e===t?n:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),r=e.callbackNode,n===0||e===t&&(Sy===2||Sy===9)||e.cancelPendingCommit!==null)return r!==null&&r!==null&&ht(r),e.callbackNode=null,e.callbackPriority=0;if(!(n&3)||fn(e,n)){if((t=n&-n)===e.callbackPriority)return t;switch(r!==null&&ht(r),Cn(n)){case 2:case 8:n=xt;break;case 32:n=St;break;case 268435456:n=wt;break;default:n=St}return r=E3.bind(null,e),n=mt(n,r),e.callbackPriority=t,e.callbackNode=n,t}return r!==null&&r!==null&&ht(r),e.callbackPriority=2,e.callbackNode=null,2}function E3(e,t){if(h2!==0&&h2!==5)return e.callbackNode=null,e.callbackPriority=0,null;var n=e.callbackNode;if(o3()&&e.callbackNode!==n)return null;var r=Z;return(r=dn(e,e===xy?r:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1))===0?null:(i4(e,r,t),T3(e,vt()),e.callbackNode!=null&&e.callbackNode===n?E3.bind(null,e):null)}function e6(e,t){if(o3())return null;i4(e,t,!0)}function t6(){if(b3===0){var e=ud;e===0&&(e=sn,!((sn<<=1)&261888)&&(sn=256)),b3=e}return b3}function n6(e){return e==null||typeof e==`symbol`||typeof e==`boolean`?null:typeof e==`function`?e:bi(e)}function r6(e,t,n,r,i){if(t===`submit`&&n&&n.stateNode===i){var a=n6((i[tr]||null).action),o=r.submitter;o&&(t=(t=o[tr]||null)?n6(t.formAction):o.getAttribute(`formAction`))!==null&&(a=t,o=null);var s=new pa(`action`,`action`,null,r,i);e.push({event:s,listeners:[{instance:null,listener:function(){if(r.defaultPrevented){if(b3!==0){var e=new FormData(i,o);wh(n,{pending:!0,data:e,method:i.method,action:a},null,e)}}else typeof a==`function`&&(s.preventDefault(),e=new FormData(i,o),wh(n,{pending:!0,data:e,method:i.method,action:a},a,e))},currentTarget:i}]})}}for(var i6=0;i6<mc.length;i6++){var a6=mc[i6];hc(a6.toLowerCase(),`on`+(a6[0].toUpperCase()+a6.slice(1)))}hc(oc,`onAnimationEnd`),hc(sc,`onAnimationIteration`),hc(cc,`onAnimationStart`),hc(`dblclick`,`onDoubleClick`),hc(`focusin`,`onFocus`),hc(`focusout`,`onBlur`),hc(lc,`onTransitionRun`),hc(uc,`onTransitionStart`),hc(dc,`onTransitionCancel`),hc(fc,`onTransitionEnd`),vr(`onMouseEnter`,[`mouseout`,`mouseover`]),vr(`onMouseLeave`,[`mouseout`,`mouseover`]),vr(`onPointerEnter`,[`pointerout`,`pointerover`]),vr(`onPointerLeave`,[`pointerout`,`pointerover`]),_r(`onChange`,`change click focusin focusout input keydown keyup selectionchange`.split(` `)),_r(`onSelect`,`focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange`.split(` `)),_r(`onBeforeInput`,[`compositionend`,`keypress`,`textInput`,`paste`]),_r(`onCompositionEnd`,`compositionend focusout keydown keypress keyup mousedown`.split(` `)),_r(`onCompositionStart`,`compositionstart focusout keydown keypress keyup mousedown`.split(` `)),_r(`onCompositionUpdate`,`compositionupdate focusout keydown keypress keyup mousedown`.split(` `));var o6=`abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting`.split(` `),s6=new Set(`beforetoggle cancel close invalid load scroll scrollend toggle`.split(` `).concat(o6));function c6(e,t){t=!!(t&4);for(var n=0;n<e.length;n++){var r=e[n],i=r.event;r=r.listeners;e:{var a=void 0;if(t)for(var o=r.length-1;0<=o;o--){var s=r[o],c=s.instance,l=s.currentTarget;if(s=s.listener,c!==a&&i.isPropagationStopped())break e;a=s,i.currentTarget=l;try{a(i)}catch(e){bc(e)}i.currentTarget=null,a=c}else for(o=0;o<r.length;o++){if(s=r[o],c=s.instance,l=s.currentTarget,s=s.listener,c!==a&&i.isPropagationStopped())break e;a=s,i.currentTarget=l;try{a(i)}catch(e){bc(e)}i.currentTarget=null,a=c}}}}function Q(e,t){var n=t[rr];n===void 0&&(n=t[rr]=new Set);var r=e+`__bubble`;n.has(r)||(d6(t,e,2,!1),n.add(r))}function $(e,t,n){var r=0;t&&(r|=4),d6(n,e,r,t)}var l6=`_reactListening`+Math.random().toString(36).slice(2);function u6(e){if(!e[l6]){e[l6]=!0,hr.forEach(function(t){t!==`selectionchange`&&(s6.has(t)||$(t,!1,e),$(t,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[l6]||(t[l6]=!0,$(`selectionchange`,!1,t))}}function d6(e,t,n,r){switch(a7(t)){case 2:var i=E5;break;case 8:i=e7;break;default:i=t7}n=i.bind(null,t,n,e),i=void 0,!na||t!==`touchstart`&&t!==`touchmove`&&t!==`wheel`||(i=!0),r?i===void 0?e.addEventListener(t,n,!0):e.addEventListener(t,n,{capture:!0,passive:i}):i===void 0?e.addEventListener(t,n,!1):e.addEventListener(t,n,{passive:i})}function f6(e,t,n,r,i){var a=r;if(!(t&1)&&!(t&2)&&r!==null)e:for(;;){if(r===null)return;var o=r.tag;if(o===3||o===4){var s=r.stateNode.containerInfo;if(s===i)break;if(o===4)for(o=r.return;o!==null;){var l=o.tag;if((l===3||l===4)&&o.stateNode.containerInfo===i)return;o=o.return}for(;s!==null;){if((o=ur(s))===null)return;if((l=o.tag)===5||l===6||l===26||l===27){r=a=o;continue e}s=s.parentNode}}r=r.return}F(function(){var r=a,i=Ci(n),o=[];e:{var s=pc.get(e);if(s!==void 0){var l=pa,u=e;switch(e){case`keypress`:if(ca(n)===0)break e;case`keydown`:case`keyup`:l=io;break;case`focusin`:u=`focus`,l=Sa;break;case`focusout`:u=`blur`,l=Sa;break;case`beforeblur`:case`afterblur`:l=Sa;break;case`click`:if(n.button===2)break e;case`auxclick`:case`dblclick`:case`mousedown`:case`mousemove`:case`mouseup`:case`mouseout`:case`mouseover`:case`contextmenu`:l=ba;break;case`drag`:case`dragend`:case`dragenter`:case`dragexit`:case`dragleave`:case`dragover`:case`dragstart`:case`drop`:l=xa;break;case`touchcancel`:case`touchend`:case`touchmove`:case`touchstart`:l=so;break;case oc:case sc:case cc:l=Ca;break;case fc:l=co;break;case`scroll`:case`scrollend`:l=ha;break;case`wheel`:l=lo;break;case`copy`:case`cut`:case`paste`:l=wa;break;case`gotpointercapture`:case`lostpointercapture`:case`pointercancel`:case`pointerdown`:case`pointermove`:case`pointerout`:case`pointerover`:case`pointerup`:l=ao;break;case`submit`:l=oo;break;case`toggle`:case`beforetoggle`:l=uo}var d=!!(t&4),f=!d&&(e===`scroll`||e===`scrollend`),p=d?s===null?null:s+`Capture`:s;d=[];for(var m=r,h;m!==null;){var g=m;if(h=g.stateNode,(g=g.tag)!==5&&g!==26&&g!==27||h===null||p===null||(g=I(m,p))!=null&&d.push(p6(m,g,h)),f)break;m=m.return}0<d.length&&(s=new l(s,u,null,n,i),o.push({event:s,listeners:d}))}}if(!(t&7)){e:{if(l=e===`mouseover`||e===`pointerover`,s=e===`mouseout`||e===`pointerout`,l&&n!==Si&&(u=n.relatedTarget||n.fromElement)&&(ur(u)||u[nr]))break e;(s||l)&&(u=i.window===i?i:(l=i.ownerDocument)?l.defaultView||l.parentWindow:window,s?(l=n.relatedTarget||n.toElement,s=r,(l=l?ur(l):null)!==null&&(f=c(l),d=l.tag,l!==f||d!==5&&d!==27&&d!==6)&&(l=null)):(s=null,l=r),s!==l&&(d=ba,g=`onMouseLeave`,p=`onMouseEnter`,m=`mouse`,(e===`pointerout`||e===`pointerover`)&&(d=ao,g=`onPointerLeave`,p=`onPointerEnter`,m=`pointer`),f=s==null?u:fr(s),h=l==null?u:fr(l),u=new d(g,m+`leave`,s,n,i),u.target=f,u.relatedTarget=h,g=null,ur(i)===r&&(d=new d(p,m+`enter`,l,n,i),d.target=h,d.relatedTarget=f,g=d),f=g,d=s&&l?C(s,l,h6):null,s!==null&&g6(o,u,s,d,!1),l!==null&&f!==null&&g6(o,f,l,d,!0)))}e:{if(s=r?fr(r):window,(l=s.nodeName&&s.nodeName.toLowerCase())===`select`||l===`input`&&s.type===`file`)var _=is;else if(To(s)){if(as)_=ms;else{_=fs;var v=ds}}else!(l=s.nodeName)||l.toLowerCase()!==`input`||s.type!==`checkbox`&&s.type!==`radio`?r&&_i(r.elementType)&&(_=is):_=ps;if(_&&=_(e,r)){Eo(o,_,n,i);break e}v&&v(e,s,r)}switch(v=r?fr(r):window,e){case`focusin`:(To(v)||v.contentEditable===`true`)&&(ws=v,Ts=r,L=null);break;case`focusout`:L=Ts=ws=null;break;case`mousedown`:Es=!0;break;case`contextmenu`:case`mouseup`:case`dragend`:Es=!1,ec(o,n,i);break;case`selectionchange`:if(Cs)break;case`keydown`:case`keyup`:ec(o,n,i)}var y;if(po)e:{switch(e){case`compositionstart`:var b=`onCompositionStart`;break e;case`compositionend`:b=`onCompositionEnd`;break e;case`compositionupdate`:b=`onCompositionUpdate`;break e}b=void 0}else xo?yo(e,n)&&(b=`onCompositionEnd`):e===`keydown`&&n.keyCode===229&&(b=`onCompositionStart`);b&&(go&&n.locale!==`ko`&&(xo||b!==`onCompositionStart`?b===`onCompositionEnd`&&xo&&(y=sa()):(ia=i,aa=`value`in ia?ia.value:ia.textContent,xo=!0)),v=m6(r,b),0<v.length&&(b=new Ta(b,e,null,n,i),o.push({event:b,listeners:v}),(y||(y=bo(n))!==null)&&(b.data=y))),(y=ho?So(e,n):Co(e,n))&&(b=m6(r,`onBeforeInput`),0<b.length&&(v=new Ta(`onBeforeInput`,`beforeinput`,null,n,i),o.push({event:v,listeners:b}),v.data=y)),r6(o,e,r,n,i)}c6(o,t)})}function p6(e,t,n){return{instance:e,listener:t,currentTarget:n}}function m6(e,t){for(var n=t+`Capture`,r=[];e!==null;){var i=e,a=i.stateNode;if((i=i.tag)!==5&&i!==26&&i!==27||a===null||((i=I(e,n))!=null&&r.unshift(p6(e,i,a)),(i=I(e,t))!=null&&r.push(p6(e,i,a))),e.tag===3)return r;e=e.return}return[]}function h6(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5&&e.tag!==27);return e||null}function g6(e,t,n,r,i){for(var a=t._reactName,o=[];n!==null&&n!==r;){var s=n,c=s.alternate,l=s.stateNode;if(s=s.tag,c!==null&&c===r)break;s!==5&&s!==26&&s!==27||l===null||(c=l,i?(l=I(n,a))!=null&&o.unshift(p6(n,l,c)):i||(l=I(n,a))!=null&&o.push(p6(n,l,c))),n=n.return}o.length!==0&&e.push({event:t,listeners:o})}var _6=/\r\n?/g,v6=/\u0000|\uFFFD/g;function y6(e){return(typeof e==`string`?e:``+e).replace(_6,`
`).replace(v6,``)}function b6(e,t){return t=y6(t),y6(e)===t}function x6(e,t,n,r,i,a){switch(n){case`children`:if(typeof r==`string`)t===`body`||t===`textarea`&&r===``||pi(e,r);else if(typeof r==`number`||typeof r==`bigint`)t!==`body`&&pi(e,``+r);else return;break;case`className`:Tr(e,`class`,r);break;case`tabIndex`:Tr(e,`tabindex`,r);break;case`dir`:case`role`:case`viewBox`:case`width`:case`height`:Tr(e,n,r);break;case`style`:gi(e,r,a);return;case`data`:if(t!==`object`){Tr(e,`data`,r);break}case`src`:case`href`:if(r===``&&(t!==`a`||n!==`href`)||r==null||typeof r==`function`||typeof r==`symbol`||typeof r==`boolean`){e.removeAttribute(n);break}r=bi(r),e.setAttribute(n,r);break;case`action`:case`formAction`:if(typeof r==`function`){e.setAttribute(n,`javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')`);break}if(typeof a==`function`&&(n===`formAction`?(t!==`input`&&x6(e,t,`name`,i.name,i,null),x6(e,t,`formEncType`,i.formEncType,i,null),x6(e,t,`formMethod`,i.formMethod,i,null),x6(e,t,`formTarget`,i.formTarget,i,null)):(x6(e,t,`encType`,i.encType,i,null),x6(e,t,`method`,i.method,i,null),x6(e,t,`target`,i.target,i,null))),r==null||typeof r==`symbol`||typeof r==`boolean`){e.removeAttribute(n);break}r=bi(r),e.setAttribute(n,r);break;case`onClick`:r!=null&&(e.onclick=xi);return;case`onScroll`:r!=null&&Q(`scroll`,e);return;case`onScrollEnd`:r!=null&&Q(`scrollend`,e);return;case`dangerouslySetInnerHTML`:if(r!=null){if(typeof r!=`object`||!(`__html`in r))throw Error(s(61));if((n=r.__html)!=null){if(i.children!=null)throw Error(s(60));a?.__html!==n&&(e.innerHTML=n)}}break;case`multiple`:e.multiple=r&&typeof r!=`function`&&typeof r!=`symbol`;break;case`muted`:e.muted=r&&typeof r!=`function`&&typeof r!=`symbol`;break;case`suppressContentEditableWarning`:case`suppressHydrationWarning`:case`defaultValue`:case`defaultChecked`:case`innerHTML`:case`ref`:case`autoFocus`:break;case`xlinkHref`:if(r==null||typeof r==`function`||typeof r==`boolean`||typeof r==`symbol`){e.removeAttribute(`xlink:href`);break}n=bi(r),e.setAttributeNS(`http://www.w3.org/1999/xlink`,`xlink:href`,n);break;case`contentEditable`:case`spellCheck`:case`draggable`:case`value`:case`autoReverse`:case`externalResourcesRequired`:case`focusable`:case`preserveAlpha`:r!=null&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,r):e.removeAttribute(n);break;case`inert`:case`allowFullScreen`:case`async`:case`autoPlay`:case`controls`:case`credentialless`:case`default`:case`defer`:case`disabled`:case`disablePictureInPicture`:case`disableRemotePlayback`:case`formNoValidate`:case`hidden`:case`loop`:case`noModule`:case`noValidate`:case`open`:case`playsInline`:case`readOnly`:case`required`:case`reversed`:case`scoped`:case`seamless`:case`itemScope`:r&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,``):e.removeAttribute(n);break;case`capture`:case`download`:!0===r?e.setAttribute(n,``):!1!==r&&r!=null&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,r):e.removeAttribute(n);break;case`cols`:case`rows`:case`size`:case`span`:r!=null&&typeof r!=`function`&&typeof r!=`symbol`&&!isNaN(r)&&1<=r?e.setAttribute(n,r):e.removeAttribute(n);break;case`rowSpan`:case`start`:r==null||typeof r==`function`||typeof r==`symbol`||isNaN(r)?e.removeAttribute(n):e.setAttribute(n,r);break;case`popover`:Q(`beforetoggle`,e),Q(`toggle`,e),wr(e,`popover`,r);break;case`xlinkActuate`:Er(e,`http://www.w3.org/1999/xlink`,`xlink:actuate`,r);break;case`xlinkArcrole`:Er(e,`http://www.w3.org/1999/xlink`,`xlink:arcrole`,r);break;case`xlinkRole`:Er(e,`http://www.w3.org/1999/xlink`,`xlink:role`,r);break;case`xlinkShow`:Er(e,`http://www.w3.org/1999/xlink`,`xlink:show`,r);break;case`xlinkTitle`:Er(e,`http://www.w3.org/1999/xlink`,`xlink:title`,r);break;case`xlinkType`:Er(e,`http://www.w3.org/1999/xlink`,`xlink:type`,r);break;case`xmlBase`:Er(e,`http://www.w3.org/XML/1998/namespace`,`xml:base`,r);break;case`xmlLang`:Er(e,`http://www.w3.org/XML/1998/namespace`,`xml:lang`,r);break;case`xmlSpace`:Er(e,`http://www.w3.org/XML/1998/namespace`,`xml:space`,r);break;case`is`:wr(e,`is`,r);break;case`innerText`:case`textContent`:return;default:if(!(2<n.length)||n[0]!==`o`&&n[0]!==`O`||n[1]!==`n`&&n[1]!==`N`)n=vi.get(n)||n,wr(e,n,r);else return}P=!0}function S6(e,t,n,r,i,a){switch(n){case`style`:gi(e,r,a);return;case`dangerouslySetInnerHTML`:if(r!=null){if(typeof r!=`object`||!(`__html`in r))throw Error(s(61));if((n=r.__html)!=null){if(i.children!=null)throw Error(s(60));a?.__html!==n&&(e.innerHTML=n)}}break;case`children`:if(typeof r==`string`)pi(e,r);else if(typeof r==`number`||typeof r==`bigint`)pi(e,``+r);else return;break;case`onScroll`:r!=null&&Q(`scroll`,e);return;case`onScrollEnd`:r!=null&&Q(`scrollend`,e);return;case`onClick`:r!=null&&(e.onclick=xi);return;case`suppressContentEditableWarning`:case`suppressHydrationWarning`:case`innerHTML`:case`ref`:case`innerText`:case`textContent`:return;default:if(!gr.hasOwnProperty(n))e:{if(n[0]===`o`&&n[1]===`n`&&(i=n.endsWith(`Capture`),a=n.slice(2,i?n.length-7:void 0),t=e[tr]||null,typeof(t=t==null?null:t[n])==`function`&&e.removeEventListener(a,t,i),typeof r==`function`)){typeof t!=`function`&&t!==null&&(n in e?e[n]=null:e.hasAttribute(n)&&e.removeAttribute(n)),e.addEventListener(a,r,i);break e}P=!0,n in e?e[n]=r:!0===r?e.setAttribute(n,``):wr(e,n,r)}return}P=!0}function C6(e,t,n){switch(t){case`div`:case`span`:case`svg`:case`path`:case`a`:case`g`:case`p`:case`li`:break;case`img`:Q(`error`,e),Q(`load`,e);var r=!1,i=!1,a;for(a in n)if(n.hasOwnProperty(a)){var o=n[a];if(o!=null)switch(a){case`src`:r=!0;break;case`srcSet`:i=!0;break;case`children`:case`dangerouslySetInnerHTML`:throw Error(s(137,t));default:x6(e,t,a,o,n,null)}}i&&x6(e,t,`srcSet`,n.srcSet,n,null),r&&x6(e,t,`src`,n.src,n,null);return;case`input`:Q(`invalid`,e);var c=a=o=i=null,l=null,u=null;for(r in n)if(n.hasOwnProperty(r)){var d=n[r];if(d!=null)switch(r){case`name`:i=d;break;case`type`:o=d;break;case`checked`:l=d;break;case`defaultChecked`:u=d;break;case`value`:a=d;break;case`defaultValue`:c=d;break;case`children`:case`dangerouslySetInnerHTML`:if(d!=null)throw Error(s(137,t));break;default:x6(e,t,r,d,n,null)}}ci(e,a,c,l,u,o,i,!1);return;case`select`:for(i in Q(`invalid`,e),r=o=a=null,n)if(n.hasOwnProperty(i)&&(c=n[i])!=null)switch(i){case`value`:a=c;break;case`defaultValue`:o=c;break;case`multiple`:r=c;default:x6(e,t,i,c,n,null)}t=a,n=o,e.multiple=!!r,t==null?n!=null&&ui(e,!!r,n,!0):ui(e,!!r,t,!1);return;case`textarea`:for(o in Q(`invalid`,e),a=i=r=null,n)if(n.hasOwnProperty(o)&&(c=n[o])!=null)switch(o){case`value`:r=c;break;case`defaultValue`:i=c;break;case`children`:a=c;break;case`dangerouslySetInnerHTML`:if(c!=null)throw Error(s(91));break;default:x6(e,t,o,c,n,null)}fi(e,r,i,a);return;case`option`:for(l in n)n.hasOwnProperty(l)&&(r=n[l])!=null&&(l===`selected`?e.selected=r&&typeof r!=`function`&&typeof r!=`symbol`:x6(e,t,l,r,n,null));return;case`dialog`:Q(`beforetoggle`,e),Q(`toggle`,e),Q(`cancel`,e),Q(`close`,e);break;case`iframe`:case`object`:Q(`load`,e);break;case`video`:case`audio`:for(r=0;r<o6.length;r++)Q(o6[r],e);break;case`image`:Q(`error`,e),Q(`load`,e);break;case`details`:Q(`toggle`,e);break;case`embed`:case`source`:case`link`:Q(`error`,e),Q(`load`,e);case`area`:case`base`:case`br`:case`col`:case`hr`:case`keygen`:case`meta`:case`param`:case`track`:case`wbr`:case`menuitem`:for(u in n)if(n.hasOwnProperty(u)&&(r=n[u])!=null)switch(u){case`children`:case`dangerouslySetInnerHTML`:throw Error(s(137,t));default:x6(e,t,u,r,n,null)}return;default:if(_i(t)){for(d in n)n.hasOwnProperty(d)&&(r=n[d])!==void 0&&S6(e,t,d,r,n,void 0);return}}for(c in n)n.hasOwnProperty(c)&&(r=n[c])!=null&&x6(e,t,c,r,n,null)}var w6={};function T6(e,t,n,r){switch(t){case`div`:case`span`:case`svg`:case`path`:case`a`:case`g`:case`p`:case`li`:break;case`input`:var i=null,a=null,o=null,c=null,l=null,u=null,d=null;for(m in n){var f=n[m];if(n.hasOwnProperty(m)&&f!=null)switch(m){case`checked`:case`value`:break;case`defaultValue`:l=f;default:r.hasOwnProperty(m)||x6(e,t,m,null,r,f)}}for(var p in r){var m=r[p];if(f=n[p],r.hasOwnProperty(p)&&(m!=null||f!=null))switch(p){case`type`:m!==f&&(P=!0),a=m;break;case`name`:m!==f&&(P=!0),i=m;break;case`checked`:m!==f&&(P=!0),u=m;break;case`defaultChecked`:m!==f&&(P=!0),d=m;break;case`value`:m!==f&&(P=!0),o=m;break;case`defaultValue`:m!==f&&(P=!0),c=m;break;case`children`:case`dangerouslySetInnerHTML`:if(m!=null)throw Error(s(137,t));break;default:m!==f&&x6(e,t,p,m,r,f)}}si(e,o,c,l,u,d,a,i);return;case`select`:for(a in m=o=c=p=null,n)if(l=n[a],n.hasOwnProperty(a)&&l!=null)switch(a){case`value`:break;case`multiple`:m=l;default:r.hasOwnProperty(a)||x6(e,t,a,null,r,l)}for(i in r)if(a=r[i],l=n[i],r.hasOwnProperty(i)&&(a!=null||l!=null))switch(i){case`value`:a!==l&&(P=!0),p=a;break;case`defaultValue`:a!==l&&(P=!0),c=a;break;case`multiple`:a!==l&&(P=!0),o=a;default:a!==l&&x6(e,t,i,a,r,l)}t=c,n=o,r=m,p==null?!!r!=!!n&&(t==null?ui(e,!!n,n?[]:``,!1):ui(e,!!n,t,!0)):ui(e,!!n,p,!1);return;case`textarea`:for(c in m=p=null,n)if(i=n[c],n.hasOwnProperty(c)&&i!=null&&!r.hasOwnProperty(c))switch(c){case`value`:case`children`:break;default:x6(e,t,c,null,r,i)}for(o in r)if(i=r[o],a=n[o],r.hasOwnProperty(o)&&(i!=null||a!=null))switch(o){case`value`:i!==a&&(P=!0),p=i;break;case`defaultValue`:i!==a&&(P=!0),m=i;break;case`children`:break;case`dangerouslySetInnerHTML`:if(i!=null)throw Error(s(91));break;default:i!==a&&x6(e,t,o,i,r,a)}di(e,p,m);return;case`option`:for(var h in n)p=n[h],n.hasOwnProperty(h)&&p!=null&&!r.hasOwnProperty(h)&&(h===`selected`?e.selected=!1:x6(e,t,h,null,r,p));for(l in r)p=r[l],m=n[l],r.hasOwnProperty(l)&&p!==m&&(p!=null||m!=null)&&(l===`selected`?(p!==m&&(P=!0),e.selected=p&&typeof p!=`function`&&typeof p!=`symbol`):x6(e,t,l,p,r,m));return;case`img`:case`link`:case`area`:case`base`:case`br`:case`col`:case`embed`:case`hr`:case`keygen`:case`meta`:case`param`:case`source`:case`track`:case`wbr`:case`menuitem`:for(var g in n)p=n[g],n.hasOwnProperty(g)&&p!=null&&!r.hasOwnProperty(g)&&x6(e,t,g,null,r,p);for(u in r)if(p=r[u],m=n[u],r.hasOwnProperty(u)&&p!==m&&(p!=null||m!=null))switch(u){case`children`:case`dangerouslySetInnerHTML`:if(p!=null)throw Error(s(137,t));break;default:x6(e,t,u,p,r,m)}return;default:if(_i(t)){for(var _ in n)p=n[_],n.hasOwnProperty(_)&&p!==void 0&&!r.hasOwnProperty(_)&&S6(e,t,_,void 0,r,p);for(d in r)p=r[d],m=n[d],!r.hasOwnProperty(d)||p===m||p===void 0&&m===void 0||S6(e,t,d,p,r,m);return}}for(var v in n)p=n[v],n.hasOwnProperty(v)&&p!=null&&!r.hasOwnProperty(v)&&x6(e,t,v,null,r,p);for(f in r)p=r[f],m=n[f],!r.hasOwnProperty(f)||p===m||p==null&&m==null||x6(e,t,f,p,r,m)}function E6(e){switch(e){case`css`:case`script`:case`font`:case`img`:case`image`:case`input`:case`link`:return!0;default:return!1}}function eb(){if(typeof performance.getEntriesByType==`function`){for(var e=0,t=0,n=performance.getEntriesByType(`resource`),r=0;r<n.length;r++){var i=n[r],a=i.transferSize,o=i.initiatorType,s=i.duration;if(a&&s&&E6(o)){for(o=0,s=i.responseEnd,r+=1;r<n.length;r++){var c=n[r],l=c.startTime;if(l>s)break;var u=c.transferSize,d=c.initiatorType;u&&E6(d)&&(c=c.responseEnd,o+=u*(c<s?1:(s-l)/(c-l)))}if(--r,t+=8*(a+o)/(i.duration/1e3),e++,10<e)break}}if(0<e)return t/e/1e6}return navigator.connection&&typeof(e=navigator.connection.downlink)==`number`?e:5}var tb=null,nb=null;function rb(e){return e.nodeType===9?e:e.ownerDocument}function ib(e){switch(e){case`http://www.w3.org/2000/svg`:return 1;case`http://www.w3.org/1998/Math/MathML`:return 2;default:return 0}}function ab(e,t){if(e===0)switch(t){case`svg`:return 1;case`math`:return 2;default:return 0}return e===1&&t===`foreignObject`?0:e}function ob(e,t,n,r){return n=rb(n).createElement(e),n[er]=r,n[tr]=t,C6(n,e,t),N(n),n}function sb(e,t){return e===`textarea`||e===`noscript`||typeof t.children==`string`||typeof t.children==`number`||typeof t.children==`bigint`||typeof t.dangerouslySetInnerHTML==`object`&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var cb=null,lb=typeof setTimeout==`function`?setTimeout:void 0,ub=typeof clearTimeout==`function`?clearTimeout:void 0,db=typeof Promise==`function`?Promise:void 0,fb=typeof requestAnimationFrame==`function`?requestAnimationFrame:lb,pb=typeof queueMicrotask==`function`?queueMicrotask:db===void 0?lb:function(e){return db.resolve(null).then(e).catch(mb)};function mb(e){setTimeout(function(){throw e})}function hb(e){return e===`head`}function gb(e,t){var n=t,r=0;do{var i=n.nextSibling;if(e.removeChild(n),i&&i.nodeType===8){if((n=i.data)===`/$`||n===`/&`){if(r===0){e.removeChild(i),w7(t);return}r--}else if(n===`$`||n===`$?`||n===`$~`||n===`$!`||n===`&`)r++;else if(n===`html`)lx(e.ownerDocument.documentElement);else if(n===`head`){n=e.ownerDocument.head,lx(n);for(var a=n.firstChild;a;){var o=a.nextSibling,s=a.nodeName;a[sr]||s===`SCRIPT`||s===`STYLE`||s===`LINK`&&a.rel.toLowerCase()===`stylesheet`||n.removeChild(a),a=o}}else n===`body`&&lx(e.ownerDocument.body)}n=i}while(n);w7(t)}function _b(e,t){var n=e;e=0;do{var r=n.nextSibling;if(n.nodeType===1?t?(n._stashedDisplay=n.style.display,n.style.display=`none`):(n.style.display=n._stashedDisplay||``,n.getAttribute(`style`)===``&&n.removeAttribute(`style`)):n.nodeType===3&&(t?(n._stashedText=n.nodeValue,n.nodeValue=``):n.nodeValue=n._stashedText||``),r&&r.nodeType===8){if((n=r.data)===`/$`){if(e===0)break;e--}else n!==`$`&&n!==`$?`&&n!==`$~`&&n!==`$!`||e++}n=r}while(n)}function vb(e,t,n){if(t=CSS.escape(t)===t?t:`r-`+btoa(t).replace(/=/g,``),e.style.viewTransitionName=t,n!=null&&(e.style.viewTransitionClass=n),(n=getComputedStyle(e)).display===`inline`){if((t=e.getClientRects()).length===1)var r=1;else for(var i=r=0;i<t.length;i++){var a=t[i];0<a.width&&0<a.height&&r++}r===1&&(e=e.style,e.display=t.length===1?`inline-block`:`block`,e.marginTop=`-`+n.paddingTop,e.marginBottom=`-`+n.paddingBottom)}}function yb(e,t){e=e.style,t=t.style;var n=t==null?null:t.hasOwnProperty(`viewTransitionName`)?t.viewTransitionName:t.hasOwnProperty(`view-transition-name`)?t[`view-transition-name`]:null;e.viewTransitionName=n==null||typeof n==`boolean`?``:(``+n).trim(),n=t==null?null:t.hasOwnProperty(`viewTransitionClass`)?t.viewTransitionClass:t.hasOwnProperty(`view-transition-class`)?t[`view-transition-class`]:null,e.viewTransitionClass=n==null||typeof n==`boolean`?``:(``+n).trim(),e.display===`inline-block`&&(t==null?e.display=e.margin=``:(n=t.display,e.display=n==null||typeof n==`boolean`?``:n,(n=t.margin)==null?(n=t.hasOwnProperty(`marginTop`)?t.marginTop:t[`margin-top`],e.marginTop=n==null||typeof n==`boolean`?``:n,t=t.hasOwnProperty(`marginBottom`)?t.marginBottom:t[`margin-bottom`],e.marginBottom=t==null||typeof t==`boolean`?``:t):e.margin=n))}function bb(e,t,n){return n=n.ownerDocument.defaultView,{rect:e,abs:t.position===`absolute`||t.position===`fixed`,clip:t.clipPath!==`none`||t.overflow!==`visible`||t.filter!==`none`||t.mask!==`none`||t.mask!==`none`||t.borderRadius!==`0px`,view:0<=e.bottom&&0<=e.right&&e.top<=n.innerHeight&&e.left<=n.innerWidth}}function xb(e){return bb(e.getBoundingClientRect(),getComputedStyle(e),e)}function Sb(e){var t=e.getBoundingClientRect();t=new DOMRect(t.x+2e4,t.y+2e4,t.width,t.height);var n=getComputedStyle(e);return bb(t,n,e)}function Cb(e){return e.documentElement.clientHeight}function wb(e){this.addEventListener(`load`,e),this.addEventListener(`error`,e)}function Tb(e,t,n,r,i,a,o,s,c){var l=t.nodeType===9?t:t.ownerDocument;try{var u=l.startViewTransition({update:function(){var t=l.defaultView,n=t.navigation&&t.navigation.transition,o=l.fonts.status;r();var s=[];if(o===`loaded`&&(Cb(l),l.fonts.status===`loading`&&s.push(l.fonts.ready)),o=s.length,e!==null)for(var c=e.suspenseyImages,u=0,d=0;d<c.length;d++){var f=c[d];if(!f.complete){var p=f.getBoundingClientRect();if(0<p.bottom&&0<p.right&&p.top<t.innerHeight&&p.left<t.innerWidth){if((u+=o5(f))>l5){s.length=o;break}f=new Promise(wb.bind(f)),s.push(f)}}}if(0<s.length)return t=Promise.race([Promise.all(s),new Promise(function(e){return setTimeout(e,500)})]).then(i,i),(n?Promise.allSettled([n.finished,t]):t).then(a,a);if(i(),n)return n.finished.then(a,a);a()},types:n});l.__reactViewTransition=u;var d=[];return u.ready.then(function(){for(var e=l.documentElement.getAnimations({subtree:!0}),t=0;t<e.length;t++){var n=e[t],r=n.effect,i=r.pseudoElement;if(i!=null&&i.startsWith(`::view-transition`)){d.push(n),n=r.getKeyframes();for(var a=i=void 0,s=!0,c=0;c<n.length;c++){var u=n[c],f=u.width;if(i===void 0)i=f;else if(i!==f){s=!1;break}if(f=u.height,a===void 0)a=f;else if(a!==f){s=!1;break}delete u.width,delete u.height,u.transform===`none`&&delete u.transform}s&&i!==void 0&&a!==void 0&&(r.setKeyframes(n),(s=getComputedStyle(r.target,r.pseudoElement)).width!==i||s.height!==a)&&(s=n[0],s.width=i,s.height=a,s=n[n.length-1],s.width=i,s.height=a,r.setKeyframes(n))}}o()},function(e){l.__reactViewTransition===u&&(l.__reactViewTransition=null);try{if(typeof e==`object`&&e)switch(e.name){case`InvalidStateError`:(e.message===`View transition was skipped because document visibility state is hidden.`||e.message===`Skipping view transition because document visibility state has become hidden.`||e.message===`Skipping view transition because viewport size changed.`||e.message===`Transition was aborted because of invalid state`)&&(e=null)}e!==null&&c(e)}finally{r(),i(),o()}}),u.finished.finally(function(){for(var e=0;e<d.length;e++)d[e].cancel();l.__reactViewTransition===u&&(l.__reactViewTransition=null),s()}),u}catch{return r(),i(),o(),null}}function Eb(e,t){this._scope=document.documentElement,this._selector=`::view-transition-`+e+`(`+t+`)`}Eb.prototype.animate=function(e,t){return t=typeof t==`number`?{duration:t}:w({},t),t.pseudoElement=this._selector,this._scope.animate(e,t)},Eb.prototype.getAnimations=function(){for(var e=this._scope,t=this._selector,n=e.getAnimations({subtree:!0}),r=[],i=0;i<n.length;i++){var a=n[i].effect;a!==null&&a.target===e&&a.pseudoElement===t&&r.push(n[i])}return r},Eb.prototype.getComputedStyle=function(){return getComputedStyle(this._scope,this._selector)};function e8(e){return{name:e,group:new Eb(`group`,e),imagePair:new Eb(`image-pair`,e),old:new Eb(`old`,e),new:new Eb(`new`,e)}}function t8(e){this._fragmentFiber=e,this._observers=this._eventListeners=null}t8.prototype.addEventListener=function(e,t,n){var r=null,i=null;if(!(n!=null&&typeof n!=`boolean`&&(r=n.signal||null)!==null&&r.aborted)){this._eventListeners===null&&(this._eventListeners=[]);var a=this._eventListeners;if(o8(a,e,t,n)===-1){var o=this,s=t;n!=null&&typeof n!=`boolean`&&!0===n.once&&(s=function(r){o.removeEventListener(e,t,n),typeof t==`function`?t.call(this,r):t.handleEvent(r)}),r!==null&&(i=o.removeEventListener.bind(o,e,t,n),r.addEventListener(`abort`,i,{once:!0}),i=r.removeEventListener.bind(r,`abort`,i)),r=i8(n),a.push({type:e,listener:t,optionsOrUseCapture:n,attachedListener:s,cleanup:i}),m(this._fragmentFiber.child,!1,n8,e,s,r)}this._eventListeners=a}};function n8(e,t,n,r){return y(e).addEventListener(t,n,r),!1}t8.prototype.removeEventListener=function(e,t,n){var r=this._eventListeners;if(r!==null&&(t=o8(r,e,t,n))!==-1){var i=r[t];n=i.attachedListener;var a=i.cleanup;i=i8(i.optionsOrUseCapture),m(this._fragmentFiber.child,!1,r8,e,n,i),r.splice(t,1),a!==null&&a()}};function r8(e,t,n,r){return y(e).removeEventListener(t,n,r),!1}function i8(e){return e!=null&&typeof e!=`boolean`&&(!0===e.once||e.signal instanceof AbortSignal)?{capture:e.capture,passive:e.passive}:e}function a8(e){return e==null?`c=0`:typeof e==`boolean`?`c=`+(e?`1`:`0`):`c=`+(e.capture?`1`:`0`)}function o8(e,t,n,r){if(e.length===0)return-1;r=a8(r);for(var i=0;i<e.length;i++){var a=e[i];if(a.type===t&&a.listener===n&&a8(a.optionsOrUseCapture)===r)return i}return-1}t8.prototype.dispatchEvent=function(e){var t=h(this._fragmentFiber);if(t===null)return!0;t=y(t);var n=this._eventListeners;if(n!==null&&0<n.length||!e.bubbles){var r=t.nodeType===9?t.createComment(``):document.createTextNode(``);if(n)for(var i=0;i<n.length;i++){var a=n[i];r.addEventListener(a.type,a.attachedListener,i8(a.optionsOrUseCapture))}if(t.appendChild(r),e=r.dispatchEvent(e),n)for(i=0;i<n.length;i++)a=n[i],r.removeEventListener(a.type,a.attachedListener,i8(a.optionsOrUseCapture));return t.removeChild(r),e}return t.dispatchEvent(e)},t8.prototype.focus=function(e){m(this._fragmentFiber.child,!0,s8,e,void 0,void 0)};function s8(e,t){return e.tag!==6&&(e=y(e),ox(e,t))}t8.prototype.focusLast=function(e){var t=[];m(this._fragmentFiber.child,!0,c8,t,void 0,void 0);for(var n=t.length-1;0<=n&&!s8(t[n],e);n--);};function c8(e,t){return t.push(e),!1}t8.prototype.blur=function(){var e=h(this._fragmentFiber);e!==null&&(e=y(e),(e=rb(e).activeElement)!==null&&m(this._fragmentFiber.child,!1,l8,e,void 0,void 0))};function l8(e,t){return e.tag===6?!1:(e=y(e))===t||e.contains(t)?(t.blur(),!0):!1}t8.prototype.observeUsing=function(e){this._observers===null&&(this._observers=new Set),this._observers.add(e),m(this._fragmentFiber.child,!1,u8,e,void 0,void 0)};function u8(e,t){return e.tag===6||(e=y(e),t.observe(e)),!1}t8.prototype.unobserveUsing=function(e){var t=this._observers;if(t!==null&&t.has(e)){t.delete(e),m(this._fragmentFiber.child,!1,d8,e,void 0,void 0);for(var n=t=0;n<f8.length;n++){var r=f8[n];r.fragmentInstance===this&&r.observer===e?e.unobserve(r.instance):f8[t++]=r}f8.length=t}};function d8(e,t){return e.tag===6||(e=y(e),t.unobserve(e)),!1}var f8=[],p8=!1;function m8(e,t,n){f8.push({fragmentInstance:e,observer:t,instance:n}),p8||(p8=!0,function(e){fb(function(){fb(function(t){return e(t)})})}(function(){p8=!1;var e=f8;f8=[];for(var t=0;t<e.length;t++){var n=e[t];n.observer.unobserve(n.instance)}}))}t8.prototype.getClientRects=function(){var e=[];return m(this._fragmentFiber.child,!1,h8,e,void 0,void 0),e};function h8(e,t){if(e.tag===6){e=e.stateNode;var n=e.ownerDocument.createRange();n.selectNodeContents(e),t.push.apply(t,n.getClientRects())}else e=y(e),t.push.apply(t,e.getClientRects());return!1}t8.prototype.getRootNode=function(e){var t=h(this._fragmentFiber);return t===null?this:y(t).getRootNode(e)},t8.prototype.compareDocumentPosition=function(e){var t=h(this._fragmentFiber);if(t===null)return Node.DOCUMENT_POSITION_DISCONNECTED;var n=[];m(this._fragmentFiber.child,!1,c8,n,void 0,void 0);var r=y(t);if(n.length===0){if(n=r,g(this._fragmentFiber)){e:{for(t=this._fragmentFiber.return;t!==null;){if(t.tag===4){t=t.stateNode.containerInfo;break e}if(t.tag===3||t.tag===5||t.tag===27)break;t=t.return}t=null}t!=null&&(n=t)}t=this._fragmentFiber;var i=r=n.compareDocumentPosition(e);return n===e?i=Node.DOCUMENT_POSITION_CONTAINS:r&Node.DOCUMENT_POSITION_CONTAINED_BY&&((n=_(t)[1])===null?i=Node.DOCUMENT_POSITION_PRECEDING:(e=y(n).compareDocumentPosition(e),i=e===0||e&Node.DOCUMENT_POSITION_FOLLOWING?Node.DOCUMENT_POSITION_FOLLOWING:Node.DOCUMENT_POSITION_PRECEDING)),i|=Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC}t=y(n[0]),i=y(n[n.length-1]);var a=g(this._fragmentFiber)?t.parentElement:r;if(a==null)return Node.DOCUMENT_POSITION_DISCONNECTED;r=a.compareDocumentPosition(t)&Node.DOCUMENT_POSITION_CONTAINED_BY,a=a.compareDocumentPosition(i)&Node.DOCUMENT_POSITION_CONTAINED_BY;var o=t.compareDocumentPosition(e),s=i.compareDocumentPosition(e),c=o&Node.DOCUMENT_POSITION_CONTAINED_BY||s&Node.DOCUMENT_POSITION_CONTAINED_BY;return s=r&&a&&o&Node.DOCUMENT_POSITION_FOLLOWING&&s&Node.DOCUMENT_POSITION_PRECEDING,(t=r&&t===e||a&&i===e||c||s?Node.DOCUMENT_POSITION_CONTAINED_BY:!r&&t===e||!a&&i===e?Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC:o)&Node.DOCUMENT_POSITION_DISCONNECTED||t&Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC||g8(t,this._fragmentFiber,n[0],n[n.length-1],e)?t:Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC};function g8(e,t,n,r,i){var a=ur(i);if(e&Node.DOCUMENT_POSITION_CONTAINED_BY){if(n=!!a)e:{for(;a!==null;){if(a.tag===7&&(a===t||a.alternate===t)){n=!0;break e}a=a.return}n=!1}return n}if(e&Node.DOCUMENT_POSITION_CONTAINS){if(a===null)return a=i.ownerDocument,i===a||i===a.documentElement||i===a.body;e:{for(a=t,t=h(t);a!==null;){if(!(a.tag!==5&&a.tag!==3&&a.tag!==27||a!==t&&a.alternate!==t)){a=!0;break e}a=a.return}a=!1}return a}return e&Node.DOCUMENT_POSITION_PRECEDING?((t=!!a)&&!(t=a===n)&&((t=C(n,a,S))===null?t=!1:(m(t,!0,ee,a,n),a=b,b=null,t=a!==null)),t):e&Node.DOCUMENT_POSITION_FOLLOWING?((t=!!a)&&!(t=a===r)&&((t=C(r,a,S))===null?t=!1:(m(t,!0,te,a,r),a=b,x=b=null,t=a!==null)),t):!1}function _8(e,t){var n=e.ownerDocument.createRange();n.selectNodeContents(e),e=n.getBoundingClientRect(),window.scrollTo(window.scrollX+e.left,t?window.scrollY+e.top:window.scrollY+e.bottom-window.innerHeight)}t8.prototype.scrollIntoView=function(e){if(typeof e==`object`)throw Error(s(566));var t=[];m(this._fragmentFiber.child,!1,c8,t,void 0,void 0);var n=!1!==e;if(t.length===0){var r=_(this._fragmentFiber);if((r=n?r[1]||r[0]||h(this._fragmentFiber):r[0]||r[1])===null)return;if(r.tag===6){e=y(r),_8(e,n);return}if((r=y(r)).nodeType!==9){if(r.nodeType===11){(n=`host`in r?r.host:null)!==null&&n.scrollIntoView(e);return}r.scrollIntoView(e)}}for(r=n?t.length-1:0;r!==(n?-1:t.length);){var i=t[r];i.tag===6?(i=y(i),_8(i,n)):y(i).scrollIntoView(e),r+=n?-1:1}};function v8(e,t){return e=y(e),y8(e,t),!1}function y8(e,t){e.reactFragments??=new Set,e.reactFragments.add(t)}function b8(e,t){var n=t._eventListeners;if(n!==null)for(var r=0;r<n.length;r++){var i=n[r];e.addEventListener(i.type,i.attachedListener,i8(i.optionsOrUseCapture))}e.nodeType!==3&&((n=t._observers)!==null&&n.forEach(function(n){for(var r=0,i=0;i<f8.length;i++){var a=f8[i];(a.fragmentInstance!==t||a.observer!==n||a.instance!==e)&&(f8[r++]=a)}f8.length=r,n.observe(e)}),y8(e,t))}function x8(e,t){var n=t._eventListeners;if(n!==null)for(var r=0;r<n.length;r++){var i=n[r];e.removeEventListener(i.type,i.attachedListener,i8(i.optionsOrUseCapture))}e.nodeType!==3&&((n=t._observers)!==null&&n.forEach(function(n){typeof n.rootMargin==`string`?m8(t,n,e):n.unobserve(e)}),e.reactFragments!=null&&e.reactFragments.delete(t))}function S8(e){var t=e.firstChild;for(t&&t.nodeType===10&&(t=t.nextSibling);t;){var n=t;switch(t=t.nextSibling,n.nodeName){case`HTML`:case`HEAD`:case`BODY`:S8(n),lr(n);continue;case`SCRIPT`:case`STYLE`:continue;case`LINK`:if(n.rel.toLowerCase()===`stylesheet`)continue}e.removeChild(n)}}function C8(e,t,n,r){for(;e.nodeType===1;){var i=n;if(e.nodeName.toLowerCase()!==t.toLowerCase()){if(!r&&(e.nodeName!==`INPUT`||e.type!==`hidden`))break}else if(!r){if(t===`input`&&e.type===`hidden`){var a=i.name==null?null:``+i.name;if(i.type===`hidden`&&e.getAttribute(`name`)===a)return e}else return e}else if(!e[sr])switch(t){case`meta`:if(!e.hasAttribute(`itemprop`))break;return e;case`link`:if((a=e.getAttribute(`rel`))===`stylesheet`&&e.hasAttribute(`data-precedence`)||a!==i.rel||e.getAttribute(`href`)!==(i.href==null||i.href===``?null:i.href)||e.getAttribute(`crossorigin`)!==(i.crossOrigin==null?null:i.crossOrigin)||e.getAttribute(`title`)!==(i.title==null?null:i.title))break;return e;case`style`:if(e.hasAttribute(`data-precedence`))break;return e;case`script`:if(((a=e.getAttribute(`src`))!==(i.src==null?null:i.src)||e.getAttribute(`type`)!==(i.type==null?null:i.type)||e.getAttribute(`crossorigin`)!==(i.crossOrigin==null?null:i.crossOrigin))&&a&&e.hasAttribute(`async`)&&!e.hasAttribute(`itemprop`))break;return e;default:return e}if((e=nx(e.nextSibling))===null)break}return null}function w8(e,t,n){if(t===``)return null;for(;e.nodeType!==3;)if((e.nodeType!==1||e.nodeName!==`INPUT`||e.type!==`hidden`)&&!n||(e=nx(e.nextSibling))===null)return null;return e}function T8(e,t){for(;e.nodeType!==8;)if((e.nodeType!==1||e.nodeName!==`INPUT`||e.type!==`hidden`)&&!t||(e=nx(e.nextSibling))===null)return null;return e}function E8(e){return e.data===`$?`||e.data===`$~`}function ex(e){return e.data===`$!`||e.data===`$?`&&e.ownerDocument.readyState!==`loading`}function tx(e,t){var n=e.ownerDocument;if(e.data===`$~`)e._reactRetry=t;else if(e.data!==`$?`||n.readyState!==`loading`)t();else{var r=function(){t(),n.removeEventListener(`DOMContentLoaded`,r)};n.addEventListener(`DOMContentLoaded`,r),e._reactRetry=r}}function nx(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if((t=e.data)===`$`||t===`$!`||t===`$?`||t===`$~`||t===`&`||t===`F!`||t===`F`)break;if(t===`/$`||t===`/&`)return null}}return e}var rx=null;function ix(e){e=e.nextSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n===`/$`||n===`/&`){if(t===0)return nx(e.nextSibling);t--}else n!==`$`&&n!==`$!`&&n!==`$?`&&n!==`$~`&&n!==`&`||t++}e=e.nextSibling}return null}function ax(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n===`$`||n===`$!`||n===`$?`||n===`$~`||n===`&`){if(t===0)return e;t--}else n!==`/$`&&n!==`/&`||t++}e=e.previousSibling}return null}function ox(e,t){function n(){r=!0}if(e.ownerDocument.activeElement===e)return!0;var r=!1;try{e.ownerDocument.addEventListener(`focus`,n,!0),(e.focus||HTMLElement.prototype.focus).call(e,t)}finally{e.ownerDocument.removeEventListener(`focus`,n,!0)}return r}function sx(e,t,n){switch(t=rb(n),e){case`html`:if(!(e=t.documentElement))throw Error(s(452));return e;case`head`:if(!(e=t.head))throw Error(s(453));return e;case`body`:if(!(e=t.body))throw Error(s(454));return e;default:throw Error(s(451))}}function cx(e,t,n){for(var r in n){var i=n[r];n.hasOwnProperty(r)&&i!=null&&x6(e,t,r,null,w6,i)}n.dangerouslySetInnerHTML!=null&&(e.textContent=``),e.onclick===xi&&(e.onclick=null),lr(e)}function lx(e){for(var t=e.attributes;t.length;)e.removeAttributeNode(t[0]);lr(e)}var ux=new Map,dx=new Set;function fx(e){if(typeof e.getRootNode==`function`){var t=e.getRootNode();if(t.nodeType===9||t.nodeType===11)return t}return e.nodeType===9?e:e.ownerDocument}var px=A.d;A.d={f:function(){var e=px.f(),t=c4();return e||t},r:function(e){var t=dr(e);t!==null&&t.tag===5&&t.type===`form`?Eh(t):px.r(e)},D:function(e){px.D(e),hx(`dns-prefetch`,e,null)},C:function(e,t){px.C(e,t),hx(`preconnect`,e,t)},L:function(e,t,n){px.L(e,t,n);var r=mx;if(r&&e&&t){var i=`link[rel="preload"][as="`+oi(t)+`"]`;t===`image`&&n&&n.imageSrcSet?(i+=`[imagesrcset="`+oi(n.imageSrcSet)+`"]`,typeof n.imageSizes==`string`&&(i+=`[imagesizes="`+oi(n.imageSizes)+`"]`)):i+=`[href="`+oi(e)+`"]`;var a=i;switch(t){case`style`:a=_x(e);break;case`script`:a=xx(e)}if(!(ux.has(a)||(e=w({rel:`preload`,href:t===`image`&&n&&n.imageSrcSet?void 0:e,as:t},n),ux.set(a,e),r.querySelector(i)!==null||t===`style`&&r.querySelector(vx(a))||t===`script`&&r.querySelector(Sx(a))))){var o=r.createElement(`link`);C6(o,`link`,e),t===`style`&&(o[cr]=!0,o.onload=o.onerror=function(){mr(o)}),N(o),r.head.appendChild(o)}}},m:function(e,t){px.m(e,t);var n=mx;if(n&&e){var r=t&&typeof t.as==`string`?t.as:`script`,i=`link[rel="modulepreload"][as="`+oi(r)+`"][href="`+oi(e)+`"]`,a=i;switch(r){case`audioworklet`:case`paintworklet`:case`serviceworker`:case`sharedworker`:case`worker`:case`script`:a=xx(e)}if(!ux.has(a)&&(e=w({rel:`modulepreload`,href:e},t),ux.set(a,e),n.querySelector(i)===null)){switch(r){case`audioworklet`:case`paintworklet`:case`serviceworker`:case`sharedworker`:case`worker`:case`script`:if(n.querySelector(Sx(a)))return}r=n.createElement(`link`),C6(r,`link`,e),N(r),n.head.appendChild(r)}}},X:function(e,t){px.X(e,t);var n=mx;if(n&&e){var r=pr(n).hoistableScripts,i=xx(e),a=r.get(i);a||((a=n.querySelector(Sx(i)))||(e=w({src:e,async:!0},t),(t=ux.get(i))&&Ex(e,t),a=n.createElement(`script`),N(a),C6(a,`link`,e),n.head.appendChild(a)),a={type:`script`,instance:a,count:1,state:null},r.set(i,a))}},S:function(e,t,n){px.S(e,t,n);var r=mx;if(r&&e){var i=pr(r).hoistableStyles,a=_x(e);t||=`default`;var o=i.get(a);if(!o){var s={loading:0,preload:null};if(o=r.querySelector(vx(a)))s.loading=5;else{e=w({rel:`stylesheet`,href:e,"data-precedence":t},n),(n=ux.get(a))&&Tx(e,n);var c=o=r.createElement(`link`);N(c),C6(c,`link`,e),c._p=new Promise(function(e,t){c.onload=e,c.onerror=t}),c.addEventListener(`load`,function(){s.loading|=1}),c.addEventListener(`error`,function(){s.loading|=2}),s.loading|=4,wx(o,t,r)}o={type:`stylesheet`,instance:o,count:1,state:s},i.set(a,o)}}},M:function(e,t){px.M(e,t);var n=mx;if(n&&e){var r=pr(n).hoistableScripts,i=xx(e),a=r.get(i);a||((a=n.querySelector(Sx(i)))||(e=w({src:e,async:!0,type:`module`},t),(t=ux.get(i))&&Ex(e,t),a=n.createElement(`script`),N(a),C6(a,`link`,e),n.head.appendChild(a)),a={type:`script`,instance:a,count:1,state:null},r.set(i,a))}}};var mx=typeof document>`u`?null:document;function hx(e,t,n){var r=mx;if(r&&typeof t==`string`&&t){var i=oi(t);i=`link[rel="`+e+`"][href="`+i+`"]`,typeof n==`string`&&(i+=`[crossorigin="`+n+`"]`),dx.has(i)||(dx.add(i),e={rel:e,crossOrigin:n,href:t},r.querySelector(i)===null&&(t=r.createElement(`link`),C6(t,`link`,e),N(t),r.head.appendChild(t)))}}function gx(e,t,n,r){var i=(i=tt.current)?fx(i):null;if(!i)throw Error(s(446));switch(e){case`meta`:case`title`:return null;case`style`:return typeof n.precedence==`string`&&typeof n.href==`string`?(n=_x(n.href),t=pr(i).hoistableStyles,(r=t.get(n))||(r={type:`style`,instance:null,count:0,state:null},t.set(n,r)),r):{type:`void`,instance:null,count:0,state:null};case`link`:if(n.rel===`stylesheet`&&typeof n.href==`string`&&typeof n.precedence==`string`){e=_x(n.href);var a=pr(i).hoistableStyles,o=a.get(e);if(o||(i=i.ownerDocument||i,o={type:`stylesheet`,instance:null,count:0,state:{loading:0,preload:null}},a.set(e,o),(a=i.querySelector(vx(e)))?a._p||(o.instance=a,o.state.loading=5):((a=ux.get(e))||(a={rel:`preload`,as:`style`,href:n.href,crossOrigin:n.crossOrigin,integrity:n.integrity,media:n.media,hrefLang:n.hrefLang,referrerPolicy:n.referrerPolicy},ux.set(e,a)),bx(i,e,a,o.state))),t&&r===null)throw Error(s(528,``));return o}if(t&&r!==null)throw Error(s(529,``));return null;case`script`:return t=n.async,typeof(n=n.src)==`string`&&t&&typeof t!=`function`&&typeof t!=`symbol`?(n=xx(n),t=pr(i).hoistableScripts,(r=t.get(n))||(r={type:`script`,instance:null,count:0,state:null},t.set(n,r)),r):{type:`void`,instance:null,count:0,state:null};default:throw Error(s(444,e))}}function _x(e){return`href="`+oi(e)+`"`}function vx(e){return`link[rel="stylesheet"][`+e+`]`}function yx(e){return w({},e,{"data-precedence":e.precedence,precedence:null})}function bx(e,t,n,r){if(t=e.querySelector(`link[rel="preload"][as="style"][`+t+`]`)){if(!0!==t[cr]){r.loading=1;return}}else t=e.createElement(`link`),t[cr]=!0,t.onload=t.onerror=mr.bind(null,t),C6(t,`link`,n),N(t),e.head.appendChild(t);r.preload=t,t.addEventListener(`load`,function(){return r.loading|=1}),t.addEventListener(`error`,function(){return r.loading|=2})}function xx(e){return`[src="`+oi(e)+`"]`}function Sx(e){return`script[async]`+e}function Cx(e,t,n){if(t.count++,t.instance===null)switch(t.type){case`style`:var r=e.querySelector(`style[data-href~="`+oi(n.href)+`"]`);if(r)return t.instance=r,N(r),r;var i=w({},n,{"data-href":n.href,"data-precedence":n.precedence,href:null,precedence:null});return r=(e.ownerDocument||e).createElement(`style`),N(r),C6(r,`style`,i),wx(r,n.precedence,e),t.instance=r;case`stylesheet`:i=_x(n.href);var a=e.querySelector(vx(i));if(a)return t.state.loading|=4,t.instance=a,N(a),a;r=yx(n),(i=ux.get(i))&&Tx(r,i),a=(e.ownerDocument||e).createElement(`link`),N(a);var o=a;return o._p=new Promise(function(e,t){o.onload=e,o.onerror=t}),C6(a,`link`,r),t.state.loading|=4,wx(a,n.precedence,e),t.instance=a;case`script`:return a=xx(n.src),(i=e.querySelector(Sx(a)))?(t.instance=i,N(i),i):(r=n,(i=ux.get(a))&&(r=w({},n),Ex(r,i)),e=e.ownerDocument||e,i=e.createElement(`script`),N(i),C6(i,`link`,r),e.head.appendChild(i),t.instance=i);case`void`:return null;default:throw Error(s(443,t.type))}else t.type===`stylesheet`&&!(t.state.loading&4)&&(r=t.instance,t.state.loading|=4,wx(r,n.precedence,e));return t.instance}function wx(e,t,n){for(var r=n.querySelectorAll(`link[rel="stylesheet"][data-precedence],style[data-precedence]`),i=r.length?r[r.length-1]:null,a=i,o=0;o<r.length;o++){var s=r[o];if(s.dataset.precedence===t)a=s;else if(a!==i)break}a?a.parentNode.insertBefore(e,a.nextSibling):(t=n.nodeType===9?n.head:n).insertBefore(e,t.firstChild)}function Tx(e,t){e.crossOrigin??=t.crossOrigin,e.referrerPolicy??=t.referrerPolicy,e.title??=t.title}function Ex(e,t){e.crossOrigin??=t.crossOrigin,e.referrerPolicy??=t.referrerPolicy,e.integrity??=t.integrity}var e5=null;function t5(e,t,n){if(e5===null){var r=new Map,i=e5=new Map;i.set(n,r)}else i=e5,(r=i.get(n))||(r=new Map,i.set(n,r));if(r.has(e))return r;for(r.set(e,null),n=n.getElementsByTagName(e),i=0;i<n.length;i++){var a=n[i];if(!(a[sr]||a[er]||e===`link`&&a.getAttribute(`rel`)===`stylesheet`)&&a.namespaceURI!==`http://www.w3.org/2000/svg`){var o=a.getAttribute(t)||``;o=e+o;var s=r.get(o);s?s.push(a):r.set(o,[a])}}return r}function n5(e,t,n){(e=e.ownerDocument||e).head.insertBefore(n,t===`title`?e.querySelector(`head > title`):null)}function r5(e,t,n){if(n===1||t.itemProp!=null)return!1;switch(e){case`meta`:case`title`:return!0;case`style`:if(typeof t.precedence!=`string`||typeof t.href!=`string`||t.href===``)break;return!0;case`link`:if(typeof t.rel!=`string`||typeof t.href!=`string`||t.href===``||t.onLoad||t.onError)break;return t.rel!==`stylesheet`||(e=t.disabled,typeof t.precedence==`string`&&e==null);case`script`:if(t.async&&typeof t.async!=`function`&&typeof t.async!=`symbol`&&!t.onLoad&&!t.onError&&t.src&&typeof t.src==`string`)return!0}return!1}function i5(e,t){return e===`img`&&t.src!=null&&t.src!==``&&t.onLoad==null&&t.loading!==`lazy`}function a5(e){return!(e.type===`stylesheet`&&!(e.state.loading&3))}function o5(e){return(e.width||100)*(e.height||100)*(typeof devicePixelRatio==`number`?devicePixelRatio:1)*.25}function s5(e,t){typeof t.decode==`function`&&(e.imgCount++,t.complete||(e.imgBytes+=o5(t),e.suspenseyImages.push(t)),e=p5.bind(e),t.decode().then(e,e))}function c5(e,t,n,r){if(n.type===`stylesheet`&&(typeof r.media!=`string`||!1!==matchMedia(r.media).matches)&&!(n.state.loading&4)){if(n.instance===null){var i=_x(r.href),a=t.querySelector(vx(i));if(a){typeof(t=a._p)==`object`&&t&&typeof t.then==`function`&&(e.count++,e=f5.bind(e),t.then(e,e)),n.state.loading|=4,n.instance=a,N(a);return}a=t.ownerDocument||t,r=yx(r),(i=ux.get(i))&&Tx(r,i),a=a.createElement(`link`),N(a);var o=a;o._p=new Promise(function(e,t){o.onload=e,o.onerror=t}),C6(a,`link`,r),n.instance=a}e.stylesheets===null&&(e.stylesheets=new Map),e.stylesheets.set(n,t),(t=n.state.preload)&&!(n.state.loading&3)&&(e.count++,n=f5.bind(e),t.addEventListener(`load`,n),t.addEventListener(`error`,n))}}var l5=0;function u5(e,t){return e.stylesheets&&e.count===0&&h5(e,e.stylesheets),0<e.count||0<e.imgCount?function(n){var r=setTimeout(function(){if(e.stylesheets&&h5(e,e.stylesheets),e.unsuspend){var t=e.unsuspend;e.unsuspend=null,t()}},6e4+t);0<e.imgBytes&&l5===0&&(l5=62500*eb());var i=setTimeout(function(){if(e.waitingForImages=!1,e.count===0&&(e.stylesheets&&h5(e,e.stylesheets),e.unsuspend)){var t=e.unsuspend;e.unsuspend=null,t()}},(e.imgBytes>l5?50:800)+t);return e.unsuspend=n,function(){e.unsuspend=null,clearTimeout(r),clearTimeout(i)}}:null}function d5(e){if(e.count===0&&(e.imgCount===0||!e.waitingForImages)){if(e.stylesheets)h5(e,e.stylesheets);else if(e.unsuspend){var t=e.unsuspend;e.unsuspend=null,t()}}}function f5(){this.count--,d5(this)}function p5(){this.imgCount--,d5(this)}var m5=null;function h5(e,t){e.stylesheets=null,e.unsuspend!==null&&(e.count++,m5=new Map,t.forEach(g5,e),m5=null,f5.call(e))}function g5(e,t){if(!(t.state.loading&4)){var n=m5.get(e);if(n)var r=n.get(null);else{n=new Map,m5.set(e,n);for(var i=e.querySelectorAll(`link[data-precedence],style[data-precedence]`),a=0;a<i.length;a++){var o=i[a];(o.nodeName===`LINK`||o.getAttribute(`media`)!==`not all`)&&(n.set(o.dataset.precedence,o),r=o)}r&&n.set(null,r)}i=t.instance,o=i.getAttribute(`data-precedence`),(a=n.get(o)||r)===r&&n.set(null,i),n.set(o,i),this.count++,r=f5.bind(this),i.addEventListener(`load`,r),i.addEventListener(`error`,r),a?a.parentNode.insertBefore(i,a.nextSibling):(e=e.nodeType===9?e.head:e).insertBefore(i,e.firstChild),t.state.loading|=4}}var _5={$$typeof:ae,Provider:null,Consumer:null,_currentValue:xe,_currentValue2:xe,_threadCount:0};function v5(e,t,n,r,i,a,o,s,c){this.tag=1,this.containerInfo=e,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=gn(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=gn(0),this.hiddenUpdates=gn(null),this.identifierPrefix=r,this.onUncaughtError=i,this.onCaughtError=a,this.onRecoverableError=o,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=c,this.transitionTypes=null,this.incompleteTransitions=new Map}function y5(e,t,n,r,i,a,o,s,c,l,u,d){return e=new v5(e,t,n,o,c,l,u,d,s),t=1,!0===a&&(t|=24),a=al(3,null,null,t),e.current=a,a.stateNode=e,t=id(),t.refCount++,e.pooledCache=t,t.refCount++,a.memoizedState={element:r,isDehydrated:n,cache:t},pf(a),e}function b5(e,t,n,r,i,a){i=function(e){return e?e=rl:rl}(i),r.context===null?r.context=i:r.pendingContext=i,r=hf(t),r.payload={element:n},(a=a===void 0?null:a)!==null&&(r.callback=a),(n=gf(e,r,t))!==null&&(r4(n,e,t),_f(n,e,t))}function x5(e,t){if((e=e.memoizedState)!==null&&e.dehydrated!==null){var n=e.retryLane;e.retryLane=n!==0&&n<t?n:t}}function S5(e,t){x5(e,t),(e=e.alternate)&&x5(e,t)}function C5(e){if(e.tag===13||e.tag===31){var t=el(e,67108864);t!==null&&r4(t,e,67108864),S5(e,67108864)}}function w5(e){if(e.tag===13||e.tag===31){var t=e4();t=Sn(t);var n=el(e,t);n!==null&&r4(n,e,t),S5(e,t)}}var T5=!0;function E5(e,t,n,r){var i=k.T;k.T=null;var a=A.p;try{A.p=2,t7(e,t,n,r)}finally{A.p=a,k.T=i}}function e7(e,t,n,r){var i=k.T;k.T=null;var a=A.p;try{A.p=8,t7(e,t,n,r)}finally{A.p=a,k.T=i}}function t7(e,t,n,r){if(T5){var i=n7(r);if(i===null)f6(e,t,r,r7,n),m7(e,r);else if(g7(i,e,t,n,r))r.stopPropagation();else if(m7(e,r),t&4&&-1<p7.indexOf(e)){for(;i!==null;){var a=dr(i);if(a!==null)switch(a.tag){case 3:if((a=a.stateNode).current.memoizedState.isDehydrated){var o=un(a.pendingLanes);if(o!==0){var s=a;for(s.pendingLanes|=2,s.entangledLanes|=2;o;){var c=1<<31-rn(o);s.entanglements[1]|=c,o&=~c}x3(a),!(Y&6)&&(f2=vt()+500,S3(0,!1))}}break;case 31:case 13:(s=el(a,2))!==null&&r4(s,a,2),c4(),S5(a,2)}if((a=n7(r))===null&&f6(e,t,r,r7,n),a===i)break;i=a}i!==null&&r.stopPropagation()}else f6(e,t,r,null,n)}}function n7(e){return e=Ci(e),i7(e)}var r7=null;function i7(e){if(r7=null,(e=ur(e))!==null){var t=c(e);if(t===null)e=null;else{var n=t.tag;if(n===13){if((e=l(t))!==null)return e;e=null}else if(n===31){if((e=u(t))!==null)return e;e=null}else if(n===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null)}}return r7=e,null}function a7(e){switch(e){case`beforetoggle`:case`cancel`:case`click`:case`close`:case`contextmenu`:case`copy`:case`cut`:case`auxclick`:case`dblclick`:case`dragend`:case`dragstart`:case`drop`:case`focusin`:case`focusout`:case`input`:case`invalid`:case`keydown`:case`keypress`:case`keyup`:case`mousedown`:case`mouseup`:case`paste`:case`pause`:case`play`:case`pointercancel`:case`pointerdown`:case`pointerup`:case`ratechange`:case`reset`:case`seeked`:case`submit`:case`toggle`:case`touchcancel`:case`touchend`:case`touchstart`:case`volumechange`:case`change`:case`selectionchange`:case`textInput`:case`compositionstart`:case`compositionend`:case`compositionupdate`:case`beforeblur`:case`afterblur`:case`beforeinput`:case`blur`:case`fullscreenchange`:case`fullscreenerror`:case`focus`:case`hashchange`:case`popstate`:case`select`:case`selectstart`:return 2;case`drag`:case`dragenter`:case`dragexit`:case`dragleave`:case`dragover`:case`mousemove`:case`mouseout`:case`mouseover`:case`pointermove`:case`pointerout`:case`pointerover`:case`resize`:case`scroll`:case`touchmove`:case`wheel`:case`mouseenter`:case`mouseleave`:case`pointerenter`:case`pointerleave`:return 8;case`message`:switch(yt()){case bt:return 2;case xt:return 8;case St:case Ct:return 32;case wt:return 268435456;default:return 32}default:return 32}}var o7=!1,s7=null,c7=null,l7=null,u7=new Map,d7=new Map,f7=[],p7=`mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset`.split(` `);function m7(e,t){switch(e){case`focusin`:case`focusout`:s7=null;break;case`dragenter`:case`dragleave`:c7=null;break;case`mouseover`:case`mouseout`:l7=null;break;case`pointerover`:case`pointerout`:u7.delete(t.pointerId);break;case`gotpointercapture`:case`lostpointercapture`:d7.delete(t.pointerId)}}function h7(e,t,n,r,i,a){return e===null||e.nativeEvent!==a?(e={blockedOn:t,domEventName:n,eventSystemFlags:r,nativeEvent:a,targetContainers:[i]},t!==null&&(t=dr(t))!==null&&C5(t),e):(e.eventSystemFlags|=r,t=e.targetContainers,i!==null&&t.indexOf(i)===-1&&t.push(i),e)}function g7(e,t,n,r,i){switch(t){case`focusin`:return s7=h7(s7,e,t,n,r,i),!0;case`dragenter`:return c7=h7(c7,e,t,n,r,i),!0;case`mouseover`:return l7=h7(l7,e,t,n,r,i),!0;case`pointerover`:var a=i.pointerId;return u7.set(a,h7(u7.get(a)||null,e,t,n,r,i)),!0;case`gotpointercapture`:return a=i.pointerId,d7.set(a,h7(d7.get(a)||null,e,t,n,r,i)),!0}return!1}function _7(e){var t=ur(e.target);if(t!==null){var n=c(t);if(n!==null){if((t=n.tag)===13){if((t=l(n))!==null){e.blockedOn=t,Tn(e.priority,function(){w5(n)});return}}else if(t===31){if((t=u(n))!==null){e.blockedOn=t,Tn(e.priority,function(){w5(n)});return}}else if(t===3&&n.stateNode.current.memoizedState.isDehydrated){e.blockedOn=n.tag===3?n.stateNode.containerInfo:null;return}}}e.blockedOn=null}function v7(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var n=n7(e.nativeEvent);if(n===null){n=e.nativeEvent;var r=new n.constructor(n.type,n);Si=r,n.target.dispatchEvent(r),Si=null}else return(t=dr(n))!==null&&C5(t),e.blockedOn=n,!1;t.shift()}return!0}function y7(e,t,n){v7(e)&&n.delete(t)}function b7(){o7=!1,s7!==null&&v7(s7)&&(s7=null),c7!==null&&v7(c7)&&(c7=null),l7!==null&&v7(l7)&&(l7=null),u7.forEach(y7),d7.forEach(y7)}function x7(e,n){e.blockedOn===n&&(e.blockedOn=null,o7||(o7=!0,t.unstable_scheduleCallback(t.unstable_NormalPriority,b7)))}var S7=null;function C7(e){S7!==e&&(S7=e,t.unstable_scheduleCallback(t.unstable_NormalPriority,function(){S7===e&&(S7=null);for(var t=0;t<e.length;t+=3){var n=e[t],r=e[t+1],i=e[t+2];if(typeof r!=`function`){if(i7(r||n)===null)continue;break}var a=dr(n);a!==null&&(e.splice(t,3),t-=3,wh(a,{pending:!0,data:i,method:n.method,action:r},r,i))}}))}function w7(e){function t(t){return x7(t,e)}s7!==null&&x7(s7,e),c7!==null&&x7(c7,e),l7!==null&&x7(l7,e),u7.forEach(t),d7.forEach(t);for(var n=0;n<f7.length;n++){var r=f7[n];r.blockedOn===e&&(r.blockedOn=null)}for(;0<f7.length&&(n=f7[0]).blockedOn===null;)_7(n),n.blockedOn===null&&f7.shift();if((n=(e.ownerDocument||e).$$reactFormReplay)!=null)for(r=0;r<n.length;r+=3){var i=n[r],a=n[r+1],o=i[tr]||null;if(typeof a==`function`)o||C7(n);else if(o){var s=null;if(a&&a.hasAttribute(`formAction`)){if(i=a,o=a[tr]||null)s=o.formAction;else if(i7(i)!==null)continue}else s=o.action;typeof s==`function`?n[r+1]=s:(n.splice(r,3),r-=3),C7(n)}}}function T7(){function e(e){e.canIntercept&&e.info===`react-transition`&&e.intercept({handler:function(){return new Promise(function(e){return i=e})},focusReset:`manual`,scroll:`manual`})}function t(){i!==null&&(i(),i=null),r||setTimeout(n,20)}function n(){if(!r&&!navigation.transition){var e=navigation.currentEntry;e&&e.url!=null&&navigation.navigate(e.url,{state:e.getState(),info:`react-transition`,history:`replace`})}}if(typeof navigation==`object`){var r=!1,i=null;return navigation.addEventListener(`navigate`,e),navigation.addEventListener(`navigatesuccess`,t),navigation.addEventListener(`navigateerror`,t),setTimeout(n,100),function(){r=!0,navigation.removeEventListener(`navigate`,e),navigation.removeEventListener(`navigatesuccess`,t),navigation.removeEventListener(`navigateerror`,t),i!==null&&(i(),i=null)}}}function E7(e){this._internalRoot=e}e9.prototype.render=E7.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(s(409));b5(t.current,e4(),e,t,null,null)},e9.prototype.unmount=E7.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;b5(e.current,2,null,e,null,null),c4(),t[nr]=null}};function e9(e){this._internalRoot=e}e9.prototype.unstable_scheduleHydration=function(e){if(e){var t=wn();e={blockedOn:null,target:e,priority:t};for(var n=0;n<f7.length&&t!==0&&t<f7[n].priority;n++);f7.splice(n,0,e),n===0&&_7(e)}};var t9=r.version;if(t9!==`19.3.1`)throw Error(s(527,t9,`19.3.1`));A.findDOMNode=function(e){var t=e._reactInternals;if(t===void 0)throw typeof e.render==`function`?Error(s(188)):(e=Object.keys(e).join(`,`),Error(s(268,e)));return e=f(t),e=e===null?null:p(e),e=e===null?null:e.stateNode};var n9={bundleType:0,version:`19.3.1`,rendererPackageName:`react-dom`,currentDispatcherRef:k,reconcilerVersion:`19.3.1`};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`){var r9=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!r9.isDisabled&&r9.supportsFiber)try{en=r9.inject(n9),tn=r9}catch{}}e.createRoot=function(e,t){if(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)throw Error(s(299));var n=!1,r=``,i=bg,a=xg,o=Sg;return t!=null&&(!0===t.unstable_strictMode&&(n=!0),t.identifierPrefix!==void 0&&(r=t.identifierPrefix),t.onUncaughtError!==void 0&&(i=t.onUncaughtError),t.onCaughtError!==void 0&&(a=t.onCaughtError),t.onRecoverableError!==void 0&&(o=t.onRecoverableError)),t=y5(e,1,!1,null,null,n,r,null,i,a,o,T7),e[nr]=t.current,u6(e),new E7(t)}})),c=e(((e,t)=>{function n(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE==`function`)try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n)}catch(e){console.error(e)}}n(),t.exports=s()})),l=n(),u=c(),d=[`hp`,`atk`,`def`,`mag`,`res`,`spd`,`crit`,`critdmg`,`dodge`],f=[`might`,`grit`,`hustle`,`luck`,`sorcery`],p=[`atk`,`critdmg`,`hp`,`def`,`spd`,`dodge`,`crit`,`goldfind`,`mag`,`res`],m=[`common`,`uncommon`,`rare`,`epic`,`legendary`,`mythic`,`absurd`],h=[`weapon`,`armor`,`trinket`],g=[`ATK`,`DEF`,`HP`,`MAG`,`RES`,`SPD`,`CRIT`,`CRITDMG`,`DODGE`,`ATK_SPD`,`HP_DEF`,`MAG_RES`,`GOLDFIND`],_=[`goblin_grunt`,`slime_intern`,`goblin_shaman`,`skeleton_clerk`,`mimic_accountant`,`imp_marketing`,`ogre_bouncer`,`spider_hr`],v=[`hellhound_courier`,`gargoyle_night_guard`,`kobold_trap_technician`,`orc_union_rep`,`mummy_records_clerk`,`gremlin_it`,`cultist_compliance_officer`,`wisp_consultant`,`succubus_sales_rep`,`lich_accountant`,`minotaur_middle_manager`,`werewolf_night_lead`,`banshee_receptionist`,`plague_doctor`,`brimstone_golem_doorman`,`wraith_auditor`,`fallen_angel_chaplain`,`beholder_auditor`,`djinn_concierge`,`chimera_liaison`,`hydra_board_member`,`dragon_cfo`,`kraken_logistics_chief`,`archdemon_vp`],y=[..._,...v],b=[`common`,`uncommon`,`rare`,`epic`,`legendary`,`mythic`],x=[`knight`,`mage`,`cleric`,`rogue`,`ranger`,`barbarian`,`bard`,`paladin`],ee=[`champion_paladin`,`champion_archmage`,`champion_bard`],te=[`stat_pct`,`heal_after_wave`,`revive_once`,`lifesteal`,`thorns`,`gold_pct`,`souls_pct`,`double_strike_chance`,`shield_start`,`execute_below`],S=[`start`,`minion_room`,`trap`,`vault`,`campfire`,`shrine`,`build`,`card_shrine`,`memo`,`corridor`],C=[`sorting`,`dead_letter`,`walk_in`,`grill`],w=[`spikes`,`fire_jet`,`ice_floor`,`lightning_rod`,`poison_gas`,`net`],T=[`throwing_stars`,`fireball`,`chain_lightning`,`ice_shard`,`poison_cloud`,`meteor`,`paper_cut`,`arcane_memo`],ne=[`burn`,`freeze`,`shock`,`poison`,`bleed`],E=[`basement`,`crypt`,`vault`,`sewer`,`foundry`,`tower`],re=[`gold_gain`,`gold_loss`,`party_heal`,`party_damage`,`party_buff`,`monster_heal`,`trap_upgrade`,`card_draw`,`soul_gain`,`nothing`],D=[`mini`,`mid`,`final`],O=(e,t,n,r,i,a,o,s)=>({hp:e,atk:t,def:n,mag:r,res:i,spd:a,crit:o,critdmg:0,dodge:s}),ie={hellhound_courier:{role:`bruiser`,attack:`physical`,base:O(115,22,9,0,8,130,10,8),special:`drain`,unlockRank:2,rarity:`uncommon`},gargoyle_night_guard:{role:`tank`,attack:`physical`,base:O(230,16,24,0,12,70,3,0),special:`counter`,unlockRank:2,rarity:`uncommon`,taunt:!0},kobold_trap_technician:{role:`caster`,attack:`physical`,base:O(90,19,7,0,9,105,8,8),special:`trapcraft`,unlockRank:2,rarity:`uncommon`,targetsBack:!0},orc_union_rep:{role:`bruiser`,attack:`physical`,base:O(150,24,12,0,8,90,7,2),special:`howl`,unlockRank:2,rarity:`uncommon`},mummy_records_clerk:{role:`tank`,attack:`physical`,base:O(210,14,16,0,16,72,3,1),special:`regrow`,unlockRank:2,rarity:`uncommon`,taunt:!0},gremlin_it:{role:`caster`,attack:`magic`,base:O(80,6,5,21,12,120,6,9),special:`multi`,unlockRank:2,rarity:`uncommon`},cultist_compliance_officer:{role:`support`,attack:`magic`,base:O(100,8,8,18,16,92,3,3),special:`cleanse`,unlockRank:2,rarity:`uncommon`},wisp_consultant:{role:`caster`,attack:`magic`,base:O(75,5,5,22,14,115,6,14),special:`charm`,unlockRank:2,rarity:`uncommon`},succubus_sales_rep:{role:`caster`,attack:`magic`,base:O(90,7,6,24,14,110,8,9),special:`charm`,unlockRank:4,rarity:`rare`},lich_accountant:{role:`support`,attack:`magic`,base:O(95,6,7,22,18,88,3,3),special:`raise`,unlockRank:4,rarity:`rare`},minotaur_middle_manager:{role:`bruiser`,attack:`physical`,base:O(170,27,14,0,8,85,8,1),special:`rage`,unlockRank:4,rarity:`rare`},werewolf_night_lead:{role:`bruiser`,attack:`physical`,base:O(140,24,10,0,8,112,10,6),special:`howl`,unlockRank:4,rarity:`rare`},banshee_receptionist:{role:`caster`,attack:`magic`,base:O(85,6,6,22,16,105,5,10),special:`scream`,unlockRank:4,rarity:`rare`},plague_doctor:{role:`support`,attack:`magic`,base:O(105,8,9,20,16,90,3,3),special:`cleanse`,unlockRank:4,rarity:`rare`},brimstone_golem_doorman:{role:`tank`,attack:`physical`,base:O(270,18,24,0,14,62,3,0),special:`counter`,unlockRank:4,rarity:`rare`,taunt:!0},wraith_auditor:{role:`caster`,attack:`magic`,base:O(85,6,5,23,15,108,6,12),special:`drain`,unlockRank:4,rarity:`rare`},fallen_angel_chaplain:{role:`support`,attack:`magic`,base:O(115,10,10,22,18,95,4,4),special:`raise`,unlockRank:6,rarity:`epic`},beholder_auditor:{role:`caster`,attack:`magic`,base:O(100,6,8,25,16,92,6,3),special:`gaze`,unlockRank:6,rarity:`epic`},djinn_concierge:{role:`caster`,attack:`magic`,base:O(95,6,7,24,15,105,6,7),special:`hoard`,unlockRank:6,rarity:`epic`},chimera_liaison:{role:`bruiser`,attack:`physical`,base:O(160,26,12,0,10,100,9,3),special:`scream`,unlockRank:6,rarity:`epic`},hydra_board_member:{role:`tank`,attack:`physical`,base:O(260,20,22,0,16,78,4,1),special:`regrow`,unlockRank:1,rarity:`legendary`,taunt:!0},dragon_cfo:{role:`bruiser`,attack:`magic`,base:O(160,8,14,26,14,95,8,2),special:`hoard`,unlockRank:1,rarity:`legendary`},kraken_logistics_chief:{role:`bruiser`,attack:`physical`,base:O(180,24,16,0,12,90,7,2),special:`multi`,unlockRank:1,rarity:`legendary`},archdemon_vp:{role:`caster`,attack:`magic`,base:O(110,8,9,26,18,100,7,5),special:`howl`,unlockRank:1,rarity:`legendary`}},ae={common:1,uncommon:1.15,rare:1.32,epic:1.52,legendary:1.75,mythic:2.05},oe={common:1,uncommon:2,rare:4,epic:8,legendary:16,mythic:32},se=e=>e>=6?8:e>=4?5:e>=2?3:0,ce={rank:8,share:.25},le={maxRarity:`epic`,feeBase:250,feeTierGrowth:3,feeRankGrowth:1.42},ue={common:1,uncommon:2,rare:4,epic:6,legendary:1/0},de=[`common`,`uncommon`,`rare`,`epic`],fe=[[100,0,0,0],[80,20,0,0],[72,28,0,0],[62,28,10,0],[56,30,14,0],[50,30,15,5],[46,30,17,7],[42,30,19,9],[39,30,20,11],[36,30,21,13],[34,30,22,14],[32,30,23,15]],pe={gems:150,pity:3},me={gems:600,pity:3},he=m,ge={common:1,uncommon:1.5,rare:2.2,epic:3.2,legendary:4.6,mythic:6.6,absurd:9.5},_e={common:1,uncommon:1.3,rare:1.7,epic:2.2,legendary:2.9,mythic:3.8,absurd:5},ve={common:60,uncommon:25,rare:10,epic:4,legendary:.9,mythic:.1,absurd:0},ye={attributeBase:36,attributeGrowth:1.1,rankCostStep:1.6,soulBase:3,soulGrowth:1.15,gearBase:6,gearGrowth:1.07,hireBase:50,hireGrowth:1.07,freeHires:5,monsterLevelGrowth:.03,rankStatMult:1.15,crewStatMult:1.3,gearLevelGrowth:.1,gearPointGrowth:.02,enemyFloorGrowth:1.07,enemyWaveGrowth:.03,eliteMult:1.5,championMult:2.4,goldPerWave:10,goldFloorGrowth:1.065,soulsPerKill:1,xpPerWave:12,xpFloorGrowth:1.08,dropChance:.35,eliteDropChance:.7,waveHealPct:25,reviveHpPct:25,maxActions:120,specialEvery:3,overtimeAt:60,overtimeDamage:1.5,overtimeHeal:.5},be={might:{atk:4,critdmg:1},grit:{hp:4,def:3},hustle:{spd:1,dodge:.25},luck:{crit:.25,goldfind:3},sorcery:{mag:4,res:3}},k={atk:2,hp:2,def:2,mag:2,res:2,spd:1,goldfind:2,crit:.5,critdmg:1,dodge:.3},A=new Set([`crit`,`critdmg`,`dodge`]),xe={crit:100,dodge:60},Se=(e,t,n,r,i,a,o,s)=>({hp:e,atk:t,def:n,mag:r,res:i,spd:a,crit:o,critdmg:0,dodge:s}),Ce={goblin_grunt:{role:`bruiser`,attack:`physical`,base:Se(120,22,10,0,8,100,8,4),special:`double_strike`,unlockRank:1},slime_intern:{role:`tank`,attack:`physical`,base:Se(200,12,18,0,14,80,3,2),special:`shield_self`,unlockRank:1,taunt:!0},goblin_shaman:{role:`caster`,attack:`magic`,base:Se(90,6,6,24,14,95,5,4),special:`aoe_magic`,unlockRank:1},skeleton_clerk:{role:`support`,attack:`magic`,base:Se(100,8,8,18,16,90,3,3),special:`heal_ally`,unlockRank:1},mimic_accountant:{role:`bruiser`,attack:`physical`,base:Se(140,26,14,0,8,85,10,2),special:`opening_crit`,unlockRank:2},imp_marketing:{role:`caster`,attack:`magic`,base:Se(85,8,6,22,12,115,6,10),special:`weaken`,unlockRank:3},ogre_bouncer:{role:`tank`,attack:`physical`,base:Se(260,20,22,0,10,70,4,0),special:`stun_attacker`,unlockRank:4,taunt:!0},spider_hr:{role:`caster`,attack:`physical`,base:Se(95,20,8,0,10,110,8,8),special:`poison`,unlockRank:5},...ie},we=e=>Ce[e]?.rarity??`common`,Te=[`goblin_grunt`,`slime_intern`,`goblin_shaman`],j={knight:{role:`tank`,attack:`physical`,base:Se(150,14,18,0,10,80,4,2),special:`shield_self`,taunt:!0},mage:{role:`caster`,attack:`magic`,base:Se(80,4,5,22,14,95,5,3),special:`aoe_magic`},cleric:{role:`support`,attack:`magic`,base:Se(90,8,8,14,14,90,3,3),special:`heal_ally`},rogue:{role:`bruiser`,attack:`physical`,base:Se(85,18,6,0,8,125,20,10),special:`double_strike`},ranger:{role:`bruiser`,attack:`physical`,base:Se(90,17,7,0,8,105,10,6),special:`pierce`,targetsBack:!0},barbarian:{role:`bruiser`,attack:`physical`,base:Se(140,26,4,0,4,85,8,2),special:`rage`},bard:{role:`support`,attack:`magic`,base:Se(85,10,6,10,10,100,5,5),special:`haste_party`},paladin:{role:`tank`,attack:`physical`,base:Se(150,14,16,0,14,85,4,2),special:`self_heal`,taunt:!0}},Ee={ATK:{atk:8},DEF:{def:6},HP:{hp:40},MAG:{mag:8},RES:{res:6},SPD:{spd:4},CRIT:{crit:2},CRITDMG:{critdmg:6},DODGE:{dodge:1.5},ATK_SPD:{atk:5,spd:2.5},HP_DEF:{hp:25,def:4},MAG_RES:{mag:5,res:4},GOLDFIND:{goldfind:6}},et={soulTuning:2,blacksmith:3,overtime:4,businesses:6,board:7,prestige:8,absurdMerge:9},tt=(e,t=0)=>25*e+25*Math.max(0,Math.floor(t));function nt(e,t){let n=`${e.length}:${e}${t.length}:${t}`,r=0x811c9dc5;for(let e=0;e<n.length;e+=1)r^=n.charCodeAt(e),r=Math.imul(r,16777619);return r>>>0}function rt(e,t=`default`){let n=nt(e,t),r=()=>{n=n+0x6d2b79f5>>>0;let e=n;return e=Math.imul(e^e>>>15,e|1),((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0};return{nextUint32:r,nextFloat:()=>r()/4294967296}}var M={partiesBase:5,partiesGrowth:1.25,partiesCap:10,boardBase:24,boardStep:2,boardMax:40,alarmBase:[8,16,24],alarmMax:[12,24,36],heroBase:1.6,heroHpMult:2.2,tutorialMult:.45,onRamp:[.7,.8,.9,1],dungeonPower:2,dungeonEscalation:1.15,raidPower:.08,championMult:1.15,lapPower:.05,sizeMult:[0,2.3,1.45,1.15,1],potBase:250,potDungeonGrowth:1.42,potRaidGrowth:.08,championPot:2.5,ticketBase:12,heroGoldPct:8,vaultGrabPct:15,vaultInterestPct:50,vaultHealPct:10,campfireHealPct:25,campfireRevivePct:30,shrineBuffPct:10,theftPct:15,theftCapPots:1,consolationPct:12,replayDifficulty:.7,soulsPerHero:1,soulsDungeonGrowth:1.25,xpPerRaid:30,xpDungeonGrowth:1.25,xpLossMult:.5,heroGearChance:.8,roomLevelBonusPct:4,fortifyPct:25},it=e=>Math.min(M.partiesCap,Math.round(M.partiesBase*M.partiesGrowth**(Math.min(e,60)-1))),at=e=>Math.min(M.boardMax,M.boardBase+M.boardStep*(e-1)),ot=e=>E[(e-1)%E.length],st=(e,t)=>e>E.length?`${t} ${`I`.repeat(Math.min(3,Math.ceil(e/E.length)))}`:t,ct=(e,t)=>M.heroBase*M.dungeonPower**(e-1)*M.dungeonEscalation**((e-1)*(e-2)/2)*(1+M.raidPower*(t-1)),lt=(e,t,n)=>Math.round(M.potBase*M.potDungeonGrowth**(e-1)*(1+M.potRaidGrowth*(t-1))*(n?M.championPot:1)),ut=e=>Math.round(M.ticketBase*M.potDungeonGrowth**(e-1)),dt=(e,t)=>1+4*(e-1)+(t-1),ft={boss:{mini:1,mid:2,final:3},bossRanks:[3,6],bossMax:5,roomLevels:[1,15],room:[1,2]};ft.boss;var pt=(e,t)=>Math.min(ft.bossMax,ft.boss[e]+ft.bossRanks.filter(e=>t>=e).length);function mt(e){let t=ft.room[0];return ft.roomLevels.forEach((n,r)=>{e>=n&&(t=ft.room[r])}),t}var ht={strength:.7,salaryPct:3,types:[`slime_intern`,`goblin_grunt`,`goblin_shaman`,`skeleton_clerk`]},gt=e=>Math.max(1,Math.round(lt(e,1,!1)*ht.salaryPct/100)),_t=(e,t,n)=>Math.round((e===`minion_room`?30:24)*1.16**(t-1)*1.45**(n-1)),vt=(e,t)=>Math.round(60*1.45**(e-1)*1.25**t),yt={spikes:{damagePct:9},fire_jet:{damagePct:5,status:`burn`},ice_floor:{damagePct:3,status:`freeze`},lightning_rod:{damagePct:4,status:`shock`},poison_gas:{damagePct:3,status:`poison`},net:{damagePct:2}},bt=(e,t)=>Math.min(30,yt[e].damagePct+.8*(t-1)),xt=e=>Math.round(400*2.4**(e-1)),St=e=>e>=4?12:8;function Ct(e,t,n,r=10,i=1){let a=t/Math.max(1,r),o=200*M.potDungeonGrowth**(e-1)*(1+.05*t)*2**Math.floor(a/25)*(1+.1*n)*en(i);return Number.isFinite(o)?o:2**53-1}var wt=(e,t=1)=>3*M.soulsDungeonGrowth**(e-1)*en(t),Tt=.125,Et=(e,t)=>Math.round(xt(e)*.5*1.32**(t-1)),en=e=>{let t=Math.max(1,Math.floor(e));return(1+.25*(t-1))*2**Math.floor(t/10)},tn=e=>Math.round(2*1.25**(e-1)),nn={trapHit:1,battle:3,heroDowned:5},rn={firstClearBase:25,firstClearPerDungeon:5,champion:10,promotion:20},an=e=>rn.firstClearBase+rn.firstClearPerDungeon*e,on=e=>20*M.xpDungeonGrowth**(e-1),sn=[1,3,6,10,15,22,30,40,52,66,82],cn=e=>sn[e-1]??82+18*(e-11),ln=`{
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
`,un=`{
  "schemaVersion": 1,
  "stages": [
    {
      "id": "weapon",
      "name": "Blade Inspection",
      "floorNames": [
        "Loading Tang", "Bevel Intake", "Edge Calibration", "Rivet Corridor", "Sharpening Bay",
        "Warranty Bevel", "Spine Records", "Proof-Strike Vault", "Burr Appeals", "Final Edge Review"
      ]
    },
    {
      "id": "armor",
      "name": "Plate Compliance",
      "floorNames": [
        "Lining Reception", "Rivet Registry", "Gorget Landing", "Buckle Bridge", "Padding Annex",
        "Greave Storage", "Cuirass Records", "Visor Hearing", "Dent Appeals", "Pressure Review"
      ]
    },
    {
      "id": "trinket",
      "name": "Facet Appraisal",
      "floorNames": [
        "Clasp Reception", "Proof of Sparkle", "Ring-Size Counter", "Setting Workshop", "Facet Clerk's Desk",
        "Chain of Custody", "Prong Inspection", "Appraisal Vault", "Polish Appeals", "Final Valuation"
      ]
    },
    {
      "id": "absurd",
      "name": "Impossible Records",
      "floorNames": [
        "Provisional Entrance", "Infinite In-Tray", "Deferred Stairwell", "Reverse Filing", "Duplicate Mezzanine",
        "Unfolded Corridor", "Overflow Hour", "Signed Before Printing", "Missing Appendix", "End of the Beginning"
      ]
    }
  ],
  "seniorTitles": [
    "Senior Exception Auditor", "Principal Claims Examiner", "Director of Due Diligence",
    "Chief Variance Reviewer", "Senior Filing Adjudicator"
  ],
  "lines": {
    "start": [
      "Your bones covered the filing fee. Please step inside {item}.",
      "The audit crew is assembled. The auditors have prepared objections.",
      "Security has accepted your bones and issued a visitor lanyard.",
      "The entry fee is paid. The hallway inside {item} is now your problem."
    ],
    "floorCleared": [
      "Floor {floor} signed off. The mastery is already on the item.",
      "One floor settled. The crew gets a breather before the next hearing.",
      "Floor {floor} is cleared. File this under professional development.",
      "{item} has accepted the correction. The auditors have declined comment.",
      "The floor is cleared. Someone has to update the index tabs.",
      "The auditors withdrew their objections on floor {floor}."
    ],
    "seniorCleared": [
      "Senior review closed on floor {floor}. The bones and mastery have posted.",
      "The senior auditor released the bone reserve. The crew can leave with it.",
      "Floor {floor} has a senior signature. It is suspiciously legible.",
      "Senior review yielded extra mastery and bones. Keep the good copy."
    ],
    "cashOut": [
      "Audit closed. The item keeps all {mastery} mastery earned on this run.",
      "You stepped out with the mastery filed and the crew off the clock.",
      "The exit stamp is dry. Your corrections are already on the item.",
      "Handed in the lanyards. Kept the upgrades."
    ],
    "fallen": [
      "The crew fell on floor {floor}. All earlier mastery is safely on the item.",
      "The floor stands. The item has already kept the crew's earlier work.",
      "Emergency exit opened on floor {floor}. Filed mastery came with you.",
      "The crew is done for today. All cleared-floor improvements are on record."
    ]
  }
}
`,dn=`{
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
`,fn=`{
  "schemaVersion": 1,
  "investors": [
    {
      "id": "investor_01",
      "name": "Orrin Nightledger",
      "firm": "After Hours Capital",
      "title": "Managing Partner",
      "pitch": "I read your books after midnight. There was no daylight between the numbers and the horror. I would like to invest.",
      "signLine": "The night desk can file this before anyone turns on a light."
    },
    {
      "id": "investor_02",
      "name": "Cinder Flintwick",
      "firm": "Pilot Light Ventures",
      "title": "Founding Partner",
      "pitch": "I started with one pilot light and a permit to use it indoors. You've got the crew and that kind of promise.",
      "signLine": "The ink is fireproof. I insisted."
    },
    {
      "id": "investor_03",
      "name": "Garran Stonevest",
      "firm": "Cornice Holdings",
      "title": "Chair of Acquisitions",
      "pitch": "My last holding sat on a roof for two centuries. I can afford to be patient when the foundations are this sound.",
      "signLine": "One signature should do. I can carve another if needed."
    },
    {
      "id": "investor_04",
      "name": "Neris Inkcurrent",
      "firm": "Undertow Partners",
      "title": "Deal Lead",
      "pitch": "I brought one copy of the deal for each arm. That last set of initials is a lot less daunting with the right anatomy.",
      "signLine": "I'll provide the ink. I've had a very productive morning."
    },
    {
      "id": "investor_05",
      "name": "Vesper Silktally",
      "firm": "Lamplight Equity",
      "title": "Principal",
      "pitch": "I followed a light in your window and stayed for the projections. You have my undivided attention until the next lamp comes on.",
      "signLine": "May I sit beside the desk lamp while we sign?"
    },
    {
      "id": "investor_06",
      "name": "Facet Aureline",
      "firm": "Gilt Angle Capital",
      "title": "Portfolio Director",
      "pitch": "Most pitches promise clarity. I've looked at this one from every facet, and I can still see a future in it.",
      "signLine": "Tip the certificate toward the light. The foil is part of the occasion."
    }
  ],
  "ceremony": {
    "certificateTitle": "Infernal Share Certificate",
    "opening": [
      "The boardroom doors open. The visitors request that the minutes describe the heat as deliberate.",
      "Six investors cross the floor in single file. Someone has brought a bound copy of the annex to the annex.",
      "A luggage cart of term sheets arrives before the investors do. Nobody is quite sure who's chairing."
    ],
    "terms": [
      "Gold, rank and company training reset. Your dungeon operations return to the first basement and supervisors start over.",
      "The whole crew stays at level one with identities, rarities, careers, stars and gear intact. The inventory and its mastery stay too.",
      "Souls, tuning, Strategy Board, bones, gems, chests, Directors, Case Files and lifetime records stay on the books.",
      "Each share permanently adds 2% to gold, XP, bones and monster stats. I will gladly repeat that for the minutes."
    ],
    "signed": [
      "The board issues {shares} shares. Finance found an envelope that can take the heat.",
      "The deal is signed and {shares} shares are entered in the ledger. Please return the ceremonial pen.",
      "Your allotment is {shares} shares. The ink should be dry by the time you reach the basement."
    ]
  }
}
`,pn=`[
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
`,mn=`{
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
`,hn=`{
  "schemaVersion": 1,
  "directors": [
    {
      "id": "basement",
      "title": "Director of Boiler Operations",
      "bio": "Grundel kept the boiler running through three evacuations. He joined to give his goblins a voice, then sent the board an invoice for the megaphone.",
      "auraName": "Boiler Pride",
      "auraFlavor": "Goblins hit harder when the Baron is on shift. They've heard his performance reviews.",
      "abilityName": "Mob Rule",
      "abilityFlavor": "A blast from the megaphone speeds up the entire crew. The boiler takes its cue too.",
      "lines": {
        "join": ["You cleared my Basement. Good. I want a board seat and the boiler wants a formal apology.", "I'll join. Somebody upstairs ought to recognize the sound of a correctly tightened valve."],
        "tenure": ["Another Basement cleared. Put a notch in my wrench and another year on my file.", "Two things improve with tenure: my grip and the volume of my objections."],
        "levelUp": ["Souls in the gauge. That needle hasn't moved this far since the evacuation.", "Give the pilot light a minute. It likes to inspect donations."],
        "seated": ["Bolt the chair down. I conduct meetings at operating pressure.", "I claim this seat on behalf of everyone who knows which pipe knocks."],
        "enter": ["You made it past the valves. Now there's me.", "Goblins! Show them what a staffed shift looks like."],
        "ability": ["On my whistle! Yes, the whole crew!", "Double time! The megaphone says so!"],
        "ko": ["Someone keep an eye on the pressure.", "My wrench goes on the next shift."]
      }
    },
    {
      "id": "crypt",
      "title": "Director of Arrears",
      "bio": "Morta audited the Crypt's overdue notices for longer than anyone has been alive. A board seat finally gives her access to the executive address book.",
      "auraName": "Overdue Balance",
      "auraFlavor": "Burn, poison and bleed bite harder while Morta tracks what is still outstanding.",
      "abilityName": "Late Fees",
      "abilityFlavor": "Morta debits every hero's vitality and credits the proceeds straight to herself.",
      "lines": {
        "join": ["You cleared the Crypt. I'll take that board seat. I see you've been returning my mail unopened.", "At last, a board seat with room for my ledger. Our next agenda is your outstanding balance."],
        "tenure": ["Another Crypt cleared. I'll increase my tenure and date it in triplicate.", "My tenure has accrued. I have the receipts and several witnesses of disputed mortality."],
        "levelUp": ["Souls received. I'll write you a receipt in ink that outlives the paper.", "Those souls have cleared. Levelling me is the only transaction I do promptly."],
        "seated": ["This chair will do. Fetch a second one for the arrears ledger.", "Have all notices forwarded here. I shall deal with the living first."],
        "enter": ["Darlings, your grace period expired at the door.", "Names in the ledger, please. I'll take them down myself."],
        "ability": ["I'll be debiting all of you.", "Please remit the remainder of your vitality."],
        "ko": ["Kindly mark me as temporarily uncollectable.", "Someone blot the ledger."]
      }
    },
    {
      "id": "vault",
      "title": "Chief Treasury Officer",
      "bio": "Brassmaw can spot an uncounted coin with the lid shut. He joined the board when the Vault cleared and asked if the chair came with a cash drawer.",
      "auraName": "Healthy Reserves",
      "auraFlavor": "The raid pot grows under Brassmaw's supervision. He measures it by the mouthful.",
      "abilityName": "Compound Interest",
      "abilityFlavor": "Each strike hits harder than the last. Brassmaw recalculates it personally.",
      "lines": {
        "join": ["Vault cleared. I'll join the board on condition that its cash drawer opens toward me.", "I counted every coin you brought back. Your request for a treasury director has been approved."],
        "tenure": ["Another Vault clear. Tenure is up. Please call it appreciation so the abacus understands.", "I marked the new tenure with a brass tally. That's the good brass."],
        "levelUp": ["Souls in the treasury. They rattle nicely if you close my lid.", "Level purchased. I checked the sum with both hands and several teeth."],
        "seated": ["This will suit me. Is this chair insured for its contents?", "Place the cash drawer to my right. I prefer an unobstructed bite."],
        "enter": ["Your valuables will be assessed directly.", "Kindly stand where I can calculate the bite."],
        "ability": ["The next instalment will be larger.", "That rate compounds. I brought the abacus."],
        "ko": ["Don't count my teeth as liquid assets.", "Close the lid. My balance is showing."]
      }
    },
    {
      "id": "sewer",
      "title": "Director of Wastewater",
      "bio": "Sludgemire ran Sewer Services from the elegant end of the drain. She joined the board to get a vote on which way the pipes should slope.",
      "auraName": "Ambient Discharge",
      "auraFlavor": "Heroes enter every fight poisoned. Her ladyship keeps the water features running.",
      "abilityName": "Backflow",
      "abilityFlavor": "Backwash poisons every hero and hits already poisoned heroes twice as hard.",
      "lines": {
        "join": ["You cleared my sewers. I'll take a seat upstairs. Tell the board to put something under the chair.", "A board seat at last. I have a motion concerning gravity and the executive washroom."],
        "tenure": ["Another Sewer Services clear. My tenure improves with age, as does the outflow.", "More tenure. Do ask Facilities to move the high-water mark up a notch."],
        "levelUp": ["The souls have dissolved beautifully. I should have used the good strainer.", "Excellent. That's a full level's worth of bubbles."],
        "seated": ["Turn my chair toward the drain. It saves an embarrassing conversation.", "I approve this seat. Have someone test the upholstery against the tide."],
        "enter": ["Welcome. I hope those boots aren't suede.", "Perfect timing. The water just came back."],
        "ability": ["Backflow. Kindly keep your mouths shut.", "The return valve is taking questions."],
        "ko": ["I appear to be seeking a lower level.", "Save the pearls. The rest will settle."]
      }
    },
    {
      "id": "foundry",
      "title": "Director of Forge Shifts",
      "bio": "Clangrift treats the Foundry punch clock as a sacred instrument. Once the Works cleared, he joined the board to find out who kept resetting it.",
      "auraName": "Harder Tooling",
      "auraFlavor": "Traps deal more damage with Clangrift on site. He checks their work with a hammer.",
      "abilityName": "Overtime",
      "abilityFlavor": "Clangrift calls overtime and the crew deals extra damage until the fight ends.",
      "lines": {
        "join": ["Foundry's clear. I'll join the board. Which one of you keeps resetting my punch clock?", "Count me in. I measured the board table and the hammer just fits."],
        "tenure": ["Another clean Foundry shift. Put the tenure on my timecard.", "More tenure. I can finally make the clock take its own lunch break."],
        "levelUp": ["Chuck the souls in the furnace. Level up when the steel goes white.", "That's another level in the apron. Have a glove ready for the heat."],
        "seated": ["Chair's solid. Floor's questionable. I'll fetch my hammer.", "I can work from here. Mount the clock where I can see its face."],
        "enter": ["Goggles down. We've got work.", "I punch out after the last hero."],
        "ability": ["Clock says overtime. Swing harder.", "Stay on the clock. This shift is getting heavy."],
        "ko": ["Clock me out. You're authorized.", "Put the hammer somewhere it can cool."]
      }
    },
    {
      "id": "tower",
      "title": "Director of Arcane Process",
      "bio": "Vellumspark spent years authorizing his own research. He joined the board after the Tower cleared to gain access to a second signature.",
      "auraName": "Cold Processing",
      "auraFlavor": "Ice effects freeze more often when Vellumspark holds the paperwork for review.",
      "abilityName": "Bureaucracy",
      "abilityFlavor": "Once per fight, one stroke of the rubber stamp freezes every hero pending review.",
      "lines": {
        "join": ["You cleared the Tower. I'll join the board. Tell me which of you can provide a second signature.", "My appointment form has cleared. Please countersign the icicle at the foot of the page."],
        "tenure": ["The Tower cleared again. My tenure has been approved by the only signature that matters. Mine.", "A later clear and a longer tenure. I have appended a page to accommodate my initials."],
        "levelUp": ["Soul allocation approved. You may defrost the requisition form now.", "I stamped the level request so hard that the copy underneath also got promoted."],
        "seated": ["I accept this chair pending inspection of its supporting documentation.", "Leave the stamp within reach. It dislikes being delegated."],
        "enter": ["Take a number. Preferably a low temperature.", "I have reviewed your entry. It is excessive."],
        "ability": ["All parties frozen pending review.", "One stamp. Everyone hold still."],
        "ko": ["This hearing will reconvene after the thaw.", "Please stamp the adjournment for me."]
      }
    }
  ]
}
`,gn=`{
  "schemaVersion": 1,
  "divisions": [
    {
      "id": "postal",
      "name": "Purgatory Postal Service",
      "description": "An infernal sorting office where every parcel gets a stamp and the stamp gets a performance review.",
      "rule": "Raiding parties carry parcels. The Dead Letter Office pockets one for gems at raid end. The Sorting Office delays the party one turn.",
      "tiles": {
        "sorting": {
          "name": "Sorting Office",
          "description": "Every parcel needs a stamp. The party spends its next turn at the counter."
        },
        "dead_letter": {
          "name": "Dead Letter Office",
          "description": "The crew keeps one parcel if the party has any left. Each stolen parcel pays gems at raid end."
        }
      },
      "who": [
        { "text": "A ranger carrying an unreasonably long address", "classes": ["ranger"] },
        { "text": "A rogue and a knight on registered delivery", "classes": ["rogue", "knight"] },
        { "text": "Two clerics from the Lost Property Desk", "classes": ["cleric", "cleric"] },
        { "text": "A paladin escorting a mage with a padded envelope", "classes": ["paladin", "mage"] },
        { "text": "A bard and a barbarian on the last collection", "classes": ["bard", "barbarian"] },
        { "text": "Three knights from the Claims Department", "classes": ["knight", "knight", "knight"] }
      ],
      "why": [
        "…trying to hand-deliver a sealed letter to themselves.",
        "…looking for a parcel marked 'do not shake' that keeps shaking.",
        "…pursuing a stamp recalled for depicting the wrong king.",
        "…seeking a refund on postage paid entirely in buttons.",
        "…following a change-of-address card signed by a building.",
        "…retrieving a resignation letter before it reaches the board."
      ],
      "memos": [
        {
          "id": "postal_insufficient_postage",
          "title": "Insufficient Postage",
          "text": "A mail sack arrived with buttons instead of stamps. Claim the surcharge or fit the sack's steel clips to a trap.",
          "choices": [
            { "label": "Claim the surcharge", "effect": "gold_gain", "value": 12 },
            { "label": "Reinforce a trap", "effect": "trap_upgrade", "value": 1 }
          ]
        },
        {
          "id": "postal_breakage_allowance",
          "title": "Breakage Allowance",
          "text": "The padded mailbag warranty covers bruised sorters. The supplier can reimburse us or top up the crew's first-aid kit.",
          "choices": [
            { "label": "Accept reimbursement", "effect": "gold_gain", "value": 12 },
            { "label": "Patch up the crew", "effect": "monster_heal", "value": 15 }
          ]
        },
        {
          "id": "postal_live_freight",
          "title": "Live Freight",
          "text": "Something in a crate is demanding a signature and biting the counter. Charge the sender or roll it into the party's path.",
          "choices": [
            { "label": "Bill the sender", "effect": "gold_gain", "value": 12 },
            { "label": "Roll out the crate", "effect": "party_damage", "value": 10 }
          ]
        },
        {
          "id": "postal_misfiled_manual",
          "title": "Misfiled Manual",
          "text": "A training manual fell behind the stamps. It includes a tactical drill and a voucher redeemable for a soul credit.",
          "choices": [
            { "label": "Study the drill", "effect": "card_draw", "value": 1 },
            { "label": "Redeem soul credit", "effect": "soul_gain", "value": 1 }
          ]
        },
        {
          "id": "postal_express_exemption",
          "title": "Express Exemption",
          "text": "The party's emergency postage includes an energizing draught. Cover the fee yourself to keep it behind the counter.",
          "choices": [
            { "label": "Hand over the draught", "effect": "party_buff", "value": 10 },
            { "label": "Cover the fee", "effect": "gold_loss", "value": 10 }
          ]
        },
        {
          "id": "postal_carrier_handover",
          "title": "Carrier Handover",
          "text": "A retired carrier left a map of tactical shortcuts and a tin of crew remedies. There is only room for one in the bag.",
          "choices": [
            { "label": "Study the route map", "effect": "card_draw", "value": 1 },
            { "label": "Share the remedies", "effect": "monster_heal", "value": 15 }
          ]
        }
      ]
    },
    {
      "id": "kitchen",
      "name": "Hell’s Kitchen",
      "description": "A hellfire restaurant kitchen with a brass hood, a stubborn freezer and a ticket rail that never clears.",
      "rule": "Heat rises every raid turn, including skipped turns. At full heat, every fight begins in Overtime. The grill keeps the party smouldering.",
      "tiles": {
        "walk_in": {
          "name": "Walk-in Freezer",
          "description": "The walk-in door slams shut. The party freezes and skips its next turn."
        },
        "grill": {
          "name": "Grill Station",
          "description": "The grill scorches each standing hero. They carry Burn into the next fight."
        }
      },
      "who": [
        { "text": "A paladin and a cleric from the Tasting Panel", "classes": ["paladin", "cleric"] },
        { "text": "A bard with a reservation for one", "classes": ["bard"] },
        { "text": "Two barbarians from the Stockpot Committee", "classes": ["barbarian", "barbarian"] },
        { "text": "A mage and a rogue with a rolling pin", "classes": ["mage", "rogue"] },
        { "text": "A knight and two rangers carrying insulated bags", "classes": ["knight", "ranger", "ranger"] },
        { "text": "A cleric and a mage from the Lunch Inspection", "classes": ["cleric", "mage"] }
      ],
      "why": [
        "…trying to collect a takeout order placed during the siege.",
        "…seeking the soup spoon in a disputed inheritance.",
        "…auditing a freezer that charges rent by the minute.",
        "…looking for the chef who taught a gravy boat to sail.",
        "…returning a soufflé that keeps rising through the ceiling.",
        "…hoping to recover their lunch before it gets a promotion."
      ],
      "memos": [
        {
          "id": "kitchen_family_meal",
          "title": "Family Meal",
          "text": "The crew stew is ready. Dish it out or sell it to the catering office before the pot starts giving instructions.",
          "choices": [
            { "label": "Feed the crew", "effect": "monster_heal", "value": 15 },
            { "label": "Sell it to catering", "effect": "gold_gain", "value": 12 }
          ]
        },
        {
          "id": "kitchen_pans_on_credit",
          "title": "Pans on Credit",
          "text": "A cookware supplier delivered a pan that sticks to everything except a stove. Take the refund or bolt it to a trap.",
          "choices": [
            { "label": "Take the refund", "effect": "gold_gain", "value": 14 },
            { "label": "Upgrade a trap", "effect": "trap_upgrade", "value": 1 }
          ]
        },
        {
          "id": "kitchen_staff_tasting",
          "title": "Staff Tasting",
          "text": "Chef's restorative has gone to the raiding party by mistake. Let them drink it or pay the server to retrieve the tray.",
          "choices": [
            { "label": "Let them drink", "effect": "party_heal", "value": 12 },
            { "label": "Pay to recall the tray", "effect": "gold_loss", "value": 10 }
          ]
        },
        {
          "id": "kitchen_service_drill",
          "title": "Service Drill",
          "text": "The kitchen school offered a tactical drill and a referral credit in souls. The chef will sign for one.",
          "choices": [
            { "label": "Book the drill", "effect": "card_draw", "value": 1 },
            { "label": "Claim the soul credit", "effect": "soul_gain", "value": 1 }
          ]
        },
        {
          "id": "kitchen_rolling_cart",
          "title": "Runaway Hot Cart",
          "text": "A scalding dessert cart has lost a caster. Recover the service bond or tip the cart straight into the raiders.",
          "choices": [
            { "label": "Claim the service bond", "effect": "gold_gain", "value": 14 },
            { "label": "Send the cart rolling", "effect": "party_damage", "value": 10 }
          ]
        },
        {
          "id": "kitchen_standalone_recipe",
          "title": "A Recipe with Opinions",
          "text": "An enchanted recipe gives tactical advice. It can also warm the crew's bones if you ask it very nicely.",
          "choices": [
            { "label": "Read the recipe", "effect": "card_draw", "value": 1 },
            { "label": "Warm the crew", "effect": "monster_heal", "value": 15 }
          ]
        }
      ]
    }
  ]
}
`,_n=`{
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
`,vn=`{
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
`,yn=`[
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
`,bn=`{
  "pages": [
    {
      "id": "raids",
      "title": "Raids & Floor Plans",
      "body": "Open for raids to admit one party. Roll to move it across your dungeon; the landing tile takes effect. Defeat every hero to win. If they beat the final boss, they win. The first four dungeons need 5, 6, 8 and 10 raid wins to clear; later dungeons need 10. Clear a dungeon to open the next. Repeat customers are a mixed blessing.",
      "example": "A party lands in a staffed room. Your crew fights them automatically, then the surviving heroes continue."
    },
    {
      "id": "forks",
      "title": "Forks & Corridor Management",
      "body": "When a party reaches a fork, choose which corridor it takes. Check the route for staffed rooms, traps or helpful tiles before deciding. The party finishes its remaining movement along your selected path. Customer traffic is your responsibility.",
      "example": "Pick the route toward a spike trap instead of the one toward a campfire."
    },
    {
      "id": "alarm",
      "title": "Boss Alarm & Boss Rooms",
      "body": "The alarm advances with each turn. In dungeon 1 it triggers at turns 8, 16 and 24, pulling the party into the mini-boss, mid-boss and Dungeon Heart in order. Later dungeons extend the thresholds. Staff all three before a raid. Heroes who survive a preliminary boss return to the board; if they defeat the final boss, they win.",
      "example": "When the first alarm threshold is reached, the party fights your mini-boss even if it is elsewhere on the board."
    },
    {
      "id": "stations",
      "title": "Stations & Personnel",
      "body": "Tap a room or boss station to assign a monster. Minion rooms start with one slot, gain a second at room level 5 and a third at 15. Boss rooms gain seats with company rank. One monster can hold only one post. Between rolls you can restaff the raided dungeon; HP follows each monster, and knocked-out staff stay down until the raid ends.",
      "example": "Move your toughest guard to the Dungeon Heart. Fill an empty minion room with an available employee."
    },
    {
      "id": "traps",
      "title": "Traps & Construction",
      "body": "Tap a trap or room to spend gold on upgrades; add traps to eligible corridors. A build tile can offer free construction, upgrades or temporary boss fortification. Permanent improvements stay in that dungeon. Traps fire when heroes land on them. Safety signage is decorative.",
      "example": "Upgrade a fire jet to improve its damage, then direct the party toward it at the next fork."
    },
    {
      "id": "cards",
      "title": "Cards & Training Seminars",
      "body": "Choose one of three cards or skills at a card shrine or after preliminary boss battles. Cards grant temporary crew perks; skills add automatic attacks. Repeat a skill to level it up. At level 5 it evolves. All raid cards and skills expire when the raid ends. The training budget resets.",
      "example": "Take Fireball again to improve it. At skill level 5, it becomes Inferno."
    },
    {
      "id": "loot",
      "title": "Loot, Souls & Theft",
      "body": "Downed heroes drop all carried gear and pay souls. Every surviving visitor surrenders one item on departure. Win for the prize pot, loot sack with interest, and hero purses. If they beat your final boss, they steal 15% of banked gold (capped) and one unlocked, unworn item, if available. Leaving early avoids theft but counts as a loss.",
      "example": "Even a lost raid can leave you with equipment and souls. Lock prized gear before opening."
    },
    {
      "id": "managers",
      "title": "Managers & Passive Income",
      "body": "Clear a dungeon to hire a manager for gold. The manager accrues gold, souls and a trickle of gems; stationed crew earn XP. Upgrade supervisors and room/trap levels to raise output. Tap Collect to bank earnings. Offline accrual caps at 8 hours (12 from rank 4). Middle management is surprisingly productive.",
      "example": "Hire a supervisor for your cleared basement and use its income to fund the next dungeon."
    },
    {
      "id": "promotion",
      "title": "Promotion & Performance Review",
      "body": "Open Company to see the review. Spend gold on all five core attributes until each reaches 10 times your rank; win the required lifetime raid count, then claim the promotion. Promotions raise growth caps and give 20 gems. Rank 2 unlocks soul tuning; Rank 3 unlocks the Forge. Your new title does not come with a parking space.",
      "example": "As an Intern, reach level 10 in all five core attributes and win one raid to promote to Shift Supervisor."
    },
    {
      "id": "blacksmith",
      "title": "Blacksmith & Gear",
      "body": "The Blacksmith (Forge) opens at company rank 3 in Gear. Spend bones and gold to upgrade, merge matching items for higher rarity, reforge a bonus stat or salvage unwanted gear. Auto-merge repeats eligible merges; Absurd merges require rank 9. Lock valuable equipment to protect it. The anvil is not a suggestion box.",
      "example": "Three unlocked, unworn copies of the same item and rarity can merge into one higher-rarity item."
    },
    {
      "id": "autopilot",
      "title": "Autopilot & Delegation",
      "body": "Off: you roll and choose everything. Auto-roll: rolls automatically; you make fork and pick choices. Auto-path: also chooses corridors. Auto-continue: handles choices and starts the next raid. Switch modes at any time from the raid screen. Check your staffing before you delegate.",
      "example": "Use Auto-roll while watching the board; switch Off when you want to manage each roll personally."
    },
    {
      "id": "tavern",
      "title": "Tavern & Hiring",
      "body": "Open Hire to see available monsters. Hiring is free until you employ five monsters; further hires cost gold and become more expensive. They report to the first open post in the newest dungeon or the break room. Candidates refresh after raids; higher ranks bring better recruits. No prior haunting experience required.",
      "example": "Hire a defensive monster to hold your boss room while a caster handles damage."
    },
    {
      "id": "crew",
      "title": "Crew & Issued Equipment",
      "body": "Inspect a monster’s level, stats, job assignment and equipment in Crew. Issue a weapon, armor and trinket. Auto-equip prioritizes the frontier and important posts; pin Keep my loadout to protect chosen gear. Fighting and managed posts earn XP. Unassigned staff wait in the break room.",
      "example": "Pin your favorite tank's equipment, then use Auto-equip to improve the rest of the roster."
    },
    {
      "id": "forge",
      "title": "Bones & Forge Operations",
      "body": "Every board step earns bones, plus more from trap hits, battles and downed heroes. Bones are banked win or lose. At rank 3, spend bones and gold to level gear up to 100. Merge matching items, reforge a bonus stat, or salvage spare gear for bones. Rare or better items carry a bonus stat (affix). Protect the items you want to keep.",
      "example": "A six-step roll earns 12 bones in dungeon 1, before a trap or battle pays extra."
    },
    {
      "id": "treasury",
      "title": "Gems & Treasury",
      "body": "Treasury chests draw gear from your frontier dungeon. Supply Crates cost gold and give 2 items; Rare Chests cost 40 gems and give 3 (at least one rare+); Legendary Chests cost 120 gems and give 4 (at least one epic+, legendary+ by the tenth Legendary Chest since the last). Gems come from first clears, champion wins, promotions and supervisors.",
      "example": "Save 40 gems for a Rare Chest or 120 for a Legendary Chest. Check the listed guarantee before buying."
    }
  ],
  "coach": [
    {
      "id": "intro",
      "line": "A party has arrived. Read their incident report, then open for raids. We don't validate parking."
    },
    {
      "id": "stations",
      "line": "Assign monsters to guard rooms and bosses. Empty stations provide exceptionally poor service."
    },
    {
      "id": "roll",
      "line": "Tap Roll. The die moves the visiting party; your crew fights automatically."
    },
    {
      "id": "tiles",
      "line": "Traps hurt visitors; campfires heal them. Staffed rooms are our preferred complaint resolution."
    },
    {
      "id": "alarm",
      "line": "When the alarm reaches a marked gate, the party is pulled into that boss room. Stay staffed."
    },
    {
      "id": "fork",
      "line": "Choose the better corridor for your dungeon. The party will finish its move down that route."
    },
    {
      "id": "outcome",
      "line": "Review the statement for gear, souls, gold and theft. Win or lose, HR requires a receipt."
    }
  ],
  "explainers": [
    {
      "id": "forks",
      "title": "Route Authorization",
      "body": "Pick a corridor when the party reaches a fork. Let them finish their remaining steps toward a hazard rather than a helpful tile. You control the floor plan, not the die."
    },
    {
      "id": "cards",
      "title": "One-Time Training",
      "body": "Pick a card to strengthen the crew during this raid. Repeating a skill increases its level; level 5 evolves it. All temporary training expires when the raid ends."
    },
    {
      "id": "blacksmith",
      "title": "Forge Unlocked",
      "body": "Rank 3 opens the Forge. Upgrade gear with bones and gold, merge three matching unlocked and unworn copies, reforge an affix, or salvage unwanted equipment."
    },
    {
      "id": "managers",
      "title": "Appoint a Supervisor",
      "body": "Hire a manager once a dungeon is cleared. Collect passive gold, souls and other rewards even after time away, up to the offline cap. Level the supervisor to raise output."
    },
    {
      "id": "soul_tuning",
      "title": "Metaphysical Budget",
      "body": "Rank 2 opens soul-based stat fine-tuning in Company. Spend souls on targeted improvements to support your crew. Accounting has accepted the currency reluctantly."
    },
    {
      "id": "treasury",
      "title": "Open the Treasury",
      "body": "Buy Supply Crates with gold or save earned gems for Rare and Legendary Chests. Each draws equipment from your frontier theme. Higher-tier chests have rarity guarantees."
    }
  ],
  "glossary": {
    "Overtime": "From action 60 in a battle, damage is 1.5× and healing is halved.",
    "Shatter": "Ice Shard hitting a burning hero ends the burn and deals 50% bonus damage.",
    "Ticket Booth": "Passing this tile pays ticket gold to the company and boosts the adventurers' power.",
    "Loot sack": "Gold heroes grab from the raid pot. Recover it with 50% interest on a win.",
    "Fortify": "A build option: strengthen the next boss-room crew by 25% for the current raid.",
    "Replay": "Raid a cleared dungeon again to earn loot and XP at reduced difficulty.",
    "Boss alarm": "Turn-based meter that summons the party to each of the three boss rooms in order.",
    "Station": "A room or boss post assigned to one or more monsters.",
    "Evolve": "A skill's enhanced form unlocked by leveling that skill to 5 during a raid.",
    "Theft": "On a hero victory, they take 15% of your gold (capped) and your best unlocked, unworn item.",
    "Bones": "Common board and combat rewards. Spend them at the Forge or recover them by salvaging gear.",
    "Gems": "Rare rewards from clears, champion wins, promotions and managed dungeons; buy higher-tier chests.",
    "Supervisor": "A manager assigned to a cleared dungeon. Level them to raise passive income."
  }
}
`,xn=`{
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
`,Sn=`[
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
`,Cn=`[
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
  },
  {
    "id": "hellhound_courier",
    "name": "Hellhound Courier",
    "description": "Knows every loading dock by smell. Signature-required parcels go in the satchel with the reinforced lining.",
    "specialName": "Bite on Delivery",
    "specialFlavor": "Heals for half the damage it deals. Please sign for the balance.",
    "hireLines": [
      "I know the route. Does the route know me?",
      "My satchel has a separate pocket for complaints.",
      "I can sort parcels by smell before breakfast."
    ],
    "barks": {
      "enter": [
        "Special delivery. Keep your hand flat.",
        "Tracking shows you are right here."
      ],
      "crit": [
        "Signed with teeth!",
        "You can decline the survey."
      ],
      "ko": [
        "Address temporarily closed.",
        "Parcel on the step. Do not bend."
      ]
    }
  },
  {
    "id": "gargoyle_night_guard",
    "name": "Gargoyle Night Guard",
    "description": "Runs the night desk from a stone plinth with a spare key under it. Nobody has ever found the spare key.",
    "specialName": "Stone Rebuttal",
    "specialFlavor": "Draws attacks and hits back when struck. Complaints are returned in stone.",
    "hireLines": [
      "The plinth is in lieu of a chair.",
      "I will need a roster and a load-bearing shelf.",
      "My references unanimously say I was there."
    ],
    "barks": {
      "enter": [
        "Badge up. Hands down.",
        "The night desk is open."
      ],
      "crit": [
        "Entry denied in triplicate.",
        "That was your second warning."
      ],
      "ko": [
        "Leave the keys with reception.",
        "Put a cloth over the flashlight."
      ]
    }
  },
  {
    "id": "kobold_trap_technician",
    "name": "Kobold Trap Technician",
    "description": "Keeps the dungeon's tripwires labelled by tension and the hazard waivers labelled by how much trouble they prevent.",
    "specialName": "Fine Tension",
    "specialFlavor": "Dungeon traps deal 15% more damage. Recalibration slip enclosed.",
    "hireLines": [
      "My measuring tape is mostly accurate at rest.",
      "I brought the short ladder and the little wrench.",
      "Does the workshop have a drawer for spare springs?"
    ],
    "barks": {
      "enter": [
        "Please keep clear of the spool.",
        "First the checklist. Then the click."
      ],
      "crit": [
        "That spring was rated for it!",
        "Put that on the calibration chart."
      ],
      "ko": [
        "Put a tag on that lever.",
        "Please save my good wrench."
      ]
    }
  },
  {
    "id": "orc_union_rep",
    "name": "Orc Union Rep",
    "description": "Brings a folding sign to every grievance meeting. The chair has learned to leave a wide aisle by the door.",
    "specialName": "Shop Stewards' Call",
    "specialFlavor": "Every third action, the crew hits 20% harder for two actions. In solidarity.",
    "hireLines": [
      "I read the contract all the way to the staples.",
      "My sign has two sides, and both are legible.",
      "I can represent this shift if they elect me."
    ],
    "barks": {
      "enter": [
        "Crew together. Signs up.",
        "We are here to discuss the terms."
      ],
      "crit": [
        "The floor recognizes my motion!",
        "That goes in the grievance log."
      ],
      "ko": [
        "Someone take the minutes.",
        "Resume after the scheduled break."
      ]
    }
  },
  {
    "id": "mummy_records_clerk",
    "name": "Mummy Records Clerk",
    "description": "Keeps old receipts rolled in the same red tape as the uniform. The filing cabinet is younger by a millennium.",
    "specialName": "Rewrap and Refile",
    "specialFlavor": "Heals 6% max HP each action, doubled below half. Save the offcuts.",
    "hireLines": [
      "Can I bring my labels over from the annex?",
      "I remember where we filed the first invoice.",
      "Does your dress code allow historic bandaging?"
    ],
    "barks": {
      "enter": [
        "I'm opening the original file.",
        "Please stand clear of the red tape."
      ],
      "crit": [
        "The revised copy has arrived.",
        "Filed under urgent!"
      ],
      "ko": [
        "Mark this folder fragile.",
        "Could someone rewind the tape?"
      ]
    }
  },
  {
    "id": "gremlin_it",
    "name": "Gremlin IT",
    "description": "Carries a nest of patch cables and one laptop with a sticker covering the part that always gets hot.",
    "specialName": "Batch Restart",
    "specialFlavor": "Every third action, makes three random half-power hits. Ticket closed.",
    "hireLines": [
      "The spare router is in my lunchbox.",
      "My desk needs a socket and some airflow.",
      "I can work evenings if you stop calling them updates."
    ],
    "barks": {
      "enter": [
        "Tickets in the order received.",
        "I found the loose connection."
      ],
      "crit": [
        "Reproduced on the first try!",
        "That passed my smoke test."
      ],
      "ko": [
        "Put the ticket back in the queue.",
        "Try the other cable."
      ]
    }
  },
  {
    "id": "cultist_compliance_officer",
    "name": "Cultist Compliance Officer",
    "description": "Carries a hooded candle and a checklist for rites with open flames. Every box can be ticked in red pencil.",
    "specialName": "Corrective Ritual",
    "specialFlavor": "Every third action, removes an ally's statuses and heals them. Initial box C.",
    "hireLines": [
      "I brought the current edition of the forms.",
      "Could I have a candle with a wider drip tray?",
      "I'll need a witness who can print clearly."
    ],
    "barks": {
      "enter": [
        "Begin with the declaration.",
        "I have the checklist open."
      ],
      "crit": [
        "Exception request denied.",
        "That's going in the findings."
      ],
      "ko": [
        "My witness can finish this.",
        "Please file the corrected copy."
      ]
    }
  },
  {
    "id": "wisp_consultant",
    "name": "Will-o'-Wisp Consultant",
    "description": "Floats over the route map pointing at the long way round. Charges for the detour and the slide deck.",
    "specialName": "Scope Diversion",
    "specialFlavor": "Every third action, charms a hero into hitting an ally. Billable detour.",
    "hireLines": [
      "I'll need a pointer my size.",
      "I can review that route by hovering over it.",
      "You can put the retainer under travel expenses."
    ],
    "barks": {
      "enter": [
        "Let's revisit your route.",
        "I found an alternate path."
      ],
      "crit": [
        "Excellent buy-in!",
        "Follow the brighter option."
      ],
      "ko": [
        "Please retain my notes.",
        "The engagement has ended."
      ]
    }
  },
  {
    "id": "succubus_sales_rep",
    "name": "Succubus Sales Rep",
    "description": "Keeps a tailored jacket over small folded wings, with a clean contract for people who say they're only looking.",
    "specialName": "Referral Incentive",
    "specialFlavor": "Every third action, charms a hero into hitting an ally. Warm lead.",
    "hireLines": [
      "Could I get a pen that looks expensive?",
      "I keep the unsigned copies separate.",
      "Ask me about my cancellation policy."
    ],
    "barks": {
      "enter": [
        "I have a contract for you.",
        "Would your colleague sign first?"
      ],
      "crit": [
        "An excellent conversion.",
        "I'll take that as acceptance."
      ],
      "ko": [
        "The offer lapses at close.",
        "Keep your copy of the terms."
      ]
    }
  },
  {
    "id": "lich_accountant",
    "name": "Lich Accountant",
    "description": "Keeps the calculator in an engraved phylactery. Staff can come off payroll eventually, with the correct approval.",
    "specialName": "Payroll Reinstatement",
    "specialFlavor": "Once per fight, raises a fallen coworker at 30% HP. No new tax form.",
    "hireLines": [
      "I prefer receipts to references.",
      "May I keep my calculator on the desk overnight?",
      "I'll need access to the old ledgers and new chalk."
    ],
    "barks": {
      "enter": [
        "Time to balance this account.",
        "Where is the original ledger?"
      ],
      "crit": [
        "Posted before close.",
        "That reconciles exactly."
      ],
      "ko": [
        "Move me to deferred expenses.",
        "The rest can wait until quarter-end."
      ]
    }
  },
  {
    "id": "minotaur_middle_manager",
    "name": "Minotaur Middle Manager",
    "description": "Drinks coffee from a chipped maze-print mug. The office map has a very short route labelled escalation.",
    "specialName": "Direct Escalation",
    "specialFlavor": "Every third action, charges for 1.8× damage. Meeting room reserved.",
    "hireLines": [
      "My floor plan fits on a napkin.",
      "I would like a mug with a bigger handle.",
      "Give me the minutes. I'll find the action items."
    ],
    "barks": {
      "enter": [
        "Let's take the direct route.",
        "Stand by for a management decision."
      ],
      "crit": [
        "That went straight to the top.",
        "Action item completed."
      ],
      "ko": [
        "I took the wrong corridor.",
        "Put this on next week's agenda."
      ]
    }
  },
  {
    "id": "werewolf_night_lead",
    "name": "Werewolf Night-Shift Lead",
    "description": "Clips the moon badge to a high-vis vest. The night roll is loud enough to count as its own check-in.",
    "specialName": "Moonrise Roll Call",
    "specialFlavor": "Every third action, crew damage rises 20% for two actions. Mark the roster.",
    "hireLines": [
      "I keep the spare vest under the time clock.",
      "I know everyone's footsteps after midnight.",
      "I work nights because the schedule works."
    ],
    "barks": {
      "enter": [
        "Night crew, sound off.",
        "I'll do the roll call from here."
      ],
      "crit": [
        "Full attendance!",
        "That carried down the corridor."
      ],
      "ko": [
        "Cover the late desk for me.",
        "Hand over to the early shift."
      ]
    }
  },
  {
    "id": "banshee_receptionist",
    "name": "Banshee Receptionist",
    "description": "Answers the front line with a paper headset and a desk bell. Visitors seldom ask her to repeat the announcement.",
    "specialName": "Hold the Line",
    "specialFlavor": "Every third action, each hero has a 40% stun chance. Calls may be recorded.",
    "hireLines": [
      "I brought my own headset cushion.",
      "Is there a bell with a quieter second ring?",
      "I can cover both lines when the whisper desk closes."
    ],
    "barks": {
      "enter": [
        "Dungeon reception. You're through.",
        "One moment while I put you on hold."
      ],
      "crit": [
        "That was on the internal line!",
        "You are still in the queue!"
      ],
      "ko": [
        "Could somebody cover the desk?",
        "This call has ended."
      ]
    }
  },
  {
    "id": "plague_doctor",
    "name": "Plague Doctor",
    "description": "Packs herbal tonic, neat bandages and a clipboard in a satchel large enough to counterbalance the beaked mask.",
    "specialName": "Staff Clinic",
    "specialFlavor": "Every third action, removes an ally's statuses and heals them. Take a seat.",
    "hireLines": [
      "I have a fresh stack of appointment slips.",
      "My satchel contents are for staff use only.",
      "Does the little clinic have a clean washbasin?"
    ],
    "barks": {
      "enter": [
        "The clinic has an opening.",
        "Please form a single line."
      ],
      "crit": [
        "Treatment complete.",
        "That cleared the symptoms."
      ],
      "ko": [
        "I'll need the spare cot.",
        "Reschedule the last appointment."
      ]
    }
  },
  {
    "id": "brimstone_golem_doorman",
    "name": "Brimstone Golem Doorman",
    "description": "Checks the guest list from behind a velvet rope. His stone doorman's cap has a fireproof paper liner.",
    "specialName": "Return to the Queue",
    "specialFlavor": "Draws attacks and hits back when struck. Please stay behind the rope.",
    "hireLines": [
      "I can cover both doors if they are adjacent.",
      "The rope comes with me. It is my own.",
      "I take my breaks somewhere well ventilated."
    ],
    "barks": {
      "enter": [
        "The guest list is closed.",
        "Please wait at the rope."
      ],
      "crit": [
        "Back to the end of the line.",
        "That is how the door works."
      ],
      "ko": [
        "Close the side entrance.",
        "Leave the cap on the peg."
      ]
    }
  },
  {
    "id": "wraith_auditor",
    "name": "Wraith Auditor",
    "description": "Floats through cabinets to find the other half of every receipt. Keeps a magnifying glass for stubborn particulars.",
    "specialName": "Recoverable Loss",
    "specialFlavor": "Heals for half the damage it deals. The difference goes to Receivables.",
    "hireLines": [
      "Do I need a badge for the locked filing room?",
      "Do not worry about a chair. I won't use it.",
      "My previous manager described me as thorough."
    ],
    "barks": {
      "enter": [
        "I have a question about this entry.",
        "Please keep the ledger open."
      ],
      "crit": [
        "Difference recovered.",
        "That clears the shortfall."
      ],
      "ko": [
        "Send the papers to my desk.",
        "Hand this case to the next examiner."
      ]
    }
  },
  {
    "id": "fallen_angel_chaplain",
    "name": "Fallen-Angel Chaplain",
    "description": "Sews singed wing edges between staff visits. The office cardigan has a reinforced hole for the crooked halo.",
    "specialName": "Return to Duty",
    "specialFlavor": "Once per fight, raises a fallen coworker at 30% HP. Sick slip withdrawn.",
    "hireLines": [
      "I'd like a quiet corner for staff who need one.",
      "May I tack up the visiting hours myself?",
      "I kept the cardigan when I changed departments."
    ],
    "barks": {
      "enter": [
        "There's room for everyone on the bench.",
        "Take a breath. The shift can wait."
      ],
      "crit": [
        "Back on your feet, colleague.",
        "I'll sign the return slip."
      ],
      "ko": [
        "Leave the door unlocked for the next visit.",
        "Put the halo on its hook."
      ]
    }
  },
  {
    "id": "beholder_auditor",
    "name": "Beholder Auditor",
    "description": "Wears a pair of reading glasses for each kind of expense. Keeps the largest lens for costs nobody can explain.",
    "specialName": "Freeze the Spend",
    "specialFlavor": "Every third action, freezes the hardest-hitting hero. Further review pending.",
    "hireLines": [
      "I can read receipts while looking at the ceiling.",
      "All my glasses are numbered on the case.",
      "Please issue the clipboard with the broad grip."
    ],
    "barks": {
      "enter": [
        "Eyes on the largest expense.",
        "I have an item to flag."
      ],
      "crit": [
        "Line item frozen.",
        "I saw the duplicate!"
      ],
      "ko": [
        "Give the lenses a wipe.",
        "Save page two for me."
      ]
    }
  },
  {
    "id": "djinn_concierge",
    "name": "Djinn Concierge",
    "description": "Keeps a service bell on the rim of a brass lamp. Handles guest wishes in the order they can afford them.",
    "specialName": "Banked Gratuity",
    "specialFlavor": "+1% damage per 1,000 banked gold, up to +50%. Tip tray included.",
    "hireLines": [
      "Do you validate parking for lamps?",
      "I can keep the lobby tidy between wishes.",
      "I bring my own bell and spare tassel."
    ],
    "barks": {
      "enter": [
        "May I take your request?",
        "Your room is just this way."
      ],
      "crit": [
        "I've added that to your bill.",
        "Thank you for the generous tip."
      ],
      "ko": [
        "Lamp service will resume shortly.",
        "I've left the room list at the desk."
      ]
    }
  },
  {
    "id": "chimera_liaison",
    "name": "Chimera Liaison",
    "description": "The lion takes minutes, the goat questions every line, and the snake wears all three access lanyards at once.",
    "specialName": "Joint Objection",
    "specialFlavor": "Every third action, each hero has a 40% stun chance. Three signatures.",
    "hireLines": [
      "Our three departments can share one chair.",
      "I would like three lanyards on a single clip.",
      "Please put all three of us on the invite."
    ],
    "barks": {
      "enter": [
        "We would like a word. Possibly three.",
        "Has everyone reviewed the agenda?"
      ],
      "crit": [
        "That's unanimous!",
        "Objection sustained!"
      ],
      "ko": [
        "Send a copy to each of us.",
        "We are taking this to committee."
      ]
    }
  },
  {
    "id": "hydra_board_member",
    "name": "Hydra Board Member",
    "description": "Keeps a tie and a voting card for every head. Motions go faster when the second head reads the first one's notes.",
    "specialName": "Co-Opt a Head",
    "specialFlavor": "Heals 6% max HP each action, doubled below half. Quorum restored.",
    "hireLines": [
      "Our place setting takes the whole end of the table.",
      "Each of us has brought a separate tie.",
      "We prefer a gavel we can all reach."
    ],
    "barks": {
      "enter": [
        "The chair calls this meeting to order.",
        "Show hands. Heads will also do."
      ],
      "crit": [
        "Motion passed!",
        "We have our quorum back."
      ],
      "ko": [
        "Please record the recess.",
        "Leave the voting cards on the table."
      ]
    }
  },
  {
    "id": "dragon_cfo",
    "name": "Dragon CFO",
    "description": "Counts the reserves from a cushion of coin sacks. The pocket watch comes out whenever anyone says petty cash.",
    "specialName": "Reserve Leverage",
    "specialFlavor": "+1% damage per 1,000 banked gold, up to +50%. Keep the receipt.",
    "hireLines": [
      "Does the vault have room for my own cushion?",
      "I'll want the balance sheet in thick paper.",
      "I have a pocket watch for very long budget meetings."
    ],
    "barks": {
      "enter": [
        "Open the books to cash reserves.",
        "Please present your spending authority."
      ],
      "crit": [
        "The forecast just improved.",
        "Account settled in full."
      ],
      "ko": [
        "Lock the vault on your way out.",
        "Carry the balance into tomorrow."
      ]
    }
  },
  {
    "id": "kraken_logistics_chief",
    "name": "Kraken Logistics Chief",
    "description": "Holds parcels, manifests and a spare clipboard in separate arms. The cap says nothing, even during an all-hands call.",
    "specialName": "Split Shipment",
    "specialFlavor": "Every third action, makes three random half-power hits. Three parcels.",
    "hireLines": [
      "I packed a waterproof bin for the manifests.",
      "The loading dock needs a little more elbow room.",
      "I can sort express from standard in the dark."
    ],
    "barks": {
      "enter": [
        "Ready to load from all sides.",
        "Check the labels before loading."
      ],
      "crit": [
        "All parcels delivered!",
        "Three dispatch slips, please."
      ],
      "ko": [
        "Mark the remainder for pickup.",
        "My cap is on the lower shelf."
      ]
    }
  },
  {
    "id": "archdemon_vp",
    "name": "Archdemon Vice President",
    "description": "Wears a tailored suit with thick gold cufflinks. Its all-hands gesture gets better attendance than the calendar invite.",
    "specialName": "Executive Directive",
    "specialFlavor": "Every third action, crew damage rises 20% for two actions. Brief the team.",
    "hireLines": [
      "I schedule office hours on the reverse of the agenda.",
      "I'll need a cufflink drawer and a spare seat.",
      "Please have someone show me the service stairs."
    ],
    "barks": {
      "enter": [
        "I'd like the whole room's attention.",
        "Please take your seats. This will be brief."
      ],
      "crit": [
        "That is the standard now.",
        "A strong quarter so far."
      ],
      "ko": [
        "Send the follow-up to my office.",
        "The deputy can close the meeting."
      ]
    }
  }
]
`,wn=`{
  "monsterFirstNames": [
    "Bartholomew",
    "Benedict",
    "Mortimer",
    "Gertrude",
    "Agatha",
    "Cornelius",
    "Eustace",
    "Winifred",
    "Archibald",
    "Edmund",
    "Percival",
    "Ethel",
    "Gwendolyn",
    "Rupert",
    "Wendell",
    "Mildred",
    "Hubert",
    "Theobald",
    "Prudence",
    "Bertram",
    "Clementine",
    "Aloysius",
    "Mabel",
    "Horace",
    "Algernon",
    "Beatrix",
    "Barnaby",
    "Wilbur",
    "Edith",
    "Dudley",
    "Giles",
    "Hortense",
    "Clovis",
    "Millicent",
    "Gustav",
    "Arnold",
    "Phineas",
    "Penelope",
    "Oswald",
    "Beulah",
    "Harold",
    "Fergus",
    "Dorothea",
    "Cuthbert",
    "Abigail",
    "Ignatius",
    "Clarence",
    "Matilda",
    "Myrtle",
    "Quentin",
    "Brenda",
    "Doris",
    "Greg",
    "Linda",
    "Gary",
    "Susan",
    "Janet",
    "Frank",
    "Todd",
    "Debbie",
    "Doug",
    "Carol",
    "Dennis",
    "Marsha",
    "Stan",
    "Sharon",
    "Phil",
    "Nancy",
    "Keith",
    "Margaret",
    "Larry",
    "Donna",
    "Gordon",
    "Cathy",
    "Dale",
    "Paula",
    "Burt",
    "Wanda",
    "Melvin",
    "Rhonda",
    "Carl",
    "Ellen",
    "Bruce",
    "Gail",
    "Rodney",
    "Joyce",
    "Wayne",
    "Peggy",
    "Lloyd",
    "Diane",
    "Glenn",
    "Barbara",
    "Roger",
    "Mavis",
    "Ernie",
    "Marvin",
    "Norma",
    "Shelley",
    "Neil",
    "Vernon",
    "Gloop",
    "Slorbo",
    "Puddle",
    "Griblet",
    "Nubbin",
    "Globbert",
    "Sploosh",
    "Bogdan",
    "Wriggle",
    "Squelch",
    "Snibble",
    "Murk",
    "Gloam",
    "Brum",
    "Pipkin",
    "Blib",
    "Gronk",
    "Clobber",
    "Zibble",
    "Nork",
    "Floom",
    "Thrum",
    "Gobbins",
    "Wobble",
    "Crump",
    "Skrim",
    "Muddle",
    "Grimble",
    "Fizzle",
    "Thistle",
    "Brisket",
    "Grout",
    "Dribble",
    "Snorf",
    "Soot",
    "Boggle",
    "Munch",
    "Sprocket",
    "Krumble",
    "Tumble",
    "Wigbert",
    "Klop",
    "Crumple",
    "Plonk",
    "Blurt",
    "Bristle",
    "Skritch",
    "Fennel",
    "Guzzle",
    "Zoglet",
    "Cragwell",
    "Inkley",
    "Dampwick",
    "Nibbles",
    "Gloombert",
    "Tansy",
    "Mucklin",
    "Emberlyn",
    "Rustwick",
    "Snaggle",
    "Whimbert",
    "Cinder",
    "Fizzwick",
    "Cobble",
    "Glim",
    "Wexley",
    "Spindle",
    "Thimble",
    "Truffle",
    "Pebble",
    "Tangle",
    "Nettle",
    "Parch",
    "Velvet",
    "Knuckle",
    "Bungie",
    "Dapple",
    "Pipwick",
    "Grumble",
    "Quillby",
    "Scoria",
    "Flicker",
    "Snaps",
    "Crinkle",
    "Plumwick",
    "Porridge",
    "Rivet",
    "Scribble",
    "Waffle",
    "Taffy",
    "Pickles",
    "Morsel",
    "Smudge",
    "Bramble",
    "Tuck",
    "Sprig",
    "Wort",
    "Sproot",
    "Patchwick",
    "Rumble"
  ]
}
`,Tn=`{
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
`,En=`{
  "schemaVersion": 1,
  "themes": {
    "basement": [
      "The Copy Room", "Lost & Found", "Boiler Annex", "Spare Chair Store",
      "The Coat Cupboard", "Cellar Reception", "The Sample Rack", "Unclaimed Desks"
    ],
    "crypt": [
      "Cold Case Storage", "Obituary Desk", "The Wakes Office", "Last Rites Archive",
      "Urn Registry", "Headstone Records", "The Night Chapel", "Next of Kin Desk"
    ],
    "vault": [
      "Petty Cash Annex", "Coin Counting Room", "The Safe Deposit", "Bond Registry",
      "Collateral Cage", "Unclaimed Interest", "The Receipt Vault", "Treasury Audit Bay"
    ],
    "sewer": [
      "The Sump Office", "Backflow Control", "The Lost Glove Rack", "Runoff Records",
      "Valve Inspection", "Sludge Intake", "Condensation Desk", "Spare Gasket Store"
    ],
    "foundry": [
      "The Punch Clock", "Mold Dispatch", "Refractory Stores", "Quality Casting",
      "The Scrap Counter", "Cooling Bay", "Furnace Inspection", "Shift Tools Office"
    ],
    "tower": [
      "Spell Licensing", "The Quill Cage", "Rune Proofing", "Summons Dispatch",
      "Vellum Testing", "Correspondence Loft", "The Quiet Observatory", "Chalk Procurement"
    ],
    "postal": [
      "The Postage Desk", "Parcel Inspection", "Returned Freight", "Stamp Stockroom",
      "The Forwarding Room", "Undelivered Pouches", "Registered Dispatch", "The Sack Repair Shop"
    ],
    "kitchen": [
      "The Staff Canteen", "Docket Rail", "Pantry Audit", "Dish Return",
      "The Spice Cage", "Prep Counter", "Copper Pan Store", "The Tasting Hatch"
    ]
  }
}
`,er=`[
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
`,tr=`{
  "office_staff_a_01": {
    "role": "Maintenance technician",
    "lines": [
      "The leak has been promoted to feature.",
      "That noise is within acceptable limits.",
      "I ordered a wrench. We're renting it."
    ]
  },
  "office_staff_a_02": {
    "role": "Payroll clerk",
    "lines": [
      "Your bones aren't deductible.",
      "Overtime is currently a rounding error.",
      "Please stop paying yourself in teeth."
    ]
  },
  "office_staff_a_03": {
    "role": "Mailroom courier",
    "lines": [
      "Special delivery! It is surprisingly warm.",
      "I deliver everything except bad news.",
      "One envelope has requested a transfer."
    ]
  },
  "office_staff_a_04": {
    "role": "Marketing caller",
    "lines": [
      "Have you considered our premium screams?",
      "Your feedback has been monetized.",
      "We're disrupting the interruption market."
    ]
  },
  "office_staff_a_05": {
    "role": "Facilities security",
    "lines": [
      "The door has been thoroughly defended.",
      "Your badge appears to be a cracker.",
      "No unauthorized heroism beyond this point."
    ]
  },
  "office_staff_a_06": {
    "role": "HR recruiter",
    "lines": [
      "Can you work weekends and under bridges?",
      "Our benefits include a chair. Sometimes.",
      "Let's discuss your career in mild menace."
    ]
  },
  "office_staff_a_07": {
    "role": "Forge worker",
    "lines": [
      "I temper steel and workplace expectations.",
      "The forge is on a performance plan.",
      "That's not smoke. It's a visual KPI."
    ]
  },
  "office_staff_a_08": {
    "role": "Janitor",
    "lines": [
      "The mop has seniority over both of us.",
      "I swept up three prophecies this morning.",
      "Please use the designated slime spill area."
    ]
  },
  "office_staff_a_09": {
    "role": "Stockroom assistant",
    "lines": [
      "We're out of everything except boxes.",
      "Inventory counted itself. Most unusual.",
      "The shelves have requested reinforcements."
    ]
  },
  "office_staff_a_10": {
    "role": "Cafeteria chef",
    "lines": [
      "Today's soup is an internal matter.",
      "The special is surprisingly food-shaped.",
      "If it bubbles, it's included in the price."
    ]
  },
  "office_staff_a_11": {
    "role": "Medic",
    "lines": [
      "Please stop putting armor in your wound.",
      "Rest is not a disciplinary action.",
      "I prescribe one hour of not being stabbed."
    ]
  },
  "office_staff_a_12": {
    "role": "Parcel courier",
    "lines": [
      "The package is arguing with its label.",
      "Please sign here, not on the package.",
      "Delivering to the other basement again."
    ]
  },
  "office_staff_b_01": {
    "role": "Records archivist",
    "lines": [
      "That document predates the building.",
      "Everything here has a permanent record.",
      "The file cabinet is filing a grievance."
    ]
  },
  "office_staff_b_02": {
    "role": "IT shaman",
    "lines": [
      "Have you tried turning the curse off?",
      "The rune network is experiencing omens.",
      "Please attach a screenshot of the haunting."
    ]
  },
  "office_staff_b_03": {
    "role": "Hospitality attendant",
    "lines": [
      "Coffee? Or the reason we have coffee?",
      "Room service includes existential towels.",
      "Enjoy your stay. Do not feed the carpet."
    ]
  },
  "office_staff_b_04": {
    "role": "Finance manager",
    "lines": [
      "Our profit margin is mostly teeth.",
      "I have balanced the books. They bite.",
      "This is a very liquid slime investment."
    ]
  },
  "office_staff_b_05": {
    "role": "Benefits specialist",
    "lines": [
      "Your dental plan covers two tusks.",
      "Yes, resurrection requires a form.",
      "The pension does not survive the pensioner."
    ]
  },
  "office_staff_b_06": {
    "role": "PR executive",
    "lines": [
      "We prefer the term strategic haunting.",
      "All screams are positive engagement.",
      "Please direct complaints to the void."
    ]
  },
  "office_staff_b_07": {
    "role": "Cafeteria cook",
    "lines": [
      "The onions have passed inspection.",
      "Lunch is served. The bowl is optional.",
      "We have gluten-free and ghost-free menus."
    ]
  },
  "office_staff_b_08": {
    "role": "Building inspector",
    "lines": [
      "The load-bearing cobweb is not licensed.",
      "This dungeon needs more emergency exits.",
      "Your ceiling is aggressively innovative."
    ]
  },
  "office_staff_b_09": {
    "role": "Treasure appraiser",
    "lines": [
      "Genuine gold. Questionable curse.",
      "A fine piece of stolen office furniture.",
      "I appraise the chest, not its intentions."
    ]
  },
  "office_staff_b_10": {
    "role": "Alchemist",
    "lines": [
      "The potion is now a beverage, legally.",
      "Do not mix this with an expense report.",
      "Today's experiment has learned to blink."
    ]
  },
  "office_staff_b_11": {
    "role": "Armor mail carrier",
    "lines": [
      "I have two letters and no elbows.",
      "Return to sender. The sender was a ghost.",
      "The helmet is my secure mailbox."
    ]
  },
  "office_staff_b_12": {
    "role": "Executive assistant",
    "lines": [
      "Your meeting has been moved to the crypt.",
      "I booked a room with fewer teeth.",
      "The agenda is breathing. Shall I cancel?"
    ]
  }
}
`,nr=`{
  "schemaVersion": 1,
  "branches": [
    {
      "id": "operations",
      "name": "Operations",
      "blurb": "Permits, projects and the reinforced floor beneath them.",
      "nodes": [
        {
          "node": 1,
          "title": "Safety Waiver",
          "flavor": "Legal brought clipboards to the safety demonstration."
        },
        {
          "node": 2,
          "title": "Sharper Spikes",
          "flavor": "Maintenance has stopped lending out the good file."
        },
        {
          "node": 3,
          "title": "Load-Bearing Walls",
          "flavor": "The difference between a dungeon and a deep pile of bricks."
        },
        {
          "node": 4,
          "title": "Bulk Concrete",
          "flavor": "The supplier offers a loyalty card and very few questions."
        },
        {
          "node": 5,
          "title": "Fourth Quote",
          "flavor": "Procurement would like to reopen the sealed envelopes."
        },
        {
          "node": 6,
          "title": "Hazard Pay",
          "flavor": "Payroll keeps the hazard envelopes in a separate drawer."
        },
        {
          "node": 7,
          "title": "Spec Sheet",
          "flavor": "The blueprint says to leave space under the suspicious tile."
        },
        {
          "node": 8,
          "title": "Value Engineering",
          "flavor": "Reuse the perfectly good trap hatch from the last incident."
        },
        {
          "node": 9,
          "title": "Site Survey",
          "flavor": "Surveyors report a slope, a spring and a strongly worded echo."
        },
        {
          "node": 10,
          "title": "Double Dose",
          "flavor": "The new warning sticker goes on both vials."
        }
      ]
    },
    {
      "id": "hr",
      "name": "Human Resources",
      "blurb": "The people team. Payroll defines people broadly.",
      "nodes": [
        {
          "node": 1,
          "title": "Referral Bonus",
          "flavor": "Experienced cave dwellers have surprisingly good contacts."
        },
        {
          "node": 2,
          "title": "Onboarding Deck",
          "flavor": "The orientation cards are shelved by surviving instructor."
        },
        {
          "node": 3,
          "title": "Mentorship",
          "flavor": "New hires shadow someone who knows which doors to leave shut."
        },
        {
          "node": 4,
          "title": "Team Building",
          "flavor": "The trust exercise has moved away from the spike pit."
        },
        {
          "node": 5,
          "title": "Open Plan",
          "flavor": "Someone finally measured how much room the ogre chair takes."
        },
        {
          "node": 6,
          "title": "Career Ladder",
          "flavor": "Career services has replaced the rung marked Maybe Later."
        },
        {
          "node": 7,
          "title": "Lunch and Learn",
          "flavor": "Attendance improves whenever the speaker brings a stew."
        },
        {
          "node": 8,
          "title": "Talent Pipeline",
          "flavor": "Candidates come through the side door with references."
        },
        {
          "node": 9,
          "title": "Succession Plan",
          "flavor": "The successor gets the keys and a very large binder."
        },
        {
          "node": 10,
          "title": "Executive Suite",
          "flavor": "Facilities requisitioned a matching chair for the boss room."
        }
      ]
    },
    {
      "id": "finance",
      "name": "Finance",
      "blurb": "Count the coin, count it again, and lock the door.",
      "nodes": [
        {
          "node": 1,
          "title": "Petty Cash",
          "flavor": "Keep a receipt when you tip the keeper of the gate."
        },
        {
          "node": 2,
          "title": "Cost Centre",
          "flavor": "Finance has located a drawer for each kind of expense."
        },
        {
          "node": 3,
          "title": "Accruals",
          "flavor": "The coins go in the account on the day they are earned."
        },
        {
          "node": 4,
          "title": "Overhead Audit",
          "flavor": "They sent someone tall to see what was above the ceiling."
        },
        {
          "node": 5,
          "title": "Quarterly Close",
          "flavor": "Accounting asks that everyone hold their questions until morning."
        },
        {
          "node": 6,
          "title": "Compound Ledger",
          "flavor": "The ledger has been expanded with several sturdy hinges."
        },
        {
          "node": 7,
          "title": "Shrinkage Report",
          "flavor": "Reports of missing gold now include a sketch of the doorway."
        },
        {
          "node": 8,
          "title": "Hedge Fund",
          "flavor": "The hedge is growing nicely around a modest reserve."
        },
        {
          "node": 9,
          "title": "Offshore Account",
          "flavor": "Deliver statements at low tide for a dry walk back."
        },
        {
          "node": 10,
          "title": "Iron Vault",
          "flavor": "The locksmith would like a copy of the thief's complaint."
        }
      ]
    },
    {
      "id": "rnd",
      "name": "R&D",
      "blurb": "Carefully supervised experiments in magical paperwork.",
      "nodes": [
        {
          "node": 1,
          "title": "Whiteboard",
          "flavor": "The board is erasable provided the sigils are dry."
        },
        {
          "node": 2,
          "title": "Prototype",
          "flavor": "The latest version fits through the lab door without help."
        },
        {
          "node": 3,
          "title": "Card Index",
          "flavor": "The card catalog has finally bought a wider drawer."
        },
        {
          "node": 4,
          "title": "Lab Budget",
          "flavor": "Submit a receipt with every exploded beaker."
        },
        {
          "node": 5,
          "title": "Peer Review",
          "flavor": "Reserve editorial comments until the smoke has settled."
        },
        {
          "node": 6,
          "title": "Field Kit",
          "flavor": "The padded case has a place for your favorite spell."
        },
        {
          "node": 7,
          "title": "Patent Office",
          "flavor": "The clerk files spells by invention date and scorch depth."
        },
        {
          "node": 8,
          "title": "Skunkworks",
          "flavor": "The lab downstairs asked for a quieter extraction fan."
        },
        {
          "node": 9,
          "title": "Moonshot",
          "flavor": "Prepare a contingency for an unexpectedly low moon."
        },
        {
          "node": 10,
          "title": "Early Adopter",
          "flavor": "This prototype has cleared the paperwork a little ahead of plan."
        }
      ]
    }
  ]
}
`,rr=(e,t,n)=>({enter:[e],crit:[t],hit:[t],ko:[n]}),ir=(e,t,n,r,i,a,o)=>({id:e,name:t,description:n,specialName:r,specialFlavor:i,hireLines:[a],barks:o}),ar=[ir(`hellhound_courier`,`Hellhound Courier`,`Delivers parcels, summons and bite marks. Always on time, never signs for anything.`,`Express Bite`,`Heals for half the damage it bites off.`,`Where do I sniff in?`,rr(`Package for you!`,`Signed, sealed, chewed!`,`Return to sender…`)),ir(`gargoyle_night_guard`,`Gargoyle Night Guard`,`Stands perfectly still for twelve hours. Moves exactly once, at the worst moment for you.`,`Stone Cold Response`,`Draws attacks and strikes back at anyone who hits it.`,`I do nights. Only nights.`,rr(`On patrol.`,`Rock solid!`,`Back to my plinth…`)),ir(`kobold_trap_technician`,`Kobold Trap Technician`,`Certified in pressure plates, tripwires and creative liability waivers.`,`Rigged to Blow`,`Traps in its dungeon deal 15% more damage.`,`I brought my own spanner.`,rr(`Mind the wire!`,`Working as intended!`,`Faulty equipment…`)),ir(`orc_union_rep`,`Orc Union Rep`,`Negotiates fair pay, fair breaks and very unfair beatings.`,`Solidarity Chant`,`Every third action, the whole crew hits 20% harder for two actions.`,`Is this a union shop?`,rr(`Workers, unite!`,`That one was for the dental plan!`,`I am filing a grievance.`)),ir(`mummy_records_clerk`,`Mummy Records Clerk`,`Has kept every receipt since the First Dynasty. Wrapped in red tape, literally.`,`Rewrap`,`Patches itself up every action, twice as fast when badly hurt.`,`I have three thousand years of experience.`,rr(`Records are open.`,`Filed under ouch!`,`Archived…`)),ir(`gremlin_it`,`Gremlin IT`,`Fixes everything by turning it off and on again, including adventurers.`,`Mass Reboot`,`Every third action, zaps three random heroes at half power.`,`Have you tried paying me?`,rr(`Ticket received.`,`Forced restart!`,`Blue screen…`)),ir(`cultist_compliance_officer`,`Cultist Compliance Officer`,`Makes sure every ritual follows procedure, in triplicate and in blood-red ink.`,`Purification Form`,`Every third action, clears an ally of statuses and heals it.`,`Sign here. And here. And in blood here.`,rr(`Procedure begins.`,`Non-compliant!`,`This will be audited…`)),ir(`wisp_consultant`,`Will-o’-Wisp Consultant`,`Glows with confidence. Leads every client somewhere they did not plan to go.`,`Misleading Advice`,`Every third action, a hero is talked into hitting their own ally.`,`My rates are very bright.`,rr(`Follow me!`,`Value added!`,`Flickering out…`)),ir(`succubus_sales_rep`,`Succubus Sales Rep`,`Closes every deal. Adventurers sign before they read a single clause.`,`Irresistible Offer`,`Every third action, charms a hero into hitting their own ally.`,`Let us talk about your future.`,rr(`Deal or no deal?`,`Sold!`,`The offer has expired…`)),ir(`lich_accountant`,`Lich Accountant`,`Balances the books of the living and the dead. Mostly the dead.`,`Reanimated Ledger`,`Once per fight, raises a fallen coworker at 30% health.`,`Death is just a line item.`,rr(`Let us balance this.`,`Written off!`,`I will be back next quarter.`)),ir(`minotaur_middle_manager`,`Minotaur Middle-Manager`,`Runs the maze, the meetings and occasionally straight through a wall.`,`Escalation`,`Every third action, charges in for 1.8× damage.`,`I manage people. With my horns.`,rr(`Let us align.`,`Escalated!`,`Taking this offline…`)),ir(`werewolf_night_lead`,`Werewolf Night-Shift Lead`,`Mild-mannered at 9 a.m. Extremely managerial after moonrise.`,`Shift Howl`,`Every third action, the whole crew hits 20% harder for two actions.`,`I prefer the late shift.`,rr(`Night shift, roll call!`,`Full moon bonus!`,`Clocking off at dawn…`)),ir(`banshee_receptionist`,`Banshee Receptionist`,`Answers every call with a scream. Nobody has ever been put on hold twice.`,`Your Call Is Important`,`Every third action, screams: each hero has a 40% chance to be stunned.`,`Hello, Dungeon, how may I wail?`,rr(`Please hold!`,`AAAAAH!`,`Line disconnected…`)),ir(`plague_doctor`,`Plague Doctor`,`The company nurse. Prescribes leeches, bed rest and a beak-shaped mask.`,`House Call`,`Every third action, clears an ally of statuses and heals it.`,`Say ah. Not that loud.`,rr(`Doctor is in.`,`Prescription: pain!`,`I need a second opinion…`)),ir(`brimstone_golem_doorman`,`Brimstone Golem Doorman`,`A smouldering wall with a clipboard. Nobody gets in without an appointment.`,`Hot Under the Collar`,`Draws attacks and strikes back at anyone who hits it.`,`Appointment?`,rr(`Doors are closed.`,`Denied entry!`,`Cooling down…`)),ir(`wraith_auditor`,`Wraith Auditor`,`Floats through walls, ledgers and your excuses. Collects what it is owed.`,`Life Audit`,`Heals for half the damage it deals.`,`I will need your records. All of them.`,rr(`The audit begins.`,`Deducted!`,`Case closed…`)),ir(`fallen_angel_chaplain`,`Fallen-Angel Chaplain`,`Used to work upstairs. Took a demotion and a better pension plan.`,`Second Coming`,`Once per fight, raises a fallen coworker at 30% health.`,`I have connections upstairs.`,rr(`Let us pray. Briefly.`,`Divine intervention!`,`Ascending to the break room…`)),ir(`beholder_auditor`,`Beholder Auditor`,`Ten eyes on your expenses. The eleventh is for your soul.`,`Petrifying Review`,`Every third action, freezes the hardest-hitting hero.`,`I see everything. Everything.`,rr(`Under review.`,`Seen it!`,`Closing my eyes…`)),ir(`djinn_concierge`,`Djinn Concierge`,`Grants three wishes per guest, all subject to a service charge.`,`Gratuity Included`,`Hits 1% harder for every 1,000 gold banked (up to +50%).`,`Your wish is my invoice.`,rr(`At your service.`,`Charged to your room!`,`Back in the lamp…`)),ir(`chimera_liaison`,`Chimera Cross-Department Liaison`,`Three heads from three departments. None of them agree, all of them bite.`,`Inter-Departmental Roar`,`Every third action, roars: each hero has a 40% chance to be stunned.`,`We represent several stakeholders.`,rr(`Let us sync.`,`Synergy!`,`Reorganised…`)),ir(`hydra_board_member`,`Hydra Board Member`,`Cut one head off and two more vote against you.`,`Board Reshuffle`,`Regrows health every action, twice as fast when badly hurt.`,`We have reviewed your proposal. Several times.`,rr(`The board is in session.`,`Motion carried!`,`Adjourned…`)),ir(`dragon_cfo`,`Dragon CFO`,`Sleeps on the company reserves. Breathes fire on anyone who asks for a raise.`,`Treasure Hoard`,`Hits 1% harder for every 1,000 gold banked (up to +50%).`,`I will need to see the numbers.`,rr(`Show me the gold.`,`Liquidated!`,`Cash flow problems…`)),ir(`kraken_logistics_chief`,`Kraken Logistics Chief`,`Eight arms, eight shipments, zero missed deadlines.`,`Supply Chain`,`Every third action, grabs three random heroes at half power.`,`I can handle your volume.`,rr(`Shipping now.`,`Delivered!`,`Lost at sea…`)),ir(`archdemon_vp`,`Archdemon Vice President`,`Reports directly to the very top. Expects 110% and takes 50% of it.`,`All-Hands Meeting`,`Every third action, the whole crew hits 20% harder for two actions.`,`I am here to disrupt.`,rr(`Let us circle back.`,`Results!`,`I will be speaking to the board…`))],or=[`ATK_UP`,`DEF_UP`,`HP_UP`,`SPD_UP`,`CRIT_UP`,`DODGE_UP`,`MAG_UP`,`RES_UP`,`ATK_DOWN_HP_UP`,`SPD_DOWN_DEF_UP`,`GLASS_CANNON`,`LUCKY`],sr=(e,t,n)=>({enter:[e],crit:[t],hit:[t],ko:[n]}),cr={monsters:[{id:`goblin_grunt`,name:`Goblin Grunt`,description:`Entry-level muscle. Paid in snacks, motivated by spite.`,specialName:`Double Shift`,specialFlavor:`Every third swing, swings twice. Overtime not approved.`,hireLines:[`I can start yesterday.`],barks:sr(`Clocking in!`,`Performance review THIS!`,`Calling in sick…`)},{id:`slime_intern`,name:`Slime Intern`,description:`Absorbs blows, coffee orders and blame.`,specialName:`Absorb Responsibility`,specialFlavor:`Draws attacks and wraps itself in a gooey shield.`,hireLines:[`Is this paid? It’s not paid, is it.`],barks:sr(`Reporting for… whatever.`,`Ooze you gonna call?`,`I’ll put it in my exit survey.`)},{id:`goblin_shaman`,name:`Goblin Shaman`,description:`Holds a certificate in Applied Hexing (online).`,specialName:`Team-Wide Memo`,specialFlavor:`Every third cast hits the whole adventuring party.`,hireLines:[`My aura is very professional.`],barks:sr(`Spirits, assemble!`,`Reply-all to the face!`,`The spirits have muted me.`)},{id:`skeleton_clerk`,name:`Skeleton Clerk`,description:`Files paperwork and patches up coworkers. No organs, no excuses.`,specialName:`Workers’ Comp`,specialFlavor:`Every third action, heals the most injured coworker.`,hireLines:[`I have a bone to pick with adventurers.`],barks:sr(`Forms in triplicate, please.`,`Claim denied!`,`I’ll be back… in pieces.`)},{id:`mimic_accountant`,name:`Mimic Accountant`,description:`Looks like a treasure chest. Bills like a lawyer.`,specialName:`Surprise Audit`,specialFlavor:`Its first bite each wave always crits. Kills pay a fee.`,hireLines:[`Let’s discuss my retainer.`],barks:sr(`Open for business.`,`That’ll be extra.`,`Chapter 11…`)},{id:`imp_marketing`,name:`Marketing Imp`,description:`Turns morale into a measurable KPI, then lowers yours.`,specialName:`Negative Campaign`,specialFlavor:`Every third action, lowers an enemy’s attack.`,hireLines:[`Let’s circle back to your weaknesses.`],barks:sr(`Synergy time!`,`Viral!`,`This is fine. Brand-wise.`)},{id:`ogre_bouncer`,name:`Ogre Bouncer`,description:`You’re not on the list.`,specialName:`Strict Door Policy`,specialFlavor:`Draws attacks; sometimes stuns whoever hits it.`,hireLines:[`Name?`],barks:sr(`Not on the list.`,`Out!`,`Taking my break.`)},{id:`spider_hr`,name:`HR Spider`,description:`Eight hands for paperwork, two fangs for disputes.`,specialName:`Toxic Workplace`,specialFlavor:`Every third action, poisons an enemy over time.`,hireLines:[`Let’s schedule a quick chat.`],barks:sr(`Per my last email…`,`This will go on your record.`,`I’m escalating this.`)},...ar],adventurers:{classes:[{id:`knight`,name:`Knight`,description:`Big shield, bigger sense of duty.`,specialName:`Shield Wall`,titles:[`Sir`,`Dame`,`Squire`]},{id:`mage`,name:`Mage`,description:`Fireballs first, questions never.`,specialName:`Fireball`,titles:[`Professor`,`Magister`,`Adept`]},{id:`cleric`,name:`Cleric`,description:`Heals friends, judges everyone.`,specialName:`Prayer`,titles:[`Brother`,`Sister`,`Father`]},{id:`rogue`,name:`Rogue`,description:`Fast hands, faster exits.`,specialName:`Twin Stab`,titles:[`Shadow`,`Fingers`,`Sly`]},{id:`ranger`,name:`Ranger`,description:`Shoots the back row. Rude.`,specialName:`Piercing Arrow`,titles:[`Scout`,`Hawkeye`,`Tracker`]},{id:`barbarian`,name:`Barbarian`,description:`Hits very hard. Thinks very little.`,specialName:`Rage`,titles:[`Big`,`Mighty`,`Unga`]},{id:`bard`,name:`Bard`,description:`Plays the party into a frenzy.`,specialName:`Power Ballad`,titles:[`Maestro`,`Minstrel`,`Diva`]},{id:`paladin`,name:`Paladin`,description:`Righteous, armoured, self-healing, insufferable.`,specialName:`Lay on Hands`,titles:[`Sir`,`Dame`,`Holy`]}],personalities:[{id:`RECKLESS`,name:`Reckless`,description:`Charges first, reads the warning signs later.`,statEffect:`GLASS_CANNON`,surnames:[`Headfirst`,`Breakneck`,`Crash`],barks:sr(`CHARGE!`,`Ha!`,`Worth it.`)},{id:`CAUTIOUS`,name:`Cautious`,description:`Checks every tile twice.`,statEffect:`DEF_UP`,surnames:[`Watchstep`,`Careful`,`Lookout`],barks:sr(`Is it safe?`,`Got one!`,`I knew it.`)},{id:`GREEDY`,name:`Greedy`,description:`Here for the treasure, not the friendship.`,statEffect:`CRIT_UP`,surnames:[`Coinpurse`,`Goldhand`,`Moneybags`],barks:sr(`Smell that loot?`,`Mine!`,`My coins…`)},{id:`LAZY`,name:`Lazy`,description:`Technically present.`,statEffect:`SPD_DOWN_DEF_UP`,surnames:[`Eventually`,`Snooze`,`Later`],barks:sr(`Do we have to?`,`Oh, that worked?`,`Finally, a nap.`)},{id:`ARROGANT`,name:`Arrogant`,description:`Has never lost. Will lose today.`,statEffect:`ATK_UP`,surnames:[`Magnificent`,`Supreme`,`Obviously`],barks:sr(`Behold me.`,`As expected.`,`Impossible!`)},{id:`LUCKY`,name:`Lucky`,description:`Trips into success. Often.`,statEffect:`LUCKY`,surnames:[`Fortune`,`Clover`,`Jackpot`],barks:sr(`Feeling lucky!`,`Whoops, crit!`,`Luck ran out.`)}],firstNames:[`Reginald`,`Gloria`,`Kevin`,`Beatrice`,`Sven`,`Lupe`,`Dorian`,`Taylor`,`Charlie`,`Pierre`,`Kip`,`Ari`,`Mal`,`Dave`,`Agnes`,`Bjorn`,`Priya`,`Tomas`,`Yuki`,`Olu`],champions:[{id:`champion_paladin`,name:`Dame Terribly Professional`,classId:`paladin`,intro:`I have scheduled your defeat for 3 p.m.`,defeat:`I will be filing a complaint.`},{id:`champion_archmage`,name:`Archmage Overdue Invoice`,classId:`mage`,intro:`Your dungeon is overdue for demolition.`,defeat:`Payment… declined…`},{id:`champion_bard`,name:`Lute Legend Encore`,classId:`bard`,intro:`One more song — your funeral march!`,defeat:`No… encore…`}]},gear:[...[`weapon`,`armor`,`trinket`].flatMap((e,t)=>[[`placeholder_wooden_sword`,`Discount Wooden Sword`,`ATK`,`Made from a real tree. Allegedly.`],[`placeholder_spork`,`Spork of Destiny`,`ATK_SPD`,`Prophesied to stab soup.`],[`placeholder_wand`,`Wand of Mild Sparks`,`MAG`,`Static electricity, weaponised.`],[`placeholder_stapler`,`Heavy Stapler`,`CRITDMG`,`Binds documents and kneecaps.`],[`placeholder_helm`,`Helm of Mild Concern`,`DEF`,`Protects the head and the feelings.`],[`placeholder_cardigan`,`Fortified Cardigan`,`HP_DEF`,`Knitted by a very angry grandmother.`],[`placeholder_robe`,`Robe of Fine Print`,`MAG_RES`,`Terms and conditions apply.`],[`placeholder_sneakers`,`Hi-Vis Sneakers`,`SPD`,`Fast, bright, deeply unfashionable.`],[`placeholder_lanyard`,`Lucky Lanyard`,`CRIT`,`Badge photo taken on a good day.`],[`placeholder_mug`,`World’s Okayest Mug`,`HP`,`Coffee-powered resilience.`],[`placeholder_shades`,`Dodgy Sunglasses`,`DODGE`,`Can’t hit what you can’t see judging you.`],[`placeholder_piggybank`,`Piggy Bank of Greed`,`GOLDFIND`,`Oinks when you loot.`]].slice(t*4,t*4+4).map(([t,n,r,i],a)=>({id:t,name:n,slot:e,statProfile:r,description:i,icon:{sheet:`gear-${e===`armor`?`armor`:e+`s`}`,cell:a}})))],cards:[{id:`pizza_friday`,name:`Free Pizza Friday`,flavor:`Morale up, standards down.`,rarity:`common`,effect:{type:`heal_after_wave`,value:15}},{id:`hazard_pay`,name:`Hazard Pay`,flavor:`Danger, but make it billable.`,rarity:`common`,effect:{type:`stat_pct`,stat:`atk`,value:15}},{id:`standing_desks`,name:`Standing Desks`,flavor:`Nobody sits. Nobody rests.`,rarity:`common`,effect:{type:`stat_pct`,stat:`spd`,value:10}},{id:`safety_training`,name:`Safety Training`,flavor:`Mandatory slideshow, 3 hours.`,rarity:`common`,effect:{type:`stat_pct`,stat:`def`,value:15}},{id:`gym_membership`,name:`Gym Membership`,flavor:`Used once. Very effective.`,rarity:`common`,effect:{type:`stat_pct`,stat:`hp`,value:15}},{id:`mana_coffee`,name:`Mana Coffee`,flavor:`Four shots of arcane espresso.`,rarity:`common`,effect:{type:`stat_pct`,stat:`mag`,value:15}},{id:`expense_account`,name:`Expense Account`,flavor:`Everything is a business expense.`,rarity:`common`,effect:{type:`gold_pct`,value:20}},{id:`soul_quota`,name:`Soul Quota`,flavor:`Hit your numbers.`,rarity:`common`,effect:{type:`souls_pct`,value:20}},{id:`lucky_tie`,name:`Lucky Tie`,flavor:`Worn to every promotion.`,rarity:`common`,effect:{type:`stat_pct`,stat:`crit`,value:8}},{id:`bubble_wrap`,name:`Bubble Wrap`,flavor:`Pop pop, no damage.`,rarity:`common`,effect:{type:`shield_start`,value:15}},{id:`office_politics`,name:`Office Politics`,flavor:`Damage reflects on the sender.`,rarity:`common`,effect:{type:`thorns`,value:15}},{id:`expense_fraud`,name:`Creative Accounting`,flavor:`Crits count double, legally.`,rarity:`rare`,effect:{type:`stat_pct`,stat:`critdmg`,value:30}},{id:`vampire_brunch`,name:`Vampire Brunch`,flavor:`Bottomless mimosas, bottomless blood.`,rarity:`rare`,effect:{type:`lifesteal`,value:12}},{id:`double_booking`,name:`Double Booking`,flavor:`Two meetings, two hits.`,rarity:`rare`,effect:{type:`double_strike_chance`,value:15}},{id:`layoffs`,name:`Layoffs`,flavor:`Anyone below 12% is let go.`,rarity:`rare`,effect:{type:`execute_below`,value:12}},{id:`second_chance`,name:`Second Interview`,flavor:`One KO gets a second chance.`,rarity:`epic`,effect:{type:`revive_once`,value:50}}],company:{ranks:[`Intern`,`Associate`,`Manager`,`Senior Manager`,`Director`,`Vice President`,`Senior VP`,`Chief Operating Overlord`,`CEO`,`Chairman of the Board`,`Dark Overlord`,`Dark Overlord Emeritus`].map((e,t)=>({rank:t+1,title:e,description:`Rank ${t+1} of the corporate ladder.`,promotionSpeech:`Congratulations on your promotion to ${e}. Your office is now slightly less damp.`})),attributes:[{id:`might`,name:`Might`,description:`Hit harder. Crit harder. Invoice harder.`},{id:`grit`,name:`Grit`,description:`More health, thicker skin, better union.`},{id:`hustle`,name:`Hustle`,description:`Act sooner, dodge more, nap less.`},{id:`luck`,name:`Luck`,description:`More crits, more coins, more four-leaf clovers.`},{id:`sorcery`,name:`Sorcery`,description:`Stronger spells and sturdier wards.`}],buildings:{tavern:`The Rusty Contract: where monsters look for work.`,blacksmith:`Levels and merges your looted gear.`,company:`Corporate HQ: train the whole company and climb the ladder.`,blacksmithLocked:`Opens when you reach Manager.`}},floors:{themes:[{id:`basement`,name:`The Basement`,description:`Damp, cheap, and full of potential.`},{id:`crypt`,name:`The Crypt Annex`,description:`Coffins repurposed as filing cabinets.`},{id:`vault`,name:`The Vault Level`,description:`Where adventurers come for the gold.`}],tavern:{boardTitle:`Now Hiring`,postings:[`Goblins wanted. No experience necessary.`,`Slimes welcome. Must bring own bucket.`],barkeepLines:[`Looking for help? Everybody is.`,`Hire one, the second one’s also full price.`]},loading:[`Tip: Tanks draw the adventurers’ attention.`,`Tip: The first level of every attribute is free.`]}},lr=Object.assign({"../content/adventurers.json":ln,"../content/audit.json":un,"../content/board.json":dn,"../content/buyout.json":fn,"../content/cards.json":pn,"../content/company.json":mn,"../content/directors.json":hn,"../content/divisions.json":gn,"../content/dungeons.json":_n,"../content/floors.json":vn,"../content/gear.json":yn,"../content/handbook.json":bn,"../content/heroEvents.json":xn,"../content/memos.json":Sn,"../content/monsters.json":Cn,"../content/names.json":wn,"../content/parties.json":Tn,"../content/roomNames.json":En,"../content/skills.json":er,"../content/staff.json":tr,"../content/talents.json":nr});function ur(e){if(typeof e==`string`)try{return JSON.parse(e)}catch{}}var dr=e=>ur(lr[`../content/${e}.json`]);function fr(e,t){let n=[],r=(t,r)=>{t||n.push(`${e}: ${r}`)},i=(e,t,n)=>{if(r(Array.isArray(e),`${n} must be an array`),!Array.isArray(e))return;let i=e.map(e=>e?.id);for(let e of t)r(i.filter(t=>t===e).length===1,`${n} must contain id "${e}" exactly once`)},a=(e,t,n)=>r(typeof e==`string`&&e.length>0&&e.length<=t*1.5,`${n} must be a string up to ~${t} chars`),o=(e,t)=>r(Array.isArray(e)&&e.length>0&&e.every(e=>typeof e==`string`&&e.length>0),`${t} must be a non-empty list of strings`);try{if(e===`monsters`){i(t,_,`monsters`);let e=Array.isArray(t)?t.map(e=>e?.id).filter(e=>!_.includes(e)):[];for(let t of new Set(e))r(y.includes(t)&&e.filter(e=>e===t).length===1,`monsters has unknown or repeated id "${t}"`);for(let e of t??[])a(e.name,22,`${e.id}.name`),a(e.description,140,`${e.id}.description`),a(e.specialName,24,`${e.id}.specialName`),a(e.specialFlavor,80,`${e.id}.specialFlavor`),o(e.hireLines,`${e.id}.hireLines`),o(e.barks?.enter,`${e.id}.barks.enter`),o(e.barks?.ko,`${e.id}.barks.ko`)}if(e===`adventurers`){let e=t;i(e?.classes,x,`classes`),i(e?.champions,ee,`champions`);for(let t of e?.classes??[])a(t.name,16,`${t.id}.name`),o(t.titles,`${t.id}.titles`);r(Array.isArray(e?.personalities)&&e.personalities.length>=4,`personalities needs at least 4 entries`);for(let t of e?.personalities??[])r(or.includes(t.statEffect),`personality ${t.id} needs a valid statEffect`),o(t.surnames,`personality ${t.id}.surnames`);r(Array.isArray(e?.firstNames)&&e.firstNames.length>=10&&e.firstNames.every(e=>typeof e==`string`&&e),`firstNames needs at least 10 names`);for(let t of e?.champions??[])r(x.includes(t.classId),`champion ${t.id} has unknown classId`),a(t.name,28,`${t.id}.name`)}if(e===`gear`){let e=t;r(Array.isArray(e)&&h.every(t=>e.some(e=>e.slot===t)),`gear needs at least one item for every slot`);let n=new Set;for(let t of Array.isArray(e)?e:[])r(!n.has(t.id),`duplicate gear id ${t.id}`),n.add(t.id),r(h.includes(t.slot),`${t.id} has unknown slot`),r(g.includes(t.statProfile),`${t.id} has unknown statProfile`),r(!!t.icon&&typeof t.icon.sheet==`string`&&Number.isInteger(t.icon.cell),`${t.id} needs icon.sheet and icon.cell`),a(t.name,28,`${t.id}.name`),a(t.description,110,`${t.id}.description`)}if(e===`cards`){let e=t;r(Array.isArray(e)&&e.length>=3,`cards needs at least 3 cards`),r(Array.isArray(e)&&new Set(e.map(e=>e.id)).size===e.length,`card ids must be unique`);for(let t of Array.isArray(e)?e:[])a(t.name,22,`card ${t.id}.name`),a(t.flavor,80,`card ${t.id}.flavor`),r(te.includes(t.effect?.type),`card ${t.id} has unknown effect type`),r(t.effect?.type!==`stat_pct`||d.includes(t.effect.stat??``),`card ${t.id} stat_pct needs a valid stat`),r(Number.isInteger(t.effect?.value)&&t.effect.value>0&&t.effect.value<=100,`card ${t.id} needs an integer value 1-100`),r([`common`,`rare`,`epic`].includes(t.rarity),`card ${t.id} has unknown rarity`)}if(e===`company`){let e=t;r(Array.isArray(e?.ranks)&&e.ranks.length===12&&e.ranks.every((e,t)=>e.rank===t+1&&typeof e.title==`string`&&e.title&&typeof e.promotionSpeech==`string`),`ranks must be 12 entries numbered 1-12 with titles and speeches`),i(e?.attributes,f,`attributes`);for(let t of[`tavern`,`blacksmith`,`company`,`blacksmithLocked`])a(e?.buildings?.[t],120,`buildings.${t}`)}if(e===`floors`){let e=t;i(e?.themes,[`basement`,`crypt`,`vault`],`themes`);for(let t of e?.themes??[])a(t.name,24,`theme ${t.id}.name`),a(t.description,100,`theme ${t.id}.description`);a(e?.tavern?.boardTitle,28,`tavern.boardTitle`),o(e?.tavern?.postings,`tavern.postings`),o(e?.tavern?.barkeepLines,`tavern.barkeepLines`),o(e?.loading,`loading`)}}catch(t){n.push(`${e}: unreadable (${t.message})`)}return n}function pr(e){if(!Array.isArray(e))return null;let t=e.filter(e=>_.includes(e?.id));if(fr(`monsters`,t).length)return null;let n=new Set,r=[],i=[],a=e.filter(e=>!t.includes(e)).filter(e=>{let a=String(e?.id),o=n.has(a)?[`monsters has repeated id "${a}"`]:fr(`monsters`,[...t,e]);return n.add(a),o.length&&(r.push(a),i.push(...o)),o.length===0});return{monsters:[...t,...a],dropped:r,problems:i}}var N=function(){let e={},t=t=>{let n=dr(t);if(n!==void 0){if(fr(t,n).length===0)return e[t]=`chatgpt`,n;let r=t===`monsters`?pr(n):null;if(r)return e[t]=`chatgpt`,r.monsters}else lr[`../content/${t}.json`];return e[t]=`placeholder`,cr[t]};return{monsters:t(`monsters`),adventurers:t(`adventurers`),gear:t(`gear`),cards:t(`cards`),company:t(`company`),floors:t(`floors`),source:e}}(),mr=new Map(cr.gear.map(e=>[e.id,e])),hr=new Map(N.gear.map(e=>[e.id,e]));function gr(e,t=`weapon`){return hr.get(e)??mr.get(e)??N.gear.find(e=>e.slot===t)??cr.gear[0]}var _r=e=>N.monsters.find(t=>t.id===e)??cr.monsters.find(t=>t.id===e),vr=e=>N.adventurers.classes.find(t=>t.id===e)??cr.adventurers.classes.find(t=>t.id===e),yr=e=>N.company.ranks.find(t=>t.rank===e)?.title??`Rank ${e}`;function br(e,t){return e<=1?0:Math.round(ye.attributeBase*ye.attributeGrowth**(e-2)*ye.rankCostStep**(t-1))}var xr=e=>10*e;function Sr(e,t){return f.every(n=>e[n]>=xr(t))}var P=e=>Math.ceil(ye.soulBase*ye.soulGrowth**(e-1)),Cr=e=>e<ye.freeHires?0:Math.round(ye.hireBase*ye.hireGrowth**(e-ye.freeHires));function wr(e,t,n){let r={};for(let[i,a]of Object.entries(Ee[e])){let e=A.has(i)?ye.gearPointGrowth:ye.gearLevelGrowth;r[i]=a*ge[t]*(1+e*(n-1))}return r}var Tr=[`heroesDowned`,`raidsWon`,`upgrades`,`hires`,`merges`,`chestsOpened`,`collects`,`trapHits`],Er=()=>({heroesDowned:0,heroesDownedByClass:{},raidsWon:0,upgrades:0,hires:0,merges:0,chestsOpened:0,collects:0,trapHits:0});function ei(e,t,n=1){let r=e.stats??Er();return{...e,stats:{...r,[t]:(r[t]??0)+n}}}var ti=e=>typeof e==`number`&&Number.isFinite(e)&&e>=0?Math.floor(e):0;function ni(e,t=0){let n=e&&typeof e==`object`?e:{},r=Er();for(let e of Tr)r[e]=ti(n[e]);e||(r.raidsWon=ti(t));let i=n.heroesDownedByClass&&typeof n.heroesDownedByClass==`object`?n.heroesDownedByClass:{};for(let e of x){let t=ti(i[e]);t&&(r.heroesDownedByClass[e]=t)}return r}var ri=[`operations`,`hr`,`finance`,`rnd`],ii={trapDamagePct:8,roomLevelBonusPct:1,buildCostPct:4,hireCostPct:5,xpPct:6,goldPct:5,supervisorPct:8,theftPct:5,skillDamagePct:6},ai={buildOption:5,trapDoubleStatus:10,roomSlot:5,bossSlot:10,noItemTheft:10,shrineCards:3,startSkill:6,earlyEvolution:10},oi=(e,t,n)=>e.map((e,r)=>n[r+1]?{title:e,text:`${t(r+1)} · ${n[r+1]}`,milestone:!0}:{title:e,text:t(r+1)}),si=[{id:`operations`,name:`Operations`,blurb:`Traps, rooms and building.`,nodes:oi([`Safety Waiver`,`Sharper Spikes`,`Load-Bearing Walls`,`Bulk Concrete`,`Fourth Quote`,`Hazard Pay`,`Spec Sheet`,`Value Engineering`,`Site Survey`,`Double Dose`],e=>`Traps +${ii.trapDamagePct*e}% damage, rooms +${ii.roomLevelBonusPct*e}% per level, building −${ii.buildCostPct*e}%`,{[ai.buildOption]:`build tiles offer a 4th option`,[ai.trapDoubleStatus]:`trap statuses hit twice as hard`})},{id:`hr`,name:`Human Resources`,blurb:`Hiring, training and headcount.`,nodes:oi([`Referral Bonus`,`Onboarding Deck`,`Mentorship`,`Team Building`,`Open Plan`,`Career Ladder`,`Lunch and Learn`,`Talent Pipeline`,`Succession Plan`,`Executive Suite`],e=>`Hiring −${ii.hireCostPct*e}%, monster XP +${ii.xpPct*e}%`,{[ai.roomSlot]:`+1 slot in every minion room`,[ai.bossSlot]:`+1 slot in every boss room`})},{id:`finance`,name:`Finance`,blurb:`Gold, supervisors and loss prevention.`,nodes:oi([`Petty Cash`,`Cost Centre`,`Accruals`,`Overhead Audit`,`Quarterly Close`,`Compound Ledger`,`Shrinkage Report`,`Hedge Fund`,`Offshore Account`,`Iron Vault`],e=>`Raid gold +${ii.goldPct*e}%, supervisor income +${ii.supervisorPct*e}%, theft −${ii.theftPct*e}%`,{[ai.noItemTheft]:`thieves never take items`})},{id:`rnd`,name:`R&D`,blurb:`Skills, cards and evolutions.`,nodes:oi([`Whiteboard`,`Prototype`,`Card Index`,`Lab Budget`,`Peer Review`,`Field Kit`,`Patent Office`,`Skunkworks`,`Moonshot`,`Early Adopter`],e=>`Skill damage +${ii.skillDamagePct*e}%`,{[ai.shrineCards]:`card shrines offer 4 cards`,[ai.startSkill]:`raids start with a random level-1 skill`,[ai.earlyEvolution]:`skills evolve at level 4`})}],ci=()=>({operations:0,hr:0,finance:0,rnd:0}),li=(e,t)=>Math.max(0,Math.min(10,Math.floor(e.talents?.[t]??0))),ui=e=>ri.reduce((t,n)=>t+li(e,n),0),di=e=>Math.round(15*1.35**e),fi=e=>di(ui(e)),pi=e=>{throw Error(e)};function mi(e,t){ri.includes(t)||pi(`Unknown branch.`);let n=li(e,t);n>=10&&pi(`That branch is complete.`);let r=fi(e);return e.souls<r&&pi(`Not enough souls (${r} needed).`),{...e,souls:e.souls-r,talents:{...ci(),...e.talents,[t]:n+1}}}function hi(e){let t=li(e,`operations`),n=li(e,`hr`),r=li(e,`finance`),i=li(e,`rnd`);return{trapDamageMult:1+ii.trapDamagePct*t/100,roomLevelBonusPct:ii.roomLevelBonusPct*t,buildCostMult:1-ii.buildCostPct*t/100,buildOptions:t>=ai.buildOption?4:3,trapStatusPower:t>=ai.trapDoubleStatus?2:1,hireCostMult:1-ii.hireCostPct*n/100,xpMult:1+ii.xpPct*n/100,roomSlots:+(n>=ai.roomSlot),bossSlots:+(n>=ai.bossSlot),goldMult:1+ii.goldPct*r/100,supervisorMult:1+ii.supervisorPct*r/100,theftMult:1-ii.theftPct*r/100,noItemTheft:r>=ai.noItemTheft,skillDamageMult:1+ii.skillDamagePct*i/100,shrineCards:i>=ai.shrineCards?4:3,startSkill:i>=ai.startSkill,evolveAt:i>=ai.earlyEvolution?4:5}}function gi(e){let t=e&&typeof e==`object`?e:{},n=ci();for(let e of ri){let r=t[e];n[e]=typeof r==`number`&&Number.isFinite(r)?Math.max(0,Math.min(10,Math.floor(r))):0}return n}var _i=[{level:1,name:`Intern`},{level:10,name:`Associate`},{level:25,name:`Specialist`},{level:50,name:`Senior Specialist`},{level:75,name:`Lead`},{level:100,name:`Principal`},{level:250,name:`Distinguished`},{level:500,name:`Legend`}],vi=1e3;function yi(e){let t=Math.max(1,Math.floor(e));if(t>=vi){let e=Math.floor(t/vi);return{index:_i.length-1+e,name:`Legendary Distinction ${e}`,next:(e+1)*vi}}let n=0;return _i.forEach((e,r)=>{t>=e.level&&(n=r)}),{index:n,name:_i[n].name,next:_i[n+1]?.level??vi}}var bi=e=>2*yi(e).index,xi=e=>Math.max(0,Math.min(_i.length,Math.floor(e))),Si=e=>Math.max(0,Math.floor(e.renewals??0)),Ci=e=>Math.round(50*2**Math.max(0,e)),wi=(e,t)=>tt(e.rank,Si(t)),Ti=e=>(1+bi(e.level)/100)*(1+10*Si(e)/100),Ei=(e,t)=>({kind:`stat_pct`,stat:e,value:t}),ea=(e,t)=>({kind:`post_stat_pct`,stat:e,value:t}),F=(e,t)=>({kind:e,value:t}),I=(e,t,...n)=>({id:e,name:t,effects:n}),ta={goblin_grunt:[I(`enforcer`,`Enforcer`,Ei(`crit`,15)),I(`safety_inspector`,`Safety Inspector`,F(`trap_pct`,10)),I(`foreman`,`Foreman`,F(`room_cost_pct`,10))],slime_intern:[I(`absorption`,`Absorption Specialist`,F(`shield_start`,20)),I(`recycling`,`Recycling Specialist`,F(`bones_per_fight`,3)),I(`sanitation`,`Sanitation Lead`,{kind:`cleanse_once`})],goblin_shaman:[I(`arcane_auditor`,`Arcane Auditor`,F(`ignore_def`,20)),I(`elemental_tech`,`Elemental Technician`,F(`skill_level`,1)),I(`ritual_coordinator`,`Ritual Coordinator`,F(`heal_post`,10))],skeleton_clerk:[I(`claims_medic`,`Claims Medic`,F(`heal_pct`,30)),I(`records_archivist`,`Records Archivist`,F(`xp_pct`,20)),I(`compliance`,`Compliance Officer`,{kind:`enemy_stat_pct`,stats:[`atk`,`mag`],value:-10})],mimic_accountant:[I(`revenue_collector`,`Revenue Collector`,F(`gold_pct`,10)),I(`vault_custodian`,`Vault Custodian`,F(`vault_guard`,50)),I(`procurement`,`Procurement Lead`,F(`loot_upgrade`,15))],imp_marketing:[I(`campaign_blaster`,`Campaign Blaster`,F(`splash`,40)),I(`brand_hexer`,`Brand Hexer`,F(`weaken_on_hit`,25)),I(`pr_director`,`PR Director`,F(`memo_pct`,50))],ogre_bouncer:[I(`enforcer`,`Enforcer`,{kind:`taunt`},Ei(`hp`,20)),I(`security`,`Security Specialist`,Ei(`def`,15),Ei(`res`,15)),I(`shift_marshal`,`Shift Marshal`,ea(`spd`,10))],spider_hr:[I(`toxic_relations`,`Toxic Relations`,{kind:`poison_stack`}),I(`benefits`,`Benefits Specialist`,ea(`all`,5)),I(`recruitment`,`Recruitment Lead`,F(`hire_pct`,10))],hellhound_courier:[I(`express`,`Express Delivery`,Ei(`spd`,15)),I(`pack_leader`,`Pack Leader`,ea(`atk`,8)),I(`bloodhound`,`Bloodhound`,F(`lifesteal`,15))],gargoyle_night_guard:[I(`stone_wall`,`Stone Wall`,Ei(`def`,20)),I(`watchman`,`Watchman`,F(`shield_start`,15)),I(`rooftop_patrol`,`Rooftop Patrol`,F(`vault_guard`,30))],kobold_trap_technician:[I(`rigging`,`Rigging Engineer`,F(`trap_pct`,15)),I(`maintenance`,`Maintenance Lead`,F(`room_cost_pct`,12)),I(`demolitions`,`Demolitions Expert`,F(`ignore_def`,25))],orc_union_rep:[I(`shop_steward`,`Shop Steward`,ea(`hp`,8)),I(`strike_organiser`,`Strike Organiser`,Ei(`atk`,15)),I(`bargaining`,`Collective Bargaining`,F(`gold_pct`,8))],mummy_records_clerk:[I(`archive_keeper`,`Archive Keeper`,F(`xp_pct`,15)),I(`preservation`,`Preservation Expert`,Ei(`hp`,20)),I(`curse_dept`,`Curse Department`,F(`weaken_on_hit`,20))],gremlin_it:[I(`network_admin`,`Network Admin`,F(`skill_level`,1)),I(`patch_tuesday`,`Patch Tuesday`,F(`heal_post`,8)),I(`hacker`,`Penetration Tester`,F(`ignore_def`,20))],cultist_compliance_officer:[I(`ritual_auditor`,`Ritual Auditor`,F(`heal_pct`,25)),I(`policy_enforcer`,`Policy Enforcer`,{kind:`enemy_stat_pct`,stats:[`def`,`res`],value:-10}),I(`tithe_collector`,`Tithe Collector`,F(`gold_pct`,8))],wisp_consultant:[I(`strategy`,`Strategy Consultant`,ea(`crit`,5)),I(`lead_generation`,`Lead Generation`,F(`loot_upgrade`,10)),I(`smoke_mirrors`,`Smoke and Mirrors`,Ei(`dodge`,10))],succubus_sales_rep:[I(`closer`,`Closer`,Ei(`crit`,12)),I(`upsell`,`Upsell Specialist`,F(`gold_pct`,12)),I(`retention`,`Retention Specialist`,F(`lifesteal`,15))],lich_accountant:[I(`ledger_keeper`,`Ledger Keeper`,F(`bones_per_fight`,4)),I(`undying_assets`,`Undying Assets`,F(`shield_start`,20)),I(`deferred_comp`,`Deferred Compensation`,F(`heal_post`,10))],minotaur_middle_manager:[I(`performance`,`Performance Manager`,ea(`atk`,10)),I(`escalation`,`Escalation Path`,Ei(`atk`,20)),I(`maze_planner`,`Maze Planner`,F(`room_cost_pct`,10))],werewolf_night_lead:[I(`pack_mentality`,`Pack Mentality`,ea(`atk`,8)),I(`full_moon`,`Full Moon Overtime`,Ei(`critdmg`,30)),I(`night_watch`,`Night Watch`,Ei(`dodge`,8))],banshee_receptionist:[I(`front_desk`,`Front Desk`,{kind:`enemy_stat_pct`,stats:[`spd`],value:-10}),I(`hold_music`,`Hold Music`,F(`skill_level`,1)),I(`call_screening`,`Call Screening`,F(`shield_start`,15))],plague_doctor:[I(`occupational_health`,`Occupational Health`,F(`heal_pct`,30)),I(`quarantine`,`Quarantine Officer`,{kind:`cleanse_once`}),I(`field_medic`,`Field Medic`,F(`heal_post`,10))],brimstone_golem_doorman:[I(`bouncer_protocol`,`Bouncer Protocol`,Ei(`hp`,25)),I(`heat_shield`,`Heat Shield`,Ei(`res`,25)),I(`furnace_duty`,`Furnace Duty`,F(`trap_pct`,10))],wraith_auditor:[I(`forensic`,`Forensic Auditor`,F(`ignore_def`,25)),I(`hostile_review`,`Hostile Review`,F(`weaken_on_hit`,25)),I(`ghost_writer`,`Ghost Writer`,F(`memo_pct`,40))],fallen_angel_chaplain:[I(`last_rites`,`Last Rites`,F(`heal_pct`,35)),I(`guardian`,`Guardian Angel`,ea(`def`,10)),I(`benediction`,`Benediction`,F(`heal_post`,12))],beholder_auditor:[I(`eye_for_detail`,`Eye for Detail`,Ei(`crit`,15)),I(`oversight`,`Oversight Committee`,{kind:`enemy_stat_pct`,stats:[`atk`,`mag`],value:-10}),I(`many_eyed`,`Many-Eyed Review`,F(`splash`,30))],djinn_concierge:[I(`wish_fulfilment`,`Wish Fulfilment`,F(`gold_pct`,15)),I(`room_service`,`Room Service`,F(`heal_post`,10)),I(`lamp_upgrade`,`Lamp Upgrade`,F(`loot_upgrade`,15))],chimera_liaison:[I(`cross_functional`,`Cross-Functional Lead`,ea(`all`,6)),I(`three_heads`,`Three Heads Better`,Ei(`atk`,15)),I(`synergy`,`Synergy Officer`,F(`skill_level`,1))],hydra_board_member:[I(`hostile_takeover`,`Hostile Takeover`,Ei(`hp`,25)),I(`portfolio`,`Diversified Portfolio`,ea(`hp`,10)),I(`golden_parachute`,`Golden Parachute`,F(`shield_start`,25))],dragon_cfo:[I(`treasure_hoarder`,`Treasure Hoarder`,F(`gold_pct`,20)),I(`fire_sale`,`Fire Sale`,F(`splash`,35)),I(`audit_committee`,`Audit Committee`,F(`ignore_def`,30))],kraken_logistics_chief:[I(`supply_chain`,`Supply Chain`,F(`bones_per_fight`,6)),I(`deep_logistics`,`Deep Logistics`,ea(`spd`,10)),I(`freight`,`Freight Handler`,Ei(`def`,20))],archdemon_vp:[I(`executive_presence`,`Executive Presence`,ea(`all`,8)),I(`restructuring`,`Hostile Restructuring`,{kind:`enemy_stat_pct`,stats:[`def`,`res`],value:-15}),I(`stock_options`,`Stock Options`,F(`gold_pct`,15))]},na={all:`all stats`,hp:`HP`,atk:`attack`,def:`defence`,mag:`magic`,res:`resistance`,spd:`speed`,crit:`crit chance`,critdmg:`crit damage`,dodge:`dodge`},ra=new Set([`crit`,`critdmg`,`dodge`]),ia=(e,t)=>`${t>0?`+`:``}${t}${ra.has(e)?` points`:`%`}`;function aa(e){switch(e.kind){case`stat_pct`:return`${ia(e.stat,e.value)} ${na[e.stat]}`;case`post_stat_pct`:return`everyone in its fights ${ia(e.stat,e.value)} ${na[e.stat]}`;case`enemy_stat_pct`:return`heroes it fights ${e.value}% ${e.stats.map(e=>na[e]).join(` and `)}`;case`taunt`:return`draws attacks`;case`shield_start`:return`starts each fight with a ${e.value}% shield`;case`ignore_def`:return`ignores ${e.value}% of defence and resistance`;case`skill_level`:return`raid skills +${e.value} level`;case`heal_pct`:return`heals +${e.value}%`;case`lifesteal`:return`heals ${e.value}% of damage dealt`;case`weaken_on_hit`:return`${e.value}% chance its hits lower attack`;case`poison_stack`:return`its poison stacks`;case`splash`:return`specials also hit every hero for ${e.value}%`;case`cleanse_once`:return`once per fight, cures a coworker’s statuses`;case`heal_post`:return`its post heals ${e.value}% after each fight`;case`bones_per_fight`:return`extra bones per fight (${e.value} board moves' worth)`;case`trap_pct`:return`traps in its dungeon +${e.value}% damage`;case`room_cost_pct`:return`room and trap upgrades in its dungeon −${e.value}%`;case`gold_pct`:return`raid gold in its dungeon +${e.value}%`;case`vault_guard`:return`vault grabs in its dungeon −${e.value}%`;case`memo_pct`:return`memo gold in its dungeon +${e.value}%`;case`xp_pct`:return`raid XP in its dungeon +${e.value}%`;case`loot_upgrade`:return`${e.value}% chance per looted item to rise a rarity`;case`hire_pct`:return`hiring −${e.value}%`}}var oa=e=>e.effects.map(aa).join(`, `),sa=e=>ta[e]??[],ca=(e,t)=>t?sa(e).find(e=>e.id===t):void 0,la=e=>ca(e.type,e.career),ua=e=>la(e)?.effects??[];function da(e,t){return e.reduce((e,n)=>e+(n.kind===t&&`value`in n&&typeof n.value==`number`?n.value:0),0)}var fa=e=>{throw Error(e)},pa=(e,t)=>e.monsters.find(e=>e.uid===t)??fa(`No such monster.`),ma=(e,t)=>({...e,monsters:e.monsters.map(e=>e.uid===t.uid?t:e)}),ha=e=>!!e.raid;function ga(e,t,n){let r=pa(e,t);ha(e)&&fa(`Career changes wait until the raid is over.`),r.career&&fa(`This employee already has a career path. Use a respec to change it.`),r.level<10&&fa(`Career paths open at level 10 (Associate).`);let i=ca(r.type,n)??fa(`That is not one of this employee’s career paths.`);return ma(e,{...r,career:i.id})}function _a(e,t,n){let r=pa(e,t);r.career||fa(`Choose a first career path before respeccing.`);let i=ca(r.type,n)??fa(`That is not one of this employee’s career paths.`);return i.id===r.career&&fa(`Already on that career path.`),ha(e)&&fa(`Career changes wait until the raid is over.`),(e.gems??0)<30&&fa(`A career change costs 30 gems.`),ma({...e,gems:(e.gems??0)-30},{...r,career:i.id})}function va(e,t){let n=pa(e,t),r=wi(e,n);n.level<r&&fa(`Career Renewal opens at the level cap (${r}).`),ha(e)&&fa(`Career Renewal waits until the raid is over.`);let i=Si(n),a=Ci(i);return e.souls<a&&fa(`Career Renewal costs ${a} souls.`),ma({...e,souls:e.souls-a},{...n,level:1,xp:0,renewals:i+1})}var ya=e=>new Set([...Object.values(e.rooms).flat(),...e.bosses.mini,...e.bosses.mid,...e.bosses.final]),ba=(e,t,n)=>da(function(e,t){let n=ya(t);return e.monsters.filter(e=>n.has(e.uid)).flatMap(e=>ua(e))}(e,t),n);function xa(e,t){let n=ya(t),r=e.monsters.filter(e=>n.has(e.uid)&&Ce[e.type]?.special===`trapcraft`).length;return Math.min(60,15*r+ba(e,t,`trap_pct`))}var Sa=e=>Math.min(30,da(e.monsters.flatMap(e=>ua(e)),`hire_pct`)),Ca={monsters:{goblin_grunt:[`goblin_grunt_a_01`,`goblin_grunt_a_02`,`goblin_grunt_a_03`,`goblin_grunt_a_04`,`goblin_grunt_a_05`,`goblin_grunt_a_06`,`goblin_grunt_a_07`,`goblin_grunt_a_08`,`goblin_grunt_a_09`,`goblin_grunt_a_10`,`goblin_grunt_a_11`,`goblin_grunt_a_12`,`goblin_grunt_b_01`,`goblin_grunt_b_02`,`goblin_grunt_b_03`,`goblin_grunt_b_04`,`goblin_grunt_b_05`,`goblin_grunt_b_06`,`goblin_grunt_b_07`,`goblin_grunt_b_08`,`goblin_grunt_b_09`,`goblin_grunt_b_10`,`goblin_grunt_b_11`,`goblin_grunt_b_12`],slime_intern:[`slime_intern_a_01`,`slime_intern_a_02`,`slime_intern_a_03`,`slime_intern_a_04`,`slime_intern_a_05`,`slime_intern_a_06`,`slime_intern_a_07`,`slime_intern_a_08`,`slime_intern_a_09`,`slime_intern_a_10`,`slime_intern_a_11`,`slime_intern_a_12`,`slime_intern_b_01`,`slime_intern_b_02`,`slime_intern_b_03`,`slime_intern_b_04`,`slime_intern_b_05`,`slime_intern_b_06`,`slime_intern_b_07`,`slime_intern_b_08`,`slime_intern_b_09`,`slime_intern_b_10`,`slime_intern_b_11`,`slime_intern_b_12`],goblin_shaman:[`goblin_shaman_a_01`,`goblin_shaman_a_02`,`goblin_shaman_a_03`,`goblin_shaman_a_04`,`goblin_shaman_a_05`,`goblin_shaman_a_06`,`goblin_shaman_a_07`,`goblin_shaman_a_08`,`goblin_shaman_a_09`,`goblin_shaman_a_10`,`goblin_shaman_a_11`,`goblin_shaman_a_12`,`goblin_shaman_b_01`,`goblin_shaman_b_02`,`goblin_shaman_b_03`,`goblin_shaman_b_04`,`goblin_shaman_b_05`,`goblin_shaman_b_06`,`goblin_shaman_b_07`,`goblin_shaman_b_08`,`goblin_shaman_b_09`,`goblin_shaman_b_10`,`goblin_shaman_b_11`,`goblin_shaman_b_12`],skeleton_clerk:[`skeleton_clerk_a_01`,`skeleton_clerk_a_02`,`skeleton_clerk_a_03`,`skeleton_clerk_a_04`,`skeleton_clerk_a_05`,`skeleton_clerk_a_06`,`skeleton_clerk_a_07`,`skeleton_clerk_a_08`,`skeleton_clerk_a_09`,`skeleton_clerk_a_10`,`skeleton_clerk_a_11`,`skeleton_clerk_a_12`,`skeleton_clerk_b_01`,`skeleton_clerk_b_02`,`skeleton_clerk_b_03`,`skeleton_clerk_b_04`,`skeleton_clerk_b_05`,`skeleton_clerk_b_06`,`skeleton_clerk_b_07`,`skeleton_clerk_b_08`,`skeleton_clerk_b_09`,`skeleton_clerk_b_10`,`skeleton_clerk_b_11`,`skeleton_clerk_b_12`],mimic_accountant:[`mimic_accountant_a_01`,`mimic_accountant_a_02`,`mimic_accountant_a_03`,`mimic_accountant_a_04`,`mimic_accountant_a_05`,`mimic_accountant_a_06`,`mimic_accountant_a_07`,`mimic_accountant_a_08`,`mimic_accountant_a_09`,`mimic_accountant_a_10`,`mimic_accountant_a_11`,`mimic_accountant_a_12`,`mimic_accountant_b_01`,`mimic_accountant_b_02`,`mimic_accountant_b_03`,`mimic_accountant_b_04`,`mimic_accountant_b_05`,`mimic_accountant_b_06`,`mimic_accountant_b_07`,`mimic_accountant_b_08`,`mimic_accountant_b_09`,`mimic_accountant_b_10`,`mimic_accountant_b_11`,`mimic_accountant_b_12`],imp_marketing:[`imp_marketing_a_01`,`imp_marketing_a_02`,`imp_marketing_a_03`,`imp_marketing_a_04`,`imp_marketing_a_05`,`imp_marketing_a_06`,`imp_marketing_a_07`,`imp_marketing_a_08`,`imp_marketing_a_09`,`imp_marketing_a_10`,`imp_marketing_a_11`,`imp_marketing_a_12`,`imp_marketing_b_01`,`imp_marketing_b_02`,`imp_marketing_b_03`,`imp_marketing_b_04`,`imp_marketing_b_05`,`imp_marketing_b_06`,`imp_marketing_b_07`,`imp_marketing_b_08`,`imp_marketing_b_09`,`imp_marketing_b_10`,`imp_marketing_b_11`,`imp_marketing_b_12`],ogre_bouncer:[`ogre_bouncer_a_01`,`ogre_bouncer_a_02`,`ogre_bouncer_a_03`,`ogre_bouncer_a_04`,`ogre_bouncer_a_05`,`ogre_bouncer_a_06`,`ogre_bouncer_a_07`,`ogre_bouncer_a_08`,`ogre_bouncer_a_09`,`ogre_bouncer_a_10`,`ogre_bouncer_a_11`,`ogre_bouncer_a_12`,`ogre_bouncer_b_01`,`ogre_bouncer_b_02`,`ogre_bouncer_b_03`,`ogre_bouncer_b_04`,`ogre_bouncer_b_05`,`ogre_bouncer_b_06`,`ogre_bouncer_b_07`,`ogre_bouncer_b_08`,`ogre_bouncer_b_09`,`ogre_bouncer_b_10`,`ogre_bouncer_b_11`,`ogre_bouncer_b_12`],spider_hr:[`spider_hr_a_01`,`spider_hr_a_02`,`spider_hr_a_03`,`spider_hr_a_04`,`spider_hr_a_05`,`spider_hr_a_06`,`spider_hr_a_07`,`spider_hr_a_08`,`spider_hr_a_09`,`spider_hr_a_10`,`spider_hr_a_11`,`spider_hr_a_12`,`spider_hr_b_01`,`spider_hr_b_02`,`spider_hr_b_03`,`spider_hr_b_04`,`spider_hr_b_05`,`spider_hr_b_06`,`spider_hr_b_07`,`spider_hr_b_08`,`spider_hr_b_09`,`spider_hr_b_10`,`spider_hr_b_11`,`spider_hr_b_12`],hellhound_courier:[],gargoyle_night_guard:[],kobold_trap_technician:[],orc_union_rep:[],mummy_records_clerk:[],gremlin_it:[],cultist_compliance_officer:[],wisp_consultant:[],succubus_sales_rep:[],lich_accountant:[],minotaur_middle_manager:[],werewolf_night_lead:[],banshee_receptionist:[`banshee_receptionist_01`,`banshee_receptionist_02`],plague_doctor:[`plague_doctor_01`,`plague_doctor_02`],brimstone_golem_doorman:[`brimstone_golem_doorman_01`,`brimstone_golem_doorman_02`],wraith_auditor:[`wraith_auditor_01`,`wraith_auditor_02`],fallen_angel_chaplain:[`fallen_angel_chaplain_01`,`fallen_angel_chaplain_02`],beholder_auditor:[`beholder_auditor_01`,`beholder_auditor_02`],djinn_concierge:[`djinn_concierge_01`,`djinn_concierge_02`],chimera_liaison:[`chimera_liaison_01`,`chimera_liaison_02`],hydra_board_member:[`hydra_board_member_01`,`hydra_board_member_02`],dragon_cfo:[`dragon_cfo_01`,`dragon_cfo_02`],kraken_logistics_chief:[`kraken_logistics_chief_01`,`kraken_logistics_chief_02`],archdemon_vp:[`archdemon_vp_01`,`archdemon_vp_02`]},staff:[{id:`office_staff_a_01`,role:`Maintenance technician`},{id:`office_staff_a_02`,role:`Payroll clerk`},{id:`office_staff_a_03`,role:`Mailroom courier`},{id:`office_staff_a_04`,role:`Marketing caller`},{id:`office_staff_a_05`,role:`Facilities security`},{id:`office_staff_a_06`,role:`HR recruiter`},{id:`office_staff_a_07`,role:`Forge worker`},{id:`office_staff_a_08`,role:`Janitor`},{id:`office_staff_a_09`,role:`Stockroom assistant`},{id:`office_staff_a_10`,role:`Cafeteria chef`},{id:`office_staff_a_11`,role:`Medic`},{id:`office_staff_a_12`,role:`Parcel courier`},{id:`office_staff_b_01`,role:`Records archivist`},{id:`office_staff_b_02`,role:`IT shaman`},{id:`office_staff_b_03`,role:`Hospitality attendant`},{id:`office_staff_b_04`,role:`Finance manager`},{id:`office_staff_b_05`,role:`Benefits specialist`},{id:`office_staff_b_06`,role:`PR executive`},{id:`office_staff_b_07`,role:`Cafeteria cook`},{id:`office_staff_b_08`,role:`Building inspector`},{id:`office_staff_b_09`,role:`Treasure appraiser`},{id:`office_staff_b_10`,role:`Alchemist`},{id:`office_staff_b_11`,role:`Armor mail carrier`},{id:`office_staff_b_12`,role:`Executive assistant`}],hints:JSON.parse(`{"goblin_grunt_a_01":"Club or tool swing","goblin_grunt_a_02":"Club or tool swing","goblin_grunt_a_03":"Club or tool swing","goblin_grunt_a_04":"Club or tool swing","goblin_grunt_a_05":"Club or tool swing","goblin_grunt_a_06":"Club or tool swing","goblin_grunt_a_07":"Club or tool swing","goblin_grunt_a_08":"Club or tool swing","goblin_grunt_a_09":"Club or tool swing","goblin_grunt_a_10":"Club or tool swing","goblin_grunt_a_11":"Club or tool swing","goblin_grunt_a_12":"Club or tool swing","goblin_grunt_b_01":"Club or tool swing","goblin_grunt_b_02":"Club or tool swing","goblin_grunt_b_03":"Club or tool swing","goblin_grunt_b_04":"Club or tool swing","goblin_grunt_b_05":"Club or tool swing","goblin_grunt_b_06":"Club or tool swing","goblin_grunt_b_07":"Club or tool swing","goblin_grunt_b_08":"Club or tool swing","goblin_grunt_b_09":"Club or tool swing","goblin_grunt_b_10":"Club or tool swing","goblin_grunt_b_11":"Club or tool swing","goblin_grunt_b_12":"Club or tool swing","slime_intern_a_01":"Shield-forming squash/stretch","slime_intern_a_02":"Shield-forming squash/stretch","slime_intern_a_03":"Shield-forming squash/stretch","slime_intern_a_04":"Shield-forming squash/stretch","slime_intern_a_05":"Shield-forming squash/stretch","slime_intern_a_06":"Shield-forming squash/stretch","slime_intern_a_07":"Shield-forming squash/stretch","slime_intern_a_08":"Shield-forming squash/stretch","slime_intern_a_09":"Shield-forming squash/stretch","slime_intern_a_10":"Shield-forming squash/stretch","slime_intern_a_11":"Shield-forming squash/stretch","slime_intern_a_12":"Shield-forming squash/stretch","slime_intern_b_01":"Shield-forming squash/stretch","slime_intern_b_02":"Shield-forming squash/stretch","slime_intern_b_03":"Shield-forming squash/stretch","slime_intern_b_04":"Shield-forming squash/stretch","slime_intern_b_05":"Shield-forming squash/stretch","slime_intern_b_06":"Shield-forming squash/stretch","slime_intern_b_07":"Shield-forming squash/stretch","slime_intern_b_08":"Shield-forming squash/stretch","slime_intern_b_09":"Shield-forming squash/stretch","slime_intern_b_10":"Shield-forming squash/stretch","slime_intern_b_11":"Shield-forming squash/stretch","slime_intern_b_12":"Shield-forming squash/stretch","goblin_shaman_a_01":"Staff cast","goblin_shaman_a_02":"Staff cast","goblin_shaman_a_03":"Staff cast","goblin_shaman_a_04":"Staff cast","goblin_shaman_a_05":"Staff cast","goblin_shaman_a_06":"Staff cast","goblin_shaman_a_07":"Staff cast","goblin_shaman_a_08":"Staff cast","goblin_shaman_a_09":"Staff cast","goblin_shaman_a_10":"Staff cast","goblin_shaman_a_11":"Staff cast","goblin_shaman_a_12":"Staff cast","goblin_shaman_b_01":"Staff cast","goblin_shaman_b_02":"Staff cast","goblin_shaman_b_03":"Staff cast","goblin_shaman_b_04":"Staff cast","goblin_shaman_b_05":"Staff cast","goblin_shaman_b_06":"Staff cast","goblin_shaman_b_07":"Staff cast","goblin_shaman_b_08":"Staff cast","goblin_shaman_b_09":"Staff cast","goblin_shaman_b_10":"Staff cast","goblin_shaman_b_11":"Staff cast","goblin_shaman_b_12":"Staff cast","skeleton_clerk_a_01":"Ledger/form-based healing gesture","skeleton_clerk_a_02":"Ledger/form-based healing gesture","skeleton_clerk_a_03":"Ledger/form-based healing gesture","skeleton_clerk_a_04":"Ledger/form-based healing gesture","skeleton_clerk_a_05":"Ledger/form-based healing gesture","skeleton_clerk_a_06":"Ledger/form-based healing gesture","skeleton_clerk_a_07":"Ledger/form-based healing gesture","skeleton_clerk_a_08":"Ledger/form-based healing gesture","skeleton_clerk_a_09":"Ledger/form-based healing gesture","skeleton_clerk_a_10":"Ledger/form-based healing gesture","skeleton_clerk_a_11":"Ledger/form-based healing gesture","skeleton_clerk_a_12":"Ledger/form-based healing gesture","skeleton_clerk_b_01":"Ledger/form-based healing gesture","skeleton_clerk_b_02":"Ledger/form-based healing gesture","skeleton_clerk_b_03":"Ledger/form-based healing gesture","skeleton_clerk_b_04":"Ledger/form-based healing gesture","skeleton_clerk_b_05":"Ledger/form-based healing gesture","skeleton_clerk_b_06":"Ledger/form-based healing gesture","skeleton_clerk_b_07":"Ledger/form-based healing gesture","skeleton_clerk_b_08":"Ledger/form-based healing gesture","skeleton_clerk_b_09":"Ledger/form-based healing gesture","skeleton_clerk_b_10":"Ledger/form-based healing gesture","skeleton_clerk_b_11":"Ledger/form-based healing gesture","skeleton_clerk_b_12":"Ledger/form-based healing gesture","mimic_accountant_a_01":"Lid snap or ledger lunge","mimic_accountant_a_02":"Lid snap or ledger lunge","mimic_accountant_a_03":"Lid snap or ledger lunge","mimic_accountant_a_04":"Lid snap or ledger lunge","mimic_accountant_a_05":"Lid snap or ledger lunge","mimic_accountant_a_06":"Lid snap or ledger lunge","mimic_accountant_a_07":"Lid snap or ledger lunge","mimic_accountant_a_08":"Lid snap or ledger lunge","mimic_accountant_a_09":"Lid snap or ledger lunge","mimic_accountant_a_10":"Lid snap or ledger lunge","mimic_accountant_a_11":"Lid snap or ledger lunge","mimic_accountant_a_12":"Lid snap or ledger lunge","mimic_accountant_b_01":"Lid snap or ledger lunge","mimic_accountant_b_02":"Lid snap or ledger lunge","mimic_accountant_b_03":"Lid snap or ledger lunge","mimic_accountant_b_04":"Lid snap or ledger lunge","mimic_accountant_b_05":"Lid snap or ledger lunge","mimic_accountant_b_06":"Lid snap or ledger lunge","mimic_accountant_b_07":"Lid snap or ledger lunge","mimic_accountant_b_08":"Lid snap or ledger lunge","mimic_accountant_b_09":"Lid snap or ledger lunge","mimic_accountant_b_10":"Lid snap or ledger lunge","mimic_accountant_b_11":"Lid snap or ledger lunge","mimic_accountant_b_12":"Lid snap or ledger lunge","imp_marketing_a_01":"Megaphone projection","imp_marketing_a_02":"Megaphone projection","imp_marketing_a_03":"Megaphone projection","imp_marketing_a_04":"Megaphone projection","imp_marketing_a_05":"Megaphone projection","imp_marketing_a_06":"Megaphone projection","imp_marketing_a_07":"Megaphone projection","imp_marketing_a_08":"Megaphone projection","imp_marketing_a_09":"Megaphone projection","imp_marketing_a_10":"Megaphone projection","imp_marketing_a_11":"Megaphone projection","imp_marketing_a_12":"Megaphone projection","imp_marketing_b_01":"Megaphone projection","imp_marketing_b_02":"Megaphone projection","imp_marketing_b_03":"Megaphone projection","imp_marketing_b_04":"Megaphone projection","imp_marketing_b_05":"Megaphone projection","imp_marketing_b_06":"Megaphone projection","imp_marketing_b_07":"Megaphone projection","imp_marketing_b_08":"Megaphone projection","imp_marketing_b_09":"Megaphone projection","imp_marketing_b_10":"Megaphone projection","imp_marketing_b_11":"Megaphone projection","imp_marketing_b_12":"Megaphone projection","ogre_bouncer_a_01":"Blocking or shoving stance","ogre_bouncer_a_02":"Blocking or shoving stance","ogre_bouncer_a_03":"Blocking or shoving stance","ogre_bouncer_a_04":"Blocking or shoving stance","ogre_bouncer_a_05":"Blocking or shoving stance","ogre_bouncer_a_06":"Blocking or shoving stance","ogre_bouncer_a_07":"Blocking or shoving stance","ogre_bouncer_a_08":"Blocking or shoving stance","ogre_bouncer_a_09":"Blocking or shoving stance","ogre_bouncer_a_10":"Blocking or shoving stance","ogre_bouncer_a_11":"Blocking or shoving stance","ogre_bouncer_a_12":"Blocking or shoving stance","ogre_bouncer_b_01":"Blocking or shoving stance","ogre_bouncer_b_02":"Blocking or shoving stance","ogre_bouncer_b_03":"Blocking or shoving stance","ogre_bouncer_b_04":"Blocking or shoving stance","ogre_bouncer_b_05":"Blocking or shoving stance","ogre_bouncer_b_06":"Blocking or shoving stance","ogre_bouncer_b_07":"Blocking or shoving stance","ogre_bouncer_b_08":"Blocking or shoving stance","ogre_bouncer_b_09":"Blocking or shoving stance","ogre_bouncer_b_10":"Blocking or shoving stance","ogre_bouncer_b_11":"Blocking or shoving stance","ogre_bouncer_b_12":"Blocking or shoving stance","spider_hr_a_01":"Clipboard gesture","spider_hr_a_02":"Clipboard gesture","spider_hr_a_03":"Clipboard gesture","spider_hr_a_04":"Clipboard gesture","spider_hr_a_05":"Clipboard gesture","spider_hr_a_06":"Clipboard gesture","spider_hr_a_07":"Clipboard gesture","spider_hr_a_08":"Clipboard gesture","spider_hr_a_09":"Clipboard gesture","spider_hr_a_10":"Clipboard gesture","spider_hr_a_11":"Clipboard gesture","spider_hr_a_12":"Clipboard gesture","spider_hr_b_01":"Clipboard gesture","spider_hr_b_02":"Clipboard gesture","spider_hr_b_03":"Clipboard gesture","spider_hr_b_04":"Clipboard gesture","spider_hr_b_05":"Clipboard gesture","spider_hr_b_06":"Clipboard gesture","spider_hr_b_07":"Clipboard gesture","spider_hr_b_08":"Clipboard gesture","spider_hr_b_09":"Clipboard gesture","spider_hr_b_10":"Clipboard gesture","spider_hr_b_11":"Clipboard gesture","spider_hr_b_12":"Clipboard gesture","banshee_receptionist_01":"Projects cut-paper sound rings","banshee_receptionist_02":"Projects cut-paper sound rings","plague_doctor_01":"Fans out a herbal tonic spray","plague_doctor_02":"Fans out a herbal tonic spray","brimstone_golem_doorman_01":"Counters with a layered ember fist","brimstone_golem_doorman_02":"Counters with a layered ember fist","wraith_auditor_01":"Reaches out with a spectral hand","wraith_auditor_02":"Reaches out with a spectral hand","fallen_angel_chaplain_01":"Lifts a cracked-halo blessing","fallen_angel_chaplain_02":"Lifts a cracked-halo blessing","beholder_auditor_01":"Projects a freezing vellum gaze","beholder_auditor_02":"Projects a freezing vellum gaze","djinn_concierge_01":"Conjures a shower of foil coins","djinn_concierge_02":"Conjures a shower of foil coins","chimera_liaison_01":"Roars with three heads in unison","chimera_liaison_02":"Roars with three heads in unison","hydra_board_member_01":"Cranes multiple heads forward together","hydra_board_member_02":"Cranes multiple heads forward together","dragon_cfo_01":"Breathes a stream of coins and paper fire","dragon_cfo_02":"Breathes a stream of coins and paper fire","kraken_logistics_chief_01":"Sweeps its shipping tentacles","kraken_logistics_chief_02":"Sweeps its shipping tentacles","archdemon_vp_01":"Makes a commanding hellfire gesture","archdemon_vp_02":"Makes a commanding hellfire gesture"}`)},wa=Object.fromEntries(y.map(e=>[e,[...Ca.monsters[e]??[]]])),Ta=Ca.staff.map(e=>({id:e.id,role:e.role})),Ea=new Map;for(let e of y)for(let t of wa[e])Ea.set(t,e);function eo(e,t){let n=wa[e]??[];if(n.length===0)return e;let r=Math.floor(rt(t,`monster-look`).nextFloat()*n.length);return n[Math.min(r,n.length-1)]}function to(e,t){let n=e.map(e=>e.toLowerCase()).filter(Boolean),r=Ta.filter(e=>n.some(t=>e.role.toLowerCase().includes(t))),i=r.length>0?r:Ta;if(i.length===0)return{id:`staff`,role:`Office staff`};let a=Math.floor(rt(`${n.join(`|`)}:${t}`,`staff`).nextFloat()*i.length);return i[Math.min(a,i.length-1)]}var no=`Grubnik.Sludgeworth.Mabel.Thornton.Pip.Gristle.Dorothy.Krag.Wobbles.Bartholomew.Nettle.Snivel.Agatha.Clunk.Fennimore.Gloop.Hortense.Ichabod.Jinx.Klaus.Lurch.Marjorie.Nubbin.Ogden.Prudence.Quibble.Rumbold.Sprocket.Tibbs.Ursula.Velma.Wendell.Yorrick.Zelda.Bogsworth.Crumpet.Dregs.Edna.Fizzwick.Gordo.Hilda.Igor.Juniper.Knuckles.Lettuce.Mortimer.Noodle.Olga.Percival.Rusty.Spud.Trudy.Umbridge.Vex.Wilma.Yarnell.Zog.Brenda.Cuthbert.Doris`.split(`.`),ro=Object.assign({"../content/names.json":wn,"../content/staff.json":tr}),io=(e,t)=>typeof e==`string`&&e.trim().length>0&&e.length<=t,ao=(()=>{let e=ur(ro[`../content/names.json`]),t=Array.isArray(e?.monsterFirstNames)?e.monsterFirstNames.filter(e=>io(e,16)):[];return t.length>=20?[...new Set(t)]:no})(),oo=(()=>{let e=ur(ro[`../content/staff.json`]),t={};if(e&&typeof e==`object`)for(let[n,r]of Object.entries(e)){let e=Array.isArray(r?.lines)?r.lines.filter(e=>io(e,90)):[];e.length&&(t[n]=e)}return t})();function so(e,t){let n=rt(t,`monster-identity`),r=ao[Math.floor(n.nextFloat()*ao.length)],i=N.adventurers.personalities,a=i.length?i[Math.floor(n.nextFloat()*i.length)].id:``;return{name:r,look:eo(e,t),personality:a}}var co=e=>b.indexOf(e),lo=e=>typeof e==`string`&&b.includes(e);function uo(e){let t=we(e.type);return lo(e.rarity)&&co(e.rarity)>=co(t)?e.rarity:t}var fo=e=>b[co(e)+1]??null;function po(e,t,n){let r=we(e),i=fo(r);if(!i||i===`mythic`)return r;let a=se(t);return i===`legendary`&&(a=t>=ce.rank?a*ce.share:0),a>0&&rt(n,`v07-rarity-bump`).nextFloat()*100<a?i:r}var mo=e=>{throw Error(e)},ho=(e,t)=>y.filter(n=>we(n)===e&&Ce[n].unlockRank<=t),go=y.filter(e=>we(e)===`legendary`);function _o(e,t){let n=function(e){let t=fe[Math.max(1,Math.min(fe.length,Math.floor(e)))-1];return{common:t[0],uncommon:t[1],rare:t[2],epic:t[3]}}(e),r=`common`;if(n.common<100){let e=t.nextFloat()*100;for(let t of de)if((e-=n[t])<0){r=t;break}}let i=ho(r,e).length?ho(r,e):ho(`common`,e);return i[Math.floor(t.nextFloat()*i.length)]}function vo(e,t,n){let r=Cr(e.monsters.length)*oe[uo({type:t,rarity:n})];return Math.round(r*(1-Sa(e)/100)*hi(e).hireCostMult)}var yo=e=>Math.max(0,Math.floor(e??0)),bo=e=>yo(e.contractPity),xo=e=>yo(e.mythicPity),So=(e,t)=>new Set(e.monsters.filter(e=>!t||uo(e)===t).map(e=>e.type));function Co(e){let t=So(e);return bo(e)>=pe.pity-1&&go.some(e=>!t.has(e))}function wo(e){let t=So(e,`mythic`);return xo(e)>=me.pity-1&&go.some(e=>!t.has(e))}function To(e,t){let n=t===`mythic`?me:pe;(e.gems??0)<n.gems&&mo(`A ${t===`mythic`?`Mythic`:`Hiring`} Contract costs ${n.gems} gems.`);let r=rt(e.seed,`v07-${t}-contract:${e.nextUid}`),i=So(e,t===`mythic`?`mythic`:void 0),a=(t===`mythic`?wo(e):Co(e))?go.filter(e=>!i.has(e)):go,o=a[Math.floor(r.nextFloat()*a.length)],s=`m:${e.nextUid}`,c={uid:s,type:o,level:1,xp:0,gear:{},...so(o,`${e.seed}:${t}-contract:${e.nextUid}`),rarity:t},l=i.has(o)?(t===`mythic`?xo(e):bo(e))+1:0;return Tm(ei({...e,gems:(e.gems??0)-n.gems,monsters:[...e.monsters,c],nextUid:e.nextUid+1,...t===`mythic`?{mythicPity:l}:{contractPity:l}},`hires`),s)}var Eo=e=>To(e,`legendary`),es=e=>To(e,`mythic`),ts=(e,t)=>Math.round(le.feeBase*le.feeTierGrowth**co(t)*le.feeRankGrowth**(e.rank-1));function ns(e){let t=fo(e);return t&&co(t)<=co(le.maxRarity)?t:null}var rs=(e,t)=>!!e.raid&&wp(H(e,e.raid.dungeon)).includes(t),is=e=>(e.renewals??0)*1e6+(e.career?1e4:0)+e.level;function as(e,t,n={}){let r=e.monsters.find(e=>e.uid===t);if(!r)return[];let i=uo(r);return e.monsters.filter(a=>a.uid!==t&&a.type===r.type&&uo(a)===i&&!rs(e,a.uid)&&(n.includePinned||!a.keepLoadout)).sort((e,t)=>is(e)-is(t))}function os(e,t,n,r={}){let i=e.monsters.find(e=>e.uid===t)??mo(`No such monster.`),a=uo(i),o=ns(a)??mo(`Merging reaches epic at most. Legendary and mythic come from contracts.`),s=[...new Set(n)];(s.length!==2||s.includes(t))&&mo(`Promotion takes the kept employee plus two others.`);let c=s.map(t=>e.monsters.find(e=>e.uid===t)??mo(`No such monster.`));for(let t of c)(t.type!==i.type||uo(t)!==a)&&mo(`All three must be the same type and rarity.`),rs(e,t.uid)&&mo(`${t.name??`That employee`} is defending the dungeon under raid.`),t.keepLoadout&&!r.includePinned&&mo(`${t.name??`That employee`} is pinned. Choose them explicitly to merge them.`);let l=Math.max(i.level,...c.map(e=>e.level)),u=[i,...c].find(e=>e.level===l);return{keep:i,donors:c,from:a,to:o,level:l,fee:ts(e,a),result:{...i,rarity:o,level:l,xp:u.xp}}}function ss(e,t,n,r={}){let i=os(e,t,n,r);e.gold<i.fee&&mo(`The promotion paperwork costs ${i.fee} gold.`);let a=i.donors.map(e=>e.uid),o=t=>e.dungeons.some(e=>Object.values(e.rooms).some(e=>e.includes(t))||Object.values(e.bosses).some(e=>e.includes(t))),s=o(t)?null:a.find(o)??null,c=e=>s===null?e:{...e,rooms:Object.fromEntries(Object.entries(e.rooms).map(([e,n])=>[e,n.map(e=>e===s?t:e)])),bosses:{mini:e.bosses.mini.map(e=>e===s?t:e),mid:e.bosses.mid.map(e=>e===s?t:e),final:e.bosses.final.map(e=>e===s?t:e)}};return{...e,gold:e.gold-i.fee,dungeons:e.dungeons.map(e=>em(c(e),a)),...e.divisions?{divisions:Object.fromEntries(Object.entries(e.divisions).map(([e,t])=>[e,t?.map(e=>em(e,a))]))}:{},monsters:e.monsters.filter(e=>!a.includes(e.uid)).map(e=>e.uid===t?i.result:e)}}var cs=e=>{throw Error(e)},ls=e=>{e.rank<et.blacksmith&&cs(`The Blacksmith opens at rank ${et.blacksmith} (Manager).`)},us=e=>1+.05*(e-1),ds=(e,t)=>e.monsters.some(e=>Object.values(e.gear).includes(t)),fs=(e,t)=>Math.round(3*1.06**(e-1)*_e[t]),ps={atk:3,def:3,hp:12,mag:3,res:3,spd:1.5,crit:1,critdmg:3,dodge:.6,goldfind:2},ms=(e,t,n)=>Math.round(ps[e]*ge[t]*us(n)*100)/100,hs=e=>e===`common`?0:e===`uncommon`?.5:1;function gs(e,t,n){let r=rt(e,`v06-affix`);if(r.nextFloat()>=hs(t))return;let i=p[Math.floor(r.nextFloat()*p.length)];return{stat:i,value:ms(i,t,n)}}function _s(e){return e.affix?{...e,affix:{stat:e.affix.stat,value:ms(e.affix.stat,e.rarity,e.level)}}:e}var vs=e=>e.level+Math.max(0,e.mastery??0);function ys(e,t){let n=vs(e),r=wr(gr(e.defId,t).statProfile,e.rarity,n);return e.affix&&Number.isFinite(e.affix.value)&&(r[e.affix.stat]=(r[e.affix.stat]??0)+e.affix.value*us(n)/us(e.level)),r}function bs(e){ls(e);let t=[],n=m.indexOf(e.rank>=et.absurdMerge?`mythic`:`legendary`);for(let r=0;r<1e4;r++){let r;for(let t=n;t>=0&&!r;t--){let n=m[t],i=e.inventory.filter(t=>t.rarity===n&&!t.locked&&!ds(e,t.uid)),a=new Map;for(let e of i)a.set(e.defId,(a.get(e.defId)??0)+1);r=i.filter(e=>(a.get(e.defId)??0)>=3).sort((e,t)=>t.level-e.level||e.uid.localeCompare(t.uid))[0]}if(!r||xc(e,r.uid).length<2)break;let i=r.rarity;e=Sc(e,r.uid),t.push({defId:r.defId,from:i,to:m[m.indexOf(i)+1]})}return{company:e,merges:t}}var xs=e=>Math.round(25*_e[e.rarity]*us(e.level));function Ss(e,t){ls(e);let n=e.inventory.find(e=>e.uid===t)??cs(`No such item.`);n.rarity===`common`&&cs(`Common items have no bonus stat to reforge.`);let r=xs(n);e.bones<r&&cs(`Not enough bones (${r} needed).`);let i=(n.reforges??0)+1,a=rt(`${e.seed}:reforge:${t}`,String(i)),o=p.filter(e=>e!==n.affix?.stat),s=o[Math.floor(a.nextFloat()*o.length)],c={stat:s,value:ms(s,n.rarity,n.level)};return{...e,bones:e.bones-r,inventory:e.inventory.map(e=>e.uid===t?{...e,affix:c,reforges:i}:e)}}var Cs=e=>Math.round(10*ge[e.rarity]**1.3*us(e.level));function ws(e,t){ls(e);let n=e.inventory.find(e=>e.uid===t)??cs(`No such item.`);return n.locked&&cs(`Unlock the item before salvaging it.`),e.audit?.item===t&&cs(`That item is out for audit. Close the audit first.`),ds(e,t)&&cs(`Unequip the item before salvaging it.`),{...e,bones:e.bones+Cs(n),inventory:e.inventory.filter(e=>e.uid!==t)}}function Ts(e,t){let n=m.indexOf(t);return e.inventory.filter(t=>!t.locked&&!ds(e,t.uid)&&e.audit?.item!==t.uid&&m.indexOf(t.rarity)<=n).sort((e,t)=>m.indexOf(e.rarity)-m.indexOf(t.rarity)||e.level-t.level)}var L=e=>{throw Error(e)},Es=(e,t)=>e.gold<t?L(`Not enough gold (${t} needed).`):{...e,gold:e.gold-t};function ec(e,t){let n=e.attributes[t]+1;return n>xr(e.rank)&&L(`At the rank cap. File for promotion to raise it.`),{...Es(e,br(n,e.rank)),attributes:{...e.attributes,[t]:n}}}function tc(e){return e.rank>=12&&L(`Already at the top of the ladder.`),Sr(e.attributes,e.rank)||L(`Every core attribute must reach the rank cap first.`),e.counters.raidsWon<cn(e.rank)&&L(`Performance review: win ${cn(e.rank)} raids first (${e.counters.raidsWon} so far).`),{...e,rank:e.rank+1,gems:(e.gems??0)+rn.promotion,counters:{...e.counters,promotions:e.counters.promotions+1}}}function nc(e){return e===`crit`?Math.ceil(xe.crit/k.crit):e===`dodge`?Math.ceil(xe.dodge/k.dodge):null}function rc(e,t){e.rank<et.soulTuning&&L(`Souls fine-tuning opens at rank ${et.soulTuning}.`);let n=nc(t);n!==null&&e.soulLevels[t]>=n&&L(`That stat is already at its cap.`);let r=P(e.soulLevels[t]+1);return e.souls<r&&L(`Not enough souls (${r} needed).`),{...e,souls:e.souls-r,soulLevels:{...e.soulLevels,[t]:e.soulLevels[t]+1}}}function ic(e,t=e.tavern.refresh){let n=rt(e.seed,`v04-tavern:${t}`);return[0,1,2].map(()=>_o(e.rank,n))}function ac(e){let t=e.tavern.offers;return e.tavern.candidates.map((n,r)=>t?.[r]??so(n,`${e.seed}:tavern:${e.tavern.refresh}:${r}`))}function oc(e){let t=e.tavern.rarities;return e.tavern.candidates.map((n,r)=>uo({type:n,rarity:t?.[r]??po(n,e.rank,`${e.seed}:tavern:${e.tavern.refresh}:${r}`)}))}function sc(e,t=e.tavern.refresh+1){let n=ic(e,t);return{candidates:n,refresh:t,offers:n.map((n,r)=>so(n,`${e.seed}:tavern:${t}:${r}`)),rarities:n.map((n,r)=>po(n,e.rank,`${e.seed}:tavern:${t}:${r}`))}}var cc=e=>{let t=e.tavern.candidates.map((t,n)=>vo(e,t,oc(e)[n]));return t.length?Math.min(...t):Math.round(Cr(e.monsters.length)*hi(e).hireCostMult)};function lc(e,t){let n=e.tavern.candidates[t];n||L(`No candidate in that spot.`);let r=ac(e)[t],i=oc(e)[t],a=ei(Es(e,vo(e,n,i)),`hires`),o=`m:${e.nextUid}`,s=[...e.monsters,{uid:o,type:n,level:1,xp:0,gear:{},...r,rarity:i}],c=rt(e.seed,`v04-hire:${e.nextUid}`),l=e.tavern.candidates.map((n,r)=>r===t?_o(e.rank,c):n),u=ac(e).map((n,r)=>r===t?so(l[r],`${e.seed}:hire:${e.nextUid}`):n),d=oc(e).map((n,r)=>r===t?po(l[r],e.rank,`${e.seed}:hire:${e.nextUid}`):n);return Tm({...a,monsters:s,nextUid:e.nextUid+1,tavern:{...e.tavern,candidates:l,offers:u,rarities:d}},o)}var uc=e=>Math.round(20*1.15**(e-1));function dc(e,t,n){return{...e,monsters:e.monsters.map(r=>{if(!t.includes(r.uid))return r;let i=tt(e.rank,r.renewals??0),{level:a,xp:o}=r;for(o+=Math.round(n*Tf(e));a<i&&o>=uc(a);)o-=uc(a),a+=1;return{...r,level:a,xp:a>=i?0:o}})}}var fc=e=>Math.round(8*ge[e.rarity]**1.6*(1+.05*(e.level-1))),pc=(e,t)=>e.monsters.find(e=>Object.values(e.gear).includes(t)),mc=(e,t)=>({...e,inventory:e.inventory.filter(e=>!t.includes(e.uid)),monsters:e.monsters.map(e=>({...e,gear:Object.fromEntries(Object.entries(e.gear).filter(([,e])=>!t.includes(e)))}))});function hc(e,t,n,r=1,i){let a={uid:`i:${e.nextUid}`,defId:t,rarity:n,level:r,...i?{affix:i}:{}},o={...e,inventory:[...e.inventory,a],nextUid:e.nextUid+1};if(o.inventory.length>200){let e=o.inventory.filter(e=>(e.rarity===`common`||e.rarity===`uncommon`)&&!e.locked&&!pc(o,e.uid)&&e.uid!==a.uid&&o.audit?.item!==e.uid&&!(e.mastery??0)).reduce((e,t)=>!e||fc(t)<fc(e)?t:e,void 0);e&&(o={...mc(o,[e.uid]),gold:o.gold+fc(e)})}return o}function gc(e,t,n){let r=e.inventory.find(e=>e.uid===n)??L(`No such item.`);e.monsters.some(e=>e.uid===t)||L(`No such monster.`);let i=gr(r.defId).slot;return{...e,monsters:e.monsters.map(e=>{let r=Object.fromEntries(Object.entries(e.gear).filter(([,e])=>e!==n));return e.uid===t?{...e,gear:{...r,[i]:n}}:{...e,gear:r}})}}function _c(e,t,n){return{...e,monsters:e.monsters.map(e=>{if(e.uid!==t)return e;let r={...e.gear};return delete r[n],{...e,gear:r}})}}var vc=e=>{e.rank<et.blacksmith&&L(`The Blacksmith opens at rank ${et.blacksmith} (Manager).`)};function yc(e,t){vc(e);let n=e.inventory.find(e=>e.uid===t)??L(`No such item.`);n.level>=100&&L(`Already at level 100.`);let{gold:r,bones:i}=bc(n);(e.bones??0)<i&&L(`Not enough bones (${i} needed).`);let a=Es(e,r);return{...a,bones:(e.bones??0)-i,inventory:a.inventory.map(e=>e.uid===t?_s({...e,level:e.level+1}):e)}}function bc(e){return{gold:Math.round(function(e,t){return Math.round(ye.gearBase*ye.gearGrowth**(Math.min(e,100)-1)*_e[t])}(e.level,e.rarity)/2),bones:fs(e.level,e.rarity)}}function xc(e,t){let n=e.inventory.find(e=>e.uid===t);return!n||wc(e,t)?[]:e.inventory.filter(t=>!wc(e,t.uid)).filter(r=>r.uid!==t&&r.defId===n.defId&&r.rarity===n.rarity&&!r.locked&&!pc(e,r.uid)).sort((e,t)=>e.level-t.level).slice(0,2)}function Sc(e,t){vc(e);let n=e.inventory.find(e=>e.uid===t)??L(`No such item.`),r=m.indexOf(n.rarity);r===m.length-1&&L(`Absurd is as absurd as it gets.`);let i=m[r+1];i===`absurd`&&e.rank<et.absurdMerge&&L(`Absurd merges unlock at rank ${et.absurdMerge}.`);let a=xc(e,t);a.length<2&&L(`Merging needs three copies of the same item and rarity that are unlocked and not worn by another monster.`);let o=Math.max(n.level,...a.map(e=>e.level)),s=n.affix??a.find(e=>e.affix)?.affix??gs(`${e.seed}:merge:${t}:${i}`,i,o),c=ei(mc(e,a.map(e=>e.uid)),`merges`),l=[n,...a],u=Math.max(...l.map(e=>e.mastery??0)),d=Math.max(...l.map(e=>e.auditDepth??0)),f={...u>0?{mastery:u}:{},...d>0?{auditDepth:d}:{}};return{...c,inventory:c.inventory.map(e=>e.uid===t?_s({...e,rarity:i,level:o,...s?{affix:s}:{},...f}):e)}}var Cc=(e,t)=>({...e,inventory:e.inventory.map(e=>e.uid===t?{...e,locked:!e.locked}:e)}),wc=(e,t)=>e.audit?.item===t;function Tc(e,t){let n=e.inventory.find(e=>e.uid===t)??L(`No such item.`);return wc(e,t)&&L(`That item is out for audit. Close the audit first.`),n.locked&&L(`Unlock the item before selling it.`),pc(e,t)&&L(`Unequip the item before selling it.`),{...mc(e,[t]),gold:e.gold+fc(n)}}var Ec=e=>Math.round(150*1.6**(e.rank-1));function el(e,t,n){let r=n.replace(/[\u0000-\u001f\u007f]/g,``).replace(/\s+/g,` `).trim();r||L(`A name needs at least one character.`),r.length>24&&L(`Names are at most 24 characters.`),e.monsters.some(e=>e.uid===t)||L(`No such monster.`);let i=Ec(e);return e.gold<i&&L(`The name-change form costs ${i} gold.`),{...e,gold:e.gold-i,monsters:e.monsters.map(e=>e.uid===t?{...e,name:r}:e)}}var tl=[`hq`,`postal`,`kitchen`],nl={hq:{name:`Headquarters`,short:`HQ`,blurb:`The original dungeon track.`},postal:{name:`Purgatory Postal Service`,short:`Postal`,blurb:`Parties carry parcels. Dead letters pay gems; the sorting office wastes their time.`},kitchen:{name:`Hell’s Kitchen`,short:`Kitchen`,blurb:`The heat rises every turn. At full heat every fight starts in Overtime.`}},rl={sorting:{id:`sorting`,name:`Sorting Office`,description:`The party queues to have its parcels stamped and loses its next turn.`},dead_letter:{id:`dead_letter`,name:`Dead Letter Office`,description:`Your crew steals one parcel. Each stolen parcel pays gems when the raid ends.`},walk_in:{id:`walk_in`,name:`Walk-in Freezer`,description:`The door swings shut. The party is frozen and skips its next turn.`},grill:{id:`grill`,name:`Grill Station`,description:`Scorches every hero a little and sets them burning for the next fight.`}},il=e=>typeof e==`object`&&!!e&&!Array.isArray(e),al=/\{([a-z]+)\}/g;function ol(e,t,n=[]){if(typeof e!=`string`||!e.trim()||e.length>t)return!1;let r=e.replace(al,(e,t)=>n.includes(t)?``:e);return!/[{}]/.test(r)}function sl(e,t,n=[],r){return!Array.isArray(e)||e.length===0||r!==void 0&&e.length!==r?null:e.every(e=>ol(e,t,n))?[...e]:null}function cl(e,t,n,r,i,a=`id`){let o=t[n];if(o===void 0)return[];if(!Array.isArray(o))return i.push(`${e}: ${n} must be an array`),[];let s=new Set;return o.filter(t=>{let o=il(t)?t[a]:void 0;return typeof o!=`string`&&typeof o!=`number`||!r.includes(String(o))?(i.push(`${e}: ${n} has unknown ${a} ${JSON.stringify(o)}`),!1):s.has(String(o))?(i.push(`${e}: ${n} repeats ${a} ${JSON.stringify(o)}`),!1):(s.add(String(o)),!0)})}function ll(e,t,n){let r=structuredClone(n);return t===void 0?{out:r,problems:[],delivered:[],obj:null}:t===null?{out:r,problems:[`${e}.json is not valid JSON`],delivered:[],obj:null}:il(t)?{out:r,problems:[],delivered:[],obj:t}:{out:r,problems:[`${e}.json must be an object`],delivered:[],obj:null}}function ul(e,t,n,r,i,a,o,s){if(n!==void 0){if(!il(n))o.push(`${e}: ${t} must be an object`);else for(let[c,l]of Object.entries(n)){if(!(c in i)){o.push(`${e}: ${t}.${c} is not a known line kind`);continue}let n=c,u=sl(l,i[n],a[n]??[]);u?(r[n]=u,s.push(`${t}.${c}`)):o.push(`${e}: ${t}.${c} needs non-empty lines of at most ${i[n]} chars${a[n]?.length?` (placeholders ${a[n].map(e=>`{${e}}`).join(`, `)} only)`:` (no {placeholders})`}`)}}}var dl=[`join`,`tenure`,`levelUp`,`seated`,`enter`,`ability`,`ko`],fl={title:32,bio:160,auraName:24,auraFlavor:90,abilityName:24,abilityFlavor:90,lines:{join:110,tenure:110,levelUp:90,seated:90,enter:60,ability:60,ko:60}};function pl(e,t){let{out:n,problems:r,delivered:i,obj:a}=ll(`directors`,e,t);if(!a)return{value:n,problems:r,delivered:i};for(let e of cl(`directors`,a,`directors`,E,r)){let t=e.id,a=[`title`,`bio`,`auraName`,`auraFlavor`,`abilityName`,`abilityFlavor`].filter(t=>!ol(e[t],fl[t])),o=il(e.lines)?e.lines:{},s=dl.filter(e=>!sl(o[e],fl.lines[e]));if(a.length||s.length){r.push(`directors.${t}: invalid ${[...a,...s.map(e=>`lines.${e}`)].join(`, `)}`);continue}let c=n.findIndex(e=>e.id===t);n[c]={id:t,title:e.title,bio:e.bio,auraName:e.auraName,auraFlavor:e.auraFlavor,abilityName:e.abilityName,abilityFlavor:e.abilityFlavor,lines:Object.fromEntries(dl.map(e=>[e,[...o[e]]]))},i.push(t)}return{value:n,problems:r,delivered:i}}var ml={name:20,blurb:60,title:24,flavor:80};function hl(e,t){let{out:n,problems:r,delivered:i,obj:a}=ll(`talents`,e,t);if(!a)return{value:n,problems:r,delivered:i};for(let e of cl(`talents`,a,`branches`,t.map(e=>e.id),r)){let t=n.find(t=>t.id===e.id);ol(e.name,ml.name)&&ol(e.blurb,ml.blurb)?(t.name=e.name,t.blurb=e.blurb,i.push(t.id)):r.push(`talents.${t.id}: name ≤ ${ml.name} and blurb ≤ ${ml.blurb} chars, non-empty`);let a=t.nodes.map(e=>String(e.node));for(let n of cl(`talents.${t.id}`,e,`nodes`,a,r,`node`)){let e=t.nodes.find(e=>String(e.node)===String(n.node));ol(n.title,ml.title)&&ol(n.flavor,ml.flavor)?(e.title=n.title,e.flavor=n.flavor,i.push(`${t.id}.${e.node}`)):r.push(`talents.${t.id}.${e.node}: title ≤ ${ml.title} and flavor ≤ ${ml.flavor} chars, non-empty`)}}return{value:n,problems:r,delivered:i}}var gl={gradeTitle:24,gradeLine:100,pathName:28,pathFlavor:90,choose:100,promotion:90,renewal:110};function _l(e,t){let{out:n,problems:r,delivered:i,obj:a}=ll(`careers`,e,t);if(!a)return{value:n,problems:r,delivered:i};for(let e of cl(`careers`,a,`grades`,t.grades.map(e=>String(e.index)),r,`index`)){let t=n.grades.find(t=>String(t.index)===String(e.index));ol(e.title,gl.gradeTitle)&&ol(e.line,gl.gradeLine)?(t.title=e.title,t.line=e.line,i.push(`grade.${t.index}`)):r.push(`careers.grades.${t.index}: title ≤ ${gl.gradeTitle} and line ≤ ${gl.gradeLine} chars, non-empty`)}if(a.paths!==void 0){if(!il(a.paths))r.push(`careers: paths must be an object`);else for(let[e,t]of Object.entries(a.paths))if(!n.paths[e])r.push(`careers: paths has unknown monster type "${e}"`);else if(!il(t))r.push(`careers: paths.${e} must be an object`);else for(let[a,o]of Object.entries(t))n.paths[e][a]?il(o)&&ol(o.name,gl.pathName)&&ol(o.flavor,gl.pathFlavor)?(n.paths[e][a]={name:o.name,flavor:o.flavor},i.push(`${e}.${a}`)):r.push(`careers.paths.${e}.${a}: name ≤ ${gl.pathName} and flavor ≤ ${gl.pathFlavor} chars, non-empty`):r.push(`careers: paths.${e} has unknown path "${a}"`)}let o={choose:n.choose,promotion:n.promotion};return ul(`careers`,`lines`,Object.fromEntries([`choose`,`promotion`].filter(e=>a[e]!==void 0).map(e=>[e,a[e]])),o,{choose:gl.choose,promotion:gl.promotion},{},r,i),n.choose=o.choose,n.promotion=o.promotion,ul(`careers`,`renewal`,a.renewal,n.renewal,{offer:gl.renewal,ceremony:gl.renewal},{},r,i),{value:n,problems:r,delivered:i}}var vl=[`pageComplete`,`shred`,`filed`],yl={title:28,subtitle:70,blurb:120,lines:{pageComplete:90,shred:90,filed:60}};function bl(e,t,n){let{out:r,problems:i,delivered:a,obj:o}=ll(`caseFiles`,e,t);if(!o)return{value:r,problems:i,delivered:a};for(let e of cl(`caseFiles`,o,`pages`,t.pages.map(e=>e.id),i)){let t=r.pages.find(t=>t.id===e.id);ol(e.title,yl.title)&&ol(e.subtitle,yl.subtitle)?(t.title=e.title,t.subtitle=e.subtitle,a.push(`page.${t.id}`)):i.push(`caseFiles.pages.${t.id}: title ≤ ${yl.title} and subtitle ≤ ${yl.subtitle} chars, non-empty`)}if(o.cards!==void 0){if(!il(o.cards))i.push(`caseFiles: cards must be an object`);else for(let[e,t]of Object.entries(o.cards))n.includes(e)?il(t)&&ol(t.blurb,yl.blurb)?(r.cards[e]={blurb:t.blurb},a.push(`card.${e}`)):i.push(`caseFiles.cards.${e}: blurb must be 1–${yl.blurb} chars`):i.push(`caseFiles: cards has unknown card id "${e}"`)}return ul(`caseFiles`,`lines`,o.lines,r.lines,yl.lines,{},i,a),{value:r,problems:i,delivered:a}}var xl={objective:90,headers:60,allDone:90,streak:90},Sl=e=>e===`down_class`?[`n`,`class`]:e===`chest`||e===`collect`?[]:[`n`];function Cl(e,t){let{out:n,problems:r,delivered:i,obj:a}=ll(`daily`,e,t);if(!a)return{value:n,problems:r,delivered:i};let o=Object.keys(t.objectives),s=Object.fromEntries(o.map(e=>[e,xl.objective]));return ul(`daily`,`objectives`,a.objectives,n.objectives,s,Object.fromEntries(o.map(e=>[e,Sl(e)])),r,i),ul(`daily`,`briefing`,a.briefing,n.briefing,{headers:xl.headers,allDone:xl.allDone,streak:xl.streak},{streak:[`days`]},r,i),{value:n,problems:r,delivered:i}}var wl=[`weapon`,`armor`,`trinket`,`absurd`],Tl=[`start`,`floorCleared`,`seniorCleared`,`cashOut`,`fallen`],El={name:28,floorName:28,seniorTitle:28,floors:10,lines:{start:110,floorCleared:90,seniorCleared:90,cashOut:90,fallen:90}},eu={start:[`item`],floorCleared:[`floor`,`item`],seniorCleared:[`floor`],cashOut:[`mastery`],fallen:[`floor`]};function tu(e,t){let{out:n,problems:r,delivered:i,obj:a}=ll(`audit`,e,t);if(!a)return{value:n,problems:r,delivered:i};for(let e of cl(`audit`,a,`stages`,wl,r)){let t=n.stages.find(t=>t.id===e.id),a=sl(e.floorNames,El.floorName,[],El.floors);ol(e.name,El.name)&&a?(t.name=e.name,t.floorNames=a,i.push(`stage.${t.id}`)):r.push(`audit.stages.${t.id}: name ≤ ${El.name} chars and exactly ${El.floors} floorNames ≤ ${El.floorName} chars`)}if(a.seniorTitles!==void 0){let e=sl(a.seniorTitles,El.seniorTitle);e?(n.seniorTitles=e,i.push(`seniorTitles`)):r.push(`audit: seniorTitles needs non-empty titles of at most ${El.seniorTitle} chars`)}return ul(`audit`,`lines`,a.lines,n.lines,El.lines,eu,r,i),{value:n,problems:r,delivered:i}}var nu=[`investor_01`,`investor_02`,`investor_03`,`investor_04`,`investor_05`,`investor_06`],ru={name:28,firm:32,title:32,pitch:160,signLine:90,certificateTitle:32,opening:160,terms:160,signed:110};function iu(e,t){let{out:n,problems:r,delivered:i,obj:a}=ll(`buyout`,e,t);if(!a)return{value:n,problems:r,delivered:i};for(let e of cl(`buyout`,a,`investors`,nu,r)){let t=[`name`,`firm`,`title`,`pitch`,`signLine`].filter(t=>!ol(e[t],ru[t]));if(t.length){r.push(`buyout.${String(e.id)}: invalid ${t.join(`, `)}`);continue}let a=n.investors.findIndex(t=>t.id===e.id);n.investors[a]={id:e.id,name:e.name,firm:e.firm,title:e.title,pitch:e.pitch,signLine:e.signLine},i.push(String(e.id))}if(a.ceremony!==void 0){if(!il(a.ceremony))r.push(`buyout: ceremony must be an object`);else{let{certificateTitle:e,...t}=a.ceremony;e!==void 0&&(ol(e,ru.certificateTitle)?(n.ceremony.certificateTitle=e,i.push(`ceremony.certificateTitle`)):r.push(`buyout: ceremony.certificateTitle must be 1–${ru.certificateTitle} chars`));let o={opening:n.ceremony.opening,terms:n.ceremony.terms,signed:n.ceremony.signed};ul(`buyout`,`ceremony`,t,o,{opening:ru.opening,terms:ru.terms,signed:ru.signed},{signed:[`shares`]},r,i),Object.assign(n.ceremony,o)}}return{value:n,problems:r,delivered:i}}var R=tl.filter(e=>e!==`hq`),au={postal:[`sorting`,`dead_letter`],kitchen:[`walk_in`,`grill`]},ou={name:28,description:110,rule:140,tileName:22,tileDescription:110,who:60,why:70,memoTitle:28,memoText:140,choiceLabel:28},su=e=>il(e)&&typeof e.id==`string`&&/^[a-z][a-z0-9_]*$/.test(e.id)&&ol(e.title,ou.memoTitle)&&ol(e.text,ou.memoText)&&Array.isArray(e.choices)&&e.choices.length===2&&e.choices.every(e=>il(e)&&ol(e.label,ou.choiceLabel)&&re.includes(e.effect)&&Number.isInteger(e.value)&&e.value>=1&&e.value<=50),cu=Object.assign({"../content/adventurers.json":ln,"../content/audit.json":un,"../content/board.json":dn,"../content/buyout.json":fn,"../content/cards.json":pn,"../content/company.json":mn,"../content/directors.json":hn,"../content/divisions.json":gn,"../content/dungeons.json":_n,"../content/floors.json":vn,"../content/gear.json":yn,"../content/handbook.json":bn,"../content/heroEvents.json":xn,"../content/memos.json":Sn,"../content/monsters.json":Cn,"../content/names.json":wn,"../content/parties.json":Tn,"../content/roomNames.json":En,"../content/skills.json":er,"../content/staff.json":tr,"../content/talents.json":nr}),lu=e=>function(e){if(e!==void 0)return ur(e)??null}(cu[`../content/${e}.json`]);function uu(e,t){t.length}var du=R.map(e=>({id:e,name:nl[e].name,description:nl[e].blurb,rule:``,tiles:Object.fromEntries(au[e].map(e=>[e,{name:rl[e].name,description:rl[e].description}])),who:[],why:[],memos:[]})),fu=function(e,t){let{out:n,problems:r,delivered:i,obj:a}=ll(`divisions`,e,t);if(!a)return{value:n,problems:r,delivered:i};for(let e of cl(`divisions`,a,`divisions`,R,r)){let t=n.find(t=>t.id===e.id);if(ol(e.name,ou.name)&&ol(e.description,ou.description)&&ol(e.rule,ou.rule)?(t.name=e.name,t.description=e.description,t.rule=e.rule,i.push(t.id)):r.push(`divisions.${t.id}: name ≤ ${ou.name}, description ≤ ${ou.description} and rule ≤ ${ou.rule} chars, non-empty`),e.tiles!==void 0){if(!il(e.tiles))r.push(`divisions.${t.id}: tiles must be an object`);else for(let[n,a]of Object.entries(e.tiles))au[t.id].includes(n)?il(a)&&ol(a.name,ou.tileName)&&ol(a.description,ou.tileDescription)?(t.tiles[n]={name:a.name,description:a.description},i.push(`${t.id}.${n}`)):r.push(`divisions.${t.id}.tiles.${n}: name ≤ ${ou.tileName} and description ≤ ${ou.tileDescription} chars`):r.push(`divisions.${t.id}: unknown tile "${n}"`)}if(e.who!==void 0&&(Array.isArray(e.who)&&e.who.length>0&&e.who.every(e=>il(e)&&ol(e.text,ou.who)&&Array.isArray(e.classes)&&e.classes.length>=1&&e.classes.length<=4&&e.classes.every(e=>x.includes(e)))?(t.who=e.who.map(e=>({text:e.text,classes:[...e.classes]})),i.push(`${t.id}.who`)):r.push(`divisions.${t.id}: who needs entries with text ≤ ${ou.who} chars and 1–4 class ids`)),e.why!==void 0){let n=sl(e.why,ou.why);n?(t.why=n,i.push(`${t.id}.why`)):r.push(`divisions.${t.id}: why needs lines of at most ${ou.why} chars`)}if(e.memos!==void 0){let n=Array.isArray(e.memos)?e.memos:[],a=new Set,o=n.filter(e=>{let n=su(e)&&!a.has(e.id);return n?a.add(e.id):r.push(`divisions.${t.id}: memo ${JSON.stringify(il(e)?e.id:e)} rejected (snake_case id, title ≤ ${ou.memoTitle}, text ≤ ${ou.memoText}, 2 choices with a MEMO_EFFECTS effect and value 1–50)`),n});o.length&&(t.memos=o.map(e=>({...e,choices:e.choices.map(e=>({...e}))})),i.push(`${t.id}.memos`))}}return{value:n,problems:r,delivered:i}}(lu(`divisions`),du);uu(`divisions`,fu.problems);var pu=fu,mu=e=>e===`hq`?nl.hq.name:pu.value.find(t=>t.id===e)?.name??nl[e].name;function hu(e){for(let t of pu.value){let n=t.tiles[e];if(n)return{id:e,...n}}return rl[e]}var gu=(e,t,n,r)=>({name:e,classId:t,personalityId:n,line:r}),_u=(e,t,n,r,i)=>({dungeon:e,slot:t,name:n,goal:r,intro:`${n} kicks the door in. ${r}`,midLine:`Is it just me, or are these rooms getting meaner?`,heroesWin:`Thanks for the loot! Five stars, would raid again.`,heroesLose:`Tell my guild… I want a refund…`,members:i}),vu={dungeons:{themes:[{id:`basement`,name:`The Basement`,description:`Damp, cheap and full of potential.`,lordName:`Grumbles the Goblin King`,managerName:`Pip Ledgerworth`,managerTitle:`Floor Manager`,managerLine:`I’ll keep the lights on. Mostly.`},{id:`crypt`,name:`The Crypt Annex`,description:`Coffins repurposed as filing cabinets.`,lordName:`Countess Overdue`,managerName:`Mortimer Filewright`,managerTitle:`Records Keeper`,managerLine:`Everything here is permanent. Especially me.`},{id:`vault`,name:`The Vault Level`,description:`Where adventurers come for the gold.`,lordName:`Baron Compound Interest`,managerName:`Chesterfield Lid`,managerTitle:`Vault Supervisor`,managerLine:`Nothing leaves without a receipt.`},{id:`sewer`,name:`Sewer Services`,description:`Unexpectedly profitable drainage.`,lordName:`The Grand Clog`,managerName:`Ooze McAllister`,managerTitle:`Flow Coordinator`,managerLine:`It all goes downhill from here.`},{id:`foundry`,name:`Infernal Foundry`,description:`Industrial-scale unfortunate surprises.`,lordName:`Forgemaster Overtime`,managerName:`Clank Ironfingers`,managerTitle:`Shift Lead`,managerLine:`Hard hats are optional. Hard heads are not.`},{id:`tower`,name:`Anomalous Tower`,description:`Magical research, questionable paperwork.`,lordName:`Archmage Red Tape`,managerName:`Professor Bindery`,managerTitle:`Head of Research`,managerLine:`Please do not touch the floating stairs.`}]},parties:{story:[_u(1,`first`,`The Lost Receipt Society`,`We’re here for a stolen holy expense report.`,[gu(`Sir Reginald`,`paladin`,`CAUTIOUS`,`Receipts are sacred.`),gu(`Fingers McGee`,`rogue`,`GREEDY`,`I’ll hold the gold.`),gu(`Professor Ink`,`mage`,`LAZY`,`Can we hurry?`)]),_u(1,`mid`,`Grog, Alone`,`A barbarian who refuses to work with anyone.`,[gu(`Grog`,`barbarian`,`RECKLESS`,`GROG NEEDS NO TEAM.`)]),_u(1,`champion`,`The Bardic Collective`,`Four bards looking for a dungeon with good acoustics.`,[gu(`Lute Legend`,`bard`,`GREEDY`,`Check, one, two.`),gu(`Viola Volume`,`bard`,`RECKLESS`,`LOUDER!`),gu(`Harp Harmony`,`bard`,`CAUTIOUS`,`Mind the echo.`),gu(`Drum Dave`,`bard`,`LAZY`,`Do I have to carry the drum?`)]),_u(2,`first`,`Three Clerics, No Fighting`,`They came to talk you into a peaceful resolution.`,[gu(`Brother Calm`,`cleric`,`CAUTIOUS`,`Violence is never the answer.`),gu(`Sister Serene`,`cleric`,`LAZY`,`Prayer break?`),gu(`Father Finesse`,`cleric`,`GREEDY`,`Donations welcome.`)]),_u(2,`champion`,`The Rival Interns`,`Interns from a rival dungeon, here to steal your best ideas.`,[gu(`Intern Kevin`,`rogue`,`RECKLESS`,`Taking notes!`),gu(`Intern Mei`,`ranger`,`CAUTIOUS`,`Mapping the traps.`),gu(`Intern Hugo`,`knight`,`GREEDY`,`Ooh, a stapler.`)]),_u(3,`first`,`The Treasure Accountants`,`An audit team that thinks your vault is under-taxed.`,[gu(`Auditor Asha`,`mage`,`CAUTIOUS`,`Show me the ledger.`),gu(`Clerk Omar`,`knight`,`LAZY`,`Is it five o’clock?`)]),_u(3,`champion`,`Dame Terribly Professional’s Elite`,`The most famous raiding party in the realm, on a scheduled visit.`,[gu(`Dame Terribly Professional`,`paladin`,`RECKLESS`,`Your defeat is at 3 p.m.`),gu(`Nia Swift`,`rogue`,`GREEDY`,`Mine. Also mine.`),gu(`Leon Sparks`,`mage`,`CAUTIOUS`,`Calculating.`),gu(`Imani Song`,`bard`,`LAZY`,`Encore later.`)])],who:[{text:`A disgraced knight and her accountant`,classes:[`knight`,`mage`]},{text:`Two rogues who swear they’re just tourists`,classes:[`rogue`,`rogue`]},{text:`A ranger with a very large dog (it’s a bard)`,classes:[`ranger`,`bard`]},{text:`A barbarian and his emotional-support cleric`,classes:[`barbarian`,`cleric`]},{text:`A full-service adventuring firm`,classes:[`knight`,`mage`,`cleric`,`rogue`]},{text:`A paladin on a gap year`,classes:[`paladin`]}],why:[`…seeking the Lost Stapler of Destiny.`,`…on a team-building retreat.`,`…because the brochure said “all you can loot”.`,`…to collect an overdue library book.`,`…looking for the bathroom.`,`…to prove a point on the internet.`]},skills:[{id:`throwing_stars`,name:`Throwing Stars`,flavor:`Paper shuriken, sharpened with spite.`,evolvedName:`Hazard Pay Stars`,evolvedFlavor:`Now with bleeding and a pension plan.`},{id:`fireball`,name:`Fireball`,flavor:`Hot take, delivered in person.`,evolvedName:`Inferno`,evolvedFlavor:`Splashes the whole meeting.`},{id:`chain_lightning`,name:`Chain Lightning`,flavor:`Forwarded to everyone on the thread.`,evolvedName:`Storm Front`,evolvedFlavor:`Ignores all firewalls and armour.`},{id:`ice_shard`,name:`Ice Shard`,flavor:`A frosty reception.`,evolvedName:`Glacier`,evolvedFlavor:`Freezes the whole party once per fight.`},{id:`poison_cloud`,name:`Poison Cloud`,flavor:`Someone microwaved fish.`,evolvedName:`Toxic Workplace`,evolvedFlavor:`Poison stacks. HR is aware.`},{id:`meteor`,name:`Meteor`,flavor:`Rare, expensive, devastating.`,evolvedName:`Extinction Event`,evolvedFlavor:`Also stuns the survivors.`},{id:`paper_cut`,name:`Paper Cut`,flavor:`Death by a thousand memos.`,evolvedName:`Thousand Cuts`,evolvedFlavor:`More paper, more bleeding.`},{id:`arcane_memo`,name:`Arcane Memo`,flavor:`Mandatory reading that ignores resistance.`,evolvedName:`Mandatory Reading`,evolvedFlavor:`Also lowers hero attack.`}],board:{tiles:[{id:`start`,name:`Ticket Booth`,description:`Each lap pays you admission. Heroes get a little stronger.`},{id:`minion_room`,name:`Minion Room`,description:`Your stationed monsters fight here.`},{id:`trap`,name:`Trap`,description:`Fires at whoever lands here.`},{id:`vault`,name:`Treasure Vault`,description:`Heroes stuff raid loot into their sack.`},{id:`campfire`,name:`Campfire`,description:`Heroes heal and revive a fallen friend.`},{id:`shrine`,name:`Shrine`,description:`Heroes gain a blessing for the raid.`},{id:`build`,name:`Build Site`,description:`You build or upgrade something.`},{id:`card_shrine`,name:`Card Shrine`,description:`Your monsters learn a new trick.`},{id:`memo`,name:`Memo`,description:`A corporate event with a choice.`},{id:`corridor`,name:`Corridor`,description:`Nothing here. Yet.`}],traps:[{id:`spikes`,name:`Spike Pit`,description:`Pointy and to the point.`},{id:`fire_jet`,name:`Fire Jet`,description:`Burns over time.`},{id:`ice_floor`,name:`Ice Floor`,description:`May freeze a hero in place.`},{id:`lightning_rod`,name:`Lightning Rod`,description:`Shocked heroes take more damage.`},{id:`poison_gas`,name:`Poison Gas`,description:`Poisons the whole party.`},{id:`net`,name:`Net`,description:`The party loses a turn.`}],statuses:[{id:`burn`,name:`Burn`,description:`Takes fire damage each turn.`},{id:`freeze`,name:`Freeze`,description:`Skips the next action.`},{id:`shock`,name:`Shock`,description:`Takes extra damage.`},{id:`poison`,name:`Poison`,description:`Takes poison damage each turn.`},{id:`bleed`,name:`Bleed`,description:`Takes damage; crits make it worse.`}],bosses:{mini:`Guard Captain’s Office`,mid:`Vault Antechamber`,final:`The Dungeon Heart`}},memos:[{id:`union_break`,title:`Union Break`,text:`The minions demand a coffee break right now.`,choices:[{label:`Approve it`,effect:`monster_heal`,value:30},{label:`Deny it`,effect:`gold_gain`,value:10}]},{id:`safety_inspection`,title:`Safety Inspection`,text:`An inspector is measuring your spike pits.`,choices:[{label:`Bribe them`,effect:`gold_loss`,value:15},{label:`Hide the traps`,effect:`party_buff`,value:10}]},{id:`lost_and_found`,title:`Lost & Found`,text:`Someone left a glowing card in the break room.`,choices:[{label:`Keep it`,effect:`card_draw`,value:1},{label:`Sell it`,effect:`gold_gain`,value:20}]},{id:`pizza_party`,title:`Pizza Party`,text:`The heroes smell pizza. So do your monsters.`,choices:[{label:`Share with heroes`,effect:`party_heal`,value:15},{label:`Monsters only`,effect:`monster_heal`,value:20}]},{id:`trap_rnd`,title:`R&D Budget`,text:`Engineering wants to tinker with a trap.`,choices:[{label:`Fund it`,effect:`trap_upgrade`,value:1},{label:`Pocket it`,effect:`gold_gain`,value:15}]},{id:`ghost_audit`,title:`Ghost Audit`,text:`A ghost offers to haunt the heroes for a fee.`,choices:[{label:`Hire the ghost`,effect:`party_damage`,value:12},{label:`Collect souls`,effect:`soul_gain`,value:5}]}],heroEvents:{campfire:[`The party roasts marshmallows and their wounds close.`,`Someone tells a ghost story. It is about you.`,`They share snacks and feel much better.`],shrines:[{id:`attack`,name:`Shrine of Fury`,line:`The heroes feel suddenly stabby.`},{id:`defence`,name:`Shrine of Paperwork`,line:`The heroes are now very well documented.`},{id:`speed`,name:`Shrine of Haste`,line:`The heroes walk with purpose.`},{id:`luck`,name:`Shrine of Fortune`,line:`The heroes find a lucky penny.`}],vault:[`“Ooh, shiny!”`,`“Into the sack it goes.”`,`“Finders keepers!”`],lap:[`“Didn’t we just pass this?”`,`“Another ticket? Seriously?”`,`“We are definitely going in circles.”`]}},yu=()=>new Set(N.adventurers.personalities.map(e=>e.id));function bu(e,t){let n=[],r=(t,r)=>{t||n.push(`${e}: ${r}`)},i=(e,t,n)=>r(typeof e==`string`&&e.length>0&&e.length<=t*1.5,`${n} must be a string up to ~${t} chars`),a=(e,t,n)=>r(Array.isArray(e)&&e.length>=t&&e.every(e=>typeof e==`string`&&e.length>0),`${n} needs at least ${t} strings`),o=(e,t,n)=>{if(r(Array.isArray(e),`${n} must be an array`),Array.isArray(e))for(let i of t)r(e.filter(e=>e?.id===i).length===1,`${n} must contain "${i}" exactly once`)};try{if(e===`dungeons`){let e=t;o(e?.themes,E,`themes`);for(let t of e?.themes??[])for(let e of[`name`,`description`,`lordName`,`managerName`,`managerTitle`,`managerLine`])i(t[e],e===`description`?110:e===`managerLine`?90:28,`${t.id}.${e}`)}if(e===`parties`){let e=t;r(Array.isArray(e?.story),`story must be an array`);let n=yu();for(let t of[1,2,3])for(let n of[`first`,`champion`])r((e?.story??[]).filter(e=>e.dungeon===t&&e.slot===n).length===1,`dungeon ${t} needs exactly one ${n} story party`);for(let t of e?.story??[]){for(let e of[`name`,`goal`,`intro`,`midLine`,`heroesWin`,`heroesLose`])i(t[e],e===`name`?32:120,`story "${t.name}".${e}`);r(Array.isArray(t.members)&&t.members.length>=1&&t.members.length<=4,`story "${t.name}" needs 1-4 members`);for(let e of t.members??[])r(x.includes(e.classId),`story "${t.name}" member ${e.name} has unknown classId`),r(n.has(e.personalityId),`story "${t.name}" member ${e.name} has unknown personalityId`),i(e.name,28,`member name`)}r(Array.isArray(e?.who)&&e.who.length>=3&&e.who.every(e=>typeof e.text==`string`&&Array.isArray(e.classes)&&e.classes.length>=1&&e.classes.length<=4&&e.classes.every(e=>x.includes(e))),`who needs templates with 1-4 valid classes`),a(e?.why,3,`why`)}if(e===`skills`){o(t,T,`skills`);for(let e of t??[])for(let t of[`name`,`flavor`,`evolvedName`,`evolvedFlavor`])i(e[t],t.endsWith(`lavor`)?80:24,`${e.id}.${t}`)}if(e===`board`){let e=t;o(e?.tiles,S,`tiles`),o(e?.traps,w,`traps`),o(e?.statuses,ne,`statuses`);for(let t of[`mini`,`mid`,`final`])i(e?.bosses?.[t],24,`bosses.${t}`)}if(e===`memos`){let e=t;r(Array.isArray(e)&&e.length>=3&&new Set(e.map(e=>e.id)).size===e.length,`memos needs at least 3 with unique ids`);for(let t of Array.isArray(e)?e:[]){i(t.title,28,`${t.id}.title`),i(t.text,140,`${t.id}.text`),r(Array.isArray(t.choices)&&t.choices.length===2,`${t.id} needs exactly 2 choices`);for(let e of t.choices??[])r(re.includes(e.effect),`${t.id} has unknown effect ${e.effect}`),r(Number.isInteger(e.value)&&e.value>=1&&e.value<=50,`${t.id} choice value must be 1-50`),i(e.label,24,`${t.id} choice label`)}}if(e===`heroEvents`){let e=t;a(e?.campfire,3,`campfire`),a(e?.vault,3,`vault`),a(e?.lap,3,`lap`),o(e?.shrines,[`attack`,`defence`,`speed`,`luck`],`shrines`)}}catch(t){n.push(`${e}: unreadable (${t.message})`)}return n}var xu=Object.assign({"../content/adventurers.json":ln,"../content/audit.json":un,"../content/board.json":dn,"../content/buyout.json":fn,"../content/cards.json":pn,"../content/company.json":mn,"../content/directors.json":hn,"../content/divisions.json":gn,"../content/dungeons.json":_n,"../content/floors.json":vn,"../content/gear.json":yn,"../content/handbook.json":bn,"../content/heroEvents.json":xn,"../content/memos.json":Sn,"../content/monsters.json":Cn,"../content/names.json":wn,"../content/parties.json":Tn,"../content/roomNames.json":En,"../content/skills.json":er,"../content/staff.json":tr,"../content/talents.json":nr}),z=function(){let e={},t=t=>{let n=ur(xu[`../content/${t}.json`]);return n!==void 0&&!bu(t,n).length?(e[t]=`chatgpt`,n):(e[t]=`placeholder`,vu[t])};return{dungeons:t(`dungeons`),parties:t(`parties`),skills:t(`skills`),board:t(`board`),memos:t(`memos`),heroEvents:t(`heroEvents`),source:e}}(),Su=e=>z.dungeons.themes.find(t=>t.id===e)??vu.dungeons.themes.find(t=>t.id===e),Cu=e=>z.skills.find(t=>t.id===e)??vu.skills.find(t=>t.id===e),wu=e=>z.board.tiles.find(t=>t.id===e)??vu.board.tiles.find(t=>t.id===e)??hu(e),Tu=e=>z.board.traps.find(t=>t.id===e)??vu.board.traps.find(t=>t.id===e);function Eu(e,t){let n=(t,n)=>{e[t]=e[t]*(1+n/100)};switch(t){case`ATK_UP`:n(`atk`,10);break;case`DEF_UP`:n(`def`,15);break;case`HP_UP`:n(`hp`,15);break;case`SPD_UP`:n(`spd`,10);break;case`CRIT_UP`:e.crit+=8;break;case`DODGE_UP`:e.dodge+=6;break;case`MAG_UP`:n(`mag`,15);break;case`RES_UP`:n(`res`,15);break;case`ATK_DOWN_HP_UP`:n(`atk`,-10),n(`hp`,20);break;case`SPD_DOWN_DEF_UP`:n(`spd`,-10),n(`def`,15);break;case`GLASS_CANNON`:n(`atk`,20),n(`hp`,-20);break;case`LUCKY`:e.crit+=5,e.dodge+=5}}var ed={throwing_stars:{element:`physical`,every:2,scale:.35},fireball:{element:`fire`,every:3,scale:1.1,status:`burn`},chain_lightning:{element:`shock`,every:3,scale:.6,status:`shock`},ice_shard:{element:`ice`,every:3,scale:.8,status:`freeze`},poison_cloud:{element:`poison`,every:4,scale:.25,status:`poison`,aoe:!0},meteor:{element:`fire`,every:6,scale:1.2,aoe:!0},paper_cut:{element:`physical`,every:2,scale:.15,status:`bleed`},arcane_memo:{element:`magic`,every:3,scale:1}},td=e=>e>=5,nd=e=>1+.25*(Math.min(e,5)-1),rd={knight:{physical:15},mage:{fire:30,magic:15},cleric:{poison:30},rogue:{poison:15},ranger:{ice:20},barbarian:{ice:30},bard:{magic:20},paladin:{shock:30,magic:10}},id={burn:{ticks:3,pctMaxHp:4},poison:{ticks:4,pctMaxHp:3},bleed:{ticks:3,pctMaxHp:3},shock:{ticks:2,damageTakenPct:25},freeze:{skips:1}},ad={knight:`knight_a_01.knight_a_02.knight_a_03.knight_a_04.knight_a_05.knight_a_06.knight_a_07.knight_a_08.knight_a_09.knight_a_10.knight_a_11.knight_a_12.knight_b_01.knight_b_02.knight_b_03.knight_b_04.knight_b_05.knight_b_06.knight_b_07.knight_b_08.knight_b_09.knight_b_10.knight_b_11.knight_b_12.special_a_01.special_a_08.special_b_04.special_b_10.special_b_12`.split(`.`),mage:`mage_a_01.mage_a_02.mage_a_03.mage_a_04.mage_a_05.mage_a_06.mage_a_07.mage_a_08.mage_a_09.mage_a_10.mage_a_11.mage_a_12.mage_b_01.mage_b_02.mage_b_03.mage_b_04.mage_b_05.mage_b_06.mage_b_07.mage_b_08.mage_b_09.mage_b_10.mage_b_11.mage_b_12.special_a_02.special_a_09.special_a_12.special_b_02.special_b_09`.split(`.`),cleric:`cleric_a_01.cleric_a_02.cleric_a_03.cleric_a_04.cleric_a_05.cleric_a_06.cleric_a_07.cleric_a_08.cleric_a_09.cleric_a_10.cleric_a_11.cleric_a_12.cleric_b_01.cleric_b_02.cleric_b_03.cleric_b_04.cleric_b_05.cleric_b_06.cleric_b_07.cleric_b_08.cleric_b_09.cleric_b_10.cleric_b_11.cleric_b_12.special_a_07.special_b_07`.split(`.`),rogue:`rogue_a_01.rogue_a_02.rogue_a_03.rogue_a_04.rogue_a_05.rogue_a_06.rogue_a_07.rogue_a_08.rogue_a_09.rogue_a_10.rogue_a_11.rogue_a_12.rogue_b_01.rogue_b_02.rogue_b_03.rogue_b_04.rogue_b_05.rogue_b_06.rogue_b_07.rogue_b_08.rogue_b_09.rogue_b_10.rogue_b_11.rogue_b_12.special_a_03.special_b_11`.split(`.`),ranger:`ranger_a_01.ranger_a_02.ranger_a_03.ranger_a_04.ranger_a_05.ranger_a_06.ranger_a_07.ranger_a_08.ranger_a_09.ranger_a_10.ranger_a_11.ranger_a_12.ranger_b_01.ranger_b_02.ranger_b_03.ranger_b_04.ranger_b_05.ranger_b_06.ranger_b_07.ranger_b_08.ranger_b_09.ranger_b_10.ranger_b_11.ranger_b_12.special_a_05.special_a_11.special_b_01.special_b_06`.split(`.`),barbarian:`barbarian_a_01.barbarian_a_02.barbarian_a_03.barbarian_a_04.barbarian_a_05.barbarian_a_06.barbarian_a_07.barbarian_a_08.barbarian_a_09.barbarian_a_10.barbarian_a_11.barbarian_a_12.barbarian_b_01.barbarian_b_02.barbarian_b_03.barbarian_b_04.barbarian_b_05.barbarian_b_06.barbarian_b_07.barbarian_b_08.barbarian_b_09.barbarian_b_10.barbarian_b_11.barbarian_b_12.special_a_04.special_a_10.special_b_03.special_b_08`.split(`.`),bard:`bard_a_01.bard_a_02.bard_a_03.bard_a_04.bard_a_05.bard_a_06.bard_a_07.bard_a_08.bard_a_09.bard_a_10.bard_a_11.bard_a_12.bard_b_01.bard_b_02.bard_b_03.bard_b_04.bard_b_05.bard_b_06.bard_b_07.bard_b_08.bard_b_09.bard_b_10.bard_b_11.bard_b_12.special_a_06.special_b_05`.split(`.`),paladin:[`paladin_a_01`,`paladin_a_02`,`paladin_a_03`,`paladin_a_04`,`paladin_a_05`,`paladin_a_06`,`paladin_a_07`,`paladin_a_08`,`paladin_a_09`,`paladin_a_10`,`paladin_a_11`,`paladin_a_12`,`paladin_b_01`,`paladin_b_02`,`paladin_b_03`,`paladin_b_04`,`paladin_b_05`,`paladin_b_06`,`paladin_b_07`,`paladin_b_08`,`paladin_b_09`,`paladin_b_10`,`paladin_b_11`,`paladin_b_12`]},od=Object.fromEntries(x.map(e=>[e,[...ad[e]??[]]])),sd=new Map;for(let e of x)for(let t of od[e])sd.set(t,e);function cd(e,t){let n=od[e]??[];if(n.length===0)return e;let r=Math.floor(rt(t,`appearance`).nextFloat()*n.length);return n[Math.min(r,n.length-1)]}var ld=[`hp`,`atk`,`def`,`mag`,`res`],ud={tank:0,bruiser:1,caster:2,support:3};function dd(e){let t=rt(`v05-drop-pool`,ot(e)),n=[];for(let e of h){let r=N.gear.filter(t=>t.slot===e).map(e=>e.id);for(let e=r.length-1;e>0;e--){let n=Math.floor(t.nextFloat()*(e+1));[r[e],r[n]]=[r[n],r[e]]}r.slice(0,20).forEach((e,t)=>n.push({id:e,weight:t<8?3:1}))}return n.length?n:N.gear.map(e=>({id:e.id,weight:1}))}function fd(e,t){let n=e.nextFloat()*t.reduce((e,t)=>e+t.weight,0);for(let e of t)if((n-=e.weight)<0)return e.id;return t[t.length-1].id}function pd(e,t,n){let r=z.parties.story.filter(t=>t.dungeon===e);if(!r.length)return null;if(t===1)return r.find(e=>e.slot===`first`)??null;if(t===n)return r.find(e=>e.slot===`champion`)??null;let i=r.filter(e=>e.slot===`mid`);for(let e=0;e<i.length;e++)if(Math.min(n-1,Math.max(2,Math.round((e+1)*n/(i.length+1))))===t)return i[e];return null}function md(e,t,n){let r=1+.35*(t-1)+(n?1.5:0),i=m.map(e=>ve[e]*(e===`common`?1:r)),a=e.nextFloat()*i.reduce((e,t)=>e+t,0);for(let e=0;e<i.length;e++)if((a-=i[e])<0)return m[e];return`common`}function hd(e,t,n,r,i=!1){let a=rt(e,`v05-party:${t}:${n}:${i?`r`:`s`}`),o=e=>e[Math.floor(a.nextFloat()*e.length)],s=i?null:pd(t,n,r),c=!i&&n===r,{personalities:l,firstNames:u,classes:d,champions:f}=N.adventurers,p,m;if(s)p=s.members.map(e=>({...e,key:`story:${t}:${s.name}:${e.name}`})),m={name:s.name,goal:s.goal,intro:s.intro,midLine:s.midLine,heroesWin:s.heroesWin,heroesLose:s.heroesLose,story:s.slot,champion:c};else{let e=o(z.parties.who),n=o(z.parties.why),r=c?f[(t-1)%f.length]:void 0;p=(r?[r.classId,...e.classes.slice(0,2)]:[...e.classes]).map((e,t)=>{let n=o(l),i=o(d.find(t=>t.id===e)?.titles??[``]);return{name:t===0&&r?r.name:`${i} ${o(u)}`.trim(),classId:e,personalityId:n.id,line:o(n.barks.enter),key:t===0&&r?`champion:${r.name}`:void 0}}),m={name:r?`${r.name}’s Elite`:e.text,goal:`${e.text} ${n}`,intro:r?.intro??`${e.text} ${n}`,midLine:`Is it just me, or are these rooms getting meaner?`,heroesWin:`Thanks for the loot! Five stars, would raid again.`,heroesLose:r?.defeat??`We demand a refund…`,story:null,champion:c}}let h=Math.max(1,Math.min(4,p.length)),g=t===1&&!i?[M.tutorialMult,...M.onRamp][n-1]??1:1,_=ct(t,n)*(c?M.championMult:1)*g,v=_*M.heroHpMult*M.sizeMult[h],y=_*Math.sqrt(M.sizeMult[h]),b=lt(t,n,c),ee=p.slice(0,4).map((r,o)=>{let s=x.includes(r.classId)?r.classId:`knight`,u=j[s],d=l.find(e=>e.id===r.personalityId)??l[0],f={...u.base};for(let e of ld)f[e]*=e===`atk`||e===`mag`?y:v;f.spd*=Math.min(2,1+.04*(t-1)),Eu(f,d?.statEffect);let p=[],m=c?2:1,g=dd(t);for(let r=0;r<m;r++){let s=gr(fd(a,g)),l=md(a,t,c),u=Math.max(1,Math.round(dt(t,n)/2)),d=gs(`${e}:${t}:${n}:${i?`r`:`s`}:${o}:${r}`,l,u);p.push({defId:s.id,rarity:l,level:u,...d?{affix:d}:{}})}for(let e of p)for(let[t,n]of Object.entries(wr(gr(e.defId).statProfile,e.rarity,e.level)))t in f&&(f[t]+=n??0);for(let e of Object.keys(f))f[e]=Math.round(f[e]*10)/10;let _=Math.max(1,Math.round(f.hp));return{id:`h:${o}`,name:r.name,classId:s,personality:d?.id??``,look:cd(s,r.key??`${e}:${t}:${n}:${i?`r`:`s`}:${o}:${r.name}`),level:dt(t,n),stats:f,maxHp:_,hp:_,gear:p,gold:Math.round(b*M.heroGoldPct/100/h),pending:[],line:r.line}});return ee.sort((e,t)=>ud[j[e.classId].role]-ud[j[t.classId].role]),{info:m,heroes:ee.map((e,t)=>({...e,id:`h:${t}`})),pot:b}}var gd=e=>rd[e],_d={postal:{difficultyOffset:1,tiles:{dead_letter:2,sorting:2}},kitchen:{difficultyOffset:2,tiles:{grill:2,walk_in:2}}},vd={extraTileEvery:8,baseSize:24},yd={base:3,every:3,max:6,replay:1,gemsEach:1},bd={perTurn:5,max:100},xd={scorchPct:5},Sd=[`sorting`,`walk_in`],Cd=e=>{throw Error(e)},wd=e=>typeof e==`string`&&tl.includes(e),Td=e=>C.includes(e),Ed=e=>wd(e.division)?e.division:`hq`,ef=e=>(e.buyouts??0)>=1,tf=(e,t)=>t===Ed(e)?e.dungeons:e.divisions?.[t]??[];function nf(e,t){return wd(t)?t!==`hq`&&!ef(e)?`Opens after your first Investor Buyout.`:t===Ed(e)?null:e.raid?`Finish the raid in progress first.`:null:`Unknown division.`}function rf(e){return tl.map(t=>{let n=tf(e,t);return{id:t,name:mu(t),short:nl[t].short,active:t===Ed(e),block:nf(e,t),opened:n.length,cleared:n.reduce((e,t)=>t.cleared?Math.max(e,t.n):e,0)}})}var af=[{kind:`corridor`,keep:0},{kind:`memo`,keep:1},{kind:`card_shrine`,keep:1},{kind:`build`,keep:1},{kind:`shrine`,keep:1},{kind:`campfire`,keep:1}];function of(e,t,n,r=0){if(t===`hq`)return yp(e,n,r);wd(t)||Cd(`Unknown division.`);let i=yp(`${e}:${t}`,n,r),a=Math.max(0,Math.floor((i.tiles.length-vd.baseSize)/vd.extraTileEvery)),o=Object.entries(_d[t].tiles).flatMap(([e,t])=>Array(t+a).fill(e)),s=rt(e,`v07b-division:${t}:${n}`),c=i.tiles.map(e=>({...e}));for(let e of o)for(let t of af){let n=c.map((e,n)=>n>0&&e.kind===t.kind?n:-1).filter(e=>e>=0);if(!(n.length<=t.keep)){c[n[Math.floor(s.nextFloat()*n.length)]]={kind:e,level:1};break}}return{...i,tiles:c}}function sf(e,t,n){let r=new Set(e.monsters.map(e=>e.uid)),i=new Set(n.flatMap(e=>[...Object.values(e.rooms).flat(),...D.flatMap(t=>e.bosses[t])])),a=new Set(n.map(e=>e.director).filter(e=>typeof e==`string`)),o=e=>r.has(e)&&!i.has(e);return t.map(e=>{let t={...e,rooms:Object.fromEntries(Object.entries(e.rooms).map(([e,t])=>[e,t.filter(o)])),bosses:{mini:e.bosses.mini.filter(o),mid:e.bosses.mid.filter(o),final:e.bosses.final.filter(o)}};if(t.director!==void 0&&a.has(t.director)){let{director:e,...n}=t;return n}return t})}function cf(e,t,n=0){let r=nf(e,t);r&&Cd(r);let i=Ed(e);if(t===i)return e;let a={...e.divisions??{},[i]:e.dungeons};delete a[t];let o=e.divisions?.[t],s=o?.length?o:[of(e.seed,t,1,n)],c=Object.values(a).flat();return{...e,division:t,dungeons:sf(e,s,c),divisions:a}}var lf=(e,t)=>t+(e===`hq`?0:_d[e].difficultyOffset),uf=(e,t)=>t?yd.replay:Math.min(yd.max,yd.base+Math.floor((e-1)/yd.every)),df=e=>e.division===`kitchen`?{...e,heat:Math.min(bd.max,(e.heat??0)+bd.perTurn)}:e,ff=e=>e.division===`kitchen`&&(e.heat??0)>=bd.max?{overtimeFrom:0}:{},pf={sorting:`The party is still queueing at the Sorting Office. Turn lost.`,walk_in:`The party is frozen solid in the walk-in. Turn lost.`};function mf(e,t){switch(t){case`sorting`:return{raid:{...e,skipTurn:`sorting`},text:`Sorting Office! Every parcel needs a stamp. The party loses its next turn.`};case`walk_in`:return{raid:{...e,skipTurn:`walk_in`},text:`Walk-in Freezer! The door slams shut. The party is frozen and skips its next turn.`};case`dead_letter`:{let t=e.parcels??0;if(t<=0)return{raid:e,text:`Dead Letter Office. The party has no parcels left to lose.`};let n=(e.parcelsStolen??0)+1;return{raid:{...e,parcels:t-1,parcelsStolen:n},text:`Dead Letter Office! Your crew marks a parcel undeliverable and keeps it (${n} stolen, ${n*yd.gemsEach} gem${n*yd.gemsEach===1?``:`s`} at the end of the raid).`}}case`grill`:{let t=e.heroes.map(e=>{if(e.hp<=0)return e;let t=Math.max(1,e.hp-Math.max(1,Math.round(e.maxHp*xd.scorchPct/100)));return{...e,hp:t,pending:e.pending.includes(`burn`)?e.pending:[...e.pending,`burn`]}});return{raid:{...e,heroes:t},text:`Grill Station! The party gets seared and keeps smouldering into the next fight.`}}}}var hf=e=>Math.max(0,Math.floor(e.parcelsStolen??0))*yd.gemsEach,gf=e=>e.division!==void 0||e.divisions!==void 0?{division:`hq`,divisions:{}}:{},_f=(e,t=2**53-1)=>typeof e==`number`&&Number.isFinite(e)?Math.min(t,Math.max(0,Math.floor(e))):0,vf=e=>{let t=e;return!!t&&typeof t==`object`&&Number.isInteger(t.n)&&t.n>=1&&Array.isArray(t.tiles)&&t.tiles.length>0&&t.tiles.every(e=>e&&typeof e.kind==`string`)};function yf(e){let t=e;if(e.division!==void 0&&!wd(e.division)){let{division:e,...n}=t;t=n}let n=Ed(t);if(t.divisions!==void 0){let e=t.divisions,r=new Set(t.monsters.map(e=>e.uid)),i=new Set(t.dungeons.flatMap(e=>[...Object.values(e.rooms).flat(),...D.flatMap(t=>e.bosses[t])])),a=new Set(t.dungeons.map(e=>e.director).filter(e=>typeof e==`string`)),o=new Set((t.directors??[]).map(e=>e.id)),s={rank:t.rank,talents:t.talents},c=e=>(Array.isArray(e)?e:[]).filter(e=>typeof e==`string`&&r.has(e)&&!i.has(e)&&(i.add(e),!0)),l={};if(e&&typeof e==`object`&&!Array.isArray(e))for(let t of tl){let r=e[t];t!==n&&Array.isArray(r)&&r.length&&r.every(vf)&&(l[t]=r.map(e=>{let{director:t,...n}=e,r={...n,bosses:{mini:[],mid:[],final:[]},rooms:{},lastClaim:Number.isFinite(e.lastClaim)&&e.lastClaim>=0?e.lastClaim:0};for(let t of D)r.bosses[t]=c(e.bosses?.[t]).slice(0,Ep(r,{kind:`boss`,gate:t},s));return e.tiles.forEach((t,n)=>{t.kind===`minion_room`&&(r.rooms[String(n)]=c(e.rooms?.[String(n)]).slice(0,Ep(r,{kind:`room`,tile:n},s)))}),r.itemDust!==void 0&&!(Number.isFinite(r.itemDust)&&r.itemDust>=0)&&(r.itemDust=0),typeof t==`string`&&o.has(t)&&!a.has(t)&&(a.add(t),r.director=t),r}))}t={...t,divisions:l}}let r=t.raid;if(r&&(r.division!==void 0||r.parcels!==void 0||r.parcelsStolen!==void 0||r.heat!==void 0||r.skipTurn!==void 0)){if(r.division!==void 0&&r.division!==n)return{...t,raid:null};let{skipTurn:e,parcels:i,parcelsStolen:a,heat:o,...s}=r;t={...t,raid:{...s,...i===void 0?{}:{parcels:_f(i,yd.max)},...a===void 0?{}:{parcelsStolen:_f(a,yd.max)},...o===void 0?{}:{heat:_f(o,bd.max)},...e===null||Sd.includes(e)?{skipTurn:e}:{}}}}return t}var bf={unlockDungeon:5,sharePct:2,base:3,power:1.8},xf=e=>{throw Error(e)},Sf=e=>e.division&&e.division!==`hq`?e.divisions?.hq??[]:e.dungeons,Cf=e=>Sf(e).reduce((e,t)=>t.cleared?Math.max(e,t.n):e,0),wf=e=>{let t=Cf(e);return t<bf.unlockDungeon?0:Math.floor((t-bf.base)**bf.power)},Tf=e=>1+bf.sharePct*Math.max(0,e.shares??0)/100;function Ef(e){return Cf(e)<bf.unlockDungeon?`Investors are interested once dungeon ${bf.unlockDungeon} is cleared.`:e.raid?`Finish the raid in progress first.`:e.audit?`Close the open item audit first.`:null}function ep(e,t=0){let n=Ef(e);n&&xf(n);for(let n of e.dungeons)n.manager&&(e=wm(e,n.n,t,dc));let r=(e.buyouts??0)+1,i=`${e.seed.split(`~`)[0]}~b${r}`,a=Em(i,t),o=e.monsters.map(e=>({...e,level:1,xp:0})),s=[...o].sort((e,t)=>ae[uo(t)]-ae[uo(e)]||e.uid.localeCompare(t.uid)).slice(0,3).map(e=>e.uid),c={...a.dungeons[0],bosses:{mini:[],mid:[],final:s}};return{...e,seed:i,gold:0,rank:1,attributes:a.attributes,monsters:o,dungeons:[c],raid:null,lastOutcome:null,tavern:a.tavern,counters:a.counters,shares:(e.shares??0)+wf(e),buyouts:r,...gf(e)}}var tp=[{id:`supply`,name:`Supply Crate`,items:2,currency:`gold`,boost:1,guarantee:null,pity:null},{id:`rare`,name:`Rare Chest`,items:3,currency:`gems`,boost:3,guarantee:`rare`,pity:null},{id:`legendary`,name:`Legendary Chest`,items:4,currency:`gems`,boost:6,guarantee:`epic`,pity:10}],np={rare:40,legendary:120},rp=e=>{throw Error(e)},ip=e=>tp.find(t=>t.id===e)??rp(`Unknown chest.`),ap=e=>e.dungeons.reduce((e,t)=>Math.max(e,t.n),1),op=e=>Math.max(1,Math.round(dt(ap(e),1)/2));function sp(e,t){return t===`supply`?Math.round(400*M.potDungeonGrowth**(ap(e)-1)):(ip(t),np[t])}var cp=e=>m.indexOf(e);function lp(e,t,n=`common`){let r=m.map(e=>cp(e)<cp(n)?0:ve[e]*(e===`common`?1:t)),i=e.nextFloat()*r.reduce((e,t)=>e+t,0);for(let e=0;e<r.length;e++)if(!(r[e]<=0)&&(i-=r[e])<0)return m[e];for(let e=r.length-1;e>=0;e--)if(r[e]>0)return m[e];return n}function up(e,t){let n=e.nextFloat()*t.reduce((e,t)=>e+t.weight,0);for(let e of t)if((n-=e.weight)<0)return e.id;return t[t.length-1].id}function dp(e,t,n={}){let r=ip(t),i=n.free?0:sp(e,t);r.currency===`gold`&&e.gold<i&&rp(`Not enough gold (${i} needed).`),r.currency===`gems`&&(e.gems??0)<i&&rp(`Not enough gems (${i} needed).`);let a=e.chestsOpened??0,o=e.chestPity??0,s=rt(e.seed,`v06-chest:${a}`),c=dd(ap(e)),l=op(e),u=Array.from({length:r.items},()=>({defId:up(s,c),rarity:lp(s,r.boost)})),d=()=>Math.max(...u.map(e=>cp(e.rarity)));r.guarantee&&d()<cp(r.guarantee)&&(u[u.length-1].rarity=lp(s,r.boost,r.guarantee)),r.pity&&o>=r.pity-1&&d()<cp(`legendary`)&&(u[u.length-1].rarity=lp(s,r.boost,`legendary`));let f=r.currency===`gold`?{...e,gold:e.gold-i}:{...e,gems:(e.gems??0)-i},p=[];u.forEach((t,n)=>{p.push(`i:${f.nextUid}`),f=hc(f,t.defId,t.rarity,l,gs(`${e.seed}:chest:${a}:${n}`,t.rarity,l))});let m=r.pity?d()>=cp(`legendary`)?0:o+1:o;f={...f,chestsOpened:a+1,chestPity:m},n.free||(f=ei(f,`chestsOpened`));let h=p.map(e=>f.inventory.find(t=>t.uid===e)).filter(e=>!!e);return{company:f,items:h}}var fp=e=>.5*(1+.1*(Math.max(1,Math.floor(e))-1));function pp(e,t,n,r){if(n<=0)return e;let i=rt(e.seed,`v061-mgr:${t}:${r}`),a=dd(t),o=Math.max(1,Math.round(dt(t,1)/2)),s=e;for(let c=0;c<n;c++){let n=up(i,a),l=lp(i,1);s=hc(s,n,l,o,gs(`${e.seed}:mgr:${t}:${r}:${c}`,l,o))}return s}var B=1.7,V=.11;function mp(e){let t=1-2*V,n=B-2*V,r=4.52,i=(e%r+r)%r;return i<n?{x:V,y:1.5899999999999999-i}:(i-=n)<t?{x:V+i,y:V}:(i-=t)<n?{x:.89,y:V+i}:(i-=n,{x:.89-i,y:1.5899999999999999})}function hp(e,t=0){let n=t>0&&e>=12+2*t?2:0,r=e-n*t,i=1-2*V,a=B-2*V,o=Array.from({length:r},(e,t)=>mp(t/r*4.52)),s=Array.from({length:r},(e,t)=>[(t+1)%r]),c=[];for(let[e,r]of[[0,.68],[1,.34]]){if(e>=n)break;let l=V+r*a,u=e=>o.map((e,t)=>({i:t,p:e})).filter(({i:t,p:n})=>t!==0&&(e===`left`?n.x<.12:n.x>.88)).sort((e,t)=>Math.abs(e.p.y-l)-Math.abs(t.p.y-l))[0].i,d=u(`left`),f=u(`right`),p=o[d].y,m=o[f].y,h=[];for(let n=0;n<t;n++){let r=(n+1)/(t+1);h.push(o.length),o.push({x:V+r*i,y:p+(m-p)*r+Math.sin(r*Math.PI)*(e===0?.07:-.07)}),s.push([])}s[d]=[...s[d],h[0]],h.forEach((e,t)=>{s[e]=[t+1<h.length?h[t+1]:f]}),c.push({fork:d,join:f,nodes:h,y:(p+m)/2})}return{pos:o,links:s,ring:r,chords:c}}function gp(e,t,n,r){let i=[],a=t,o=n,s=r;for(;o>0;){let t=e.links[a]??[(a+1)%e.pos.length],n=t[0];if(t.length>1){if(s===void 0||!t.includes(s))return{path:i,stop:{at:a,options:t,steps:o}};n=s,s=void 0}i.push(n),a=n,--o}return{path:i,stop:null}}function _p(e,t,n=6){let r=new Map,i=[t];for(let t=1;t<=n;t++){i=i.flatMap(t=>e.links[t]??[]);for(let e of i)r.has(e)||r.set(e,t)}return r}var vp=e=>{throw Error(e)};function yp(e,t,n=0){let r=at(t),i=r-24,a=rt(e,`v05-board:${t}`),o=[[`minion_room`,5+Math.ceil(i/4)],[`trap`,3+Math.floor(i/6)],[`vault`,2],[`campfire`,2],[`shrine`,2],[`build`,3],[`card_shrine`,3],[`memo`,2]].flatMap(([e,t])=>Array(t).fill(e));for(;o.length<r-1;)o.push(`corridor`);for(let e=o.length-1;e>0;e--){let t=Math.floor(a.nextFloat()*(e+1));[o[e],o[t]]=[o[t],o[e]]}for(let e=0;e<2;e++)if(o[e]===`campfire`||o[e]===`shrine`){let t=o.findIndex((e,t)=>t>3&&(e===`minion_room`||e===`trap`));t>0&&([o[e],o[t]]=[o[t],o[e]])}let s=[{kind:`start`,level:1},...o.map(e=>({kind:e,level:1,...e===`trap`?{trap:w[Math.floor(a.nextFloat()*w.length)]}:{}}))],c={};return s.forEach((e,t)=>{e.kind===`minion_room`&&(c[String(t)]=[])}),{n:t,theme:ot(t),tiles:s,rooms:c,bosses:{mini:[],mid:[],final:[]},raidsWon:0,raidsLost:0,cleared:!1,manager:null,lastClaim:n,chords:3}}var bp=new Map;function xp(e){let t=`${e.tiles.length}:${e.chords??0}`,n=bp.get(t);return n||(n=hp(e.tiles.length,e.chords??0),bp.set(t,n)),n}var H=(e,t)=>e.dungeons.find(e=>e.n===t)??vp(`Dungeon ${t} is not open yet.`),Sp=e=>function(e){let t=Math.floor((e-1)/2);return[0,1,2].map(e=>Math.min(M.alarmMax[e],M.alarmBase[e]+t*(e+1)))}(e.n),Cp=e=>e.tiles.reduce((e,t)=>e+(t.kind===`minion_room`||t.kind===`trap`?t.level:0),0);function wp(e){return[...Object.values(e.rooms).flat(),...D.flatMap(t=>e.bosses[t])]}var Tp=(e,t)=>{for(let n of e.dungeons){for(let[e,r]of Object.entries(n.rooms))if(r.includes(t))return{n:n.n,post:{kind:`room`,tile:Number(e)}};for(let e of D)if(n.bosses[e].includes(t))return{n:n.n,post:{kind:`boss`,gate:e}}}return null};function Ep(e,t,n){let r=typeof n==`number`?n:n.rank,i=typeof n==`number`?{roomSlots:0,bossSlots:0}:hi(n);if(t.kind===`boss`)return pt(t.gate,r)+i.bossSlots;let a=e.tiles[t.tile];return a&&a.kind===`minion_room`||vp(`That tile is not a minion room.`),mt(a.level)+i.roomSlots}var em=(e,t)=>({...e,rooms:Object.fromEntries(Object.entries(e.rooms).map(([e,n])=>[e,n.filter(e=>!t.includes(e))])),bosses:{mini:e.bosses.mini.filter(e=>!t.includes(e)),mid:e.bosses.mid.filter(e=>!t.includes(e)),final:e.bosses.final.filter(e=>!t.includes(e))}}),tm=(e,t)=>({...e,dungeons:e.dungeons.map(e=>e.n===t.n?t:e)}),nm=(e,t)=>e.raid!==null&&e.raid.dungeon===t,rm=(e,t)=>nm(e,t)&&e.raid.stage===`battle`,im=`Stations are locked during a fight.`;function am(e,t,n,r){let i=H(e,t);(new Set(r).size!==r.length||r.some(t=>!e.monsters.some(e=>e.uid===t)))&&vp(`Unknown or repeated monster.`),r.length>Ep(i,n,e)&&vp(`Only ${Ep(i,n,e)} slot(s) at that post.`);let a=e.raid?[e.raid.dungeon]:[];for(let n of r){let r=Tp(e,n);r&&r.n!==t&&a.includes(r.n)&&vp(`That monster is defending a raid in progress.`)}rm(e,t)&&vp(im);let o={...e,dungeons:e.dungeons.map(e=>em(e,r))};e.divisions&&(o={...o,divisions:Object.fromEntries(Object.entries(e.divisions).map(([e,t])=>[e,t?.map(e=>em(e,r))]))});let s=H(o,t),c=n.kind===`boss`?{...s,bosses:{...s.bosses,[n.gate]:[...r]}}:{...s,rooms:{...s.rooms,[String(n.tile)]:[...r]}},l=cm(n),u=c.temps?.[l]??0,d=Math.max(0,Math.min(u,Ep(c,n,e)-r.length));return o=tm(o,d===u?c:{...c,temps:{...c.temps,[l]:d}})}function om(e,t,n){let r=H(e,t).tiles[n];return(!r||r.kind!==`minion_room`&&r.kind!==`trap`)&&vp(`Only rooms and traps can be upgraded.`),_m(e,t,n)}var sm=(e,t)=>Math.round(vt(t,vm(H(e,t)))*hi(e).buildCostMult),cm=e=>e.kind===`boss`?`boss:${e.gate}`:`room:${e.tile}`,lm=e=>[{kind:`boss`,gate:`final`},{kind:`boss`,gate:`mid`},{kind:`boss`,gate:`mini`},...Object.keys(e.rooms).map(Number).sort((e,t)=>e-t).map(e=>({kind:`room`,tile:e}))],um=(e,t)=>t.kind===`boss`?e.bosses[t.gate]:e.rooms[String(t.tile)]??[],dm=(e,t,n)=>Math.max(0,Math.min(Math.floor(e.temps?.[cm(t)]??0),Ep(e,t,n)-um(e,t).length)),fm=(e,t)=>lm(e).reduce((n,r)=>n+dm(e,r,t),0),pm=(e,t)=>lm(e).reduce((n,r)=>n+Ep(e,r,t)-um(e,r).length-dm(e,r,t),0);function mm(e,t,n=!1){let r=H(e,t);rm(e,t)&&vp(im);let i=lm(r).filter(e=>!n||e.kind===`boss`),a=t=>Ep(r,t,e)-um(r,t).length-dm(r,t,e);i.some(e=>a(e)>0)||vp(`Every desk is already filled.`);let o={...r.temps};for(let t of i){let n=Ep(r,t,e)-um(r,t).length;n>0&&(o[cm(t)]=n)}return tm(e,{...r,temps:o})}function hm(e,t){let n=H(e,t);rm(e,t)&&vp(im);let{temps:r,...i}=n;return tm(e,i)}function gm(e,t,n){let r=H(e,t),i=r.tiles[n];(!i||i.kind!==`minion_room`&&i.kind!==`trap`)&&vp(`Only rooms and traps can be upgraded.`);let a=_m(e,t,n);return e.gold<a&&vp(`Not enough gold (${a} needed).`),ei(tm({...e,gold:e.gold-a},{...r,tiles:r.tiles.map((e,t)=>t===n?{...e,level:e.level+1}:e)}),`upgrades`)}function _m(e,t,n){let r=H(e,t),i=r.tiles[n];if(!i||i.kind!==`minion_room`&&i.kind!==`trap`)return 1/0;let a=_t(i.kind,i.level,t),o=Math.min(50,ba(e,r,`room_cost_pct`));return Math.round(a*(1-o/100)*hi(e).buildCostMult)}var vm=e=>e.tiles.filter(e=>e.kind===`trap`).length;function ym(e,t,n,r){let i=H(e,t),a=i.tiles[n];a&&a.kind===`corridor`||vp(`Traps can only be built on empty corridors.`),w.includes(r)||vp(`Unknown trap.`);let o=sm(e,t);return e.gold<o&&vp(`Not enough gold (${o} needed).`),ei(tm({...e,gold:e.gold-o},{...i,tiles:i.tiles.map((e,t)=>t===n?{kind:`trap`,trap:r,level:1}:e)}),`upgrades`)}function bm(e,t,n){let r=H(e,t);r.cleared||vp(`Clear this dungeon before hiring its manager.`),r.manager&&vp(`This dungeon already has a manager.`);let i=xt(t);return e.gold<i&&vp(`Not enough gold (${i} needed).`),tm({...e,gold:e.gold-i},{...r,manager:{level:1},lastClaim:n,staffAtClaim:wp(r).filter(t=>e.monsters.some(e=>e.uid===t)).length})}var xm=(e,t)=>{let n=e+t,r=Math.floor(n+1e-9);return[r,Math.max(0,n-r)]};function Sm(e,t){let n=H(e,t);n.manager||vp(`Hire a manager for this dungeon first.`);let r=Et(t,n.manager.level);return(!Number.isFinite(r)||e.gold<r)&&vp(`Not enough gold (${r} needed).`),tm({...e,gold:e.gold-r},{...n,manager:{...n.manager,level:n.manager.level+1}})}function Cm(e,t,n){if(!t.manager||!Number.isFinite(n))return{hours:0,gold:0,souls:0,xp:0,gems:0,gemDust:0,items:0,itemDust:0};let r=Math.min(St(e.rank),Math.max(0,(n-t.lastClaim)/36e5)),i=wp(t).filter(t=>e.monsters.some(e=>e.uid===t)).length,a=Math.min(i,t.staffAtClaim??i),o=t.manager.level??1,s=Tt*r,c=hi(e),l=t.incomeDust??{gold:0,souls:0,xp:0},[u,d]=xm(l.gold,Ct(t.n,Cp(t),a,t.tiles.filter(e=>e.kind===`minion_room`||e.kind===`trap`).length,o)*c.supervisorMult*r),[f,p]=xm(l.souls,wt(t.n,o)*r),[m,h]=xm(l.xp,on(t.n)*c.xpMult*r);return{hours:r,gold:u,souls:f,xp:m,dust:{gold:d,souls:p,xp:h},gems:Math.floor((e.gemDust??0)+s+1e-9),gemDust:s,items:Math.floor((t.itemDust??0)+fp(o)*r+1e-9),itemDust:fp(o)*r}}function wm(e,t,n,r){let i=H(e,t),a=Cm(e,i,n),o=(i.itemDust??0)+a.itemDust,s=wp(i).filter(t=>e.monsters.some(e=>e.uid===t)).length,c=(i.claims??0)+1,l=tm(e,{...i,lastClaim:Number.isFinite(n)?Math.max(n,0):i.lastClaim,staffAtClaim:s,claims:c,itemDust:Math.max(0,o-a.items),...a.dust?{incomeDust:a.dust}:{}});if(!a.hours)return tm(e,{...i,lastClaim:Number.isFinite(n)?Math.max(n,0):i.lastClaim,staffAtClaim:s});let u=pp(l,t,a.items,`c${c}`),d=(e.gemDust??0)+a.gemDust,f=Math.floor(d+1e-9);return r({...ei(u,`collects`),gold:u.gold+Math.round(a.gold*Tf(e)),souls:u.souls+a.souls,gems:(e.gems??0)+f,gemDust:Math.max(0,d-f)},wp(i),a.xp)}function Tm(e,t){if(Tp(e,t))return e;let n=e.dungeons[e.dungeons.length-1];if(!n||rm(e,n.n))return e;let r=[{kind:`boss`,gate:`final`},{kind:`boss`,gate:`mid`},{kind:`boss`,gate:`mini`},...Object.keys(n.rooms).map(e=>({kind:`room`,tile:Number(e)})).sort((e,t)=>e.tile-t.tile)];for(let i of r){let r=i.kind===`boss`?n.bosses[i.gate]:n.rooms[String(i.tile)]??[];if(r.length<Ep(n,i,e))return am(e,n.n,i,[...r,t])}return e}function Em(e,t=0){let n=Te.map((t,n)=>({uid:`m:${n+1}`,type:t,level:1,xp:0,gear:{},rarity:`common`,...so(t,`${e}:starter:${n}`)})),r=[`skeleton_clerk`,`goblin_grunt`,`slime_intern`],i=yp(e,1,t);return i.bosses.final=n.map(e=>e.uid),{version:2,seed:e,gold:0,souls:0,rank:1,attributes:{might:0,grit:0,hustle:0,luck:0,sorcery:0},soulLevels:{atk:0,critdmg:0,hp:0,def:0,spd:0,dodge:0,crit:0,goldfind:0,mag:0,res:0},monsters:n,inventory:[],tavern:{candidates:r,refresh:0,offers:r.map((t,n)=>so(t,`${e}:tavern:0:${n}`)),rarities:r.map((t,n)=>po(t,1,`${e}:tavern:0:${n}`))},nextUid:n.length+1,counters:{raids:0,raidsWon:0,raidsLost:0,kills:0,promotions:0,laps:0},dungeons:[i],raid:null,lastOutcome:null,prefs:{autoEquip:!0},bones:0,gems:0,gemDust:0,chestPity:0,chestsOpened:0,seen:[],contractPity:0,mythicPity:0,shares:0,buyouts:0,directors:[],audit:null,auditsRun:0,album:{},albumClaimed:[],daily:null,talents:ci(),stats:Er()}}var eh=[``,`K`,`M`,`B`,`T`];function U(e){if(!Number.isFinite(e))return e>0?`∞`:`0`;let t=e<0?`-`:``,n=Math.abs(e);if(n<1e3)return t+String(Math.floor(n));let r=Math.floor(Math.log10(n)/3),i=n/10**(r*3),a;if(i>=999.95&&(r+=1,i/=1e3),r<eh.length)a=eh[r];else{let e=r-eh.length;a=String.fromCharCode(97+Math.floor(e/26)%26)+String.fromCharCode(97+e%26)}return`${t}${i.toFixed(1)}${a}`}var th={raiseHpPct:30,regrowPct:6,howlPct:20,howlActions:2,screamChance:40,cleanseHealMag:1.6,hoardCapPct:50,counterPct:50,drainPct:50,multiHits:3,multiScale:.5,enemyPctCap:30};function nh({crew:e,enemies:t,seed:n,mods:r,director:i}){let a=rt(n,`v04-battle`),o=e=>e>0&&a.nextFloat()*100<e,s=[...e,...t].map(e=>({...e,stats:{...e.stats},gauge:0,actions:0,shield:0,stunned:0,poison:null,weakened:0,openedCrit:!1,maxHp:Math.max(1,Math.round(e.stats.hp)),hp:Math.max(0,Math.round(e.hp)),burn:null,bleed:null,shock:0,frozen:0,glacier:!1})),c=[],l=r.reviveCharges,u=0,d=0,f=0,p=(e,t,n={})=>c.push({i:c.length,kind:e,text:t,...n,hp:s.map(e=>e.hp)}),m=e=>s.filter(t=>t.side===e&&t.hp>0),h=e=>m(e.side===`crew`?`enemy`:`crew`),g=Math.max(0,r.overtimeFrom??ye.overtimeAt);if(r.shieldStart>0)for(let e of s)e.side===`crew`&&e.hp>0&&(e.shield=Math.round(e.maxHp*r.shieldStart/100));for(let e of s)e.hp>0&&e.career?.shieldStartPct&&(e.shield+=Math.round(e.maxHp*e.career.shieldStartPct/100));for(let e of[`crew`,`enemy`]){let t={};for(let n of s)if(n.side===e&&n.hp>0)for(let[e,r]of Object.entries(n.career?.enemyPct??{}))t[e]=(t[e]??0)+r;for(let[n,r]of Object.entries(t))for(let t of s)t.side!==e&&(t.stats[n]*=1+Math.max(-th.enemyPctCap,r)/100)}for(let e of s)for(let t of e.statuses??[])if(e.hp>0){let n=e.statusPower??1;E(e,e,t,Math.round(e.maxHp*(id[t]?.pctMaxHp??0)/100*n),!0),n>1&&t===`freeze`&&(e.frozen=Math.round(e.frozen*n)),n>1&&t===`shock`&&(e.shock=Math.round(e.shock*n))}let _=!1,v=!1,y=0,b=new Map,x=i?.aura===`freeze_chance`?15:0,ee=e=>i?.aura===`dot_boost`&&e.side===`enemy`?1.5:1;if(i?.aura===`goblin_attack`)for(let e of s)e.side===`crew`&&String(e.kind).includes(`goblin`)&&(e.stats.atk*=1.2,e.stats.mag*=1.2);if(i?.aura===`start_poison`)for(let e of s)e.side===`enemy`&&e.hp>0&&E(e,e,`poison`,Math.round(e.maxHp*id.poison.pctMaxHp/100),!0);function te(e,t){if(!i||e.id!==i.unit)return!1;let n=h(e);switch(i.ability){case`mob_rule`:for(let t of m(e.side))b.has(t)||(t.stats.spd*=1.3),b.set(t,2);return p(`status`,`${e.name} declares Mob Rule! The crew speeds up.`,{actor:e.id,special:`mob_rule`}),!0;case`late_fees`:{let t=0;for(let r of n){let n=Math.max(1,Math.round(r.maxHp*.08));t+=n,w(r,n,e,{special:`late_fees`})}return O(e,e,t,`late_fees`),!0}case`compound_interest`:return T(e,t,1.2*1.2**y,`compound_interest`),y+=1,!0;case`backflow`:{let t=Math.max(1,Math.round(e.stats.atk*.25));for(let r of n)E(e,r,`poison`,r.poison?t*2:t);return!0}case`overtime`:return!_&&(_=!0,p(`status`,`${e.name} calls Overtime early! The crew hits harder for the rest of the fight.`,{actor:e.id,special:`overtime`}),!0);case`bureaucracy`:if(v)return!1;v=!0;for(let t of n)E(e,t,`freeze`,0);return!0}return!1}p(`start`,`${t.length>1?`A party of adventurers`:`An adventurer`} barges in!`),g===0&&p(`status`,`OVERTIME from the first swing! Everyone hits harder and heals less.`,{special:`overtime`});function S(e){let t=h(e);return t.length?t.find(e=>e.taunt)||(e.targetsBack?t[t.length-1]:e.role===`caster`?t.reduce((e,t)=>t.hp<e.hp?t:e):t[0]):void 0}function C(e,t){e.side===`crew`&&l>0?(--l,u+=1,e.hp=Math.max(1,Math.round(e.maxHp*r.reviveHpPct/100)),p(`heal`,`${e.name} refuses to be fired and gets back up!`,{actor:e.id,target:e.id,amount:e.hp,special:`revive`})):(p(`ko`,`${e.name} is knocked out!`,{actor:t.id,target:e.id}),e.side===`enemy`&&(d+=1,t.special===`opening_crit`&&(f+=1)))}function w(e,t,n,i){let a=e.shock>0?Math.round(t*(1+id.shock.damageTakenPct/100)):t,o=pe>=g||_&&n.side===`crew`?Math.round(a*ye.overtimeDamage):a,s=o;if(e.shield>0){let t=Math.min(e.shield,s);e.shield-=t,s-=t}e.hp=Math.max(0,e.hp-s),p(`damage`,`${n.name} hits ${e.name} for ${o}${i.crit?` — CRITICAL!`:``}`,{actor:n.id,target:e.id,amount:o,...i}),e.hp===0?C(e,n):e.side===`enemy`&&n.side===`crew`&&r.executeBelow>0&&e.hp/e.maxHp*100<r.executeBelow&&(e.hp=0,p(`status`,`${e.name} is let go (Layoffs).`,{actor:n.id,target:e.id,special:`execute`}),C(e,n))}function T(e,t,n=1,i,a=!1,s=0){var c;if(e.hp<=0||t.hp<=0)return;if(o(t.stats.dodge)){p(`miss`,`${t.name} dodges!`,{actor:e.id,target:t.id,special:i});return}let l=e.attack===`magic`,u=(l?e.stats.mag:e.stats.atk)*n;e.weakened>0&&(u*=.8),u*=(c=1,e.howl&&(c*=1+th.howlPct/100),e.special===`hoard`&&e.hoardPct&&(c*=1+Math.min(th.hoardCapPct,e.hoardPct)/100),c);let d=(l?t.stats.res:t.stats.def)*(1-Math.min(100,s+(e.career?.ignoreDefPct??0))/100),f=ne(t,l?`magic`:`physical`,Math.max(1,Math.round(u*100/(100+Math.max(0,d))))),m=a||o(e.stats.crit);if(m&&(f=Math.round(f*(1.5+e.stats.critdmg/100))),w(t,f,e,{crit:m,special:i}),e.side===`crew`&&r.lifesteal>0&&e.hp>0&&O(e,e,Math.round(f*r.lifesteal/100),`lifesteal`,!0),t.side===`crew`&&r.thorns>0&&t.hp>0&&e.hp>0){let n=Math.max(1,Math.round(f*r.thorns/100));e.hp=Math.max(0,e.hp-n),p(`damage`,`${e.name} takes ${n} in office-politics blowback.`,{actor:t.id,target:e.id,amount:n,special:`thorns`}),e.hp===0&&C(e,t)}t.special===`stun_attacker`&&t.hp>0&&e.hp>0&&o(25)&&(e.stunned=1,p(`status`,`${t.name} stuns ${e.name}!`,{actor:t.id,target:e.id,special:`stun`})),se(e,t,f)}function ne(e,t,n){let r=e.resist?.[t]??0;return r?Math.max(1,Math.round(n*(1-r/100))):n}function E(e,t,n,r,i=!1,a=!1){if(t.hp<=0)return;let o=(n,i,a=!1)=>{let o=Math.max(1,r),s=t[n];t[n]=a&&s?{ticks:Math.max(s.ticks,i),damage:s.damage+o,from:e.id}:{ticks:i,damage:Math.max(o,s?.damage??0),from:e.id}};n===`burn`&&o(`burn`,id.burn.ticks),n===`poison`&&o(`poison`,id.poison.ticks,a),n===`bleed`&&o(`bleed`,id.bleed.ticks),n===`shock`&&(t.shock=id.shock.ticks),n===`freeze`&&(t.frozen=Math.max(t.frozen,id.freeze.skips)),i?p(`status`,`${t.name} arrives with ${n}.`,{target:t.id,special:n}):p(`status`,`${t.name} is afflicted: ${n}!`,{actor:e.id,target:t.id,special:n})}function re(e,t,n,i,a,s={}){if(t.hp<=0||e.hp<=0)return 0;let c=Math.max(e.stats.atk,e.stats.mag)*n*(e.weakened>0?.8:1)*(r.skillPower??1),l=(i===`physical`?t.stats.def:t.stats.res)*(1-(s.ignoreDefPct??0)/100),u=Math.max(1,Math.round(c*100/(100+Math.max(0,l))));s.ignoreResist||(u=ne(t,i,u));let d=o(e.stats.crit);return d&&(u=Math.round(u*(1.5+e.stats.critdmg/100)),t.bleed&&(t.bleed.damage*=2)),w(t,u,e,{crit:d,special:a}),u}function D(e,t,n){e.career?.skillLevel&&(n+=e.career.skillLevel);let i=ed[t],s=nd(n),c=r.evolveAt?n>=r.evolveAt:td(n),l=Math.max(e.stats.atk,e.stats.mag)*(r.skillPower??1),u=()=>h(e),d=()=>S(e),f=()=>{let e=u();return e[Math.floor(a.nextFloat()*e.length)]};if(u().length)switch(t){case`throwing_stars`:for(let r=0;r<2+(Math.min(n,5)-1);r++){let n=f();if(!n)break;re(e,n,i.scale*(c?1.2:1),i.element,t),c&&E(e,n,`bleed`,Math.round(l*.1))}break;case`fireball`:{let n=d();if(!n)break;if(re(e,n,i.scale*s,i.element,t),E(e,n,`burn`,Math.round(l*.2*s)),c)for(let r of u())r!==n&&re(e,r,i.scale*s*.4,i.element,t);break}case`chain_lightning`:{let r=d();if(!r)break;let a=2+(Math.min(n,5)-1)+(r.poison||r.frozen?1:0),o=u(),l=Math.max(0,o.indexOf(r));for(let n=0;n<a;n++){let r=u();if(!r.length)break;let a=r[(l+n)%r.length];re(e,a,i.scale*s,i.element,t,{ignoreDefPct:c?100:0}),E(e,a,`shock`,0)}break}case`ice_shard`:{if(c&&!e.glacier){e.glacier=!0;for(let t of u())E(e,t,`freeze`,0);p(`status`,`${e.name} unleashes a Glacier!`,{actor:e.id,special:`glacier`})}let r=d();if(!r)break;let a=!!r.burn,l=re(e,r,i.scale*s,i.element,t);a&&r.hp>0&&(r.burn=null,p(`status`,`Shatter! Fire and ice collide on ${r.name}.`,{actor:e.id,target:r.id,special:`shatter`}),w(r,Math.max(1,Math.round(l*.5)),e,{special:`shatter`})),r.hp>0&&o(25+8*(Math.min(n,5)-1)+x)&&E(e,r,`freeze`,0);break}case`poison_cloud`:for(let t of u())E(e,t,`poison`,Math.round(l*i.scale*s),!1,c);break;case`meteor`:for(let n of u())re(e,n,i.scale*s,i.element,t),c&&E(e,n,`freeze`,0);break;case`paper_cut`:for(let n=0;n<4+(c?3:0);n++){let n=f();if(!n)break;re(e,n,i.scale*s,i.element,t),E(e,n,`bleed`,Math.round(l*.08*s))}break;case`arcane_memo`:{let n=d();if(!n)break;re(e,n,i.scale*s,i.element,t,{ignoreDefPct:30,ignoreResist:!0}),c&&n.hp>0&&(n.weakened=3,p(`status`,`${n.name} must read the memo (attack down).`,{actor:e.id,target:n.id,special:`weaken`}))}}}function O(e,t,n,r,i=!1){e.career?.healPct&&(n*=1+e.career.healPct/100);let a=t.hp;t.hp=Math.min(t.maxHp,t.hp+Math.max(0,Math.round(n*(pe>=g?ye.overtimeHeal:1)))),(!i||t.hp>a)&&p(`heal`,`${t.name} recovers ${t.hp-a} HP.`,{actor:e.id,target:t.id,amount:t.hp-a,special:r})}function ie(e,t,n){let r=e[t];if(!r)return!1;let i=Math.round(r.damage*ee(e));return e.hp=Math.max(0,e.hp-i),--r.ticks,p(`damage`,`${e.name} suffers ${i} ${n} damage.`,{actor:r.from,target:e.id,amount:i,special:t}),r.ticks<=0&&(e[t]=null),e.hp===0&&(C(e,s.find(e=>e.id===r.from)??e),!0)}function ae(e){if(e.actions+=1,function(e){let t=b.get(e);t!==void 0&&(t<=1?(b.delete(e),e.stats.spd/=1.3):b.set(e,t-1))}(e),ie(e,`poison`,`poison`)||ie(e,`burn`,`burn`)||ie(e,`bleed`,`bleed`))return;if(e.shock>0&&--e.shock,e.special===`regrow`&&e.hp>0&&O(e,e,e.maxHp*th.regrowPct/100*(e.hp<e.maxHp/2?2:1),`regrow`,!0),e.frozen>0){--e.frozen,p(`status`,`${e.name} is frozen solid and loses a turn.`,{actor:e.id,target:e.id,special:`frozen`});return}if(e.stunned>0){--e.stunned,p(`status`,`${e.name} is stunned and loses a turn.`,{actor:e.id,target:e.id,special:`stunned`});return}if(e.weakened>0&&--e.weakened,de(e))return;let t=e.actions%ye.specialEvery===0,n=S(e);if(n){p(`action`,t?`${e.name} uses a special!`:`${e.name} attacks.`,{actor:e.id,target:n.id,special:t?e.special:void 0});try{t&&te(e,n)||oe(e,n,t)}finally{if(e.side===`crew`&&e.hp>0)for(let t of r.skills??[])e.actions%ed[t.id].every===0&&D(e,t.id,t.level)}if(t&&e.career?.splashPct&&e.hp>0)for(let t of h(e))t!==n&&T(e,t,e.career.splashPct/100,`splash`);e.howl&&--e.howl}}function oe(e,t,n){if(e.special===`opening_crit`&&!e.openedCrit)e.openedCrit=!0,T(e,t,1,`opening_crit`,!0);else if(!(n&&fe(e,t))){if(!n)T(e,t),e.side===`crew`&&o(r.doubleStrike)&&T(e,S(e)??t,1,`double_strike_card`);else switch(e.special){case`double_strike`:T(e,t,1,`double_strike`),T(e,S(e)??t,1,`double_strike`);break;case`shield_self`:e.shield+=Math.round(e.maxHp*.2),p(`shield`,`${e.name} braces behind a shield.`,{actor:e.id,target:e.id,amount:Math.round(e.maxHp*.2),special:`shield_self`}),T(e,t);break;case`aoe_magic`:for(let t of h(e))T(e,t,.6,`aoe_magic`);break;case`heal_ally`:{let n=m(e.side).reduce((e,t)=>t.hp/t.maxHp<e.hp/e.maxHp?t:e);n.hp<n.maxHp?O(e,n,e.stats.mag*2.2,`heal_ally`):T(e,t);break}case`weaken`:T(e,t,1,`weaken`),t.hp>0&&(t.weakened=3,p(`status`,`${t.name} feels less motivated (attack down).`,{actor:e.id,target:t.id,special:`weaken`}));break;case`poison`:T(e,t,1,`poison`),t.hp>0&&(t.poison={ticks:3,damage:Math.max(1,Math.round(e.stats.atk*.25)),from:e.id});break;case`pierce`:T(e,t,1,`pierce`,!1,50);break;case`rage`:T(e,t,1.8,`rage`);break;case`haste_party`:{let t=Math.max(1,m(e.side).filter(e=>e.special===`haste_party`).length);for(let n of m(e.side))n!==e&&(n.gauge+=Math.round(300/t))}p(`status`,`${e.name} plays a power ballad. The party speeds up!`,{actor:e.id,special:`haste_party`});break;case`self_heal`:O(e,e,e.maxHp*.2,`self_heal`),T(e,t);break;default:T(e,t)}}}function se(e,t,n){e.special===`drain`&&e.hp>0&&O(e,e,n*th.drainPct/100,`drain`,!0),e.career?.lifesteal&&e.hp>0&&O(e,e,n*e.career.lifesteal/100,`lifesteal`,!0),t.special===`counter`&&t.hp>0&&e.hp>0&&w(e,Math.max(1,Math.round(n*th.counterPct/100)),t,{special:`counter`}),e.career?.weakenOnHit&&t.hp>0&&e.hp>0&&o(e.career.weakenOnHit)&&(t.weakened=3,p(`status`,`${t.name} is put on a performance plan (attack down).`,{actor:e.id,target:t.id,special:`weaken`}))}let ce=e=>!!(e.poison||e.burn||e.bleed||e.shock>0||e.frozen>0||e.stunned>0||e.weakened>0||e.charmed);function le(e){e.poison=null,e.burn=null,e.bleed=null,e.shock=0,e.frozen=0,e.stunned=0,e.weakened=0,e.charmed=0}let ue=e=>e.reduce((e,t)=>t.hp/t.maxHp<e.hp/e.maxHp?t:e);function de(e){if(e.career?.cleanseOnce&&!e.cleanseUsed){let t=m(e.side).filter(ce);if(t.length){let n=ue(t);e.cleanseUsed=!0,le(n),p(`status`,`${e.name} files the paperwork: ${n.name} is cured.`,{actor:e.id,target:n.id,special:`cleanse`})}}if(!e.charmed)return!1;e.charmed=0;let t=m(e.side).filter(t=>t!==e);if(!t.length)return p(`status`,`${e.name} is charmed and forgets what they were doing.`,{actor:e.id,target:e.id,special:`charmed`}),!0;let n=t[0];return p(`action`,`${e.name} is charmed and turns on ${n.name}!`,{actor:e.id,target:n.id,special:`charmed`}),T(e,n,1,`charmed`),!0}function fe(e,t){switch(e.special){case`charm`:return T(e,t,1,`charm`),t.hp>0&&(t.charmed=1,p(`status`,`${t.name} is charmed!`,{actor:e.id,target:t.id,special:`charm`})),!0;case`raise`:{let t=s.filter(t=>t.side===e.side&&t!==e&&t.hp<=0);if(!e.raiseUsed&&t.length){let n=t[0];return e.raiseUsed=!0,le(n),n.gauge=0,n.hp=Math.max(1,Math.round(n.maxHp*th.raiseHpPct/100)),p(`heal`,`${e.name} raises ${n.name} back onto the payroll!`,{actor:e.id,target:n.id,amount:n.hp,special:`raise`}),!0}let n=ue(m(e.side));return n.hp<n.maxHp&&(O(e,n,e.stats.mag*2.2,`heal_ally`),!0)}case`gaze`:return E(e,h(e).reduce((e,t)=>Math.max(t.stats.atk,t.stats.mag)>Math.max(e.stats.atk,e.stats.mag)?t:e),`freeze`,0),T(e,t,1,`gaze`),!0;case`howl`:for(let t of m(e.side))t.howl=th.howlActions;return p(`status`,`${e.name} howls. The whole crew hits harder!`,{actor:e.id,special:`howl`}),T(e,t,1,`howl`),!0;case`scream`:{let t=0;for(let n of h(e))o(th.screamChance)&&(n.stunned=Math.max(n.stunned,1),t+=1,p(`status`,`${n.name} is stunned by the scream!`,{actor:e.id,target:n.id,special:`scream`}));return t||p(`status`,`${e.name} screams. Nobody flinches.`,{actor:e.id,special:`scream`}),!0}case`cleanse`:{let t=m(e.side),n=t.filter(ce),r=n.length?ue(n):ue(t);return!n.length&&r.hp>=r.maxHp?!1:(n.length&&(le(r),p(`status`,`${e.name} cleanses ${r.name}.`,{actor:e.id,target:r.id,special:`cleanse`})),O(e,r,e.stats.mag*th.cleanseHealMag,`cleanse`),!0)}case`multi`:for(let t=0;t<th.multiHits;t++){let t=h(e);if(!t.length)break;T(e,t[Math.floor(a.nextFloat()*t.length)],th.multiScale,`multi`)}return!0;case`poison`:if(!e.career?.poisonStack)return!1;if(T(e,t,1,`poison`),t.hp>0){let n=Math.max(1,Math.round(e.stats.atk*.25));t.poison={ticks:3,damage:(t.poison?.damage??0)+n,from:e.id}}return!0;default:return!1}}let pe=0;for(;m(`crew`).length&&m(`enemy`).length&&pe<ye.maxActions;){let e=s.filter(e=>e.hp>0),t=e[0],n=1/0;for(let r of e){let e=Math.max(0,1e3-r.gauge)/Math.max(1,r.stats.spd);e<n-1e-9&&(n=e,t=r)}for(let t of e)t.gauge+=n*Math.max(1,t.stats.spd);t.gauge-=1e3,ae(t),(pe+=1)===g&&g>0&&m(`crew`).length&&m(`enemy`).length&&p(`status`,`OVERTIME! Everyone hits harder and heals less.`,{special:`overtime`})}let me=m(`crew`).length>0,he=m(`enemy`).length>0,ge=me&&he,_e=me&&!he?`crew`:`enemy`;return p(`end`,ge?`Overtime! Your exhausted crew clocks out and the adventurers push through.`:_e===`crew`?`Shift saved! The adventurers are out.`:`Your crew has been cleared out.`),{units:s.map(e=>({id:e.id,side:e.side,name:e.name,kind:e.kind,maxHp:e.maxHp,boss:e.boss,slot:e.slot,...e.look?{look:e.look}:{}})),events:c,winner:_e,retreat:ge,actions:pe,crewHp:Object.fromEntries(s.filter(e=>e.side===`crew`).map(e=>[e.id,e.hp])),kills:d,revivesUsed:u,bonusGold:f,finalHp:Object.fromEntries(s.map(e=>[e.id,e.hp]))}}var rh=new Set([`hp`,`atk`,`def`,`mag`,`res`]);function ih(e){let t={atk:0,critdmg:0,hp:0,def:0,spd:0,dodge:0,crit:0,goldfind:0,mag:0,res:0};for(let n of f)for(let[r,i]of Object.entries(be[n]))(A.has(r)||r===`goldfind`)&&(t[r]+=i*e.attributes[n]);for(let[n,r]of Object.entries(e.soulLevels))t[n]+=k[n]*r;return t}function ah(e){let t={atk:1,critdmg:1,hp:1,def:1,spd:1,dodge:1,crit:1,goldfind:1,mag:1,res:1};for(let n of f)for(let[r,i]of Object.entries(be[n]))!A.has(r)&&r!==`goldfind`&&(t[r]*=(1+i/100)**e.attributes[n]);return t}function oh(e,t){let n=Ce[t.type].base,r=(1+ye.monsterLevelGrowth)**(t.level-1),i={};for(let n of h){let r=t.gear[n],a=r?e.inventory.find(e=>e.uid===r):void 0;if(a)for(let[e,t]of Object.entries(ys(a,n)))i[e]=(i[e]??0)+t}let a=ih(e),o=ah(e),s=ye.rankStatMult**(e.rank-1),c={goldfind:i.goldfind??0};for(let e of d)c[e]=A.has(e)?n[e]+(i[e]??0)+a[e]:((e===`spd`?n[e]:n[e]*r)+(i[e]??0))*o[e]*(1+a[e]/100)*(rh.has(e)?s*ye.crewStatMult:1);let l=ae[uo(t)]*Ti(t)*Tf(e);for(let e of rh)c[e]*=l;for(let e of ua(t))if(e.kind===`stat_pct`)for(let t of e.stat===`all`?[...rh]:[e.stat])A.has(t)?c[t]+=e.value:c[t]*=1+e.value/100;t.personality&&Eu(c,N.adventurers.personalities.find(e=>e.id===t.personality)?.statEffect),c.crit=Math.min(xe.crit,c.crit),c.dodge=Math.min(xe.dodge,c.dodge);for(let e of d)c[e]=Math.round(c[e]*10)/10;return c}var sh=new Set([`hp`,`atk`,`def`,`mag`,`res`]);function ch(e,t,n,r,i=1){let a=Object.fromEntries(d.map(e=>[e,0]));for(let e of n)e.type===`stat_pct`&&e.stat&&(a[e.stat]+=e.value);for(let n of t){let t=e.monsters.find(e=>e.uid===n);if(t&&(r[n]===void 0||r[n]>0)){for(let e of ua(t))if(e.kind===`post_stat_pct`)for(let t of e.stat===`all`?[...sh]:[e.stat])a[t]+=e.value}}return t.flatMap((t,n)=>{let o=e.monsters.find(e=>e.uid===t);if(!o)return[];let s=oh(e,o),c={...s};for(let e of d)c[e]=e===`crit`||e===`dodge`||e===`critdmg`?s[e]+a[e]:s[e]*(1+a[e]/100),sh.has(e)&&(c[e]*=i);c.crit=Math.min(100,c.crit),c.dodge=Math.min(60,c.dodge);let l=Ce[o.type],u=Math.round(c.hp),f=r[t]===void 0?u:Math.min(u,r[t]);if(f<=0)return[];let p=ua(o),m=uh(p),h={...l.targetsBack?{targetsBack:!0}:{},...l.special===`hoard`?{hoardPct:lh(e.gold)}:{},...m?{career:m}:{}};return[{id:t,side:`crew`,name:o.name??_r(o.type).name,kind:o.type,slot:n,role:l.role,attack:l.attack,special:l.special,taunt:l.taunt||p.some(e=>e.kind===`taunt`)||void 0,stats:c,hp:f,...o.look?{look:o.look}:{},...h}]}).map((e,t)=>({...e,slot:t}))}var lh=e=>Math.min(50,Math.max(0,Math.floor(e/1e3)));function uh(e){if(!e.length)return;let t={},n=t=>da(e,t);n(`shield_start`)&&(t.shieldStartPct=n(`shield_start`)),n(`ignore_def`)&&(t.ignoreDefPct=n(`ignore_def`)),n(`skill_level`)&&(t.skillLevel=n(`skill_level`)),n(`heal_pct`)&&(t.healPct=n(`heal_pct`)),n(`lifesteal`)&&(t.lifesteal=n(`lifesteal`)),n(`weaken_on_hit`)&&(t.weakenOnHit=n(`weaken_on_hit`)),n(`splash`)&&(t.splashPct=n(`splash`)),e.some(e=>e.kind===`poison_stack`)&&(t.poisonStack=!0),e.some(e=>e.kind===`cleanse_once`)&&(t.cleanseOnce=!0);for(let n of e)if(n.kind===`enemy_stat_pct`)for(let e of n.stats)t.enemyPct={...t.enemyPct,[e]:(t.enemyPct?.[e]??0)+n.value};return Object.keys(t).length?t:void 0}var dh=(e,t,n)=>`temp:${e}:${t}:${n}`,fh=e=>e.startsWith(`temp:`);function ph(e,t,n,r,i,a,o,s=1){let c=function(e){let t=e.monsters.map(e=>e.level).sort((e,t)=>e-t);return t.length?Math.max(1,t[Math.floor((t.length-1)/2)]):1}(e),l=[];for(let u=0;u<i;u++){let i=ht.types[(r+u)%ht.types.length],d=dh(t,n,u),[f]=ch({...e,monsters:[{uid:d,type:i,level:c,xp:0,gear:{}}]},[d],a,{},s*ht.strength);if(!f)continue;let p=Math.round(f.stats.hp),m=o[d]===void 0?p:Math.min(p,o[d]);m<=0||l.push({...f,name:`Temp ${_r(i).name}`,hp:m})}return l}function mh(e,t,n,r){let i=ys(n),a=Ce[e.type].attack===`magic`,o=Math.max(1,a?t.mag:t.atk),s=(i.crit??0)+(i.critdmg??0)+(i.dodge??0);return(i.hp??0)/4+(a?i.mag??0:i.atk??0)+(i.def??0)/2+(i.res??0)/2+(i.spd??0)/2+s*o/20+(i.goldfind??0)*o/(r?25:2500)}function hh(e){let t=e.dungeons.filter(e=>!e.cleared).at(-1)??e.dungeons.at(-1),n=t?[t,...e.dungeons.filter(e=>e!==t).sort((e,t)=>t.n-e.n)]:[],r=new Set,i=[];for(let e of n){let n=Object.keys(e.rooms).map(Number).sort((e,t)=>e-t).flatMap(t=>e.rooms[String(t)]??[]);for(let a of[...e.bosses.final,...e.bosses.mid,...e.bosses.mini,...n])r.has(a)||(r.add(a),i.push({uid:a,frontier:e===t}))}let a=new Map(e.monsters.map(t=>{let n=oh(e,t);return[t.uid,n.hp/4+n.atk+n.mag+n.def+n.res]}));for(let t of[...e.monsters].sort((e,t)=>a.get(t.uid)-a.get(e.uid)))r.has(t.uid)||i.push({uid:t.uid,frontier:!1});return i}function gh(e){if(e.raid)throw Error(`Auto-equip is paused while a raid is in progress.`);let t=new Set(e.monsters.filter(e=>e.keepLoadout).map(e=>e.uid)),n=new Set(e.monsters.filter(e=>t.has(e.uid)).flatMap(e=>Object.values(e.gear)).filter(e=>!!e)),r=new Set,i=new Map,a=new Map(e.inventory.map(e=>[e.uid,e])),o=new Map(e.inventory.map(e=>[e.uid,gr(e.defId).slot]));for(let{uid:s,frontier:c}of hh(e)){let l=e.monsters.find(e=>e.uid===s);if(!l||t.has(s))continue;let u=oh(e,{...l,gear:{}}),d={};for(let t of h){let i,s=0;for(let a of e.inventory){if(r.has(a.uid)||n.has(a.uid)||o.get(a.uid)!==t)continue;let e=mh(l,u,a,c);e>s&&(i=a.uid,s=e)}let f=l.gear[t],p=f?a.get(f):void 0;f&&p&&i!==f&&!r.has(f)&&!n.has(f)&&s<=mh(l,u,p,c)*1.02&&(i=f),i&&(d[t]=i,r.add(i))}i.set(s,d)}let s=[],c=e.monsters.map(e=>{let t=i.get(e.uid);if(!t)return e;for(let n of h)t[n]&&t[n]!==e.gear[n]&&s.push({uid:e.uid,slot:n,from:e.gear[n],to:t[n]});return{...e,gear:t}});return{company:{...e,monsters:c},changes:s}}function _h(e){if(e.raid)return!1;let t=new Set(e.monsters.flatMap(e=>Object.values(e.gear)).filter(e=>!!e)),n=new Set;for(let r of e.inventory)t.has(r.uid)||n.add(gr(r.defId).slot);return n.size?e.monsters.some(e=>!e.keepLoadout&&h.some(t=>!e.gear[t]&&n.has(t))):!1}var vh={basement:{aura:`goblin_attack`,ability:`mob_rule`,auraText:`Goblins +20% attack`,abilityName:`Mob Rule`,abilityText:`All crew +30% speed for 2 actions`,placeholder:`goblin_grunt`},crypt:{aura:`dot_boost`,ability:`late_fees`,auraText:`Burn, poison and bleed +50%`,abilityName:`Late Fees`,abilityText:`Drains 8% max HP from every hero, healing herself`,placeholder:`skeleton_clerk`},vault:{aura:`pot_bonus`,ability:`compound_interest`,auraText:`Raid pot +25%`,abilityName:`Compound Interest`,abilityText:`Hits for 1.2×, compounding +20% per previous use`,placeholder:`mimic_accountant`},sewer:{aura:`start_poison`,ability:`backflow`,auraText:`Heroes start each fight poisoned`,abilityName:`Backflow`,abilityText:`Poisons every hero, ×2 if already poisoned`,placeholder:`slime_intern`},foundry:{aura:`trap_damage`,ability:`overtime`,auraText:`Traps +40% damage`,abilityName:`Overtime`,abilityText:`Crew deal ×1.5 damage for the rest of the fight (Overtime starts early)`,placeholder:`ogre_bouncer`},tower:{aura:`freeze_chance`,ability:`bureaucracy`,auraText:`Freeze chance +15% for all ice effects`,abilityName:`Bureaucracy`,abilityText:`Freezes every hero once per fight`,placeholder:`goblin_shaman`}},yh={potPct:25,trapPct:40,freezePct:15},bh={baseMult:3,levelGrowth:1.12,tenurePct:10,costBase:20,costGrowth:1.18,levelsPerRank:25},xh=`dir:`,Sh=e=>{throw Error(e)},Ch=new Set([`hp`,`atk`,`def`,`mag`,`res`]),wh=e=>typeof e==`string`&&E.includes(e),Th=e=>Su(e).lordName,Eh=e=>e.startsWith(xh),eg=e=>{let t=e.slice(4);return Eh(e)&&wh(t)?t:null},tg=e=>Math.round(bh.costBase*bh.costGrowth**(e-1)),ng=e=>bh.levelsPerRank*e,rg=e=>e.directors??[],ig=(e,t)=>rg(e).find(e=>e.id===t),ag=(e,t)=>e.dungeons.find(e=>e.director===t)?.n??null;function og(e,t){let n=Ce.goblin_grunt.base,r=bh.baseMult*bh.levelGrowth**(t.level-1)*(1+bh.tenurePct/100*t.tenure)*ye.rankStatMult**(e.rank-1),i={...n};for(let e of Object.keys(i))Ch.has(e)&&(i[e]=Math.round(n[e]*r*10)/10);return i}function sg(e,t){return t.director?ig(e,t.director)??null:null}function cg(e,t,n=!1){let r=sg(e,t);if(!r)return;let i=vh[r.id];return{aura:i.aura,ability:i.ability,...n?{unit:xh+r.id}:{}}}function lg(e,t,n){let r=sg(e,t);if(!r)return null;let i=vh[r.id],a=Ce[i.placeholder],o=og(e,r),s=Math.max(1,Math.round(o.hp)),c=n===void 0?s:Math.min(s,n);return c<=0?null:{id:xh+r.id,side:`crew`,name:Th(r.id),kind:i.placeholder,slot:0,role:`bruiser`,attack:`physical`,special:i.ability,taunt:a.taunt,stats:o,hp:c,boss:!0}}var ug=(e,t,n)=>cg(e,t)?.aura===n;function dg(e,t,n,r=!0){let i=ig(e,t),a=r&&n!==void 0?n:0;if(!i)return{company:{...e,directors:[...rg(e),{id:t,level:1,tenure:0,...a>0?{tenureN:a}:{}}]},event:{id:t,joined:!0,tenure:0}};if(n!==void 0&&(!r||!(n>(i.tenureN??0))))return{company:e,event:void 0};let o=i.tenure+1;return{company:{...e,directors:rg(e).map(e=>e.id===t?{...e,tenure:o,...n===void 0?{}:{tenureN:n}}:e)},event:{id:t,joined:!1,tenure:o}}}function fg(e,t){let n=ig(e,t)??Sh(`That Director has not joined the board yet.`),r=ng(e.rank);n.level>=r&&Sh(`At the level cap (${r}). A promotion raises it.`);let i=tg(n.level);return e.souls<i&&Sh(`Not enough souls (${i} needed).`),{...e,souls:e.souls-i,directors:rg(e).map(e=>e.id===t?{...e,level:e.level+1}:e)}}var pg=(e,t)=>t!==null&&!!e.raid&&e.raid.dungeon===t&&e.raid.stage===`battle`;function mg(e,t,n){let r=H(e,t);n!==null&&!ig(e,n)&&Sh(`That Director has not joined the board yet.`);let i=n===null?null:ag(e,n);return(pg(e,t)||pg(e,i))&&Sh(`The Director’s Chair is locked during a fight.`),(r.director??null)===n?e:{...e,dungeons:e.dungeons.map(e=>{if(e.n===t){let{director:t,...r}=e;return n===null?r:{...r,director:n}}if(n!==null&&e.director===n){let{director:t,...n}=e;return n}return e})}}function hg(e){let t=[];for(let n of Array.isArray(e)?e:[]){let e=n;if(!wh(e?.id)||t.some(t=>t.id===e.id))continue;let r=Number.isFinite(e.level)?Math.max(1,Math.floor(e.level)):1,i=Number.isFinite(e.tenure)?Math.max(0,Math.floor(e.tenure)):0,a=Number.isFinite(e.tenureN)&&e.tenureN>0?Math.floor(e.tenureN):void 0;t.push({id:e.id,level:r,tenure:i,...a?{tenureN:a}:{}})}return t}function gg(e,t){let n=new Set;return e.map(e=>{if(e.director===void 0)return e;if(typeof e.director==`string`&&t.some(t=>t.id===e.director)&&!n.has(e.director))return n.add(e.director),e;let{director:r,...i}=e;return i})}var _g=`special`,vg=[...x,_g],yg={gems:30,chest:`rare`},bg={gems:0,chest:`legendary`},xg=e=>e.toLowerCase().normalize(`NFKD`).replace(/[^a-z0-9]+/g,`-`).replace(/^-|-$/g,``),Sg=e=>`story:${e.dungeon}:${xg(e.name)}`,Cg=e=>`champion:${e}`,wg=null;function Tg(){if(wg&&wg.stories===z.parties.story&&wg.champions===N.adventurers.champions)return wg.cards;let e=z.parties.story.map(e=>{let t=e.members[0];return{id:Sg(e),name:e.name,note:`Dungeon ${e.dungeon} · ${e.slot===`champion`?`champion`:`story`} party`,classId:t.classId,look:cd(t.classId,`story:${e.dungeon}:${e.name}:${t.name}`)}}),t=N.adventurers.champions.map(e=>({id:Cg(e.id),name:e.name,note:`Champion`,classId:e.classId,look:cd(e.classId,`champion:${e.name}`)}));return(wg={stories:z.parties.story,champions:N.adventurers.champions,cards:[...e,...t]}).cards}function Eg(e){return{id:e,cards:e===`special`?Tg().map(e=>e.id):[...od[e]??[]]}}var e_=(e,t)=>e.album?.[t]??0;function t_(e,t){let n=Eg(t).cards,r=n.filter(t=>e_(e,t)>0).length;return{owned:r,total:n.length,complete:n.length>0&&r===n.length,claimed:(e.albumClaimed??[]).includes(t)}}var n_=e=>vg.filter(t=>{let n=t_(e,t);return n.complete&&!n.claimed}),r_=e=>Object.values(e.album??{}).reduce((e,t)=>e+Math.max(0,t-1),0),i_=e=>Math.floor(r_(e)/5),a_=e=>{throw Error(e)};function o_(e,t,n=1){return{...e,album:{...e.album,[t]:e_(e,t)+n}}}function s_(e,t){if(!t.length)return e;let n={...e.album},r={...e.stats??Er()},i={...r.heroesDownedByClass};for(let e of t){let t=e.look||e.classId;n[t]=(n[t]??0)+1,i[e.classId]=(i[e.classId]??0)+1}return{...e,album:n,stats:{...r,heroesDowned:r.heroesDowned+t.length,heroesDownedByClass:i}}}function c_(e){if(e.replay)return null;let t=pd(e.dungeon,e.raidNo,it(e.dungeon));if(t)return Sg(t);if(!e.info.champion)return null;let n=N.adventurers.champions,r=n[(e.dungeon-1)%n.length];return r?Cg(r.id):null}function l_(e){let t=i_(e);t<1&&a_(`Shredding needs 5 duplicate copies (${r_(e)} so far).`);let n=t*5,r={...e.album},i=Object.keys(r).filter(e=>r[e]>1).sort((e,t)=>r[t]-r[e]||(e<t?-1:1));for(let e of i){if(n<=0)break;let t=Math.min(n,r[e]-1);r[e]=r[e]-t,n-=t}return{...e,album:r,gems:(e.gems??0)+t}}function u_(e,t){vg.includes(t)||a_(`Unknown page.`);let n=t_(e,t);n.claimed&&a_(`That page reward was already claimed.`),n.complete||a_(`File every card on this page first (${n.owned}/${n.total}).`);let r=t===`special`?bg:yg;return dp({...e,gems:(e.gems??0)+r.gems,albumClaimed:[...e.albumClaimed??[],t]},r.chest,{free:!0}).company}function d_(e){let t={};if(!e||typeof e!=`object`||Array.isArray(e))return t;for(let[n,r]of Object.entries(e))typeof r==`number`&&Number.isFinite(r)&&r>=1&&(t[n]=Math.floor(r));return t}var f_=e=>{throw Error(e)},p_=`skill:`,m_=(e,t)=>({...e,dungeons:e.dungeons.map(e=>e.n===t.n?t:e)}),h_=(e,t)=>{let n=e.raid??f_(`No raid in progress.`);return t&&n.stage!==t&&f_(`The raid is not waiting for that (${n.stage}).`),n},g_=(e,t)=>({...e,log:[...e.log,t].slice(-8)}),__=e=>e.heroes.filter(e=>e.hp>0),v_=(e,t,n)=>{let r=Math.round(n*tn(t.dungeon)*Tf(e));return r<=0?[e,t]:[{...e,bones:(e.bones??0)+r},{...t,bones:(t.bones??0)+r}]},y_=(e,t)=>t[Math.floor(e.nextFloat()*t.length)];function b_(e,t){e.raid&&f_(`A raid is already in progress.`);let n=H(e,t);!wp(n).some(t=>e.monsters.some(e=>e.uid===t))&&!fm(n,e)&&f_(`Nobody is stationed in this dungeon yet. Assign monsters on its Stations screen first.`);let r=it(t),i=n.cleared,a=i?Math.max(1,Math.ceil(r*M.replayDifficulty)):Math.min(r,n.raidsWon+1),o=`${e.seed}:raid:${e.counters.raids}`,s=Ed(e),{info:c,heroes:l,pot:u}=s===`hq`?hd(i?o:`${e.seed}:d${t}`,t,a,r,i):function(e,t,n,r,i,a,o){return hd(a?o:`${e.seed}:${t}:d${n}`,lf(t,n),r,i,!0)}(e,s,t,a,r,i,o),d=ug(e,n,`pot_bonus`)?Math.round(u*(1+yh.potPct/100)):u,f={seed:o,dungeon:t,raidNo:a,replay:i,info:c,heroes:l,pos:0,turn:0,laps:0,gatesDone:0,netted:!1,stage:`roll`,battle:null,context:null,offer:null,build:null,memo:null,cardIds:[],cards:[],skills:hi(e).startSkill?{[y_(rt(o,`v07-start-skill`),T)]:1}:{},monsterHp:{},fought:[],revivesLeft:0,pot:d,sack:0,buffs:{attack:0,defence:0,speed:0,luck:0},fortify:{},log:[{turn:0,roll:null,tile:0,kind:`start`,text:c.intro}],paid:0,...function(e,t,n){return e===`postal`?{division:e,parcels:uf(t,n),parcelsStolen:0}:e===`kitchen`?{division:e,heat:0}:{}}(s,t,i)};return{...e,raid:f,lastOutcome:null,counters:{...e.counters,raids:e.counters.raids+1}}}var x_=e=>1+Math.floor(rt(e.seed,`v05-roll:${e.turn+1}`).nextFloat()*6);function S_(e){let t=M.lapPower*e.laps;return e.heroes.flatMap((n,r)=>{if(n.hp<=0)return[];let i=j[n.classId],a={...n.stats};return a.atk*=1+t+e.buffs.attack/100,a.mag*=1+t+e.buffs.attack/100,a.def*=1+t+e.buffs.defence/100,a.res*=1+t+e.buffs.defence/100,a.spd*=1+e.buffs.speed/100,a.crit+=e.buffs.luck/2,a.dodge=Math.min(60,a.dodge+e.buffs.luck/2),a.hp=n.maxHp,[{id:n.id,side:`enemy`,name:n.name,kind:n.classId,slot:r,role:i.role,attack:i.attack,special:i.special,taunt:i.taunt,targetsBack:i.targetsBack,stats:a,hp:n.hp,boss:e.info.champion&&r===0,personality:n.personality,statuses:n.pending,resist:gd(n.classId),look:n.look}]}).map((e,t)=>({...e,slot:t}))}function C_(e){let t=t=>e.cards.filter(e=>e.type===t).reduce((e,t)=>e+t.value,0),n=e.cards.filter(e=>e.type===`revive_once`).reduce((e,t)=>Math.max(e,t.value),0);return{lifesteal:t(`lifesteal`),thorns:t(`thorns`),doubleStrike:t(`double_strike_chance`),shieldStart:t(`shield_start`),executeBelow:e.cards.filter(e=>e.type===`execute_below`).reduce((e,t)=>Math.max(e,t.value),0),reviveCharges:e.revivesLeft,reviveHpPct:n||ye.reviveHpPct,skills:Object.entries(e.skills).map(([e,t])=>({id:e,level:t}))}}function w_(e,t,n){let r=H(e,t.dungeon),i=n.kind===`room`?r.tiles[n.tile]:void 0,a=hi(e),o=n.kind===`boss`?1+(t.fortify[n.gate]??0)/100:1+(M.roomLevelBonusPct+a.roomLevelBonusPct)*((i?.level??1)-1)/100,s=ch(e,function(e,t){return t.kind===`boss`?e.bosses[t.gate]:e.rooms[String(t.tile)]??[]}(r,n),t.cards,t.monsterHp,o),c=n.kind===`boss`?{kind:`boss`,gate:n.gate}:{kind:`room`,tile:n.tile},l=lm(r).findIndex(e=>cm(e)===cm(c)),u=ph(e,r.n,cm(c),Math.max(0,l),dm(r,c,e),t.cards,t.monsterHp,o),d=n.kind===`boss`&&n.gate===`final`&&r.director?lg(e,r,t.monsterHp[xh+r.director]):null,f=[...d?[d]:[],...s,...u].map((e,t)=>({...e,slot:t}));if(!f.length)return null;let p=a.trapStatusPower>1?S_(t).map(e=>({...e,statusPower:a.trapStatusPower})):S_(t),m={...a.skillDamageMult===1?{}:{skillPower:a.skillDamageMult},...a.evolveAt===5?{}:{evolveAt:a.evolveAt}},h=nh({crew:f,enemies:p,seed:`${t.seed}:b:${t.turn}:${t.gatesDone}`,mods:{...C_(t),...m,...ff(t)},director:cg(e,r,!!d)});return{...t,stage:`battle`,battle:h,context:n}}function T_(e){let t=h_(e,`battle`),n=t.battle??f_(`No battle to resolve.`),r=t.heroes.filter(e=>e.hp>0&&(n.finalHp[e.id]??e.hp)<=0),i=t.heroes.map(e=>n.finalHp[e.id]===void 0?e:{...e,hp:n.finalHp[e.id],pending:[],...n.finalHp[e.id]<=0?{gear:[]}:{}}),a={...t.monsterHp},o=n.units.filter(e=>e.side===`crew`).map(e=>e.id);for(let e of o)a[e]=n.finalHp[e]??0;let s=t.cards.filter(e=>e.type===`heal_after_wave`).reduce((e,t)=>e+t.value,0);if(s>0)for(let e of n.units.filter(e=>e.side===`crew`))(a[e.id]??0)>0&&(a[e.id]=Math.min(e.maxHp,Math.round(a[e.id]+e.maxHp*s/100)));let c=o.flatMap(t=>{let n=e.monsters.find(e=>e.uid===t);return n?ua(n):[]}),l=da(c,`heal_post`);if(l>0)for(let e of n.units.filter(e=>e.side===`crew`))(a[e.id]??0)>0&&(a[e.id]=Math.min(e.maxHp,Math.round(a[e.id]+e.maxHp*l/100)));let u=da(c,`bones_per_fight`),d=[...new Set([...t.fought,...o])],f={...t,heroes:i,monsterHp:a,fought:d,dropped:[...t.dropped??[],...r.flatMap(e=>e.gear)],battle:null,revivesLeft:Math.max(0,t.revivesLeft-n.revivesUsed),stage:`roll`},p=n.kills,m=s_({...e,counters:{...e.counters,kills:e.counters.kills+p}},r);if([m,f]=v_(m,f,nn.battle+nn.heroDowned*r.length+u),!__(f).length)return f1({...m,raid:f},!0);let h=t.context;return f={...f,context:null},h.kind===`boss`?h.gate===`final`?f1({...m,raid:f},!1):(f=g_({...f,gatesDone:f.gatesDone+1},{turn:t.turn,roll:null,tile:t.pos,kind:`boss`,gate:h.gate,text:h.gate===`mid`?t.info.midLine:`The party fights its way past the boss.`}),{...m,raid:{...f,stage:`pick`,offer:r1(f)}}):{...m,raid:f}}function E_(e){let t=h_(e,`roll`),n=H(e,t.dungeon),r=t.turn+1,i=df({...t,turn:r}),a=function(e,t,n){let r=Sp(e);return t<3&&n>=r[t]?[`mini`,`mid`,`final`][t]:null}(n,i.gatesDone,r);if(a){let t=w_(e,i,{kind:`boss`,gate:a}),n=z.board.bosses[a];return t?{...e,raid:g_(t,{turn:r,roll:null,tile:i.pos,kind:`boss`,gate:a,text:`The boss alarm rings! The party is pulled into ${n}.`})}:a===`final`?f1({...e,raid:g_(i,{turn:r,roll:null,tile:i.pos,kind:`boss`,gate:a,text:`${n} is empty. The heroes walk right in.`})},!1):{...e,raid:g_({...i,gatesDone:i.gatesDone+1},{turn:r,roll:null,tile:i.pos,kind:`boss`,gate:a,text:`${n} is unstaffed. The party strolls past.`})}}if(i.netted)return{...e,raid:g_({...i,netted:!1},{turn:r,roll:null,tile:i.pos,kind:`net`,text:`The party is still untangling itself from the net.`})};if(i.skipTurn)return{...e,raid:g_({...i,skipTurn:null},{turn:r,roll:null,tile:i.pos,kind:i.skipTurn,text:pf[i.skipTurn]})};let o=x_(t);return e1(e,i,o,o)}function e1(e,t,n,r,i){let a=H(e,t.dungeon),o=gp(xp(a),t.pos,r,i),s={...t,moves:(t.moves??0)+1},c=e;[c,s]=v_(c,s,o.path.length);let l=``,u=0;return o.path.includes(0)&&(u=Math.round(ut(s.dungeon)*(1+u1(e,a)/100)),c={...c,gold:c.gold+u,counters:{...c.counters,laps:c.counters.laps+1}},s={...s,laps:s.laps+1,paid:s.paid+u},l=`${y_(rt(s.seed,`lap:${s.turn}`),z.heroEvents.lap)} (+${u} ticket gold) `),s={...s,pos:o.path.at(-1)??s.pos},o.stop?{...c,raid:g_({...s,stage:`fork`,fork:{...o.stop,die:n}},{turn:s.turn,roll:n,tile:s.pos,kind:`fork`,text:`${l}The corridor forks. Which way do you herd them?`,path:o.path,move:s.moves,lap:!!l,gold:u||void 0})}:t1(c,{...s,fork:null},n,l,u,o.path)}function t1(e,t,n,r,i,a=[]){let o=H(e,t.dungeon),s=o.tiles[t.pos],c=rt(t.seed,`v05-land:${t.turn}`),l=(e,o={})=>({turn:t.turn,roll:n,tile:t.pos,kind:s.kind,text:r+e,lap:!!r,gold:i||void 0,path:a,move:t.moves,...o}),u=t;if(Td(s.kind)){let t=mf(u,s.kind);return{...e,raid:g_(t.raid,l(t.text))}}switch(s.kind){case`minion_room`:{let t=w_(e,u,{kind:`room`,tile:u.pos});return t?{...e,raid:g_(t,l(`Your minions spring out of the room!`))}:{...e,raid:g_(u,l(`An empty minion room. Nobody was on shift.`))}}case`trap`:{let n=s.trap??`spikes`,r=bt(n,s.level)*hi(e).trapDamageMult*(ug(e,o,`trap_damage`)?1+yh.trapPct/100:1)*(1+xa(e,o)/100),i=yt[n].status,a=50+3*s.level+(ug(e,o,`freeze_chance`)?yh.freezePct:0);u={...u,heroes:u.heroes.map(e=>{if(e.hp<=0)return e;let t=Math.max(0,e.hp-Math.max(1,Math.round(e.maxHp*r/100))),n=i&&(i!==`freeze`||c.nextFloat()*100<a);return{...e,hp:t,pending:n&&!e.pending.includes(i)?[...e.pending,i]:e.pending}}),netted:n===`net`||u.netted};let d=t.heroes.filter((e,t)=>e.hp>0&&u.heroes[t].hp<=0);d.length&&(u={...u,heroes:u.heroes.map(e=>d.some(t=>t.id===e.id)?{...e,gear:[]}:e),dropped:[...u.dropped??[],...d.flatMap(e=>e.gear)]});let f=`${Tu(n).name} (lv ${s.level})! ${Tu(n).description}`,p=s_(__(t).length?ei(e,`trapHits`):e,d);return __(t).length&&([p,u]=v_(p,u,nn.trapHit+nn.heroDowned*d.length)),__(u).length?{...p,raid:g_(u,l(f))}:f1({...p,raid:g_(u,l(f))},!0)}case`vault`:{let t=Math.round(u.pot*M.vaultGrabPct/100*(1-Math.min(90,ba(e,o,`vault_guard`))/100));return u={...u,pot:u.pot-t,sack:u.sack+t,heroes:n1(u.heroes,M.vaultHealPct,!1)},{...e,raid:g_(u,l(`${y_(c,z.heroEvents.vault)} They stuff ${t} gold into their loot sack.`))}}case`campfire`:return u={...u,heroes:n1(u.heroes,M.campfireHealPct,!0)},{...e,raid:g_(u,l(y_(c,z.heroEvents.campfire)))};case`shrine`:{let t=y_(c,z.heroEvents.shrines);return u={...u,buffs:{...u.buffs,[t.id]:u.buffs[t.id]+M.shrineBuffPct}},{...e,raid:g_(u,l(`${t.name}: ${t.line}`))}}case`build`:{let t=s1(o,u,hi(e).buildOptions);return t.length?{...e,raid:g_({...u,stage:`build`,build:t},l(`Build site! Pick an upgrade for your dungeon.`))}:{...e,raid:g_(u,l(`The build site is already fully kitted out.`))}}case`card_shrine`:return{...e,raid:g_({...u,stage:`pick`,offer:r1(u,hi(e).shrineCards)},l(`Card shrine! Your monsters learn a new trick.`))};case`memo`:{let t=y_(c,z.memos);return{...e,raid:g_({...u,stage:`memo`,memo:t.id},l(`Memo: ${t.title}`))}}case`start`:return{...e,raid:g_(u,l(`The party lands on the ticket booth and pays full price.`))};default:return{...e,raid:g_(u,l(`An empty corridor. The party walks on, nervously.`))}}}function n1(e,t,n){let r=!n;return e.map(e=>e.hp>0?{...e,hp:Math.min(e.maxHp,e.hp+Math.round(e.maxHp*t/100))}:r?e:(r=!0,{...e,hp:Math.round(e.maxHp*M.campfireRevivePct/100)}))}function r1(e,t=3){let n=rt(e.seed,`v05-offer:${e.turn}:${e.gatesDone}`),r=[];for(let i=0;r.length<t&&i<200;i++){if(n.nextFloat()<.55){let t=T.filter(t=>(e.skills[t]??0)<5&&!r.includes(p_+t));if(t.length){r.push(p_+y_(n,t));continue}}let t=n.nextFloat()*100,i=t<5?`epic`:t<30?`rare`:`common`,a=N.cards.filter(e=>e.rarity===i&&!r.includes(e.id)),o=a.length?a:N.cards.filter(e=>!r.includes(e.id));o.length&&r.push(y_(n,o).id)}return r}var i1=e=>e.startsWith(p_),a1=e=>e.slice(6);function o1(e,t){let n=h_(e,`pick`);if(n.offer?.includes(t)||f_(`That card is not on offer.`),i1(t)){let r=a1(t);return T.includes(r)||f_(`Unknown skill.`),{...e,raid:{...n,stage:`roll`,offer:null,skills:{...n.skills,[r]:Math.min(5,(n.skills[r]??0)+1)}}}}let r=N.cards.find(e=>e.id===t)??f_(`Unknown card.`);return{...e,raid:{...n,stage:`roll`,offer:null,cardIds:[...n.cardIds,t],cards:[...n.cards,r.effect],revivesLeft:n.revivesLeft+ +(r.effect.type===`revive_once`)}}}function s1(e,t,n=3){let r=rt(t.seed,`v05-build:${t.turn}`),i=e.tiles.map((e,t)=>e.kind===`corridor`?t:-1).filter(e=>e>=0),a=e.tiles.map((e,t)=>e.kind===`minion_room`?t:-1).filter(e=>e>=0),o=e.tiles.map((e,t)=>e.kind===`trap`?t:-1).filter(e=>e>=0),s=[];i.length&&s.push({kind:`add_trap`,tile:y_(r,i),trap:y_(r,w)}),a.length&&s.push({kind:`upgrade`,tile:y_(r,a)}),o.length&&s.push({kind:`upgrade`,tile:y_(r,o)});let c=[`mini`,`mid`,`final`][t.gatesDone];if(c&&s.length<n&&s.push({kind:`fortify`,gate:c}),s.length<n&&a.length>1&&s.push({kind:`upgrade`,tile:y_(r,a.filter(e=>!s.some(t=>t.kind===`upgrade`&&t.tile===e)))??a[0]}),n>3&&s.length<n){let e=i.filter(e=>!s.some(t=>t.kind===`add_trap`&&t.tile===e));e.length&&s.push({kind:`add_trap`,tile:y_(r,e),trap:y_(r,w)})}return s.slice(0,n)}function c1(e,t){let n=h_(e,`build`),r=n.build?.[t]??f_(`No such build option.`),i=H(e,n.dungeon),a={...n,stage:`roll`,build:null};if(r.kind===`fortify`)return{...e,raid:{...a,fortify:{...n.fortify,[r.gate]:(n.fortify[r.gate]??0)+M.fortifyPct}}};let o=i.tiles.map((e,t)=>t===r.tile?r.kind===`add_trap`?e.kind===`corridor`?{kind:`trap`,trap:r.trap,level:1}:e:e.kind===`minion_room`||e.kind===`trap`?{...e,level:e.level+1}:e:e);return{...ei(m_(e,{...i,tiles:o}),`upgrades`),raid:a}}function l1(e,t){let n=h_(e,`memo`),r=z.memos.find(e=>e.id===n.memo)??z.memos[0],i=r.choices[t]??f_(`No such choice.`),a=i.value,o={...n,stage:`roll`,memo:null},s=e;switch(i.effect){case`gold_gain`:{let t=Math.round(n.pot*a/100*(1+ba(e,H(e,n.dungeon),`memo_pct`)/100));s={...s,gold:s.gold+t},o={...o,paid:o.paid+t};break}case`gold_loss`:s={...s,gold:Math.max(0,s.gold-Math.round(n.pot*a/100))};break;case`party_heal`:o={...o,heroes:n1(o.heroes,a,!1)};break;case`party_damage`:o={...o,heroes:o.heroes.map(e=>e.hp>0?{...e,hp:Math.max(1,e.hp-Math.round(e.maxHp*a/100))}:e)};break;case`party_buff`:o={...o,buffs:{...o.buffs,attack:o.buffs.attack+a}};break;case`monster_heal`:{let t={};for(let[n,r]of Object.entries(o.monsterHp)){let i=e.monsters.find(e=>e.uid===n);t[n]=r>0&&i?Math.max(r,Math.min(Math.round(oh(e,i).hp),Math.round(r+oh(e,i).hp*a/100))):r}o={...o,monsterHp:t};break}case`trap_upgrade`:{let e=H(s,n.dungeon),t=Math.min(3,a),r=e.tiles.map(e=>e.kind===`trap`&&t-->0?{...e,level:e.level+1}:e);s=m_(s,{...e,tiles:r});break}case`card_draw`:o={...o,stage:`pick`,offer:r1({...o,turn:o.turn+1e3})};break;case`soul_gain`:s={...s,souls:s.souls+a}}return{...s,raid:g_(o,{turn:n.turn,roll:null,tile:n.pos,kind:`memo`,text:`${r.title}: ${i.label}.`})}}function u1(e,t){let n=new Set([...Object.values(t.rooms).flat(),...t.bosses.mini,...t.bosses.mid,...t.bosses.final]),r=ih(e).goldfind+e.monsters.filter(e=>n.has(e.uid)).reduce((t,n)=>t+oh(e,n).goldfind,0),i=hi(e).goldMult;return i===1?r:((1+r/100)*i-1)*100}var d1=(e,t)=>({common:1,uncommon:1.5,rare:2.2,epic:3.2,legendary:4.6,mythic:6.6,absurd:9.5})[e]*(1+.05*(t-1));function f1(e,t,n=!1){let r=h_(e),i=H(e,r.dungeon),a=r.dungeon,o=e=>r.cards.filter(t=>t.type===e).reduce((e,t)=>e+t.value,0),s=hi(e),c=Math.round(M.xpPerRaid*M.xpDungeonGrowth**(a-1)*(t?1:M.xpLossMult)*(r.info.champion?2:1)*s.xpMult*(1+ba(e,i,`xp_pct`)/100)),l=r.fought.filter(t=>e.monsters.some(e=>e.uid===t)),u=dc(e,l,c),d=0,f=0,p=0,h=null,g=[],_=t?r.heroes.length:r.heroes.filter(e=>e.hp<=0).length,v=new Set,y=!n||r.fought.length>0||r.gatesDone>0,b=t||!y?[]:r.heroes.filter(e=>e.hp>0&&e.gear.length).map(e=>e.gear[0]),x=Math.min(60,ba(e,i,`loot_upgrade`)),ee=rt(r.seed,`v07-loot-upgrade`);for(let e of[...r.dropped??[],...t?r.heroes.flatMap(e=>e.gear):b]){let t=x>0&&m.indexOf(e.rarity)<m.indexOf(`mythic`)&&ee.nextFloat()*100<x?{...e,rarity:m[m.indexOf(e.rarity)+1]}:e;g.push(t),v.add(`i:${u.nextUid}`),u=hc(u,t.defId,t.rarity,t.level,t.affix?{...t.affix}:void 0)}if(f=Math.round(_*M.soulsPerHero*M.soulsDungeonGrowth**(a-1)*(t&&r.info.champion?3:1)*(1+o(`souls_pct`)/100)),t&&(f=Math.max(1,f)),u={...u,souls:u.souls+f},t){let t=r.heroes.reduce((e,t)=>e+t.gold,0);d=Math.round((r.pot+r.sack*(1+M.vaultInterestPct/100)+t)*(1+u1(e,i)/100)*(1+o(`gold_pct`)/100)*(1+ba(e,i,`gold_pct`)/100)*Tf(e)),u={...u,gold:u.gold+d}}else{let t=r.heroes.filter(e=>e.hp<=0).length;d=n?0:Math.round(r.pot*M.consolationPct/100*t*Tf(e)),u={...u,gold:u.gold+d}}let te=lm(i).flatMap(t=>Array.from({length:dm(i,t,e)},(e,n)=>dh(a,cm(t),n))),S=new Set([...r.fought.filter(fh),...te]).size,C=Math.min(d,S*gt(a));if(C>0&&(d-=C,u={...u,gold:u.gold-C}),!t&&!n){p=Math.floor(Math.min(Math.floor(u.gold*M.theftPct/100),r.pot*M.theftCapPots)*s.theftMult);let e=new Set(u.monsters.flatMap(e=>Object.values(e.gear))),t=s.noItemTheft?void 0:u.inventory.filter(t=>!t.locked&&!e.has(t.uid)&&!v.has(t.uid)&&u.audit?.item!==t.uid).sort((e,t)=>d1(t.rarity,t.level)-d1(e.rarity,e.level))[0];t&&(h={defId:t.defId,rarity:t.rarity,level:t.level,...t.affix?{affix:t.affix}:{}}),u={...u,gold:u.gold-p,inventory:t?u.inventory.filter(e=>e.uid!==t.uid):u.inventory}}let w=it(a),T=i.raidsWon+ +!!t,ne=t&&!i.cleared&&T>=w;u=m_(u,{...i,raidsWon:T,raidsLost:i.raidsLost+ +!t,cleared:i.cleared||ne});let E=hf(r),re=(ne&&!r.division?an(a):0)+(t&&r.info.champion?rn.champion:0)+E,D;re&&(u={...u,gems:(u.gems??0)+re}),ne&&({company:u,event:D}=dg(u,i.theme,i.n,Ed(e)===`hq`));let O=t&&!r.division?c_(r):null;O&&(u=o_(u,O)),t&&(u=ei(u,`raidsWon`));let ie=null;ne&&!u.dungeons.some(e=>e.n===a+1)&&(u={...u,dungeons:[...u.dungeons,r.division?of(u.seed,r.division,a+1,i.lastClaim):yp(u.seed,a+1,i.lastClaim)]},ie=a+1);let ae={dungeon:a,raidNo:r.raidNo,won:t,abandoned:n,partyName:r.info.name,line:t?r.info.heroesLose:r.info.heroesWin,gold:d,souls:f,xp:l.length?c:0,items:g,stolenGold:p,stolenItem:h,cleared:ne,newDungeon:ie,bones:r.bones??0,gems:re,...D?{director:D}:{},...E?{parcelGems:E}:{},...S?{temps:S,salary:C}:{}},oe={...u,raid:null,lastOutcome:ae,counters:{...u.counters,raidsWon:u.counters.raidsWon+ +!!t,raidsLost:u.counters.raidsLost+ +!t},tavern:sc(u)};if(!oe.prefs?.autoEquip)return oe;let se=gh(oe);return{...se.company,lastOutcome:{...ae,issued:se.changes.length}}}var p1=e=>(e.raid?.stage===`battle`&&f_(`You cannot leave in the middle of a fight.`),f1(e,!1,!0)),m1=e=>({...e,lastOutcome:null}),W={crewMax:4,healPct:30,seniorEvery:10,floorMastery:1,seniorMastery:3,floorGrowth:.15,levelPar:20,seniorMult:1.5,baseDungeon:1,feeBase:20,seniorBonesBase:100},h1=e=>{throw Error(e)},g1={lifesteal:0,thorns:0,doubleStrike:0,shieldStart:0,executeBelow:0,reviveCharges:0,reviveHpPct:ye.reviveHpPct},_1=[`hp`,`atk`,`def`,`mag`,`res`],v1=e=>e>0&&e%W.seniorEvery===0,y1=e=>Math.round(W.feeBase*_e[e.rarity]*(1+(e.mastery??0)/10)),b1=(e,t)=>Math.round(W.seniorBonesBase*_e[e]*t/W.seniorEvery),x1=e=>v1(e)?W.seniorMastery:W.floorMastery,S1=(e,t)=>ge[e.rarity]*(1+W.floorGrowth*t)*vs(e)/W.levelPar*(v1(t)?W.seniorMult:1),C1=e=>(e.auditDepth??0)>0?`Audited to floor ${e.auditDepth}`:null,w1=(e,t)=>{let n=e.monsters.find(e=>e.uid===t);if(!n)return 0;let r=oh(e,n);return r.hp/4+Math.max(r.atk,r.mag)+r.def+r.res};function T1(e,t){let n=e.monsters.find(e=>Object.values(e.gear).includes(t)),r=e.monsters.filter(t=>t.uid!==n?.uid&&!Tp(e,t.uid)).map(e=>e.uid).sort((t,n)=>w1(e,n)-w1(e,t));return[...n?[n.uid]:[],...r].slice(0,W.crewMax)}function E1(e,t,n){let r=W.baseDungeon,{heroes:i}=hd(`${e}:f${n}`,r,1,it(r),!0),a=S1(t,n),o=v1(n);return i.map((e,t)=>{let n=j[e.classId],r={...e.stats};for(let e of _1)r[e]=Math.round(r[e]*a*10)/10;let i=e.name.split(` `).at(-1)??e.name;return{id:`a:${t}`,side:`enemy`,name:`${o&&t===0?`Senior Auditor`:`Auditor`} ${i}`,kind:e.classId,slot:t,role:n.role,attack:n.attack,special:n.special,taunt:n.taunt,targetsBack:n.targetsBack,stats:r,hp:Math.max(1,Math.round(r.hp)),boss:o&&t===0,personality:e.personality,resist:gd(e.classId),look:e.look}})}var e0=(e,t)=>{let n=e.audit??h1(`No audit in progress.`);return t&&n.stage!==t&&h1(t===`ready`&&n.stage===`battle`?`Finish the fight first.`:`The audit is not waiting for that.`),n},t0=(e,t)=>e.inventory.find(e=>e.uid===t);function n0(e,t,n){e.audit&&e.audit.stage!==`done`&&h1(`An audit is already in progress. Cash out first.`),e.raid&&h1(`Audits can’t start while a raid is in progress.`);let r=t0(e,t)??h1(`No such item.`);n.length||h1(`Pick at least one monster for the audit crew.`),n.length>W.crewMax&&h1(`An audit crew is at most ${W.crewMax} monsters.`),(new Set(n).size!==n.length||n.some(t=>!e.monsters.some(e=>e.uid===t)))&&h1(`Unknown or repeated monster.`);let i=y1(r);(e.bones??0)<i&&h1(`Not enough bones (${i} needed).`);let a={item:t,crew:[...n],floor:1,seed:`${e.seed}:audit:${e.auditsRun??0}:${t}`,hp:{},stage:`ready`,battle:null,gained:{mastery:0,bones:0,floors:0},result:null,last:null};return{...e,bones:(e.bones??0)-i,audit:a,auditsRun:(e.auditsRun??0)+1}}function r0(e){let t=e0(e,`ready`);e.raid&&h1(`Audits pause while a raid is in progress.`);let n=t0(e,t.item)??h1(`The audited item is no longer in the stockroom.`),r=ch(e,t.crew,[],t.hp);r.length||h1(`The whole audit crew is down.`);let i=nh({crew:r,enemies:E1(t.seed,n,t.floor),seed:`${t.seed}:b:${t.floor}`,mods:g1});return{...e,audit:{...t,stage:`battle`,battle:i}}}function i0(e){let t=e0(e,`battle`),n=t.battle??h1(`No battle to resolve.`),r={...t.hp},i=n.units.filter(e=>e.side===`crew`);for(let e of i)r[e.id]=n.finalHp[e.id]??0;let a=t.floor;if(n.winner!==`crew`)return{...e,audit:{...t,hp:r,stage:`done`,battle:null,result:`fallen`,last:{floor:a,won:!1,mastery:0,bones:0}}};for(let e of i)(r[e.id]??0)>0&&(r[e.id]=Math.min(e.maxHp,r[e.id]+Math.round(e.maxHp*W.healPct/100)));let o=t0(e,t.item),s=o?x1(a):0,c=o&&v1(a)?b1(o.rarity,a):0,l=e.inventory.map(e=>e.uid===t.item?{...e,mastery:(e.mastery??0)+s,auditDepth:Math.max(e.auditDepth??0,a)}:e),u={mastery:t.gained.mastery+s,bones:t.gained.bones+c,floors:t.gained.floors+1};return{...e,inventory:l,bones:(e.bones??0)+c,audit:{...t,hp:r,floor:a+1,stage:`ready`,battle:null,gained:u,last:{floor:a,won:!0,mastery:s,bones:c}}}}function a0(e){let t=e0(e);return t.stage===`done`?e:(t.stage===`battle`&&h1(`Finish the fight first.`),{...e,audit:{...t,stage:`done`,result:`cashed`}})}function o0(e){return e.audit?(e.audit.stage!==`done`&&h1(`Cash out before closing the audit.`),{...e,audit:null}):e}var s0=e=>e.crew.filter(t=>e.hp[t]===void 0||e.hp[t]>0),c0=(e,t)=>typeof e==`number`&&Number.isFinite(e)?Math.max(t,Math.floor(e)):t;function l0(e,t){let n=t;if(!n||typeof n!=`object`||typeof n.item!=`string`||typeof n.seed!=`string`||!e.inventory.find(e=>e.uid===n.item))return null;let r=(Array.isArray(n.crew)?n.crew:[]).filter((t,n,r)=>typeof t==`string`&&e.monsters.some(e=>e.uid===t)&&r.indexOf(t)===n).slice(0,W.crewMax),i={};for(let[e,t]of Object.entries(n.hp??{}))r.includes(e)&&typeof t==`number`&&Number.isFinite(t)&&(i[e]=Math.max(0,t));let a=n.stage===`battle`||n.stage===`done`?n.stage:`ready`,o=a===`battle`&&n.battle&&Array.isArray(n.battle.units)&&n.battle.finalHp?n.battle:null;a===`battle`&&!o&&(a=`ready`);let s=s0({crew:r,hp:i}).length>0,c={mastery:c0(n.gained?.mastery,0),bones:c0(n.gained?.bones,0),floors:c0(n.gained?.floors,0)},l=a===`done`?n.result===`fallen`?`fallen`:`cashed`:null,u={item:n.item,crew:r,floor:c0(n.floor,1),seed:n.seed,hp:i,stage:a,battle:o,gained:c,result:l,last:n.last&&typeof n.last==`object`?{floor:c0(n.last.floor,1),won:!!n.last.won,mastery:c0(n.last.mastery,0),bones:c0(n.last.bones,0)}:null};return u.stage===`ready`&&(!r.length||!s)?{...u,stage:`done`,result:`fallen`}:u}var u0=[`down`,`down_class`,`win`,`upgrade`,`hire`,`merge`,`chest`,`collect`,`traps`],d0={perObjective:5,allThree:`supply`,streakDays:7,streakGems:20},f0={down:[6,20],down_class:[2,5],win:[1,3],upgrade:[2,5],hire:[1,2],merge:[1,3],chest:[1,1],collect:[1,1],traps:[3,8]},p0=/^\d{4}-\d{2}-\d{2}$/,m0=e=>typeof e==`string`&&p0.test(e)&&!Number.isNaN(Date.UTC(+e.slice(0,4),e.slice(5,7)-1,+e.slice(8,10))),h0=e=>`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`;function g0(e){let t=Date.UTC(+e.slice(0,4),e.slice(5,7)-1,+e.slice(8,10))-864e5;return new Date(t).toISOString().slice(0,10)}var _0=e=>{throw Error(e)},v0=e=>e.stats??Er();function y0(e,t){let n=v0(e);switch(t.kind){case`down`:return n.heroesDowned;case`down_class`:return t.classId?n.heroesDownedByClass[t.classId]??0:0;case`win`:return n.raidsWon;case`upgrade`:return n.upgrades;case`hire`:return n.hires;case`merge`:return n.merges;case`chest`:return n.chestsOpened;case`collect`:return n.collects;case`traps`:return n.trapHits}}function b0(e,t){let n=rt(e.seed,`v07-daily:${t}`),r=function(e){return u0.filter(t=>(t!==`merge`||e.rank>=et.blacksmith)&&(t!==`collect`||e.dungeons.some(e=>e.manager)))}(e),i=[];for(;i.length<3&&r.length;){let a=r.splice(Math.floor(n.nextFloat()*r.length),1)[0],[o,s]=f0[a],c=o+Math.floor(n.nextFloat()*(s-o+1)),l=a===`down_class`?x[Math.floor(n.nextFloat()*x.length)]:void 0,u={id:`${t}:${i.length}:${a}`,kind:a,target:c,base:0,...l?{classId:l}:{}};i.push({...u,base:y0(e,u)})}return i}function x0(e,t){if(m0(t)||_0(`Invalid date.`),e.daily?.date===t||e.daily&&t<e.daily.date)return e;let n=e.daily,r=n?.lastComplete&&(n.lastComplete===g0(t)||n.lastComplete===t),i=b0(e,t);return{...e,daily:{date:t,objectives:i,claimed:i.map(()=>!1),streak:r?n.streak:0,lastComplete:n?.lastComplete??null}}}var S0=(e,t)=>Math.max(0,Math.min(t.target,y0(e,t)-t.base)),C0=(e,t)=>S0(e,t)>=t.target,w0=e=>(e.daily?.objectives??[]).filter((t,n)=>!e.daily.claimed[n]&&C0(e,t)).length;function T0(e,t){let n=e.daily??_0(`No briefing today yet.`),r=n.objectives[t]??_0(`No such objective.`);n.claimed[t]&&_0(`Already claimed.`),C0(e,r)||_0(`Not done yet (${S0(e,r)}/${r.target}).`);let i=n.claimed.map((e,n)=>e||n===t),a={...e,gems:(e.gems??0)+d0.perObjective,daily:{...n,claimed:i}};if(i.every(Boolean)){let e=n.lastComplete===g0(n.date)?n.streak+1:1;a=dp(a,d0.allThree,{free:!0}).company,a={...a,daily:{...a.daily,streak:e,lastComplete:n.date}},e%d0.streakDays===0&&(a={...a,gems:a.gems+d0.streakGems})}return a}function E0(e){if(!e||typeof e!=`object`)return null;let t=e;if(!m0(t.date)||!Array.isArray(t.objectives)||!t.objectives.length||t.objectives.length>3)return null;let n=e=>typeof e==`number`&&Number.isFinite(e)&&e>=0,r=[];for(let e of t.objectives){if(!e||!u0.includes(e.kind)||!n(e.target)||!(e.target>=1)||!n(e.base)||e.kind===`down_class`&&!x.includes(e.classId))return null;r.push({id:typeof e.id==`string`?e.id:`${t.date}:${r.length}:${e.kind}`,kind:e.kind,target:Math.floor(e.target),base:Math.floor(e.base),...e.kind===`down_class`?{classId:e.classId}:{}})}let i=r.map((e,n)=>Array.isArray(t.claimed)&&t.claimed[n]===!0);return{date:t.date,objectives:r,claimed:i,streak:n(t.streak)?Math.floor(t.streak):0,lastComplete:m0(t.lastComplete)?t.lastComplete:null}}var G=e=>!!e&&typeof e==`object`&&!Array.isArray(e),K=e=>typeof e==`number`&&Number.isFinite(e),q=(e,t=0)=>K(e)&&e>=0?e:t,ev=(e,t=0)=>K(e)&&e>=0?Math.floor(e):t,tv=(e,t,n,r)=>K(e)?Math.min(n,Math.max(t,Math.floor(e))):r,nv=e=>typeof e==`string`&&e.length>0,J=(e,t)=>typeof t==`string`&&e.includes(t),rv=e=>{let t=Number(e.slice(e.indexOf(`:`)+1));return Number.isFinite(t)?t:0};function iv(e,t,n){return!G(e)||!J(p,e.stat)?e===void 0?{}:{affix:e}:{affix:K(e.value)&&e.value>=0&&e.value<=ms(e.stat,`absurd`,100)?e:{stat:e.stat,value:ms(e.stat,t,n)}}}var av=e=>{let{affix:t,...n}=e,r={...n,...iv(t,e.rarity,e.level)};return G(r.affix)&&J(p,r.affix.stat)&&K(r.affix.value)?r:n},ov=[`raids`,`raidsWon`,`raidsLost`,`kills`,`promotions`,`laps`],sv=1e100,cv=120,lv=1e4,uv=1e4,dv=1e3,fv=1e3,pv=100,mv=1e6,hv=[...S,...C],gv=new Set(N.gear.map(e=>e.id));function _v(e){let t={...e},n=tv(t.rank,1,12,1);t.rank=n;let r=G(t.attributes)?t.attributes:{};t.attributes=Object.fromEntries(f.map(e=>[e,tv(r[e],0,cv,0)]));let i=G(t.soulLevels)?t.soulLevels:{};t.soulLevels=Object.fromEntries(p.map(e=>[e,tv(i[e],0,lv,0)]));for(let e of[`gold`,`souls`,`bones`,`gems`])e in t&&(t[e]=Math.min(sv,q(t[e])));for(let e of[`shares`,`buyouts`])e in t&&(t[e]=Math.min(mv,ev(t[e])));`lineup`in t&&!Array.isArray(t.lineup)&&(t.lineup=[]);let a=G(t.counters)?t.counters:{};t.counters={...a,...Object.fromEntries(ov.map(e=>[e,Math.min(sv,ev(a[e]))]))};let o=new Set,s=(Array.isArray(t.inventory)?t.inventory:[]).flatMap(e=>{if(!G(e)||!nv(e.uid)||!nv(e.defId)||o.has(e.uid))return[];o.add(e.uid);let{locked:t,...n}=e,r=J(m,e.rarity)?e.rarity:`common`,i=tv(e.level,1,100,1);return[{...n,uid:e.uid,defId:e.defId,rarity:r,level:i,...iv(e.affix,r,i),...typeof t==`boolean`?{locked:t}:{}}]});t.inventory=s;let c=new Map(s.map(e=>[e.uid,e.defId])),l=new Set,u=new Set;t.monsters=(Array.isArray(t.monsters)?t.monsters:[]).flatMap(e=>{if(!G(e)||!nv(e.uid)||l.has(e.uid))return[];l.add(e.uid);let t=G(e.gear)?e.gear:{},r={};for(let e of h){let n=t[e];if(!nv(n)||!c.has(n)||u.has(n))continue;let i=c.get(n);gv.has(i)&&gr(i).slot!==e||(u.add(n),r[e]=n)}let{name:i,look:a,personality:o,keepLoadout:s,renewals:d,...f}=e,p=K(d)&&Number.isInteger(d)&&d>=0?Math.min(pv,d):void 0;return[{...f,type:J(y,e.type)?e.type:`goblin_grunt`,level:tv(e.level,1,tt(n,p??0),1),xp:q(e.xp),gear:r,...p===void 0?{}:{renewals:p},...nv(i)?{name:i}:{},...nv(a)?{look:a}:{},...typeof o==`string`?{personality:o}:{},...typeof s==`boolean`?{keepLoadout:s}:{}}]});let d=[...l,...o].reduce((e,t)=>Math.max(e,rv(t)),0);t.nextUid=Math.max(K(t.nextUid)&&t.nextUid<=2**53-1?ev(t.nextUid,1):1,d+1);let g=G(t.tavern)?t.tavern:{},_=ev(g.refresh),v=Array.isArray(g.candidates)&&g.candidates.length&&g.candidates.every(e=>J(y,e))?g.candidates:null,b=Array.isArray(g.offers)&&v&&g.offers.length===v.length&&g.offers.every(e=>G(e)&&nv(e.name)&&nv(e.look)&&typeof e.personality==`string`)?g.offers:void 0;return t.tavern=v?{...g,candidates:v,refresh:_,...b?{offers:b}:{offers:void 0}}:{candidates:ic({seed:String(t.seed),rank:n},_),refresh:_},t}function vv(e){let t=_v(e),n=String(t.seed),r=new Set,i=(Array.isArray(t.dungeons)?t.dungeons:[]).flatMap(e=>{if(!G(e)||!K(e.n)||!Number.isInteger(e.n)||e.n<1||e.n>fv||r.has(e.n))return[];let t=e.n;r.add(t);let i=Array.isArray(e.tiles)&&e.tiles.length>=8&&e.tiles.every(e=>G(e)&&J(hv,e.kind)),a=i?e.tiles.map(e=>({...e,level:tv(e.level,1,uv,1),...e.kind===`trap`?{trap:J(w,e.trap)?e.trap:`spikes`}:{}})):yp(n,t).tiles,o=G(e.manager)?{...e.manager,level:tv(e.manager.level,1,dv,1)}:null,{chords:s,incomeDust:c,...l}=e,u=e=>K(e)&&e>=0&&e<1,d=G(c)&&u(c.gold)&&u(c.souls)&&u(c.xp);return[{...l,n:t,tiles:a,theme:J(E,e.theme)?e.theme:ot(t),rooms:G(e.rooms)?e.rooms:{},bosses:G(e.bosses)?e.bosses:{},raidsWon:ev(e.raidsWon),raidsLost:ev(e.raidsLost),cleared:e.cleared===!0,manager:o,...d?{incomeDust:c}:{},...i?K(s)&&Number.isInteger(s)&&s>=0&&s<=8?{chords:s}:{}:{chords:yp(n,t).chords}}]}).sort((e,t)=>e.n-t.n);i.length||i.push({...yp(n,1)}),t.dungeons=i,t.raid=Cv(t.raid,i)?t.raid:null,t.raid&&=wv(t.raid);let a=t.lastOutcome;return t.lastOutcome=Tv(a)?{...a,...Object.fromEntries(xv.map(e=>[e,q(a[e])]))}:null,t}var yv=e=>G(e)&&d.every(t=>K(e[t])&&Math.abs(e[t])<sv),bv=e=>G(e)&&nv(e.defId)&&J(m,e.rarity)&&K(e.level)&&Number.isInteger(e.level)&&e.level>=1&&e.level<=100,xv=[`gold`,`souls`,`xp`,`stolenGold`,`bones`,`gems`],Sv=[`roll`,`battle`,`pick`,`build`,`memo`,`fork`];function Cv(e,t){if(!G(e)||!nv(e.seed)||!J(Sv,e.stage))return!1;let n=t.find(t=>t.n===e.dungeon);if(!n||!G(e.info)||!nv(e.info.name))return!1;let r=e.heroes;if(!Array.isArray(r)||!r.length||!r.every(e=>G(e)&&nv(e.id)&&typeof e.name==`string`&&J(x,e.classId)&&yv(e.stats)&&K(e.maxHp)&&e.maxHp>0&&e.maxHp<sv&&K(e.hp)&&Array.isArray(e.gear))||!r.some(e=>e.hp>0)||!K(e.pos)||!Number.isInteger(e.pos)||e.pos<0||e.pos>=n.tiles.length)return!1;for(let t of[`turn`,`laps`,`gatesDone`,`pot`,`sack`,`paid`,`revivesLeft`,`raidNo`])if(!K(e[t])||e[t]<0||e[t]>sv)return!1;return!(e.gatesDone>3||!Array.isArray(e.cardIds)||!Array.isArray(e.cards)||!e.cards.every(e=>G(e)&&typeof e.type==`string`&&K(e.value))||!G(e.skills)||!Object.values(e.skills).every(e=>K(e))||!G(e.buffs)||![`attack`,`defence`,`speed`,`luck`].every(t=>K(e.buffs[t]))||!G(e.fortify)||!Object.values(e.fortify).every(e=>K(e))||!G(e.monsterHp)||!Object.values(e.monsterHp).every(e=>K(e)&&e>=0)||!Array.isArray(e.fought)||!Array.isArray(e.log))}function wv(e){let t=e.heroes.map(e=>({...e,hp:Math.min(e.maxHp,Math.max(0,e.hp)),gear:e.gear.filter(bv).map(e=>av(e)),pending:Array.isArray(e.pending)?e.pending.filter(e=>J(ne,e)):[],gold:Math.min(sv,q(e.gold))})),n={...e,heroes:t,netted:e.netted===!0,fought:e.fought.filter(nv),log:e.log.filter(G),cardIds:e.cardIds.filter(nv),...e.dropped===void 0?{}:{dropped:Array.isArray(e.dropped)?e.dropped.filter(bv).map(e=>av(e)):[]},...e.bones===void 0?{}:{bones:q(e.bones)},...e.moves===void 0?{}:{moves:ev(e.moves)}},r=e.battle,i=e.context,a=G(r)&&Array.isArray(r.units)&&r.units.every(e=>G(e)&&nv(e.id)&&(e.side===`crew`||e.side===`enemy`)&&K(e.maxHp))&&Array.isArray(r.events)&&r.events.every(G)&&G(r.finalHp)&&Object.values(r.finalHp).every(e=>K(e)&&e>=0)&&ev(r.kills,-1)>=0&&ev(r.revivesUsed,-1)>=0,o=G(i)&&(i.kind===`room`&&K(i.tile)||i.kind===`boss`&&J(D,i.gate));return e.stage===`battle`&&!(a&&o)&&Object.assign(n,{stage:`roll`,battle:null,context:null}),e.stage!==`battle`&&!a&&(n.battle=null),e.stage===`memo`&&!z.memos.some(t=>t.id===e.memo)&&(n.memo=z.memos[0].id),e.stage===`fork`&&!(G(e.fork)&&Array.isArray(e.fork.options)&&e.fork.options.length&&e.fork.options.every(K)&&K(e.fork.steps)&&K(e.fork.die))&&Object.assign(n,{stage:`roll`,fork:null}),e.stage===`pick`&&!(Array.isArray(e.offer)&&e.offer.every(nv))&&(n.offer=null),e.stage===`build`&&!(Array.isArray(e.build)&&e.build.every(e=>G(e)&&(e.kind===`add_trap`&&K(e.tile)&&J(w,e.trap)||e.kind===`upgrade`&&K(e.tile)||e.kind===`fortify`&&J(D,e.gate))))&&(n.build=null),n}function Tv(e){return e==null||!G(e)||!K(e.dungeon)||!Array.isArray(e.items)||!e.items.every(bv)||!xv.every(t=>e[t]===void 0||K(e[t])&&e[t]>=0)?!1:e.stolenItem===null||e.stolenItem===void 0||bv(e.stolenItem)}var Ev=`dungeon-architect:v04:company`,ey=`dungeon-architect-v04`,ty=e=>typeof e==`number`&&Number.isFinite(e)&&e>=0;function ny(e){let t;try{t=JSON.parse(e)}catch{throw Error(`Save is not valid JSON.`)}let n=t;if(n?.format!==ey||!n.company||n.version!==1&&n.version!==2)throw Error(`Not a Dungeon Architect save.`);let r=n.company;if(typeof r.seed!=`string`||!ty(r.gold)||!ty(r.souls)||!Number.isInteger(r.rank)||r.rank<1||!Array.isArray(r.monsters)||!Array.isArray(r.inventory)||!r.attributes||!r.soulLevels)throw Error(`Save is missing company data.`);if(n.version===1)return ry(_v(r));if(!Array.isArray(r.dungeons)||!r.dungeons.length||!r.counters)throw Error(`Save is missing dungeon data.`);return iy(r)}function ry(e){let t=yp(e.seed,1),n=(e.lineup??[]).filter(t=>e.monsters.some(e=>e.uid===t)),r={version:2,seed:e.seed,gold:e.gold,souls:e.souls,rank:e.rank,attributes:e.attributes,soulLevels:e.soulLevels,monsters:e.monsters,inventory:e.inventory,tavern:e.tavern??{candidates:[`goblin_grunt`,`slime_intern`,`skeleton_clerk`],refresh:0},nextUid:e.nextUid??e.monsters.length+e.inventory.length+1,counters:{raids:e.counters?.shifts??0,raidsWon:0,raidsLost:0,kills:e.counters?.kills??0,promotions:e.counters?.promotions??0,laps:0},dungeons:[t],raid:null,lastOutcome:null,prefs:{autoEquip:!0},bones:0,gems:0,gemDust:0,chestPity:0,chestsOpened:0,seen:[],contractPity:0,mythicPity:0,shares:0,buyouts:0,album:{},albumClaimed:[],daily:null,talents:gi(null),stats:ni(null)};for(let t of[...n,...e.monsters.map(e=>e.uid).filter(e=>!n.includes(e))])r=Tm(r,t);return iy(r)}function iy(e){var t;let n=vv(e),r=new Set(n.monsters.map(e=>e.uid)),i=new Set(n.inventory.map(e=>e.uid)),a=new Set,o=gi(n.talents),s={rank:n.rank,talents:o},c=e=>(Array.isArray(e)?e:[]).filter(e=>typeof e==`string`&&r.has(e)&&!a.has(e)&&(a.add(e),!0)),l=n.dungeons.map(e=>{let t={...e,bosses:{mini:[],mid:[],final:[]},rooms:{}},n=[];for(let r of D){let i=c(e.bosses?.[r]),a=Ep(t,{kind:`boss`,gate:r},s);t.bosses[r]=i.slice(0,a),n.push(...i.slice(a))}e.tiles.forEach((r,i)=>{if(r.kind!==`minion_room`)return;let a={kind:`room`,tile:i},o=c(e.rooms?.[String(i)]),l=Ep(t,a,s);t.rooms[String(i)]=o.slice(0,l),n.push(...o.slice(l))});for(let e of n){let n=[`final`,`mid`,`mini`].find(e=>t.bosses[e].length<Ep(t,{kind:`boss`,gate:e},s));if(n){t.bosses[n]=[...t.bosses[n],e];continue}let r=Object.keys(t.rooms).find(e=>t.rooms[e].length<Ep(t,{kind:`room`,tile:Number(e)},s));r&&(t.rooms[r]=[...t.rooms[r],e])}if(ty(t.lastClaim)||(t.lastClaim=0),t.itemDust!==void 0&&!(ty(t.itemDust)&&t.itemDust>=0)&&(t.itemDust=0),t.staffAtClaim!==void 0&&!(ty(t.staffAtClaim)&&t.staffAtClaim>=0)&&delete t.staffAtClaim,t.claims!==void 0&&!(ty(t.claims)&&t.claims>=0)&&(t.claims=0),t.temps!==void 0){let e=Object.fromEntries(Object.entries(typeof t.temps==`object`&&t.temps?t.temps:{}).filter(([,e])=>ty(e)&&e>=1).map(([e,t])=>[e,Math.floor(t)]));Object.keys(e).length?t.temps=e:delete t.temps}return t}),u=n.monsters.map(e=>({...e.name&&e.look&&e.personality!==void 0?{}:so(e.type,`${n.seed}:${e.uid}`),...e,gear:Object.fromEntries(Object.entries(e.gear??{}).filter(([,e])=>e&&i.has(e)))})).map(({career:e,renewals:t,...n})=>({...n,rarity:uo(n),...ca(n.type,e)?{career:e}:{},...ty(t)&&Number.isInteger(t)&&t>0?{renewals:t}:{}})).map(e=>{let t=function(e,t){return t.look!==t.type||!wa[t.type]?.length?t.look:eo(t.type,`${e}:${t.uid}`)}(n.seed,e);return t===e.look?e:{...e,look:t}}),d=n.raid;d&&!l.some(e=>e.n===d.dungeon)&&(d=null),d&&(d.stage===`battle`&&!d.battle&&(d={...d,stage:`roll`}),d.stage!==`pick`||d.offer?.length&&d.offer.every(e=>i1(e)?T.includes(a1(e)):N.cards.some(t=>t.id===e))||(d={...d,offer:r1(d)}),d.stage===`memo`&&!z.memos.some(e=>e.id===d.memo)&&(d={...d,memo:z.memos[0].id}),d.stage===`build`&&!d.build?.length&&(d={...d,stage:`roll`,build:null}),d.stage===`fork`&&!d.fork?.options?.length&&(d={...d,stage:`roll`,fork:null}));let f={...n.tavern,offers:ac(n),rarities:oc(n)},m=e=>ty(e)?e:0,h=n.inventory.map(e=>{let{affix:t,reforges:n,mastery:r,auditDepth:i,...a}=e,o=t&&p.includes(t.stat)&&ty(t.value),s={...ty(r)&&Math.floor(r)>0?{mastery:Math.floor(r)}:{},...ty(i)&&Math.floor(i)>0?{auditDepth:Math.floor(i)}:{}};return{...a,...o?{affix:{stat:t.stat,value:t.value}}:{},...ty(n)&&Number.isInteger(n)?{reforges:n}:{},...s}}),g=hg(n.directors),_=gg(l,g),v={...n,monsters:u,inventory:h};return yf({...n,dungeons:_,monsters:u,inventory:h,raid:d,tavern:f,directors:g,audit:l0(v,n.audit),auditsRun:Math.floor(m(n.auditsRun)),lastOutcome:n.lastOutcome??null,prefs:{autoEquip:n.prefs?.autoEquip??!0},bones:m(n.bones),gems:Math.floor(m(n.gems)),gemDust:Math.min(.999999,m(n.gemDust)),chestPity:Math.floor(m(n.chestPity)),chestsOpened:Math.floor(m(n.chestsOpened)),seen:Array.isArray(n.seen)?[...new Set(n.seen.filter(e=>typeof e==`string`))]:[],album:d_(n.album),albumClaimed:(t=n.albumClaimed,Array.isArray(t)?[...new Set(t.filter(e=>typeof e==`string`&&vg.includes(e)))]:[]),daily:E0(n.daily),talents:o,stats:ni(n.stats,n.counters?.raidsWon),contractPity:Math.floor(m(n.contractPity)),mythicPity:Math.floor(m(n.mythicPity)),shares:Math.floor(m(n.shares)),buyouts:Math.floor(m(n.buyouts))})}function ay(e){let t;try{t=e.getItem(Ev)}catch(e){return{status:`error`,message:e.message}}if(t===null)return{status:`empty`};try{return{status:`ok`,company:ny(t)}}catch(e){return{status:`error`,message:e.message}}}function oy(e,t){e.setItem(Ev,function(e){return JSON.stringify({format:ey,version:2,company:e})}(t))}var sy=new URL(`barbarian-C4eoi_fc.webp`,import.meta.url).href,cy=new URL(`bard-DyXsKYnv.webp`,import.meta.url).href,ly=new URL(`champion_archmage-DmOvW4JC.webp`,import.meta.url).href,uy=new URL(`champion_bard-Clq6EEPN.webp`,import.meta.url).href,dy=new URL(`champion_paladin-CYjDBM1a.webp`,import.meta.url).href,fy=new URL(`cleric-Db6jl0PZ.webp`,import.meta.url).href,py=new URL(`knight-CN7NktmR.webp`,import.meta.url).href,my=new URL(`mage-Duo8T0fi.webp`,import.meta.url).href,hy=new URL(`paladin-DTButjod.webp`,import.meta.url).href,gy=new URL(`ranger-BW5H-_0D.webp`,import.meta.url).href,_y=new URL(`rogue-BVHj_-1D.webp`,import.meta.url).href,vy=new URL(`battle_basement-_NxWadVl.webp`,import.meta.url).href,yy=new URL(`battle_crypt-ByFlGzjX.webp`,import.meta.url).href,by=new URL(`battle_vault-DeXBh02J.webp`,import.meta.url).href,Y=new URL(`bg_blacksmith-inOQXM-A.webp`,import.meta.url).href,xy=new URL(`bg_company-C4R3zyJk.webp`,import.meta.url).href,X=new URL(`bg_tavern-Gq9I54ml.webp`,import.meta.url).href,Z=new URL(`gear-armor-0-mbeLoD2N.webp`,import.meta.url).href,Sy=new URL(`gear-armor-1-GTvXMjVf.webp`,import.meta.url).href,Cy=new URL(`gear-armor-10-CanJQrTA.webp`,import.meta.url).href,wy=new URL(`gear-armor-11-C4tH1fsh.webp`,import.meta.url).href,Ty=new URL(`gear-armor-12-CpRi-BJp.webp`,import.meta.url).href,Ey=new URL(`gear-armor-13-DI4b-p2M.webp`,import.meta.url).href,e2=new URL(`gear-armor-14-BCtmszp6.webp`,import.meta.url).href,t2=new URL(`gear-armor-15-Co9s_Z1A.webp`,import.meta.url).href,n2=new URL(`gear-armor-16-Dw95Rxwd.webp`,import.meta.url).href,r2=new URL(`gear-armor-17-DBB46DYX.webp`,import.meta.url).href,i2=new URL(`gear-armor-18-Csx_4L8M.webp`,import.meta.url).href,a2=new URL(`gear-armor-19-jJr0iYjU.webp`,import.meta.url).href,o2=new URL(`gear-armor-2-D8Zgv6Es.webp`,import.meta.url).href,s2=new URL(`gear-armor-3-B7mu_JIV.webp`,import.meta.url).href,c2=new URL(`gear-armor-4-CExnFxRP.webp`,import.meta.url).href,l2=new URL(`gear-armor-5-bfsuqwE8.webp`,import.meta.url).href,u2=new URL(`gear-armor-6-03IhmvaQ.webp`,import.meta.url).href,d2=new URL(`gear-armor-8-CAtGxv7t.webp`,import.meta.url).href,f2=new URL(`gear-armor-9-De3jDQs8.webp`,import.meta.url).href,p2=new URL(`gear-trinkets-0-DsXF0G-2.webp`,import.meta.url).href,m2=new URL(`gear-trinkets-1-WPo5i6Ru.webp`,import.meta.url).href,h2=new URL(`gear-trinkets-10-DixCctQ1.webp`,import.meta.url).href,g2=new URL(`gear-trinkets-11-C2B5KZj4.webp`,import.meta.url).href,_2=new URL(`gear-trinkets-12-ketTORJV.webp`,import.meta.url).href,v2=new URL(`gear-trinkets-14-Ce0qJ0QY.webp`,import.meta.url).href,y2=new URL(`gear-trinkets-15-D-bSjBRy.webp`,import.meta.url).href,b2=new URL(`gear-trinkets-16-B8a-SGPD.webp`,import.meta.url).href,x2=new URL(`gear-trinkets-17-B9UFnxe3.webp`,import.meta.url).href,S2=new URL(`gear-trinkets-18-Byc6VXed.webp`,import.meta.url).href,C2=new URL(`gear-trinkets-19-CkFxV7eL.webp`,import.meta.url).href,w2=new URL(`gear-trinkets-2-Dnn6oD-H.webp`,import.meta.url).href,T2=new URL(`gear-trinkets-3-BziRDbAa.webp`,import.meta.url).href,E2=new URL(`gear-trinkets-4-C6UbXdwp.webp`,import.meta.url).href,e4=new URL(`gear-trinkets-5-CgpZKyIP.webp`,import.meta.url).href,t4=new URL(`gear-trinkets-6-OIebGSq5.webp`,import.meta.url).href,n4=new URL(`gear-trinkets-7-B31mie1B.webp`,import.meta.url).href,r4=new URL(`gear-trinkets-8-CGu4pKlB.webp`,import.meta.url).href,i4=new URL(`gear-trinkets-9-CIixLxZo.webp`,import.meta.url).href,a4=new URL(`gear-weapons-0-eCzyitWS.webp`,import.meta.url).href,o4=new URL(`gear-weapons-11-CTY-Zx6j.webp`,import.meta.url).href,s4=new URL(`gear-weapons-12-CzJ3TpL6.webp`,import.meta.url).href,c4=new URL(`gear-weapons-14-0pMtIQ1k.webp`,import.meta.url).href,l4=new URL(`gear-weapons-15-CAts5Mzs.webp`,import.meta.url).href,u4=new URL(`gear-weapons-16-Cfd1QbBE.webp`,import.meta.url).href,d4=new URL(`gear-weapons-19-B32OEmiH.webp`,import.meta.url).href,f4=new URL(`gear-weapons-4-zfu84_-G.webp`,import.meta.url).href,p4=new URL(`gear-weapons-5-IXFaU2aH.webp`,import.meta.url).href,m4=new URL(`gear-weapons-7-BhbcmCDM.webp`,import.meta.url).href,h4=new URL(`ranks-0-Cz4dKBl7.webp`,import.meta.url).href,g4=new URL(`ranks-1-CmMnz4u8.webp`,import.meta.url).href,_4=new URL(`ranks-10-m16oQ-LA.webp`,import.meta.url).href,v4=new URL(`ranks-11-ZJefavBg.webp`,import.meta.url).href,y4=new URL(`ranks-2-22mApSWf.webp`,import.meta.url).href,b4=new URL(`ranks-3-GVCnXatN.webp`,import.meta.url).href,x4=new URL(`ranks-4-qVwsML1r.webp`,import.meta.url).href,S4=new URL(`ranks-5-BcEIFPtQ.webp`,import.meta.url).href,C4=new URL(`ranks-6-bCMD-mn_.webp`,import.meta.url).href,w4=new URL(`ranks-7-B2RsYo6t.webp`,import.meta.url).href,T4=new URL(`ranks-8-P5tm4sLR.webp`,import.meta.url).href,E4=new URL(`ranks-9-CriVSct0.webp`,import.meta.url).href,e3=new URL(`ui-0-C8BGjKFk.webp`,import.meta.url).href,t3=new URL(`ui-1-CFNzuSO3.webp`,import.meta.url).href,n3=new URL(`ui-10-RGvhdZFx.webp`,import.meta.url).href,r3=new URL(`ui-11-BQ6xxBsi.webp`,import.meta.url).href,i3=new URL(`ui-12-DDtjoBvz.webp`,import.meta.url).href,a3=new URL(`ui-13-ChE4bDDd.webp`,import.meta.url).href,o3=new URL(`ui-14-C1tgpc32.webp`,import.meta.url).href,s3=new URL(`ui-15-CHSNOpCk.webp`,import.meta.url).href,c3=new URL(`ui-2-HBp-H86c.webp`,import.meta.url).href,l3=new URL(`ui-4-BA7_m4yY.webp`,import.meta.url).href,u3=new URL(`ui-5-CaPD_heM.webp`,import.meta.url).href,d3=new URL(`ui-6-B63O2SAw.webp`,import.meta.url).href,f3=new URL(`ui-7-BcVNrhrm.webp`,import.meta.url).href,p3=new URL(`ui-8-Cxj1XwMl.webp`,import.meta.url).href,m3=new URL(`ui-9-DLP5ZtDi.webp`,import.meta.url).href,h3=new URL(`goblin_grunt-D99fchzt.webp`,import.meta.url).href,g3=new URL(`goblin_shaman-Cps0Ue7o.webp`,import.meta.url).href,_3=new URL(`imp_marketing-BtTOM9bg.webp`,import.meta.url).href,v3=new URL(`mimic_accountant-BGUL1f6V.webp`,import.meta.url).href,y3=new URL(`ogre_bouncer-DnoZZWoR.webp`,import.meta.url).href,b3=new URL(`skeleton_clerk-BWQpMqmO.webp`,import.meta.url).href,x3=new URL(`slime_intern-DWnVjyNe.webp`,import.meta.url).href,S3=new URL(`spider_hr-DwRbEIB5.webp`,import.meta.url).href,C3=new URL(`v03-adventurers-8cwWZ_JS.webp`,import.meta.url).href,w3=new URL(`v03-branches-CNnNK7gA.webp`,import.meta.url).href,T3=new URL(`v03-doctrines-By_ofapu.webp`,import.meta.url).href,E3=new URL(`v03-effects-BqZqVf5U.webp`,import.meta.url).href,e6=new URL(`v03-employees-BLXNqb_n.webp`,import.meta.url).href,t6=new URL(`v03-gear-2djLOyN3.webp`,import.meta.url).href,n6=new URL(`v03-incidents-BqFIFrUB.webp`,import.meta.url).href,r6=new URL(`v03-oddities-CZ_e4W20.webp`,import.meta.url).href,i6=new URL(`v03-poses-a-qTumezci.webp`,import.meta.url).href,a6=new URL(`v03-poses-b-4NCUrGDx.webp`,import.meta.url).href,o6=new URL(`v03-poses-c-DkHUKK17.webp`,import.meta.url).href,s6=new URL(`v03-rooms-Dqh7wd_r.webp`,import.meta.url).href,c6=new URL(`board-atlas-DIXW2Byw.webp`,import.meta.url).href,Q=e((e=>{var t=Symbol.for(`react.transitional.element`);function n(e,n,r){var i=null;if(r!==void 0&&(i=``+r),n.key!==void 0&&(i=``+n.key),`key`in n)for(var a in r={},n)a!==`key`&&(r[a]=n[a]);else r=n;return n=r.ref,{$$typeof:t,type:e,key:i,ref:n===void 0?null:n,props:r}}e.Fragment=Symbol.for(`react.fragment`),e.jsx=n,e.jsxs=n})),$=e(((e,t)=>{t.exports=Q()}))(),l6=Object.assign({"./assets/v03-adventurers.webp":C3,"./assets/v03-branches.webp":w3,"./assets/v03-doctrines.webp":T3,"./assets/v03-effects.webp":E3,"./assets/v03-employees.webp":e6,"./assets/v03-gear.webp":t6,"./assets/v03-incidents.webp":n6,"./assets/v03-oddities.webp":r6,"./assets/v03-poses-a.webp":i6,"./assets/v03-poses-b.webp":a6,"./assets/v03-poses-c.webp":o6,"./assets/v03-rooms.webp":s6});function u6({sheet:e,index:t,className:n=``,style:r={}}){let i=l6[`./assets/v03-${e}.webp`],a=(Math.trunc(t)%36+36)%36,o=i?a:a%16,s=i?6:4;return $.jsx(`span`,{"aria-hidden":`true`,className:`atlas-art ${n}`,style:{backgroundImage:`url("${i??c6}")`,backgroundSize:`${s*100}% ${s*100}%`,backgroundPosition:`${o%s*100/(s-1)}% ${Math.floor(o/s)*100/(s-1)}%`,...r}})}var d6={WARRIOR:[`poses-a`,0],MAGE:[`poses-a`,1],PALADIN:[`poses-a`,2],GOBLIN_GUARD:[`poses-a`,3],SPIDER:[`poses-a`,4],MIMIC:[`poses-a`,5],GOBLIN_KING:[`poses-b`,0],TRAP:[`poses-b`,1],SKELETON_CLERK:[`poses-b`,2],SLIME_ARCHIVIST:[`poses-b`,3],WARDEN:[`poses-b`,4],GARGOYLE:[`poses-b`,5],GHOST:[`poses-c`,0],ROGUE:[`poses-c`,1],CLERIC:[`poses-c`,2],RANGER:[`poses-c`,3]},f6=[`anticipate`,`attack`,`recover`,`hit`,`celebrate`,`defeat`];function p6(e,t){let n=d6[e.toUpperCase()],r=f6.indexOf(t);return n&&r>=0&&function(e){return!!l6[`./assets/v03-${e}.webp`]}(n[0])?{sheet:n[0],index:n[1]*6+r}:void 0}var m6={ui:{ui:[],stat:[],rank:[],stamp:[],texture:[],chest:[],background:[]},biome:{stages:{},tiles:{},boards:[],divisions:[]},gear:{legacy:{},entries:{}},traps:{},portraits:[],ui:{ui:[`dungeons`,`crew`,`company`,`blacksmith`,`tavern`,`gold`,`souls`,`settings`,`help`,`roll`,`autopilot`,`speed`,`leave`,`lock`,`alert`,`handbook`],stat:[`might`,`grit`,`hustle`,`luck`,`sorcery`,`hp`,`attack`,`defence`,`magic`,`resistance`,`speed`,`crit`,`dodge`,`card`,`chest`,`promotion`,`bones`,`gems`,`bone_pile`,`gem_cluster`],rank:[`rank_1`,`rank_2`,`rank_3`,`rank_4`,`rank_5`,`rank_6`,`rank_7`,`rank_8`,`rank_9`,`rank_10`,`rank_11`,`rank_12`],stamp:[`approved`,`written_off`,`certified`,`filed`,`confidential`,`past_due`,`promoted`,`void`,`favoured`,`even`,`risky`],texture:[`paper_aged`,`paper_ledger`,`panel_ink`,`brass_foil`],chest:[{id:`supply_closed`,baseline:.8037},{id:`supply_open`,baseline:.8965},{id:`rare_closed`,baseline:.8223},{id:`rare_open`,baseline:.8975},{id:`legendary_closed`,baseline:.8926},{id:`legendary_open`,baseline:.8965}],background:[`forge`]},biome:{stages:{basement:{boss_mini:{floorTop:.625,floorHeight:.375,estimated:!0},boss_mid:{floorTop:.582,floorHeight:.418,estimated:!0},boss_final:{floorTop:.6445,floorHeight:.3555,estimated:!0}},crypt:{boss_mini:{floorTop:.625,floorHeight:.375,estimated:!0},boss_mid:{floorTop:.6172,floorHeight:.3828,estimated:!0},boss_final:{floorTop:.6016,floorHeight:.3984,estimated:!0}},foundry:{battle:{floorTop:.582,floorHeight:.418,estimated:!0},boss_mini:{floorTop:.6152,floorHeight:.3848,estimated:!0},boss_mid:{floorTop:.6133,floorHeight:.3867,estimated:!0},boss_final:{floorTop:.6641,floorHeight:.3359,estimated:!0}},kitchen:{battle:{floorTop:.6094,floorHeight:.3906,estimated:!0},boss_mini:{floorTop:.623,floorHeight:.377,estimated:!0},boss_mid:{floorTop:.6348,floorHeight:.3652,estimated:!0},boss_final:{floorTop:.5859,floorHeight:.4141,estimated:!0}},postal:{battle:{floorTop:.6094,floorHeight:.3906,estimated:!0},boss_mini:{floorTop:.6172,floorHeight:.3828,estimated:!0},boss_mid:{floorTop:.5977,floorHeight:.4023,estimated:!0},boss_final:{floorTop:.6348,floorHeight:.3652,estimated:!0}},sewer:{battle:{floorTop:.6094,floorHeight:.3906,estimated:!0},boss_mini:{floorTop:.6094,floorHeight:.3906,estimated:!0},boss_mid:{floorTop:.5928,floorHeight:.4072,estimated:!0},boss_final:{floorTop:.6191,floorHeight:.3809,estimated:!0}},tower:{battle:{floorTop:.6133,floorHeight:.3867,estimated:!0},boss_mini:{floorTop:.6455,floorHeight:.3545,estimated:!0},boss_mid:{floorTop:.6133,floorHeight:.3867,estimated:!0},boss_final:{floorTop:.623,floorHeight:.377,estimated:!0}},vault:{boss_mini:{floorTop:.6172,floorHeight:.3828,estimated:!0},boss_mid:{floorTop:.5977,floorHeight:.4023,estimated:!0},boss_final:{floorTop:.6289,floorHeight:.3711,estimated:!0}}},tiles:{basement:[`start`,`minion_room`,`trap`,`vault`,`campfire`,`shrine`,`build`,`card_shrine`,`memo`,`corridor`,`mini`,`mid`,`final`,`path`,`corner`,`prop`],crypt:[`start`,`minion_room`,`trap`,`vault`,`campfire`,`shrine`,`build`,`card_shrine`,`memo`,`corridor`,`mini`,`mid`,`final`,`path`,`corner`,`prop`],foundry:[`start`,`minion_room`,`trap`,`vault`,`campfire`,`shrine`,`build`,`card_shrine`,`memo`,`corridor`,`mini`,`mid`,`final`,`path`,`corner`,`prop`],kitchen:[`start`,`minion_room`,`trap`,`vault`,`campfire`,`shrine`,`build`,`card_shrine`,`memo`,`corridor`,`mini`,`mid`,`final`,`walk_in`,`grill`,`path`],postal:[`start`,`minion_room`,`trap`,`vault`,`campfire`,`shrine`,`build`,`card_shrine`,`memo`,`corridor`,`mini`,`mid`,`final`,`sorting`,`dead_letter`,`path`],sewer:[`start`,`minion_room`,`trap`,`vault`,`campfire`,`shrine`,`build`,`card_shrine`,`memo`,`corridor`,`mini`,`mid`,`final`,`path`,`corner`,`prop`],tower:[`start`,`minion_room`,`trap`,`vault`,`campfire`,`shrine`,`build`,`card_shrine`,`memo`,`corridor`,`mini`,`mid`,`final`,`path`,`corner`,`prop`],vault:[`start`,`minion_room`,`trap`,`vault`,`campfire`,`shrine`,`build`,`card_shrine`,`memo`,`corridor`,`mini`,`mid`,`final`,`path`,`corner`,`prop`]},boards:[`postal`,`kitchen`],divisions:[`postal`,`kitchen`]},gear:JSON.parse(`{"legacy":{"discount_wooden_sword":"weapon_sword_wood_01","club_of_consensus":"weapon_mace_01","reply_all_wand":"weapon_wand_01","queue_cutter":"weapon_dagger_01","spork_of_destiny":"weapon_kitchen_01","fiscal_axe":"weapon_axe_01","performance_bow":"weapon_bow_01","desk_lamp_scepter":"weapon_scepter_02","mace_of_minutes":"weapon_mace_02","letter_opener":"weapon_stationery_02","fountain_pen_staff":"weapon_staff_02","hammer_of_approval":"weapon_hammer_02","paperclip_whip":"weapon_whip_02","bonus_blade":"weapon_sword_steel_02","staple_gun_crossbow":"weapon_crossbow_03","mop_of_malice":"weapon_staff_03","boxing_gloves_hr":"weapon_fist_03","wand_of_oh_no":"weapon_wand_03","sabre_of_the_board":"weapon_sword_steel_03","ultimate_pie_server":"weapon_kitchen_03","helm_of_mild_concern":"armor_helm_01","probationary_vest":"armor_vest_01","cardigan_of_compliance":"armor_cardigan_01","quartermaster_coat":"armor_coat_01","steel_toed_slippers":"armor_boots_01","apron_of_liability":"armor_apron_01","cape_of_side_quests":"armor_cloak_01","shield_of_denial":"armor_shield_02","suit_of_armor":"armor_suit_02","goggles_of_oversight":"armor_goggles_02","hard_hat_of_prophecy":"armor_hat_02","robe_of_technicalities":"armor_robe_02","comfy_combat_boots":"armor_boots_02","paper_plate_armor":"armor_plate_02","vest_of_reserves":"armor_vest_03","gauntlets_of_grit":"armor_gauntlets_03","raincoat_of_omen":"armor_coat_03","crown_of_middle_management":"armor_crown_03","cloak_of_executive_escape":"armor_cloak_03","armor_of_unlimited_pto":"armor_plate_03","lucky_copper":"trinket_coin_01","mug_of_morale":"trinket_mug_01","cracked_hourglass":"trinket_hourglass_01","lanyard_of_authority":"trinket_lanyard_01","rubber_stamp":"trinket_stamp_01","abacus_of_fate":"trinket_abacus_02","ring_of_plausibility":"trinket_ring_02","tiny_desk_fan":"trinket_fan_02","inkwell_of_ancients":"trinket_inkwell_02","executive_cufflinks":"trinket_cufflinks_02","pocket_mushroom":"trinket_plant_02","unbreakable_clipboard":"trinket_clipboard_02","souvenir_soul_wisp":"trinket_jar_03","emergency_whistle":"trinket_whistle_03","charm_of_side_eye":"trinket_amulet_03","pension_piggy":"trinket_piggy_bank_03"},"entries":{"weapon_sword_wood_01":{"slot":"weapon","family":"sword_wood","variant":1},"weapon_sword_steel_01":{"slot":"weapon","family":"sword_steel","variant":1},"weapon_axe_01":{"slot":"weapon","family":"axe","variant":1},"weapon_mace_01":{"slot":"weapon","family":"mace","variant":1},"weapon_hammer_01":{"slot":"weapon","family":"hammer","variant":1},"weapon_dagger_01":{"slot":"weapon","family":"dagger","variant":1},"weapon_spear_01":{"slot":"weapon","family":"spear","variant":1},"weapon_stationery_01":{"slot":"weapon","family":"stationery","variant":1},"weapon_bow_01":{"slot":"weapon","family":"bow","variant":1},"weapon_crossbow_01":{"slot":"weapon","family":"crossbow","variant":1},"weapon_staff_01":{"slot":"weapon","family":"staff","variant":1},"weapon_wand_01":{"slot":"weapon","family":"wand","variant":1},"weapon_scepter_01":{"slot":"weapon","family":"scepter","variant":1},"weapon_whip_01":{"slot":"weapon","family":"whip","variant":1},"weapon_fist_01":{"slot":"weapon","family":"fist","variant":1},"weapon_kitchen_01":{"slot":"weapon","family":"kitchen","variant":1},"weapon_sword_wood_02":{"slot":"weapon","family":"sword_wood","variant":2},"weapon_sword_steel_02":{"slot":"weapon","family":"sword_steel","variant":2},"weapon_axe_02":{"slot":"weapon","family":"axe","variant":2},"weapon_mace_02":{"slot":"weapon","family":"mace","variant":2},"weapon_hammer_02":{"slot":"weapon","family":"hammer","variant":2},"weapon_dagger_02":{"slot":"weapon","family":"dagger","variant":2},"weapon_spear_02":{"slot":"weapon","family":"spear","variant":2},"weapon_stationery_02":{"slot":"weapon","family":"stationery","variant":2},"weapon_bow_02":{"slot":"weapon","family":"bow","variant":2},"weapon_crossbow_02":{"slot":"weapon","family":"crossbow","variant":2},"weapon_staff_02":{"slot":"weapon","family":"staff","variant":2},"weapon_wand_02":{"slot":"weapon","family":"wand","variant":2},"weapon_scepter_02":{"slot":"weapon","family":"scepter","variant":2},"weapon_whip_02":{"slot":"weapon","family":"whip","variant":2},"weapon_fist_02":{"slot":"weapon","family":"fist","variant":2},"weapon_kitchen_02":{"slot":"weapon","family":"kitchen","variant":2},"weapon_sword_wood_03":{"slot":"weapon","family":"sword_wood","variant":3},"weapon_sword_steel_03":{"slot":"weapon","family":"sword_steel","variant":3},"weapon_axe_03":{"slot":"weapon","family":"axe","variant":3},"weapon_mace_03":{"slot":"weapon","family":"mace","variant":3},"weapon_hammer_03":{"slot":"weapon","family":"hammer","variant":3},"weapon_dagger_03":{"slot":"weapon","family":"dagger","variant":3},"weapon_spear_03":{"slot":"weapon","family":"spear","variant":3},"weapon_stationery_03":{"slot":"weapon","family":"stationery","variant":3},"weapon_bow_03":{"slot":"weapon","family":"bow","variant":3},"weapon_crossbow_03":{"slot":"weapon","family":"crossbow","variant":3},"weapon_staff_03":{"slot":"weapon","family":"staff","variant":3},"weapon_wand_03":{"slot":"weapon","family":"wand","variant":3},"weapon_scepter_03":{"slot":"weapon","family":"scepter","variant":3},"weapon_whip_03":{"slot":"weapon","family":"whip","variant":3},"weapon_fist_03":{"slot":"weapon","family":"fist","variant":3},"weapon_kitchen_03":{"slot":"weapon","family":"kitchen","variant":3},"armor_helm_01":{"slot":"armor","family":"helm","variant":1},"armor_hat_01":{"slot":"armor","family":"hat","variant":1},"armor_hood_01":{"slot":"armor","family":"hood","variant":1},"armor_vest_01":{"slot":"armor","family":"vest","variant":1},"armor_coat_01":{"slot":"armor","family":"coat","variant":1},"armor_robe_01":{"slot":"armor","family":"robe","variant":1},"armor_cardigan_01":{"slot":"armor","family":"cardigan","variant":1},"armor_plate_01":{"slot":"armor","family":"plate","variant":1},"armor_cloak_01":{"slot":"armor","family":"cloak","variant":1},"armor_boots_01":{"slot":"armor","family":"boots","variant":1},"armor_gauntlets_01":{"slot":"armor","family":"gauntlets","variant":1},"armor_shield_01":{"slot":"armor","family":"shield","variant":1},"armor_apron_01":{"slot":"armor","family":"apron","variant":1},"armor_crown_01":{"slot":"armor","family":"crown","variant":1},"armor_goggles_01":{"slot":"armor","family":"goggles","variant":1},"armor_suit_01":{"slot":"armor","family":"suit","variant":1},"armor_helm_02":{"slot":"armor","family":"helm","variant":2},"armor_hat_02":{"slot":"armor","family":"hat","variant":2},"armor_hood_02":{"slot":"armor","family":"hood","variant":2},"armor_vest_02":{"slot":"armor","family":"vest","variant":2},"armor_coat_02":{"slot":"armor","family":"coat","variant":2},"armor_robe_02":{"slot":"armor","family":"robe","variant":2},"armor_cardigan_02":{"slot":"armor","family":"cardigan","variant":2},"armor_plate_02":{"slot":"armor","family":"plate","variant":2},"armor_cloak_02":{"slot":"armor","family":"cloak","variant":2},"armor_boots_02":{"slot":"armor","family":"boots","variant":2},"armor_gauntlets_02":{"slot":"armor","family":"gauntlets","variant":2},"armor_shield_02":{"slot":"armor","family":"shield","variant":2},"armor_apron_02":{"slot":"armor","family":"apron","variant":2},"armor_crown_02":{"slot":"armor","family":"crown","variant":2},"armor_goggles_02":{"slot":"armor","family":"goggles","variant":2},"armor_suit_02":{"slot":"armor","family":"suit","variant":2},"armor_helm_03":{"slot":"armor","family":"helm","variant":3},"armor_hat_03":{"slot":"armor","family":"hat","variant":3},"armor_hood_03":{"slot":"armor","family":"hood","variant":3},"armor_vest_03":{"slot":"armor","family":"vest","variant":3},"armor_coat_03":{"slot":"armor","family":"coat","variant":3},"armor_robe_03":{"slot":"armor","family":"robe","variant":3},"armor_cardigan_03":{"slot":"armor","family":"cardigan","variant":3},"armor_plate_03":{"slot":"armor","family":"plate","variant":3},"armor_cloak_03":{"slot":"armor","family":"cloak","variant":3},"armor_boots_03":{"slot":"armor","family":"boots","variant":3},"armor_gauntlets_03":{"slot":"armor","family":"gauntlets","variant":3},"armor_shield_03":{"slot":"armor","family":"shield","variant":3},"armor_apron_03":{"slot":"armor","family":"apron","variant":3},"armor_crown_03":{"slot":"armor","family":"crown","variant":3},"armor_goggles_03":{"slot":"armor","family":"goggles","variant":3},"armor_suit_03":{"slot":"armor","family":"suit","variant":3},"trinket_coin_01":{"slot":"trinket","family":"coin","variant":1},"trinket_mug_01":{"slot":"trinket","family":"mug","variant":1},"trinket_hourglass_01":{"slot":"trinket","family":"hourglass","variant":1},"trinket_lanyard_01":{"slot":"trinket","family":"lanyard","variant":1},"trinket_ring_01":{"slot":"trinket","family":"ring","variant":1},"trinket_amulet_01":{"slot":"trinket","family":"amulet","variant":1},"trinket_stamp_01":{"slot":"trinket","family":"stamp","variant":1},"trinket_abacus_01":{"slot":"trinket","family":"abacus","variant":1},"trinket_clipboard_01":{"slot":"trinket","family":"clipboard","variant":1},"trinket_fan_01":{"slot":"trinket","family":"fan","variant":1},"trinket_inkwell_01":{"slot":"trinket","family":"inkwell","variant":1},"trinket_cufflinks_01":{"slot":"trinket","family":"cufflinks","variant":1},"trinket_plant_01":{"slot":"trinket","family":"plant","variant":1},"trinket_jar_01":{"slot":"trinket","family":"jar","variant":1},"trinket_whistle_01":{"slot":"trinket","family":"whistle","variant":1},"trinket_piggy_bank_01":{"slot":"trinket","family":"piggy_bank","variant":1},"trinket_coin_02":{"slot":"trinket","family":"coin","variant":2},"trinket_mug_02":{"slot":"trinket","family":"mug","variant":2},"trinket_hourglass_02":{"slot":"trinket","family":"hourglass","variant":2},"trinket_lanyard_02":{"slot":"trinket","family":"lanyard","variant":2},"trinket_ring_02":{"slot":"trinket","family":"ring","variant":2},"trinket_amulet_02":{"slot":"trinket","family":"amulet","variant":2},"trinket_stamp_02":{"slot":"trinket","family":"stamp","variant":2},"trinket_abacus_02":{"slot":"trinket","family":"abacus","variant":2},"trinket_clipboard_02":{"slot":"trinket","family":"clipboard","variant":2},"trinket_fan_02":{"slot":"trinket","family":"fan","variant":2},"trinket_inkwell_02":{"slot":"trinket","family":"inkwell","variant":2},"trinket_cufflinks_02":{"slot":"trinket","family":"cufflinks","variant":2},"trinket_plant_02":{"slot":"trinket","family":"plant","variant":2},"trinket_jar_02":{"slot":"trinket","family":"jar","variant":2},"trinket_whistle_02":{"slot":"trinket","family":"whistle","variant":2},"trinket_piggy_bank_02":{"slot":"trinket","family":"piggy_bank","variant":2},"trinket_coin_03":{"slot":"trinket","family":"coin","variant":3},"trinket_mug_03":{"slot":"trinket","family":"mug","variant":3},"trinket_hourglass_03":{"slot":"trinket","family":"hourglass","variant":3},"trinket_lanyard_03":{"slot":"trinket","family":"lanyard","variant":3},"trinket_ring_03":{"slot":"trinket","family":"ring","variant":3},"trinket_amulet_03":{"slot":"trinket","family":"amulet","variant":3},"trinket_stamp_03":{"slot":"trinket","family":"stamp","variant":3},"trinket_abacus_03":{"slot":"trinket","family":"abacus","variant":3},"trinket_clipboard_03":{"slot":"trinket","family":"clipboard","variant":3},"trinket_fan_03":{"slot":"trinket","family":"fan","variant":3},"trinket_inkwell_03":{"slot":"trinket","family":"inkwell","variant":3},"trinket_cufflinks_03":{"slot":"trinket","family":"cufflinks","variant":3},"trinket_plant_03":{"slot":"trinket","family":"plant","variant":3},"trinket_jar_03":{"slot":"trinket","family":"jar","variant":3},"trinket_whistle_03":{"slot":"trinket","family":"whistle","variant":3},"trinket_piggy_bank_03":{"slot":"trinket","family":"piggy_bank","variant":3}}}`),traps:{fire_jet:{levels:[{look:`lv1`,minLevel:1},{look:`lv10`,minLevel:10},{look:`lv25`,minLevel:25}],triggered:!0},ice_floor:{levels:[{look:`lv1`,minLevel:1},{look:`lv10`,minLevel:10},{look:`lv25`,minLevel:25}],triggered:!0},lightning_rod:{levels:[{look:`lv1`,minLevel:1},{look:`lv10`,minLevel:10},{look:`lv25`,minLevel:25}],triggered:!0},net:{levels:[{look:`lv1`,minLevel:1},{look:`lv10`,minLevel:10},{look:`lv25`,minLevel:25}],triggered:!0},poison_gas:{levels:[{look:`lv1`,minLevel:1},{look:`lv10`,minLevel:10},{look:`lv25`,minLevel:25}],triggered:!0},spikes:{levels:[{look:`lv1`,minLevel:1},{look:`lv10`,minLevel:10},{look:`lv25`,minLevel:25}],triggered:!0}},portraits:[`champion_archmage`,`champion_bard`,`champion_paladin`]},h6=(e,t)=>t&&t!==`hq`&&m6.biome.divisions.includes(t)?t:e;function g6(e){return m6.gear.legacy[e]?m6.gear.legacy[e]:m6.gear.entries[e]?e:null}function _6(e,t=1){let n=m6.traps[e];if(!n||!n.levels.length)return null;let r=n.levels[0].look;for(let e of n.levels)t>=e.minLevel&&(r=e.look);return r}var v6=new URL(`barbarian_2-Dm9SAyUD.webp`,import.meta.url).href,y6=new URL(`bard_2-C3TpF_Q9.webp`,import.meta.url).href,b6=new URL(`cleric_2-BgkNqF_a.webp`,import.meta.url).href,x6=new URL(`knight_2-BWZe15sN.webp`,import.meta.url).href,S6=new URL(`mage_2-DaJAycnO.webp`,import.meta.url).href,C6=new URL(`paladin_2-e3FQ4nqf.webp`,import.meta.url).href,w6=new URL(`ranger_2-DRpoS9u7.webp`,import.meta.url).href,T6=new URL(`rogue_2-CMliYE2M.webp`,import.meta.url).href,E6=new URL(`boss_final-Dtn0-pPn.webp`,import.meta.url).href,eb=new URL(`boss_mid-K5WcmXME.webp`,import.meta.url).href,tb=new URL(`boss_mini-CCX08sO4.webp`,import.meta.url).href,nb=new URL(`company_map-D8HN41dF.webp`,import.meta.url).href,rb=new URL(`forge-DAOvoyP9.webp`,import.meta.url).href,ib=new URL(`basement-DD7Hkijf.webp`,import.meta.url).href,ab=new URL(`crypt-BkIQ5OVy.webp`,import.meta.url).href,ob=new URL(`foundry-CFslRygZ.webp`,import.meta.url).href,sb=new URL(`kitchen-CZixwIdJ.webp`,import.meta.url).href,cb=new URL(`postal-yYa3ubpo.webp`,import.meta.url).href,lb=new URL(`sewer-CN5LmrYb.webp`,import.meta.url).href,ub=new URL(`tower-Bnh3gVTG.webp`,import.meta.url).href,db=new URL(`vault-i2nqWy5L.webp`,import.meta.url).href,fb=new URL(`barbarian_a_01-570djN6O.webp`,import.meta.url).href,pb=new URL(`barbarian_a_02-DFvKkIh1.webp`,import.meta.url).href,mb=new URL(`barbarian_a_03-CNEvizff.webp`,import.meta.url).href,hb=new URL(`barbarian_a_04-B57zrznn.webp`,import.meta.url).href,gb=new URL(`barbarian_a_05-BsXhMShb.webp`,import.meta.url).href,_b=new URL(`barbarian_a_06-pa1mywvo.webp`,import.meta.url).href,vb=new URL(`barbarian_a_07-HwI4TQjm.webp`,import.meta.url).href,yb=new URL(`barbarian_a_08-rBA509Ce.webp`,import.meta.url).href,bb=new URL(`barbarian_a_09-CqhfaGJ6.webp`,import.meta.url).href,xb=new URL(`barbarian_a_10-CJmTYNSi.webp`,import.meta.url).href,Sb=new URL(`barbarian_a_11-BMSygyMF.webp`,import.meta.url).href,Cb=new URL(`barbarian_a_12-DE4GbEr3.webp`,import.meta.url).href,wb=new URL(`barbarian_b_01-CuKI17Dn.webp`,import.meta.url).href,Tb=new URL(`barbarian_b_02-Cqff1Vng.webp`,import.meta.url).href,Eb=new URL(`barbarian_b_03-DLBEQLTj.webp`,import.meta.url).href,e8=new URL(`barbarian_b_04-Cp-7G9pW.webp`,import.meta.url).href,t8=new URL(`barbarian_b_05-BYGKp31l.webp`,import.meta.url).href,n8=new URL(`barbarian_b_06-DPQffxtI.webp`,import.meta.url).href,r8=new URL(`barbarian_b_07-DwiApymF.webp`,import.meta.url).href,i8=new URL(`barbarian_b_08-D5g0N0q2.webp`,import.meta.url).href,a8=new URL(`barbarian_b_09-Dt3W60_P.webp`,import.meta.url).href,o8=new URL(`barbarian_b_10-BtWRYY9u.webp`,import.meta.url).href,s8=new URL(`barbarian_b_11-CMtz-UO_.webp`,import.meta.url).href,c8=new URL(`barbarian_b_12-BRfFqXYE.webp`,import.meta.url).href,l8=new URL(`bard_a_01-B-m-KtYa.webp`,import.meta.url).href,u8=new URL(`bard_a_02-DffuBxgi.webp`,import.meta.url).href,d8=new URL(`bard_a_03-D6hF7vCh.webp`,import.meta.url).href,f8=new URL(`bard_a_04-BdKCESGy.webp`,import.meta.url).href,p8=new URL(`bard_a_05-CWWh19Qh.webp`,import.meta.url).href,m8=new URL(`bard_a_06-8jv_gxL0.webp`,import.meta.url).href,h8=new URL(`bard_a_07-UboOF_UM.webp`,import.meta.url).href,g8=new URL(`bard_a_08-DqCVHRSo.webp`,import.meta.url).href,_8=new URL(`bard_a_09-BJ-FxttG.webp`,import.meta.url).href,v8=new URL(`bard_a_10-COmlMvAI.webp`,import.meta.url).href,y8=new URL(`bard_a_11-DxdFqtsi.webp`,import.meta.url).href,b8=new URL(`bard_a_12-C-35DOrQ.webp`,import.meta.url).href,x8=new URL(`bard_b_01-Czf_pMde.webp`,import.meta.url).href,S8=new URL(`bard_b_02-CRdujHCB.webp`,import.meta.url).href,C8=new URL(`bard_b_03-BJQJ6zXn.webp`,import.meta.url).href,w8=new URL(`bard_b_04-CFjiIAA3.webp`,import.meta.url).href,T8=new URL(`bard_b_05-BCfmfVX7.webp`,import.meta.url).href,E8=new URL(`bard_b_06-42v467Pq.webp`,import.meta.url).href,ex=new URL(`bard_b_07-nZhNSFP0.webp`,import.meta.url).href,tx=new URL(`bard_b_08-96z8xGaE.webp`,import.meta.url).href,nx=new URL(`bard_b_09-BG6eo2Nr.webp`,import.meta.url).href,rx=new URL(`bard_b_10-DXVr03Ds.webp`,import.meta.url).href,ix=new URL(`bard_b_11-DpVzQPd-.webp`,import.meta.url).href,ax=new URL(`bard_b_12-_Yy5tzId.webp`,import.meta.url).href,ox=new URL(`cleric_a_01-DjD89HWn.webp`,import.meta.url).href,sx=new URL(`cleric_a_02-BL9g6Y4G.webp`,import.meta.url).href,cx=new URL(`cleric_a_03-CRIlpdpQ.webp`,import.meta.url).href,lx=new URL(`cleric_a_04-C5MRiXhL.webp`,import.meta.url).href,ux=new URL(`cleric_a_05-YxIE6GUB.webp`,import.meta.url).href,dx=new URL(`cleric_a_06-EMh504GT.webp`,import.meta.url).href,fx=new URL(`cleric_a_07-HklvOK63.webp`,import.meta.url).href,px=new URL(`cleric_a_08-kYRvwudn.webp`,import.meta.url).href,mx=new URL(`cleric_a_09-B4bIG6v0.webp`,import.meta.url).href,hx=new URL(`cleric_a_10-BjhmcolU.webp`,import.meta.url).href,gx=new URL(`cleric_a_11-DJIXXBTF.webp`,import.meta.url).href,_x=new URL(`cleric_a_12-kg_wviwz.webp`,import.meta.url).href,vx=new URL(`cleric_b_01-By62bjBY.webp`,import.meta.url).href,yx=new URL(`cleric_b_02-B067FBZZ.webp`,import.meta.url).href,bx=new URL(`cleric_b_03-B9o3xYv1.webp`,import.meta.url).href,xx=new URL(`cleric_b_04-Bzpru7Ga.webp`,import.meta.url).href,Sx=new URL(`cleric_b_05-DKy8GzMG.webp`,import.meta.url).href,Cx=new URL(`cleric_b_06-CPd2_uel.webp`,import.meta.url).href,wx=new URL(`cleric_b_07-D07YvETf.webp`,import.meta.url).href,Tx=new URL(`cleric_b_08-B1PYLBRU.webp`,import.meta.url).href,Ex=new URL(`cleric_b_09-Cx3mTjKM.webp`,import.meta.url).href,e5=new URL(`cleric_b_10-DLlGeE8T.webp`,import.meta.url).href,t5=new URL(`cleric_b_11-DD2N84tD.webp`,import.meta.url).href,n5=new URL(`cleric_b_12-B12Xo5Jm.webp`,import.meta.url).href,r5=new URL(`knight_a_01-C36Nrx3z.webp`,import.meta.url).href,i5=new URL(`knight_a_02-UaE-GyTE.webp`,import.meta.url).href,a5=new URL(`knight_a_03-BIbjL-uS.webp`,import.meta.url).href,o5=new URL(`knight_a_04-CdL5oBl0.webp`,import.meta.url).href,s5=new URL(`knight_a_05-C0UL8nKC.webp`,import.meta.url).href,c5=new URL(`knight_a_06-lWppaUXR.webp`,import.meta.url).href,l5=new URL(`knight_a_07-KME0a9JI.webp`,import.meta.url).href,u5=new URL(`knight_a_08-B_tyxv2d.webp`,import.meta.url).href,d5=new URL(`knight_a_09-BhPU1Znw.webp`,import.meta.url).href,f5=new URL(`knight_a_10-Brupilym.webp`,import.meta.url).href,p5=new URL(`knight_a_11-bqbSnDou.webp`,import.meta.url).href,m5=new URL(`knight_a_12-CpBWYROx.webp`,import.meta.url).href,h5=new URL(`knight_b_01-BMubc0xX.webp`,import.meta.url).href,g5=new URL(`knight_b_02-XSPWgqIp.webp`,import.meta.url).href,_5=new URL(`knight_b_03-C6qSnph5.webp`,import.meta.url).href,v5=new URL(`knight_b_04-BXyvzqsj.webp`,import.meta.url).href,y5=new URL(`knight_b_05--_1FMXwN.webp`,import.meta.url).href,b5=new URL(`knight_b_06-DePris4k.webp`,import.meta.url).href,x5=new URL(`knight_b_07-Dn0BNx0F.webp`,import.meta.url).href,S5=new URL(`knight_b_08-h-KlIEXC.webp`,import.meta.url).href,C5=new URL(`knight_b_09-C93H-GbH.webp`,import.meta.url).href,w5=new URL(`knight_b_10-xA2CJhtf.webp`,import.meta.url).href,T5=new URL(`knight_b_11-CeRGmArc.webp`,import.meta.url).href,E5=new URL(`knight_b_12-BqTPDls0.webp`,import.meta.url).href,e7=new URL(`mage_a_01-Zzaq1buS.webp`,import.meta.url).href,t7=new URL(`mage_a_02-CF2k99Wd.webp`,import.meta.url).href,n7=new URL(`mage_a_03-BYSn43tE.webp`,import.meta.url).href,r7=new URL(`mage_a_04-B0G4kDkP.webp`,import.meta.url).href,i7=new URL(`mage_a_05-Bsn1zZIE.webp`,import.meta.url).href,a7=new URL(`mage_a_06-D-F-hwa3.webp`,import.meta.url).href,o7=new URL(`mage_a_07-DPghaBMv.webp`,import.meta.url).href,s7=new URL(`mage_a_08-C8JZjN4A.webp`,import.meta.url).href,c7=new URL(`mage_a_09-ZxHujuXo.webp`,import.meta.url).href,l7=new URL(`mage_a_10-Bb-vt0-w.webp`,import.meta.url).href,u7=new URL(`mage_a_11-kTy8NbfP.webp`,import.meta.url).href,d7=new URL(`mage_a_12-BYDyeikn.webp`,import.meta.url).href,f7=new URL(`mage_b_01-Eex6UXNZ.webp`,import.meta.url).href,p7=new URL(`mage_b_02-BfBYAF7i.webp`,import.meta.url).href,m7=new URL(`mage_b_03-D1v7hUp3.webp`,import.meta.url).href,h7=new URL(`mage_b_04-5KiM6FXd.webp`,import.meta.url).href,g7=new URL(`mage_b_05-CQ7W-PwH.webp`,import.meta.url).href,_7=new URL(`mage_b_06-8MiXbj2H.webp`,import.meta.url).href,v7=new URL(`mage_b_07-KnPDHLwd.webp`,import.meta.url).href,y7=new URL(`mage_b_08-DVE-kbrQ.webp`,import.meta.url).href,b7=new URL(`mage_b_09-BXalmifm.webp`,import.meta.url).href,x7=new URL(`mage_b_10-BJvhfTnk.webp`,import.meta.url).href,S7=new URL(`mage_b_11-DM4xHB83.webp`,import.meta.url).href,C7=new URL(`mage_b_12-DcJzhwbO.webp`,import.meta.url).href,w7=new URL(`paladin_a_01-KXj09CDf.webp`,import.meta.url).href,T7=new URL(`paladin_a_02-DwWDZYIx.webp`,import.meta.url).href,E7=new URL(`paladin_a_03-EwaBy4Sl.webp`,import.meta.url).href,e9=new URL(`paladin_a_04-1iGOLt9I.webp`,import.meta.url).href,t9=new URL(`paladin_a_05-B_53jdye.webp`,import.meta.url).href,n9=new URL(`paladin_a_06-Ct5y43Zw.webp`,import.meta.url).href,r9=new URL(`paladin_a_07-D0hGVl-m.webp`,import.meta.url).href,i9=new URL(`paladin_a_08-CBED22Lm.webp`,import.meta.url).href,a9=new URL(`paladin_a_09-BmIROADq.webp`,import.meta.url).href,o9=new URL(`paladin_a_10-1Iz8bt-D.webp`,import.meta.url).href,s9=new URL(`paladin_a_11-DGusUCth.webp`,import.meta.url).href,c9=new URL(`paladin_a_12-6WCgTYxg.webp`,import.meta.url).href,l9=new URL(`paladin_b_01-D_CAg-3B.webp`,import.meta.url).href,u9=new URL(`paladin_b_02-B-Mzj9U7.webp`,import.meta.url).href,d9=new URL(`paladin_b_03-BTkP5Rks.webp`,import.meta.url).href,f9=new URL(`paladin_b_04-CFTo2W2l.webp`,import.meta.url).href,p9=new URL(`paladin_b_05-kd7K0ISc.webp`,import.meta.url).href,m9=new URL(`paladin_b_06-rCDqCoKr.webp`,import.meta.url).href,h9=new URL(`paladin_b_07-lkme1quf.webp`,import.meta.url).href,g9=new URL(`paladin_b_08-C_zbeQ9P.webp`,import.meta.url).href,_9=new URL(`paladin_b_09-4WTVXRJv.webp`,import.meta.url).href,v9=new URL(`paladin_b_10-UO9GrRqA.webp`,import.meta.url).href,y9=new URL(`paladin_b_11-DdNbdB-7.webp`,import.meta.url).href,b9=new URL(`paladin_b_12-DFmAGIEr.webp`,import.meta.url).href,x9=new URL(`ranger_a_01-B8GzVfHY.webp`,import.meta.url).href,S9=new URL(`ranger_a_02-BUk9vP1D.webp`,import.meta.url).href,C9=new URL(`ranger_a_03-CEpno-Kj.webp`,import.meta.url).href,w9=new URL(`ranger_a_04-6c-jp6wE.webp`,import.meta.url).href,T9=new URL(`ranger_a_05-Dkp87UJW.webp`,import.meta.url).href,E9=new URL(`ranger_a_06-D8N0aqFR.webp`,import.meta.url).href,eS=new URL(`ranger_a_07-BmEKqk2b.webp`,import.meta.url).href,tS=new URL(`ranger_a_08-D1UTsgHI.webp`,import.meta.url).href,nS=new URL(`ranger_a_09-BGOUhwet.webp`,import.meta.url).href,rS=new URL(`ranger_a_10-kv5OglVS.webp`,import.meta.url).href,iS=new URL(`ranger_a_11-Bxvwx0Ly.webp`,import.meta.url).href,aS=new URL(`ranger_a_12-1RCxVOfY.webp`,import.meta.url).href,oS=new URL(`ranger_b_01-DUsbvgmn.webp`,import.meta.url).href,sS=new URL(`ranger_b_02-s8_sPzNV.webp`,import.meta.url).href,cS=new URL(`ranger_b_03-DxE-aCJw.webp`,import.meta.url).href,lS=new URL(`ranger_b_04-CEgpk7Lk.webp`,import.meta.url).href,uS=new URL(`ranger_b_05-0xgAvKOR.webp`,import.meta.url).href,dS=new URL(`ranger_b_06-BX4RKIob.webp`,import.meta.url).href,fS=new URL(`ranger_b_07-CjnUbFMM.webp`,import.meta.url).href,pS=new URL(`ranger_b_08-D4K1Fkcq.webp`,import.meta.url).href,mS=new URL(`ranger_b_09-B3n40rVo.webp`,import.meta.url).href,hS=new URL(`ranger_b_10-DVtGJX0k.webp`,import.meta.url).href,gS=new URL(`ranger_b_11-CLcUnBIK.webp`,import.meta.url).href,_S=new URL(`ranger_b_12-DHTqjrXt.webp`,import.meta.url).href,vS=new URL(`rogue_a_01-DiTzwXyR.webp`,import.meta.url).href,yS=new URL(`rogue_a_02-D5tSqjrk.webp`,import.meta.url).href,bS=new URL(`rogue_a_03-BA1ifOcd.webp`,import.meta.url).href,xS=new URL(`rogue_a_04-Pt3bZwJ8.webp`,import.meta.url).href,SS=new URL(`rogue_a_05-bdo-mPCy.webp`,import.meta.url).href,CS=new URL(`rogue_a_06-C6y67m4K.webp`,import.meta.url).href,wS=new URL(`rogue_a_07-p7vwHxgK.webp`,import.meta.url).href,TS=new URL(`rogue_a_08-B8OAniSx.webp`,import.meta.url).href,ES=new URL(`rogue_a_09-DyP8n61f.webp`,import.meta.url).href,eC=new URL(`rogue_a_10-1zN5s8UB.webp`,import.meta.url).href,tC=new URL(`rogue_a_11-BlSow3eL.webp`,import.meta.url).href,nC=new URL(`rogue_a_12-Bd79ew8X.webp`,import.meta.url).href,rC=new URL(`rogue_b_01-DzLAa2Bd.webp`,import.meta.url).href,iC=new URL(`rogue_b_02-D-IlafYn.webp`,import.meta.url).href,aC=new URL(`rogue_b_03-DFnUV42U.webp`,import.meta.url).href,oC=new URL(`rogue_b_04-DtMEmcMI.webp`,import.meta.url).href,sC=new URL(`rogue_b_05-QAgh1LHm.webp`,import.meta.url).href,cC=new URL(`rogue_b_06-9SW45Q6w.webp`,import.meta.url).href,lC=new URL(`rogue_b_07-Dx0bRFsZ.webp`,import.meta.url).href,uC=new URL(`rogue_b_08-DzqRiY7-.webp`,import.meta.url).href,dC=new URL(`rogue_b_09-C3mt9I3R.webp`,import.meta.url).href,fC=new URL(`rogue_b_10-CQCwjO0l.webp`,import.meta.url).href,pC=new URL(`rogue_b_11-B32lTXuQ.webp`,import.meta.url).href,mC=new URL(`rogue_b_12-D4rgaKRL.webp`,import.meta.url).href,hC=new URL(`special_a_01-DMvRJidR.webp`,import.meta.url).href,gC=new URL(`special_a_02-BOM571zg.webp`,import.meta.url).href,_C=new URL(`special_a_03-ClCsK30n.webp`,import.meta.url).href,vC=new URL(`special_a_04-CoWoPY0f.webp`,import.meta.url).href,yC=new URL(`special_a_05-CIZRHMLg.webp`,import.meta.url).href,bC=new URL(`special_a_06-49cxFp8Q.webp`,import.meta.url).href,xC=new URL(`special_a_07-Bvm2V2nh.webp`,import.meta.url).href,SC=new URL(`special_a_08-CEyqi4PI.webp`,import.meta.url).href,CC=new URL(`special_a_09-CJ52Kk0l.webp`,import.meta.url).href,wC=new URL(`special_a_10-D-4d8tBt.webp`,import.meta.url).href,TC=new URL(`special_a_11-CJ9CszvM.webp`,import.meta.url).href,EC=new URL(`special_a_12-CcYSJxxi.webp`,import.meta.url).href,ew=new URL(`special_b_01-BoL5qVl8.webp`,import.meta.url).href,tw=new URL(`special_b_02-Dbz-shcQ.webp`,import.meta.url).href,nw=new URL(`special_b_03-DAZ8fdvo.webp`,import.meta.url).href,rw=new URL(`special_b_04-EpBTiFNZ.webp`,import.meta.url).href,iw=new URL(`special_b_05-DTl0XDkw.webp`,import.meta.url).href,aw=new URL(`special_b_06-CjDpNuvq.webp`,import.meta.url).href,ow=new URL(`special_b_07-D9a1ISEs.webp`,import.meta.url).href,sw=new URL(`special_b_08-By5wQknC.webp`,import.meta.url).href,cw=new URL(`special_b_09-CO8hxal5.webp`,import.meta.url).href,lw=new URL(`special_b_10-BrskhY3Y.webp`,import.meta.url).href,uw=new URL(`special_b_11-DR9vxtwK.webp`,import.meta.url).href,dw=new URL(`special_b_12-sHBOo2IW.webp`,import.meta.url).href,fw=new URL(`audit_absurd-B4ZI0Xfm.webp`,import.meta.url).href,pw=new URL(`audit_armor-BRAMHZ4W.webp`,import.meta.url).href,mw=new URL(`audit_trinket-CKHo52au.webp`,import.meta.url).href,hw=new URL(`audit_weapon-CsL8ERgl.webp`,import.meta.url).href,gw=new URL(`boardroom-ozsjZh-V.webp`,import.meta.url).href,_w=new URL(`branch_finance-BKhfeQtI.webp`,import.meta.url).href,vw=new URL(`branch_hr--CqLpAZX.webp`,import.meta.url).href,yw=new URL(`branch_operations-BKbREdXL.webp`,import.meta.url).href,bw=new URL(`branch_rnd-DsBsBMpD.webp`,import.meta.url).href,xw=new URL(`certificate-Bl5bLepB.webp`,import.meta.url).href,Sw=new URL(`investor_01-B0zpvhCw.webp`,import.meta.url).href,Cw=new URL(`investor_02-DIX44DIj.webp`,import.meta.url).href,ww=new URL(`investor_03-Ds_iPCoV.webp`,import.meta.url).href,Tw=new URL(`investor_04-Da1AzsiP.webp`,import.meta.url).href,Ew=new URL(`investor_05-CarR3DwO.webp`,import.meta.url).href,eT=new URL(`investor_06-f6Smju6t.webp`,import.meta.url).href,tT=new URL(`stamp_audited-CSav2WOv.webp`,import.meta.url).href,nT=new URL(`strategy_bg-C7cuyLS9.webp`,import.meta.url).href,rT=new URL(`talent_finance_01-C-EvKaqe.webp`,import.meta.url).href,iT=new URL(`talent_finance_02-CiZNjtv9.webp`,import.meta.url).href,aT=new URL(`talent_finance_03-CxWjUpvr.webp`,import.meta.url).href,oT=new URL(`talent_finance_04-BtVVmfox.webp`,import.meta.url).href,sT=new URL(`talent_finance_05-BOA3PvKF.webp`,import.meta.url).href,cT=new URL(`talent_finance_06-Dz2TA9SG.webp`,import.meta.url).href,lT=new URL(`talent_finance_07-ClDKrUSv.webp`,import.meta.url).href,uT=new URL(`talent_finance_08-DID24CdA.webp`,import.meta.url).href,dT=new URL(`talent_finance_09-DKanCA34.webp`,import.meta.url).href,fT=new URL(`talent_finance_10-Y5qzz3qS.webp`,import.meta.url).href,pT=new URL(`talent_hr_01-BsS57AzW.webp`,import.meta.url).href,mT=new URL(`talent_hr_02-CHb1yB7J.webp`,import.meta.url).href,hT=new URL(`talent_hr_03-oNhzy2tf.webp`,import.meta.url).href,gT=new URL(`talent_hr_04-B5gEAoWc.webp`,import.meta.url).href,_T=new URL(`talent_hr_05-D8m2Y7Kt.webp`,import.meta.url).href,vT=new URL(`talent_hr_06-DSzAJuZg.webp`,import.meta.url).href,yT=new URL(`talent_hr_07-Bse2rBfY.webp`,import.meta.url).href,bT=new URL(`talent_hr_08-iagZFhuy.webp`,import.meta.url).href,xT=new URL(`talent_hr_09-DUpjD3IQ.webp`,import.meta.url).href,ST=new URL(`talent_hr_10-C0gtyNJU.webp`,import.meta.url).href,CT=new URL(`talent_operations_01-y-Dv4TC3.webp`,import.meta.url).href,wT=new URL(`talent_operations_02-C_UAVeuJ.webp`,import.meta.url).href,TT=new URL(`talent_operations_03-DTfWrKpw.webp`,import.meta.url).href,ET=new URL(`talent_operations_04-CCWi-_9Y.webp`,import.meta.url).href,eE=new URL(`talent_operations_05-DQqL2qeA.webp`,import.meta.url).href,tE=new URL(`talent_operations_06-Lf_mhuLA.webp`,import.meta.url).href,nE=new URL(`talent_operations_07-CEyG7Z5H.webp`,import.meta.url).href,rE=new URL(`talent_operations_08-B-OBOC4x.webp`,import.meta.url).href,iE=new URL(`talent_operations_09-ElKhK38g.webp`,import.meta.url).href,aE=new URL(`talent_operations_10-DIzpVY8i.webp`,import.meta.url).href,oE=new URL(`talent_rnd_01-BoObMMzK.webp`,import.meta.url).href,sE=new URL(`talent_rnd_02-DATt0Pgj.webp`,import.meta.url).href,cE=new URL(`talent_rnd_03-UTfGpk7W.webp`,import.meta.url).href,lE=new URL(`talent_rnd_04-BJtKVJGK.webp`,import.meta.url).href,uE=new URL(`talent_rnd_05-BwhWjzic.webp`,import.meta.url).href,dE=new URL(`talent_rnd_06-D6OIvWVz.webp`,import.meta.url).href,fE=new URL(`talent_rnd_07-D2wyalFs.webp`,import.meta.url).href,pE=new URL(`talent_rnd_08-v0hYG-j6.webp`,import.meta.url).href,mE=new URL(`talent_rnd_09-CidqbUhm.webp`,import.meta.url).href,hE=new URL(`talent_rnd_10-BFRKRmW1.webp`,import.meta.url).href,gE=new URL(`basement-BLvu8V-z.webp`,import.meta.url).href,_E=new URL(`crypt-DbbkQJ15.webp`,import.meta.url).href,vE=new URL(`foundry-hjIrjk0a.webp`,import.meta.url).href,yE=new URL(`portrait_basement-CBLKHGlM.webp`,import.meta.url).href,bE=new URL(`portrait_crypt-CEjpGEaV.webp`,import.meta.url).href,xE=new URL(`portrait_foundry-Bk0pnR9A.webp`,import.meta.url).href,SE=new URL(`portrait_sewer-DHaoLA7T.webp`,import.meta.url).href,CE=new URL(`portrait_tower-ZvRtEDKC.webp`,import.meta.url).href,wE=new URL(`portrait_vault-DY73hsTx.webp`,import.meta.url).href,TE=new URL(`sewer-Dd2S0byO.webp`,import.meta.url).href,EE=new URL(`tower-CTYWcame.webp`,import.meta.url).href,eD=new URL(`vault-ABzI_O9_.webp`,import.meta.url).href,tD=new URL(`arcane_memo-vrCEXGeQ.webp`,import.meta.url).href,nD=new URL(`chain_lightning-BZwv_5w7.webp`,import.meta.url).href,rD=new URL(`fireball-QuD6C5J9.webp`,import.meta.url).href,iD=new URL(`ice_shard-CVG51exF.webp`,import.meta.url).href,aD=new URL(`meteor-hwrqpkDg.webp`,import.meta.url).href,oD=new URL(`paper_cut-DFtsImTQ.webp`,import.meta.url).href,sD=new URL(`poison_cloud-C-zJyUJo.webp`,import.meta.url).href,cD=new URL(`throwing_stars-ZZcEtQ2P.webp`,import.meta.url).href,lD=new URL(`arcane_memo_evo_impact-BJLwk_tz.webp`,import.meta.url).href,uD=new URL(`arcane_memo_evo_proj-4yk8dj5s.webp`,import.meta.url).href,dD=new URL(`chain_lightning_evo_impact-D4DPlv1x.webp`,import.meta.url).href,fD=new URL(`chain_lightning_evo_proj-Dpin3wPf.webp`,import.meta.url).href,pD=new URL(`coin_shower-CntcdWSq.webp`,import.meta.url).href,mD=new URL(`combo_chain_jump-kIb45Cj3.webp`,import.meta.url).href,hD=new URL(`combo_shatter-BcPhRREW.webp`,import.meta.url).href,gD=new URL(`crit_burst-BiHfA3sF.webp`,import.meta.url).href,_D=new URL(`dodge_whoosh-CFljnQhy.webp`,import.meta.url).href,vD=new URL(`fireball_evo_impact-DyJTQKuA.webp`,import.meta.url).href,yD=new URL(`fireball_evo_proj-Xono22DB.webp`,import.meta.url).href,bD=new URL(`gear_pour-BC7sWtu4.webp`,import.meta.url).href,xD=new URL(`heal_sparkle-5X6Ym8QG.webp`,import.meta.url).href,SD=new URL(`hit_spark-C-55AzZ5.webp`,import.meta.url).href,CD=new URL(`ice_shard_evo_impact-Dn7xCvOq.webp`,import.meta.url).href,wD=new URL(`ice_shard_evo_proj-B3rEj65I.webp`,import.meta.url).href,TD=new URL(`ko_puff-tPU57LOR.webp`,import.meta.url).href,ED=new URL(`loot_sack_states-bursting-iR0Fu-ai.webp`,import.meta.url).href,eO=new URL(`loot_sack_states-empty-1vrfeV8O.webp`,import.meta.url).href,tO=new URL(`loot_sack_states-full-rF3ydv_Y.webp`,import.meta.url).href,nO=new URL(`loot_sack_states-half-CmCUQvg6.webp`,import.meta.url).href,rO=new URL(`loot_sack_states--zsL0E9g.webp`,import.meta.url).href,iO=new URL(`meteor_evo_impact-abghjyTr.webp`,import.meta.url).href,aO=new URL(`meteor_evo_proj-C5ve7bio.webp`,import.meta.url).href,oO=new URL(`paper_cut_evo_impact-BjVDz9DF.webp`,import.meta.url).href,sO=new URL(`paper_cut_evo_proj-8LFTgMLx.webp`,import.meta.url).href,cO=new URL(`poison_cloud_evo_impact-Q8TpTfmO.webp`,import.meta.url).href,lO=new URL(`poison_cloud_evo_proj-B_De5A0u.webp`,import.meta.url).href,uO=new URL(`shield_bubble-ftRsn4Df.webp`,import.meta.url).href,dO=new URL(`soul_gain-Cgq-S7LZ.webp`,import.meta.url).href,fO=new URL(`status_bleed-B3CCqesp.webp`,import.meta.url).href,pO=new URL(`status_burn-cmdhadSB.webp`,import.meta.url).href,mO=new URL(`status_freeze-CMiwFJW9.webp`,import.meta.url).href,hO=new URL(`status_poison-CYg-19fF.webp`,import.meta.url).href,gO=new URL(`status_shock-BQoTeh-q.webp`,import.meta.url).href,_O=new URL(`status_weaken-CKy-FajV.webp`,import.meta.url).href,vO=new URL(`thief_dash-BCi4z2CT.webp`,import.meta.url).href,yO=new URL(`throwing_stars_evo_impact-QCD778fb.webp`,import.meta.url).href,bO=new URL(`throwing_stars_evo_proj-Do4oHagt.webp`,import.meta.url).href,xO=new URL(`vault_door_states-ajar-D_I6JYSz.webp`,import.meta.url).href,SO=new URL(`vault_door_states-closed-CIkjoHIF.webp`,import.meta.url).href,CO=new URL(`vault_door_states-open-B_m8yXs-.webp`,import.meta.url).href,wO=new URL(`vault_door_states-open_glowing-BI5YBTwR.webp`,import.meta.url).href,TO=new URL(`vault_door_states-CnbN3NVC.webp`,import.meta.url).href,EO=new URL(`armor_apron_01-DgWWjVdM.webp`,import.meta.url).href,ek=new URL(`armor_apron_02-BeFHvqhV.webp`,import.meta.url).href,tk=new URL(`armor_apron_03-BDFNl9aT.webp`,import.meta.url).href,nk=new URL(`armor_boots_01-Bd39l6EO.webp`,import.meta.url).href,rk=new URL(`armor_boots_02-BecZEUNV.webp`,import.meta.url).href,ik=new URL(`armor_boots_03-DulHWs-p.webp`,import.meta.url).href,ak=new URL(`armor_cardigan_01-CZlP-Pvu.webp`,import.meta.url).href,ok=new URL(`armor_cardigan_02-DGp1fMbK.webp`,import.meta.url).href,sk=new URL(`armor_cardigan_03-B-bFXwRH.webp`,import.meta.url).href,ck=new URL(`armor_cloak_01-BhTnCLRi.webp`,import.meta.url).href,lk=new URL(`armor_cloak_02-D9OygfRu.webp`,import.meta.url).href,uk=new URL(`armor_cloak_03-BxIiAOlr.webp`,import.meta.url).href,dk=new URL(`armor_coat_01-BsLsdjRJ.webp`,import.meta.url).href,fk=new URL(`armor_coat_02-C2BpADLG.webp`,import.meta.url).href,pk=new URL(`armor_coat_03-V8an0bCG.webp`,import.meta.url).href,mk=new URL(`armor_crown_01-CxqAfAbq.webp`,import.meta.url).href,hk=new URL(`armor_crown_02-Dt4gP5Ny.webp`,import.meta.url).href,gk=new URL(`armor_crown_03-oZqw5TL1.webp`,import.meta.url).href,_k=new URL(`armor_gauntlets_01-Dx72IVdu.webp`,import.meta.url).href,vk=new URL(`armor_gauntlets_02-DWmoOSUO.webp`,import.meta.url).href,yk=new URL(`armor_gauntlets_03-QYBRkdpu.webp`,import.meta.url).href,bk=new URL(`armor_goggles_01-OgkU-3Az.webp`,import.meta.url).href,xk=new URL(`armor_goggles_02-CeT9y4xi.webp`,import.meta.url).href,Sk=new URL(`armor_goggles_03-5XD3p8FD.webp`,import.meta.url).href,Ck=new URL(`armor_hat_01-BqhK7OU8.webp`,import.meta.url).href,wk=new URL(`armor_hat_02-DmJH02Dj.webp`,import.meta.url).href,Tk=new URL(`armor_hat_03-FCc5LaJj.webp`,import.meta.url).href,Ek=new URL(`armor_helm_01-DH-ma5GW.webp`,import.meta.url).href,eA=new URL(`armor_helm_02-D19tYaef.webp`,import.meta.url).href,tA=new URL(`armor_helm_03-BQ__hZL5.webp`,import.meta.url).href,nA=new URL(`armor_hood_01-BmsaE2Nf.webp`,import.meta.url).href,rA=new URL(`armor_hood_02-D4WtPbHv.webp`,import.meta.url).href,iA=new URL(`armor_hood_03-CnGacfKo.webp`,import.meta.url).href,aA=new URL(`armor_plate_01-Cen46JEF.webp`,import.meta.url).href,oA=new URL(`armor_plate_02-D23-Wa0j.webp`,import.meta.url).href,sA=new URL(`armor_plate_03-siEgGGEu.webp`,import.meta.url).href,cA=new URL(`armor_robe_01-C_45NGMl.webp`,import.meta.url).href,lA=new URL(`armor_robe_02-CTxoLglz.webp`,import.meta.url).href,uA=new URL(`armor_robe_03-BvMDdxXm.webp`,import.meta.url).href,dA=new URL(`armor_shield_01-DZdQOOem.webp`,import.meta.url).href,fA=new URL(`armor_shield_02-DxvyStdr.webp`,import.meta.url).href,pA=new URL(`armor_shield_03-BWbJvt0E.webp`,import.meta.url).href,mA=new URL(`armor_suit_01-fKyk5MgQ.webp`,import.meta.url).href,hA=new URL(`armor_suit_02-BpX7NRYR.webp`,import.meta.url).href,gA=new URL(`armor_suit_03-CO4aGO-W.webp`,import.meta.url).href,_A=new URL(`armor_vest_01-DxEyJZZe.webp`,import.meta.url).href,vA=new URL(`armor_vest_02-Cxf8Gn5b.webp`,import.meta.url).href,yA=new URL(`armor_vest_03-tVtjuB3x.webp`,import.meta.url).href,bA=new URL(`trinket_abacus_01-Ca-eel_U.webp`,import.meta.url).href,xA=new URL(`trinket_abacus_02-hpdc--M2.webp`,import.meta.url).href,SA=new URL(`trinket_abacus_03-Dmt4AHxJ.webp`,import.meta.url).href,CA=new URL(`trinket_amulet_01-BzauV4av.webp`,import.meta.url).href,wA=new URL(`trinket_amulet_02-wiqBlbQG.webp`,import.meta.url).href,TA=new URL(`trinket_amulet_03-C8e36zlf.webp`,import.meta.url).href,EA=new URL(`trinket_clipboard_01-CXPu-grt.webp`,import.meta.url).href,ej=new URL(`trinket_clipboard_02-BWcHk7Mg.webp`,import.meta.url).href,tj=new URL(`trinket_clipboard_03-DSbRQQMQ.webp`,import.meta.url).href,nj=new URL(`trinket_coin_01-N4Zs7t47.webp`,import.meta.url).href,rj=new URL(`trinket_coin_02-BssXlC0g.webp`,import.meta.url).href,ij=new URL(`trinket_coin_03-DN2D7OQP.webp`,import.meta.url).href,aj=new URL(`trinket_cufflinks_01-Daq-1KWp.webp`,import.meta.url).href,oj=new URL(`trinket_cufflinks_02-DywsbVIK.webp`,import.meta.url).href,sj=new URL(`trinket_cufflinks_03-uoJY8H9E.webp`,import.meta.url).href,cj=new URL(`trinket_fan_01-DARIJT4m.webp`,import.meta.url).href,lj=new URL(`trinket_fan_02-DtYLFEZs.webp`,import.meta.url).href,uj=new URL(`trinket_fan_03-BQzx-6K_.webp`,import.meta.url).href,dj=new URL(`trinket_hourglass_01-CpO7stP8.webp`,import.meta.url).href,fj=new URL(`trinket_hourglass_02-BbVLdWYN.webp`,import.meta.url).href,pj=new URL(`trinket_hourglass_03-BgUNBTTM.webp`,import.meta.url).href,mj=new URL(`trinket_inkwell_01-DFXLcSHD.webp`,import.meta.url).href,hj=new URL(`trinket_inkwell_02-CP5JbY3e.webp`,import.meta.url).href,gj=new URL(`trinket_inkwell_03-DDSEvq6Z.webp`,import.meta.url).href,_j=new URL(`trinket_jar_01-1xkml_0o.webp`,import.meta.url).href,vj=new URL(`trinket_jar_02-C0RZDeIT.webp`,import.meta.url).href,yj=new URL(`trinket_jar_03-DDhf0VNv.webp`,import.meta.url).href,bj=new URL(`trinket_lanyard_01-dJoRu18Y.webp`,import.meta.url).href,xj=new URL(`trinket_lanyard_02-N3h1uojH.webp`,import.meta.url).href,Sj=new URL(`trinket_lanyard_03-k_hXbAKV.webp`,import.meta.url).href,Cj=new URL(`trinket_mug_01-Cz6erYjQ.webp`,import.meta.url).href,wj=new URL(`trinket_mug_02-CsZ44sjK.webp`,import.meta.url).href,Tj=new URL(`trinket_mug_03-Ck946p4_.webp`,import.meta.url).href,Ej=new URL(`trinket_piggy_bank_01-DXUtLyLy.webp`,import.meta.url).href,eM=new URL(`trinket_piggy_bank_02-BEqBb-Do.webp`,import.meta.url).href,tM=new URL(`trinket_piggy_bank_03-C40BE-zV.webp`,import.meta.url).href,nM=new URL(`trinket_plant_01-BTSySdrl.webp`,import.meta.url).href,rM=new URL(`trinket_plant_02-BIGw9PB5.webp`,import.meta.url).href,iM=new URL(`trinket_plant_03-D2fCjnNa.webp`,import.meta.url).href,aM=new URL(`trinket_ring_01-BoUd0yWl.webp`,import.meta.url).href,oM=new URL(`trinket_ring_02-R_-p5RHa.webp`,import.meta.url).href,sM=new URL(`trinket_ring_03-DtnZod4v.webp`,import.meta.url).href,cM=new URL(`trinket_stamp_01-D3MBXvFJ.webp`,import.meta.url).href,lM=new URL(`trinket_stamp_02-CdW4YJCM.webp`,import.meta.url).href,uM=new URL(`trinket_stamp_03-D4oGHhSw.webp`,import.meta.url).href,dM=new URL(`trinket_whistle_01-YZUmtSjc.webp`,import.meta.url).href,fM=new URL(`trinket_whistle_02-BRoVLvRV.webp`,import.meta.url).href,pM=new URL(`trinket_whistle_03-BUFbf0MV.webp`,import.meta.url).href,mM=new URL(`weapon_axe_01-BiIFbMZe.webp`,import.meta.url).href,hM=new URL(`weapon_axe_02-vT-LgIaR.webp`,import.meta.url).href,gM=new URL(`weapon_axe_03-Boiu0Se8.webp`,import.meta.url).href,_M=new URL(`weapon_bow_01-keviIRiC.webp`,import.meta.url).href,vM=new URL(`weapon_bow_02-Cv-tS662.webp`,import.meta.url).href,yM=new URL(`weapon_bow_03-DDfh4rpC.webp`,import.meta.url).href,bM=new URL(`weapon_crossbow_01-yp8y58y1.webp`,import.meta.url).href,xM=new URL(`weapon_crossbow_02-BlJ8J2aA.webp`,import.meta.url).href,SM=new URL(`weapon_crossbow_03-l9A7b0b-.webp`,import.meta.url).href,CM=new URL(`weapon_dagger_01-BddpYLjO.webp`,import.meta.url).href,wM=new URL(`weapon_dagger_02-BGQig-le.webp`,import.meta.url).href,TM=new URL(`weapon_dagger_03-BFYpn3S1.webp`,import.meta.url).href,EM=new URL(`weapon_fist_01-B9vXBGfa.webp`,import.meta.url).href,eN=new URL(`weapon_fist_02-BdtVfv0T.webp`,import.meta.url).href,tN=new URL(`weapon_fist_03-DdZRVL8G.webp`,import.meta.url).href,nN=new URL(`weapon_hammer_01-CevEK3uh.webp`,import.meta.url).href,rN=new URL(`weapon_hammer_02-DI6z2GPs.webp`,import.meta.url).href,iN=new URL(`weapon_hammer_03-BwoAaoS1.webp`,import.meta.url).href,aN=new URL(`weapon_kitchen_01-Dca4qWQc.webp`,import.meta.url).href,oN=new URL(`weapon_kitchen_02-D0IrB_4g.webp`,import.meta.url).href,sN=new URL(`weapon_kitchen_03-DHXZwpOb.webp`,import.meta.url).href,cN=new URL(`weapon_mace_01-CQqAegvq.webp`,import.meta.url).href,lN=new URL(`weapon_mace_02-CiWiw6oS.webp`,import.meta.url).href,uN=new URL(`weapon_mace_03-Cb6t1UsP.webp`,import.meta.url).href,dN=new URL(`weapon_scepter_01-Bf3E11hW.webp`,import.meta.url).href,fN=new URL(`weapon_scepter_02-D1RJPWvm.webp`,import.meta.url).href,pN=new URL(`weapon_scepter_03-C_XzADzl.webp`,import.meta.url).href,mN=new URL(`weapon_spear_01-Dsv-_xPt.webp`,import.meta.url).href,hN=new URL(`weapon_spear_02-C05GQcQJ.webp`,import.meta.url).href,gN=new URL(`weapon_spear_03-BojQ8NJa.webp`,import.meta.url).href,_N=new URL(`weapon_staff_01-DH_fPGfT.webp`,import.meta.url).href,vN=new URL(`weapon_staff_02-tyBAyBtD.webp`,import.meta.url).href,yN=new URL(`weapon_staff_03-D-m71hlf.webp`,import.meta.url).href,bN=new URL(`weapon_stationery_01-C7MZi5SO.webp`,import.meta.url).href,xN=new URL(`weapon_stationery_02-D2tKI_5e.webp`,import.meta.url).href,SN=new URL(`weapon_stationery_03-dWHkioEF.webp`,import.meta.url).href,CN=new URL(`weapon_sword_steel_01-Ddo2nA9n.webp`,import.meta.url).href,wN=new URL(`weapon_sword_steel_02-BEi3vKi9.webp`,import.meta.url).href,TN=new URL(`weapon_sword_steel_03-DUOBMszq.webp`,import.meta.url).href,EN=new URL(`weapon_sword_wood_01-D4LD9TOh.webp`,import.meta.url).href,eP=new URL(`weapon_sword_wood_02-Dd8pRn4J.webp`,import.meta.url).href,tP=new URL(`weapon_sword_wood_03-BVmvZzeu.webp`,import.meta.url).href,nP=new URL(`weapon_wand_01-CakwGNwX.webp`,import.meta.url).href,rP=new URL(`weapon_wand_02-rLASEBgY.webp`,import.meta.url).href,iP=new URL(`weapon_wand_03-Bk48WSYg.webp`,import.meta.url).href,aP=new URL(`weapon_whip_01-WWuMRHEc.webp`,import.meta.url).href,oP=new URL(`weapon_whip_02-Lc1LK9ui.webp`,import.meta.url).href,sP=new URL(`weapon_whip_03--W89zbIa.webp`,import.meta.url).href,cP=new URL(`board-0--kp2fd4z.webp`,import.meta.url).href,lP=new URL(`board-1-DAb6Z3nO.webp`,import.meta.url).href,uP=new URL(`board-10-CMxlAfSn.webp`,import.meta.url).href,dP=new URL(`board-11-H6Yi1MF3.webp`,import.meta.url).href,fP=new URL(`board-12-DnnuLPTT.webp`,import.meta.url).href,pP=new URL(`board-13-DwsJzyqD.webp`,import.meta.url).href,mP=new URL(`board-14-HxDxEGHU.webp`,import.meta.url).href,hP=new URL(`board-15-fvYsxxCm.webp`,import.meta.url).href,gP=new URL(`board-2-DW0exAS7.webp`,import.meta.url).href,_P=new URL(`board-3-bjO8vwYF.webp`,import.meta.url).href,vP=new URL(`board-4-CGfvFnTP.webp`,import.meta.url).href,yP=new URL(`board-5-BmMvgfWm.webp`,import.meta.url).href,bP=new URL(`board-6-CIp_SIFr.webp`,import.meta.url).href,xP=new URL(`board-7-BrQetbjK.webp`,import.meta.url).href,SP=new URL(`board-8-BEnKWmAy.webp`,import.meta.url).href,CP=new URL(`board-9-EFt2Cyr9.webp`,import.meta.url).href,wP=new URL(`traps-0-DmpZOrML.webp`,import.meta.url).href,TP=new URL(`traps-1-BCfOADRy.webp`,import.meta.url).href,EP=new URL(`traps-10-BWYkmeb0.webp`,import.meta.url).href,eF=new URL(`traps-2-DXBK2q2j.webp`,import.meta.url).href,tF=new URL(`traps-3-DtxFevhS.webp`,import.meta.url).href,nF=new URL(`traps-4-BWZqfGx4.webp`,import.meta.url).href,rF=new URL(`traps-5-BSA4-kec.webp`,import.meta.url).href,iF=new URL(`traps-6-CW5SjZfp.webp`,import.meta.url).href,aF=new URL(`traps-7-COfMbvlw.webp`,import.meta.url).href,oF=new URL(`traps-8-Bmt6jZvk.webp`,import.meta.url).href,sF=new URL(`traps-9-D6bstNRC.webp`,import.meta.url).href,cF=new URL(`archdemon_vp_01-DgDNCWb2.webp`,import.meta.url).href,lF=new URL(`archdemon_vp_02-DmHQ8HDV.webp`,import.meta.url).href,uF=new URL(`banshee_receptionist_01-DZF0gToU.webp`,import.meta.url).href,dF=new URL(`banshee_receptionist_02-DySdV79m.webp`,import.meta.url).href,fF=new URL(`beholder_auditor_01-CqVs6COq.webp`,import.meta.url).href,pF=new URL(`beholder_auditor_02-BNI0i-vt.webp`,import.meta.url).href,mF=new URL(`brimstone_golem_doorman_01-hQ1Af97p.webp`,import.meta.url).href,hF=new URL(`brimstone_golem_doorman_02-d0jfWZOX.webp`,import.meta.url).href,gF=new URL(`chimera_liaison_01-DgsBYhvM.webp`,import.meta.url).href,_F=new URL(`chimera_liaison_02-2G5D6f45.webp`,import.meta.url).href,vF=new URL(`djinn_concierge_01-iIPuvPDY.webp`,import.meta.url).href,yF=new URL(`djinn_concierge_02-2URK9XM5.webp`,import.meta.url).href,bF=new URL(`dragon_cfo_01-e6IhUm1-.webp`,import.meta.url).href,xF=new URL(`dragon_cfo_02-1PokUQPr.webp`,import.meta.url).href,SF=new URL(`fallen_angel_chaplain_01-C9KNdQfD.webp`,import.meta.url).href,CF=new URL(`fallen_angel_chaplain_02-DLBHUfLg.webp`,import.meta.url).href,wF=new URL(`goblin_grunt_a_01-B-28flyj.webp`,import.meta.url).href,TF=new URL(`goblin_grunt_a_02-izdP96EX.webp`,import.meta.url).href,EF=new URL(`goblin_grunt_a_03-vUGdD4Hl.webp`,import.meta.url).href,eI=new URL(`goblin_grunt_a_04-qRVm8ECW.webp`,import.meta.url).href,tI=new URL(`goblin_grunt_a_05-Bwe9-Fyu.webp`,import.meta.url).href,nI=new URL(`goblin_grunt_a_06-CSUrHF5m.webp`,import.meta.url).href,rI=new URL(`goblin_grunt_a_07-BML2RH1r.webp`,import.meta.url).href,iI=new URL(`goblin_grunt_a_08-D6IuI1XI.webp`,import.meta.url).href,aI=new URL(`goblin_grunt_a_09-C6BcFaM1.webp`,import.meta.url).href,oI=new URL(`goblin_grunt_a_10-CoZiY6--.webp`,import.meta.url).href,sI=new URL(`goblin_grunt_a_11-DmGyaOip.webp`,import.meta.url).href,cI=new URL(`goblin_grunt_a_12-DwvK2NVw.webp`,import.meta.url).href,lI=new URL(`goblin_grunt_b_01-4sfgnQTP.webp`,import.meta.url).href,uI=new URL(`goblin_grunt_b_02-Cj4zUPqG.webp`,import.meta.url).href,dI=new URL(`goblin_grunt_b_03-C3oRf-Z4.webp`,import.meta.url).href,fI=new URL(`goblin_grunt_b_04-CO0fuA7N.webp`,import.meta.url).href,pI=new URL(`goblin_grunt_b_05-CdVkvitG.webp`,import.meta.url).href,mI=new URL(`goblin_grunt_b_06-bIcYPtXZ.webp`,import.meta.url).href,hI=new URL(`goblin_grunt_b_07-LH5arycc.webp`,import.meta.url).href,gI=new URL(`goblin_grunt_b_08-D0kEO_Vp.webp`,import.meta.url).href,_I=new URL(`goblin_grunt_b_09-CokD0VjK.webp`,import.meta.url).href,vI=new URL(`goblin_grunt_b_10-C5gFDWlt.webp`,import.meta.url).href,yI=new URL(`goblin_grunt_b_11-BeRHO-Ul.webp`,import.meta.url).href,bI=new URL(`goblin_grunt_b_12-CBjRBgMM.webp`,import.meta.url).href,xI=new URL(`goblin_shaman_a_01-dE1gNXhH.webp`,import.meta.url).href,SI=new URL(`goblin_shaman_a_02-CFDyzca7.webp`,import.meta.url).href,CI=new URL(`goblin_shaman_a_03-B7SVj3Lt.webp`,import.meta.url).href,wI=new URL(`goblin_shaman_a_04-B9YK1Zus.webp`,import.meta.url).href,TI=new URL(`goblin_shaman_a_05-ByX_k3D3.webp`,import.meta.url).href,EI=new URL(`goblin_shaman_a_06-CCB97owJ.webp`,import.meta.url).href,eL=new URL(`goblin_shaman_a_07-BZBhgnOZ.webp`,import.meta.url).href,tL=new URL(`goblin_shaman_a_08-CF56fYDI.webp`,import.meta.url).href,nL=new URL(`goblin_shaman_a_09-C4uRILrH.webp`,import.meta.url).href,rL=new URL(`goblin_shaman_a_10-CBjy5hkp.webp`,import.meta.url).href,iL=new URL(`goblin_shaman_a_11-BLJnxorZ.webp`,import.meta.url).href,aL=new URL(`goblin_shaman_a_12-ByO2G3Bq.webp`,import.meta.url).href,oL=new URL(`goblin_shaman_b_01-CI4Elj5J.webp`,import.meta.url).href,sL=new URL(`goblin_shaman_b_02-AEZJSXgO.webp`,import.meta.url).href,cL=new URL(`goblin_shaman_b_03-mv9qGofS.webp`,import.meta.url).href,lL=new URL(`goblin_shaman_b_04-CqbYqD3O.webp`,import.meta.url).href,uL=new URL(`goblin_shaman_b_05-BovI7AyH.webp`,import.meta.url).href,dL=new URL(`goblin_shaman_b_06-BxbWPiVS.webp`,import.meta.url).href,fL=new URL(`goblin_shaman_b_07-Cg1p3oXI.webp`,import.meta.url).href,pL=new URL(`goblin_shaman_b_08-cYL1p5Lr.webp`,import.meta.url).href,mL=new URL(`goblin_shaman_b_09-DkgZBFCH.webp`,import.meta.url).href,hL=new URL(`goblin_shaman_b_10-B2-KPNos.webp`,import.meta.url).href,gL=new URL(`goblin_shaman_b_11-Q6n90iiB.webp`,import.meta.url).href,_L=new URL(`goblin_shaman_b_12-DL3CDcq4.webp`,import.meta.url).href,vL=new URL(`hydra_board_member_01-Byy-u2-T.webp`,import.meta.url).href,yL=new URL(`hydra_board_member_02-C-Q1nobb.webp`,import.meta.url).href,bL=new URL(`imp_marketing_a_01-DfZE3PyE.webp`,import.meta.url).href,xL=new URL(`imp_marketing_a_02-BYTtryC8.webp`,import.meta.url).href,SL=new URL(`imp_marketing_a_03-YaFB97wt.webp`,import.meta.url).href,CL=new URL(`imp_marketing_a_04-KJAKvw1g.webp`,import.meta.url).href,wL=new URL(`imp_marketing_a_05-CbAXPYLO.webp`,import.meta.url).href,TL=new URL(`imp_marketing_a_06-GOlmVTNF.webp`,import.meta.url).href,EL=new URL(`imp_marketing_a_07-BKfMrP8a.webp`,import.meta.url).href,eR=new URL(`imp_marketing_a_08-CtnTsePS.webp`,import.meta.url).href,tR=new URL(`imp_marketing_a_09-DrdaeXYJ.webp`,import.meta.url).href,nR=new URL(`imp_marketing_a_10-CFf5QGhB.webp`,import.meta.url).href,rR=new URL(`imp_marketing_a_11-D6ZelOI1.webp`,import.meta.url).href,iR=new URL(`imp_marketing_a_12-D0qtYVvR.webp`,import.meta.url).href,aR=new URL(`imp_marketing_b_01-CP3nQ-Q1.webp`,import.meta.url).href,oR=new URL(`imp_marketing_b_02-B_oRshHp.webp`,import.meta.url).href,sR=new URL(`imp_marketing_b_03-BZ01ChiZ.webp`,import.meta.url).href,cR=new URL(`imp_marketing_b_04-CulsijvK.webp`,import.meta.url).href,lR=new URL(`imp_marketing_b_05-BLapfVPr.webp`,import.meta.url).href,uR=new URL(`imp_marketing_b_06-DheGUNGv.webp`,import.meta.url).href,dR=new URL(`imp_marketing_b_07-C1DGd6nY.webp`,import.meta.url).href,fR=new URL(`imp_marketing_b_08-CbLnjcTu.webp`,import.meta.url).href,pR=new URL(`imp_marketing_b_09-AD7DpZia.webp`,import.meta.url).href,mR=new URL(`imp_marketing_b_10-BJq8Qbn5.webp`,import.meta.url).href,hR=new URL(`imp_marketing_b_11-B0X_VOin.webp`,import.meta.url).href,gR=new URL(`imp_marketing_b_12-BNfE0sk0.webp`,import.meta.url).href,_R=new URL(`kraken_logistics_chief_01-xXzsvlED.webp`,import.meta.url).href,vR=new URL(`kraken_logistics_chief_02-CvgvVW0T.webp`,import.meta.url).href,yR=new URL(`mimic_accountant_a_01-BPQfuSsb.webp`,import.meta.url).href,bR=new URL(`mimic_accountant_a_02-G5sPs-_c.webp`,import.meta.url).href,xR=new URL(`mimic_accountant_a_03-EQKowoCa.webp`,import.meta.url).href,SR=new URL(`mimic_accountant_a_04-DqQXi09h.webp`,import.meta.url).href,CR=new URL(`mimic_accountant_a_05-Dt9uSIW-.webp`,import.meta.url).href,wR=new URL(`mimic_accountant_a_06-DvqMrCW5.webp`,import.meta.url).href,TR=new URL(`mimic_accountant_a_07-CzbgJKoP.webp`,import.meta.url).href,ER=new URL(`mimic_accountant_a_08-luhmkIbK.webp`,import.meta.url).href,ez=new URL(`mimic_accountant_a_09-BBxXMACF.webp`,import.meta.url).href,tz=new URL(`mimic_accountant_a_10-8hlCiYpa.webp`,import.meta.url).href,nz=new URL(`mimic_accountant_a_11-CpnqtLzp.webp`,import.meta.url).href,rz=new URL(`mimic_accountant_a_12-BjpwweYc.webp`,import.meta.url).href,iz=new URL(`mimic_accountant_b_01-6Xgv7NEk.webp`,import.meta.url).href,az=new URL(`mimic_accountant_b_02-Cuhz651X.webp`,import.meta.url).href,oz=new URL(`mimic_accountant_b_03-C61CLp-c.webp`,import.meta.url).href,sz=new URL(`mimic_accountant_b_04-Cp0Z_Dto.webp`,import.meta.url).href,cz=new URL(`mimic_accountant_b_05-BlcPbTTl.webp`,import.meta.url).href,lz=new URL(`mimic_accountant_b_06-CGPb1tPz.webp`,import.meta.url).href,uz=new URL(`mimic_accountant_b_07-ZYtmPLeF.webp`,import.meta.url).href,dz=new URL(`mimic_accountant_b_08-ByhMXofQ.webp`,import.meta.url).href,fz=new URL(`mimic_accountant_b_09-CpAVLz6v.webp`,import.meta.url).href,pz=new URL(`mimic_accountant_b_10-BtL9U8cF.webp`,import.meta.url).href,mz=new URL(`mimic_accountant_b_11-BtEKpDmT.webp`,import.meta.url).href,hz=new URL(`mimic_accountant_b_12-DOhxOBPD.webp`,import.meta.url).href,gz=new URL(`office_staff_a_01-XJRd5AOO.webp`,import.meta.url).href,_z=new URL(`office_staff_a_02-YfvmyJ2G.webp`,import.meta.url).href,vz=new URL(`office_staff_a_03-DC1usnaA.webp`,import.meta.url).href,yz=new URL(`office_staff_a_04-DmLdUqWQ.webp`,import.meta.url).href,bz=new URL(`office_staff_a_05-0MDSPUt-.webp`,import.meta.url).href,xz=new URL(`office_staff_a_06-CKGcTf57.webp`,import.meta.url).href,Sz=new URL(`office_staff_a_07-BUaApqho.webp`,import.meta.url).href,Cz=new URL(`office_staff_a_08-B_DWeKA7.webp`,import.meta.url).href,wz=new URL(`office_staff_a_09-CC9c-rzL.webp`,import.meta.url).href,Tz=new URL(`office_staff_a_10-tVc6zx8q.webp`,import.meta.url).href,Ez=new URL(`office_staff_a_11-vYOeWavU.webp`,import.meta.url).href,eB=new URL(`office_staff_a_12-8L2Ag7ht.webp`,import.meta.url).href,tB=new URL(`office_staff_b_01-CvykNuZa.webp`,import.meta.url).href,nB=new URL(`office_staff_b_02-B4sOueQd.webp`,import.meta.url).href,rB=new URL(`office_staff_b_03-CQrFTO02.webp`,import.meta.url).href,iB=new URL(`office_staff_b_04-rPgtMbcZ.webp`,import.meta.url).href,aB=new URL(`office_staff_b_05-B3EoNKos.webp`,import.meta.url).href,oB=new URL(`office_staff_b_06-DZILL06l.webp`,import.meta.url).href,sB=new URL(`office_staff_b_07-BHRJHOXK.webp`,import.meta.url).href,cB=new URL(`office_staff_b_08-zObpHGuP.webp`,import.meta.url).href,lB=new URL(`office_staff_b_09-BeXAWeoz.webp`,import.meta.url).href,uB=new URL(`office_staff_b_10-Bo9nNYET.webp`,import.meta.url).href,dB=new URL(`office_staff_b_11-CQSzCZH5.webp`,import.meta.url).href,fB=new URL(`office_staff_b_12-B6PLKTwg.webp`,import.meta.url).href,pB=new URL(`ogre_bouncer_a_01-C7qWSWoB.webp`,import.meta.url).href,mB=new URL(`ogre_bouncer_a_02-DkfOoQtA.webp`,import.meta.url).href,hB=new URL(`ogre_bouncer_a_03-t56vn3kA.webp`,import.meta.url).href,gB=new URL(`ogre_bouncer_a_04-BCWrRJIl.webp`,import.meta.url).href,_B=new URL(`ogre_bouncer_a_05-DpWeU5z8.webp`,import.meta.url).href,vB=new URL(`ogre_bouncer_a_06-BE5xThWb.webp`,import.meta.url).href,yB=new URL(`ogre_bouncer_a_07-DS4esdIc.webp`,import.meta.url).href,bB=new URL(`ogre_bouncer_a_08-BIC6rG7y.webp`,import.meta.url).href,xB=new URL(`ogre_bouncer_a_09-B4dzEwq5.webp`,import.meta.url).href,SB=new URL(`ogre_bouncer_a_10-CbAbUXEu.webp`,import.meta.url).href,CB=new URL(`ogre_bouncer_a_11-D4PnjilA.webp`,import.meta.url).href,wB=new URL(`ogre_bouncer_a_12-v6nlgwWJ.webp`,import.meta.url).href,TB=new URL(`ogre_bouncer_b_01-MAqyr9uS.webp`,import.meta.url).href,EB=new URL(`ogre_bouncer_b_02-DT9_sToH.webp`,import.meta.url).href,eV=new URL(`ogre_bouncer_b_03-D6yJ9xSw.webp`,import.meta.url).href,tV=new URL(`ogre_bouncer_b_04-B4z0JUzE.webp`,import.meta.url).href,nV=new URL(`ogre_bouncer_b_05-Dgi8C-1l.webp`,import.meta.url).href,rV=new URL(`ogre_bouncer_b_06-CyhMLoVK.webp`,import.meta.url).href,iV=new URL(`ogre_bouncer_b_07-D1L62oCO.webp`,import.meta.url).href,aV=new URL(`ogre_bouncer_b_08-PF4rhdRH.webp`,import.meta.url).href,oV=new URL(`ogre_bouncer_b_09-KSsYQ3mE.webp`,import.meta.url).href,sV=new URL(`ogre_bouncer_b_10-jsNpgET0.webp`,import.meta.url).href,cV=new URL(`ogre_bouncer_b_11-CDajnYKT.webp`,import.meta.url).href,lV=new URL(`ogre_bouncer_b_12-CmKrwFji.webp`,import.meta.url).href,uV=new URL(`plague_doctor_01-DkWGCzLd.webp`,import.meta.url).href,dV=new URL(`plague_doctor_02-OUS2ua1p.webp`,import.meta.url).href,fV=new URL(`skeleton_clerk_a_01-E3JZ4oKx.webp`,import.meta.url).href,pV=new URL(`skeleton_clerk_a_02-CqvJOGPo.webp`,import.meta.url).href,mV=new URL(`skeleton_clerk_a_03-QDZZ8Ii1.webp`,import.meta.url).href,hV=new URL(`skeleton_clerk_a_04-wzO5bhVZ.webp`,import.meta.url).href,gV=new URL(`skeleton_clerk_a_05-NF6Ke0bP.webp`,import.meta.url).href,_V=new URL(`skeleton_clerk_a_06-CM-yJpBg.webp`,import.meta.url).href,vV=new URL(`skeleton_clerk_a_07-q3yv-wjc.webp`,import.meta.url).href,yV=new URL(`skeleton_clerk_a_08-DmsDA5R8.webp`,import.meta.url).href,bV=new URL(`skeleton_clerk_a_09-C5InBsEj.webp`,import.meta.url).href,xV=new URL(`skeleton_clerk_a_10-3l13A93n.webp`,import.meta.url).href,SV=new URL(`skeleton_clerk_a_11-GYpTnmnj.webp`,import.meta.url).href,CV=new URL(`skeleton_clerk_a_12-CwVF94wG.webp`,import.meta.url).href,wV=new URL(`skeleton_clerk_b_01-Dxx48txg.webp`,import.meta.url).href,TV=new URL(`skeleton_clerk_b_02-CVQZm4P0.webp`,import.meta.url).href,EV=new URL(`skeleton_clerk_b_03-YX9qhGFH.webp`,import.meta.url).href,eH=new URL(`skeleton_clerk_b_04-Davnj-xh.webp`,import.meta.url).href,tH=new URL(`skeleton_clerk_b_05-CN_1_-3-.webp`,import.meta.url).href,nH=new URL(`skeleton_clerk_b_06-DCWUyaNd.webp`,import.meta.url).href,rH=new URL(`skeleton_clerk_b_07-CJ1hLJm6.webp`,import.meta.url).href,iH=new URL(`skeleton_clerk_b_08-CCQMDU8m.webp`,import.meta.url).href,aH=new URL(`skeleton_clerk_b_09-1-PI-90Q.webp`,import.meta.url).href,oH=new URL(`skeleton_clerk_b_10-BqNoa5rI.webp`,import.meta.url).href,sH=new URL(`skeleton_clerk_b_11-Dal2yu_Z.webp`,import.meta.url).href,cH=new URL(`skeleton_clerk_b_12-C2nto-oU.webp`,import.meta.url).href,lH=new URL(`slime_intern_a_01-DGF5FgDG.webp`,import.meta.url).href,uH=new URL(`slime_intern_a_02-EyDHo7yT.webp`,import.meta.url).href,dH=new URL(`slime_intern_a_03-Dybxc6-O.webp`,import.meta.url).href,fH=new URL(`slime_intern_a_04-DgKVigdg.webp`,import.meta.url).href,pH=new URL(`slime_intern_a_05-LWWY21DE.webp`,import.meta.url).href,mH=new URL(`slime_intern_a_06-YpU_3d_V.webp`,import.meta.url).href,hH=new URL(`slime_intern_a_07-DRH-UzDl.webp`,import.meta.url).href,gH=new URL(`slime_intern_a_08-DE5LO963.webp`,import.meta.url).href,_H=new URL(`slime_intern_a_09-ZIt0lrnP.webp`,import.meta.url).href,vH=new URL(`slime_intern_a_10-BGk21nr0.webp`,import.meta.url).href,yH=new URL(`slime_intern_a_11-C7oi_5eS.webp`,import.meta.url).href,bH=new URL(`slime_intern_a_12-lLP46hHJ.webp`,import.meta.url).href,xH=new URL(`slime_intern_b_01-CQViyyJ3.webp`,import.meta.url).href,SH=new URL(`slime_intern_b_02-CAszRCAu.webp`,import.meta.url).href,CH=new URL(`slime_intern_b_03-DLh-Xqtp.webp`,import.meta.url).href,wH=new URL(`slime_intern_b_04-9I1SwLb8.webp`,import.meta.url).href,TH=new URL(`slime_intern_b_05-_aO9nCZj.webp`,import.meta.url).href,EH=new URL(`slime_intern_b_06-D_xyeL4a.webp`,import.meta.url).href,eU=new URL(`slime_intern_b_07-ftKrT6_y.webp`,import.meta.url).href,tU=new URL(`slime_intern_b_08-mwgi8WrJ.webp`,import.meta.url).href,nU=new URL(`slime_intern_b_09-D64PHkTG.webp`,import.meta.url).href,rU=new URL(`slime_intern_b_10-DQuCFobd.webp`,import.meta.url).href,iU=new URL(`slime_intern_b_11-BX_R5U5M.webp`,import.meta.url).href,aU=new URL(`slime_intern_b_12-DGo2yVg1.webp`,import.meta.url).href,oU=new URL(`spider_hr_a_01-BnZ0l9v9.webp`,import.meta.url).href,sU=new URL(`spider_hr_a_02-Cjd0PxlG.webp`,import.meta.url).href,cU=new URL(`spider_hr_a_03-CRca9SSj.webp`,import.meta.url).href,lU=new URL(`spider_hr_a_04-DeMIA_YC.webp`,import.meta.url).href,uU=new URL(`spider_hr_a_05-DtM-aFQc.webp`,import.meta.url).href,dU=new URL(`spider_hr_a_06-Bu12kUDK.webp`,import.meta.url).href,fU=new URL(`spider_hr_a_07-D9dsWQ0O.webp`,import.meta.url).href,pU=new URL(`spider_hr_a_08-45yUZVwE.webp`,import.meta.url).href,mU=new URL(`spider_hr_a_09-BLkyOjqu.webp`,import.meta.url).href,hU=new URL(`spider_hr_a_10-OM4w7MMs.webp`,import.meta.url).href,gU=new URL(`spider_hr_a_11-CAALujJp.webp`,import.meta.url).href,_U=new URL(`spider_hr_a_12-B5qei98J.webp`,import.meta.url).href,vU=new URL(`spider_hr_b_01-D8UiyvE-.webp`,import.meta.url).href,yU=new URL(`spider_hr_b_02-D8rOxByW.webp`,import.meta.url).href,bU=new URL(`spider_hr_b_03-BYMedXF1.webp`,import.meta.url).href,xU=new URL(`spider_hr_b_04-CBaqjfSu.webp`,import.meta.url).href,SU=new URL(`spider_hr_b_05-ule3NWhQ.webp`,import.meta.url).href,CU=new URL(`spider_hr_b_06-SII2IsID.webp`,import.meta.url).href,wU=new URL(`spider_hr_b_07-MytIxQkd.webp`,import.meta.url).href,TU=new URL(`spider_hr_b_08-CDJdsgp1.webp`,import.meta.url).href,EU=new URL(`spider_hr_b_09-B9FN7K5E.webp`,import.meta.url).href,eW=new URL(`spider_hr_b_10-C1Y1P00Y.webp`,import.meta.url).href,tW=new URL(`spider_hr_b_11-NwKzto14.webp`,import.meta.url).href,nW=new URL(`spider_hr_b_12-B7uD-28w.webp`,import.meta.url).href,rW=new URL(`wraith_auditor_01-DDETLjiy.webp`,import.meta.url).href,iW=new URL(`wraith_auditor_02-D6LZCq4b.webp`,import.meta.url).href,aW=new URL(`champion_archmage-DDXHBJha.webp`,import.meta.url).href,oW=new URL(`champion_bard-DKm4yaey.webp`,import.meta.url).href,sW=new URL(`champion_paladin-WHRGiY7L.webp`,import.meta.url).href,cW=new URL(`basement-boss_final-DHHhIUxO.webp`,import.meta.url).href,lW=new URL(`basement-boss_mid-DoojU4tN.webp`,import.meta.url).href,uW=new URL(`basement-boss_mini-0JFMZdQ9.webp`,import.meta.url).href,dW=new URL(`crypt-boss_final-EBp0ni_M.webp`,import.meta.url).href,fW=new URL(`crypt-boss_mid-D4rrMVD2.webp`,import.meta.url).href,pW=new URL(`crypt-boss_mini-g_xzjhOg.webp`,import.meta.url).href,mW=new URL(`foundry-battle-BCu55nmg.webp`,import.meta.url).href,hW=new URL(`foundry-boss_final-CO28cLDX.webp`,import.meta.url).href,gW=new URL(`foundry-boss_mid-CuocTqKv.webp`,import.meta.url).href,_W=new URL(`foundry-boss_mini-CAIkjqwY.webp`,import.meta.url).href,vW=new URL(`kitchen-battle-FNZCyoQp.webp`,import.meta.url).href,yW=new URL(`kitchen-boss_final-RzBVf6en.webp`,import.meta.url).href,bW=new URL(`kitchen-boss_mid-PsP0eevg.webp`,import.meta.url).href,xW=new URL(`kitchen-boss_mini-Dq1mlQO4.webp`,import.meta.url).href,SW=new URL(`postal-battle-BSoeKBRl.webp`,import.meta.url).href,CW=new URL(`postal-boss_final-BpWe_qaf.webp`,import.meta.url).href,wW=new URL(`postal-boss_mid-DTEu1lJb.webp`,import.meta.url).href,TW=new URL(`postal-boss_mini-BkA68RpG.webp`,import.meta.url).href,EW=new URL(`sewer-battle-BEvQO9N8.webp`,import.meta.url).href,eG=new URL(`sewer-boss_final-0lUzN_4H.webp`,import.meta.url).href,tG=new URL(`sewer-boss_mid-CYa7kYkm.webp`,import.meta.url).href,nG=new URL(`sewer-boss_mini-B45_ryPK.webp`,import.meta.url).href,rG=new URL(`tower-battle-DKw4zoN3.webp`,import.meta.url).href,iG=new URL(`tower-boss_final-8Eru-fB-.webp`,import.meta.url).href,aG=new URL(`tower-boss_mid-CUZlj3cc.webp`,import.meta.url).href,oG=new URL(`tower-boss_mini-CGEq8Lkz.webp`,import.meta.url).href,sG=new URL(`vault-boss_final-CqnUZdKx.webp`,import.meta.url).href,cG=new URL(`vault-boss_mid-Blfv0h1x.webp`,import.meta.url).href,lG=new URL(`vault-boss_mini-BIX_uCAU.webp`,import.meta.url).href,uG=new URL(`basement-build-CRhdjzUe.webp`,import.meta.url).href,dG=new URL(`basement-campfire-DtG7ZbVq.webp`,import.meta.url).href,fG=new URL(`basement-card_shrine-BXFrqiMx.webp`,import.meta.url).href,pG=new URL(`basement-corner-f4ESZ4aD.webp`,import.meta.url).href,mG=new URL(`basement-corridor-DdnEFpiJ.webp`,import.meta.url).href,hG=new URL(`basement-final-CwV43LMA.webp`,import.meta.url).href,gG=new URL(`basement-memo-CZIpAk6p.webp`,import.meta.url).href,_G=new URL(`basement-mid-CFNtiEX_.webp`,import.meta.url).href,vG=new URL(`basement-mini-BG3x6Obp.webp`,import.meta.url).href,yG=new URL(`basement-minion_room-DFoTxqHq.webp`,import.meta.url).href,bG=new URL(`basement-path-D-Ox9gma.webp`,import.meta.url).href,xG=new URL(`basement-prop-gexJO2xy.webp`,import.meta.url).href,SG=new URL(`basement-shrine-CXcoiUa3.webp`,import.meta.url).href,CG=new URL(`basement-start-CDHdB7sY.webp`,import.meta.url).href,wG=new URL(`basement-trap-CX2ogJsB.webp`,import.meta.url).href,TG=new URL(`basement-vault-CUj_fMhY.webp`,import.meta.url).href,EG=new URL(`crypt-build-B3E6eU9m.webp`,import.meta.url).href,eK=new URL(`crypt-campfire-BfEwsuWj.webp`,import.meta.url).href,tK=new URL(`crypt-card_shrine-BIbWCkwh.webp`,import.meta.url).href,nK=new URL(`crypt-corner-DU4i8wpk.webp`,import.meta.url).href,rK=new URL(`crypt-corridor-BsxdjVET.webp`,import.meta.url).href,iK=new URL(`crypt-final-DLh3KnKS.webp`,import.meta.url).href,aK=new URL(`crypt-memo-YUhv2M5d.webp`,import.meta.url).href,oK=new URL(`crypt-mid-Bkf9qKnq.webp`,import.meta.url).href,sK=new URL(`crypt-mini-Cto2JRYB.webp`,import.meta.url).href,cK=new URL(`crypt-minion_room-CglntaE-.webp`,import.meta.url).href,lK=new URL(`crypt-path-DmABt6qw.webp`,import.meta.url).href,uK=new URL(`crypt-prop-QoV-qhja.webp`,import.meta.url).href,dK=new URL(`crypt-shrine-CdJ34oZD.webp`,import.meta.url).href,fK=new URL(`crypt-start-TC1kJ9Vc.webp`,import.meta.url).href,pK=new URL(`crypt-trap-DYy3V_5U.webp`,import.meta.url).href,mK=new URL(`crypt-vault-_vvgBgFP.webp`,import.meta.url).href,hK=new URL(`foundry-build-Cru6Ujw0.webp`,import.meta.url).href,gK=new URL(`foundry-campfire-C7jzG_GT.webp`,import.meta.url).href,_K=new URL(`foundry-card_shrine-Be-AxCfF.webp`,import.meta.url).href,vK=new URL(`foundry-corner-D_ueRwzd.webp`,import.meta.url).href,yK=new URL(`foundry-corridor-Dk7HuCIY.webp`,import.meta.url).href,bK=new URL(`foundry-final-BS41SVAX.webp`,import.meta.url).href,xK=new URL(`foundry-memo-D0ummk5_.webp`,import.meta.url).href,SK=new URL(`foundry-mid-BJdEyqlx.webp`,import.meta.url).href,CK=new URL(`foundry-mini-Bewc5K4q.webp`,import.meta.url).href,wK=new URL(`foundry-minion_room-iwua2YFi.webp`,import.meta.url).href,TK=new URL(`foundry-path-DRaCa2a2.webp`,import.meta.url).href,EK=new URL(`foundry-prop-qMYcj9uY.webp`,import.meta.url).href,eq=new URL(`foundry-shrine-sbGvzR10.webp`,import.meta.url).href,tq=new URL(`foundry-start-CH4caYbN.webp`,import.meta.url).href,nq=new URL(`foundry-trap-BYze3YOy.webp`,import.meta.url).href,rq=new URL(`foundry-vault-5R4VaDTe.webp`,import.meta.url).href,iq=new URL(`kitchen-build-xhGacsoM.webp`,import.meta.url).href,aq=new URL(`kitchen-campfire-mvLsLuxY.webp`,import.meta.url).href,oq=new URL(`kitchen-card_shrine-Bw02yMz-.webp`,import.meta.url).href,sq=new URL(`kitchen-corridor-CODarBPA.webp`,import.meta.url).href,cq=new URL(`kitchen-final-DKxghBPs.webp`,import.meta.url).href,lq=new URL(`kitchen-grill-C5zmD5Ir.webp`,import.meta.url).href,uq=new URL(`kitchen-memo-CKEFnZZm.webp`,import.meta.url).href,dq=new URL(`kitchen-mid-B7d_bf3e.webp`,import.meta.url).href,fq=new URL(`kitchen-mini-cAnJ4aEC.webp`,import.meta.url).href,pq=new URL(`kitchen-minion_room-CcWEAkMG.webp`,import.meta.url).href,mq=new URL(`kitchen-path-DGiDVbX1.webp`,import.meta.url).href,hq=new URL(`kitchen-shrine-C2fQbkWa.webp`,import.meta.url).href,gq=new URL(`kitchen-start-BTE7Kubs.webp`,import.meta.url).href,_q=new URL(`kitchen-trap-BXMkp9Ul.webp`,import.meta.url).href,vq=new URL(`kitchen-vault-L5kfolgO.webp`,import.meta.url).href,yq=new URL(`kitchen-walk_in-DzDmaP_W.webp`,import.meta.url).href,bq=new URL(`postal-build-lR9Ik6Ip.webp`,import.meta.url).href,xq=new URL(`postal-campfire-Bz2wKPA0.webp`,import.meta.url).href,Sq=new URL(`postal-card_shrine-DOHjmBPp.webp`,import.meta.url).href,Cq=new URL(`postal-corridor-2xotb1CL.webp`,import.meta.url).href,wq=new URL(`postal-dead_letter-DOzhwUpv.webp`,import.meta.url).href,Tq=new URL(`postal-final-CDb3tyMD.webp`,import.meta.url).href,Eq=new URL(`postal-memo-l573zonV.webp`,import.meta.url).href,eJ=new URL(`postal-mid-CBPQVos7.webp`,import.meta.url).href,tJ=new URL(`postal-mini-CNMTB8IF.webp`,import.meta.url).href,nJ=new URL(`postal-minion_room-DSQf4Auw.webp`,import.meta.url).href,rJ=new URL(`postal-path-CpeeeQ5N.webp`,import.meta.url).href,iJ=new URL(`postal-shrine-CJ4jp79q.webp`,import.meta.url).href,aJ=new URL(`postal-sorting-CWUfHTxl.webp`,import.meta.url).href,oJ=new URL(`postal-start-DR5wngPV.webp`,import.meta.url).href,sJ=new URL(`postal-trap-crIxQKB2.webp`,import.meta.url).href,cJ=new URL(`postal-vault-BEykRf00.webp`,import.meta.url).href,lJ=new URL(`sewer-build-CeupDoSR.webp`,import.meta.url).href,uJ=new URL(`sewer-campfire-D4tvesB3.webp`,import.meta.url).href,dJ=new URL(`sewer-card_shrine-D6d7j2Ye.webp`,import.meta.url).href,fJ=new URL(`sewer-corner-Bivqo7c7.webp`,import.meta.url).href,pJ=new URL(`sewer-corridor-CQFk-a8p.webp`,import.meta.url).href,mJ=new URL(`sewer-final-g7Jb3lBv.webp`,import.meta.url).href,hJ=new URL(`sewer-memo-BVQvOfg5.webp`,import.meta.url).href,gJ=new URL(`sewer-mid-CiUwQFkH.webp`,import.meta.url).href,_J=new URL(`sewer-mini-aoImj4_5.webp`,import.meta.url).href,vJ=new URL(`sewer-minion_room-DzOTTcZ8.webp`,import.meta.url).href,yJ=new URL(`sewer-path-C3sIajVh.webp`,import.meta.url).href,bJ=new URL(`sewer-prop-CUQPZVMS.webp`,import.meta.url).href,xJ=new URL(`sewer-shrine-ofB3wTEe.webp`,import.meta.url).href,SJ=new URL(`sewer-start-Hwva6Jzs.webp`,import.meta.url).href,CJ=new URL(`sewer-trap-CjmKeQKL.webp`,import.meta.url).href,wJ=new URL(`sewer-vault-D9I1qvtH.webp`,import.meta.url).href,TJ=new URL(`tower-build-DH7WTNx0.webp`,import.meta.url).href,EJ=new URL(`tower-campfire-BZkssIpQ.webp`,import.meta.url).href,eY=new URL(`tower-card_shrine-C8UGdpxE.webp`,import.meta.url).href,tY=new URL(`tower-corner-B0IZzyji.webp`,import.meta.url).href,nY=new URL(`tower-corridor-CUygSxbj.webp`,import.meta.url).href,rY=new URL(`tower-final-CwxombmK.webp`,import.meta.url).href,iY=new URL(`tower-memo-B0DB_E0X.webp`,import.meta.url).href,aY=new URL(`tower-mid-DIQI59Ip.webp`,import.meta.url).href,oY=new URL(`tower-mini-DfV4XW04.webp`,import.meta.url).href,sY=new URL(`tower-minion_room-CsadTck7.webp`,import.meta.url).href,cY=new URL(`tower-path-5cJQfSjX.webp`,import.meta.url).href,lY=new URL(`tower-prop-CqRhqZ02.webp`,import.meta.url).href,uY=new URL(`tower-shrine-DxcSfBpv.webp`,import.meta.url).href,dY=new URL(`tower-start-a9IyPcIi.webp`,import.meta.url).href,fY=new URL(`tower-trap-pmMKGYIe.webp`,import.meta.url).href,pY=new URL(`tower-vault-BQN1wZ-2.webp`,import.meta.url).href,mY=new URL(`vault-build-DMj-w8ia.webp`,import.meta.url).href,hY=new URL(`vault-campfire-Cy3xegOy.webp`,import.meta.url).href,gY=new URL(`vault-card_shrine-xH8fLMRq.webp`,import.meta.url).href,_Y=new URL(`vault-corner-BqCMuE9X.webp`,import.meta.url).href,vY=new URL(`vault-corridor-C-21ljic.webp`,import.meta.url).href,yY=new URL(`vault-final-BbwGjMrO.webp`,import.meta.url).href,bY=new URL(`vault-memo-k7VV15RA.webp`,import.meta.url).href,xY=new URL(`vault-mid-J_1iUrUj.webp`,import.meta.url).href,SY=new URL(`vault-mini-C7HwGfGB.webp`,import.meta.url).href,CY=new URL(`vault-minion_room-Bwcn09iZ.webp`,import.meta.url).href,wY=new URL(`vault-path-DcIQxGTL.webp`,import.meta.url).href,TY=new URL(`vault-prop-qarN8Hfm.webp`,import.meta.url).href,EY=new URL(`vault-shrine-CvzBIsbA.webp`,import.meta.url).href,eX=new URL(`vault-start-C4bSdp4i.webp`,import.meta.url).href,tX=new URL(`vault-trap-Cqyd8jFd.webp`,import.meta.url).href,nX=new URL(`vault-vault-BxVlippt.webp`,import.meta.url).href,rX=new URL(`fire_jet-lv1-CgJ1bH5X.webp`,import.meta.url).href,iX=new URL(`fire_jet-lv10-CaHog50C.webp`,import.meta.url).href,aX=new URL(`fire_jet-lv25-5486ZfXX.webp`,import.meta.url).href,oX=new URL(`fire_jet-triggered-CpgrGE5X.webp`,import.meta.url).href,sX=new URL(`ice_floor-lv1-CnCUEOWi.webp`,import.meta.url).href,cX=new URL(`ice_floor-lv10-DMA9yYSv.webp`,import.meta.url).href,lX=new URL(`ice_floor-lv25-C8NbiyjY.webp`,import.meta.url).href,uX=new URL(`ice_floor-triggered-DaTlb0FS.webp`,import.meta.url).href,dX=new URL(`lightning_rod-lv1-CUFYJcH9.webp`,import.meta.url).href,fX=new URL(`lightning_rod-lv10-Clq2zuQX.webp`,import.meta.url).href,pX=new URL(`lightning_rod-lv25-CbIU2SNp.webp`,import.meta.url).href,mX=new URL(`lightning_rod-triggered-BjxLZWda.webp`,import.meta.url).href,hX=new URL(`net-lv1-C9JfPnLR.webp`,import.meta.url).href,gX=new URL(`net-lv10-CrJkcN73.webp`,import.meta.url).href,_X=new URL(`net-lv25-CsrP5_oe.webp`,import.meta.url).href,vX=new URL(`net-triggered-CtpBT1ge.webp`,import.meta.url).href,yX=new URL(`poison_gas-lv1-BKDoGgoJ.webp`,import.meta.url).href,bX=new URL(`poison_gas-lv10-CXACZNiM.webp`,import.meta.url).href,xX=new URL(`poison_gas-lv25-CF2W_Bn5.webp`,import.meta.url).href,SX=new URL(`poison_gas-triggered-CDTDywxI.webp`,import.meta.url).href,CX=new URL(`spikes-lv1-DnuWRKv5.webp`,import.meta.url).href,wX=new URL(`spikes-lv10-BaWStgUH.webp`,import.meta.url).href,TX=new URL(`spikes-lv25-DlQRe79U.webp`,import.meta.url).href,EX=new URL(`spikes-triggered-CDTaOMON.webp`,import.meta.url).href,eZ=new URL(`chest-legendary_closed-DJmaNHrp.webp`,import.meta.url).href,tZ=new URL(`chest-legendary_open-6jZrk4UG.webp`,import.meta.url).href,nZ=new URL(`chest-rare_closed-ZM04aFay.webp`,import.meta.url).href,rZ=new URL(`chest-rare_open-BnYU_wjO.webp`,import.meta.url).href,iZ=new URL(`chest-supply_closed-B13_I6gu.webp`,import.meta.url).href,aZ=new URL(`chest-supply_open-CVWyWzrl.webp`,import.meta.url).href,oZ=new URL(`rank-rank_1-C7ul9wav.webp`,import.meta.url).href,sZ=new URL(`rank-rank_10-CBjihEqm.webp`,import.meta.url).href,cZ=new URL(`rank-rank_11-CYGuk-Qp.webp`,import.meta.url).href,lZ=new URL(`rank-rank_12-CIypTMla.webp`,import.meta.url).href,uZ=new URL(`rank-rank_2-C0sehX31.webp`,import.meta.url).href,dZ=new URL(`rank-rank_3-DD2sHT6C.webp`,import.meta.url).href,fZ=new URL(`rank-rank_4-D-qKdObl.webp`,import.meta.url).href,pZ=new URL(`rank-rank_5-CmfyJHCs.webp`,import.meta.url).href,mZ=new URL(`rank-rank_6-BygXRipo.webp`,import.meta.url).href,hZ=new URL(`rank-rank_7-CNZUdYu7.webp`,import.meta.url).href,gZ=new URL(`rank-rank_8-BMOPxbfq.webp`,import.meta.url).href,_Z=new URL(`rank-rank_9-CfcCiT9h.webp`,import.meta.url).href,vZ=new URL(`stamp-approved-BhlyMNrW.webp`,import.meta.url).href,yZ=new URL(`stamp-certified-D-7aHtrM.webp`,import.meta.url).href,bZ=new URL(`stamp-confidential-hAIC43rO.webp`,import.meta.url).href,xZ=new URL(`stamp-even-CKvrGZDy.webp`,import.meta.url).href,SZ=new URL(`stamp-favoured-UU5ixbpV.webp`,import.meta.url).href,CZ=new URL(`stamp-filed-Cf3dvrq1.webp`,import.meta.url).href,wZ=new URL(`stamp-past_due-DBqUF6jU.webp`,import.meta.url).href,TZ=new URL(`stamp-promoted-DQ3vdqBG.webp`,import.meta.url).href,EZ=new URL(`stamp-risky-CAB2iKnC.webp`,import.meta.url).href,eQ=new URL(`stamp-void-ByX4SyuG.webp`,import.meta.url).href,tQ=new URL(`stamp-written_off-D0BLbvru.webp`,import.meta.url).href,nQ=new URL(`stat-attack-CyMFNU_J.webp`,import.meta.url).href,rQ=new URL(`stat-bone_pile-J37FREMv.webp`,import.meta.url).href,iQ=new URL(`stat-bones-yEmHtlWH.webp`,import.meta.url).href,aQ=new URL(`stat-card-bjLb6zA1.webp`,import.meta.url).href,oQ=new URL(`stat-chest-BYba4b-k.webp`,import.meta.url).href,sQ=new URL(`stat-crit-B-G6z7Vp.webp`,import.meta.url).href,cQ=new URL(`stat-defence-Ckki42Hk.webp`,import.meta.url).href,lQ=new URL(`stat-dodge-BnUUFCRJ.webp`,import.meta.url).href,uQ=new URL(`stat-gem_cluster-zWWUYcdj.webp`,import.meta.url).href,dQ=new URL(`stat-gems-Bhq74zy_.webp`,import.meta.url).href,fQ=new URL(`stat-grit-B7vcO3_j.webp`,import.meta.url).href,pQ=new URL(`stat-hp-CBbYqKQM.webp`,import.meta.url).href,mQ=new URL(`stat-hustle-0d1RR1Uc.webp`,import.meta.url).href,hQ=new URL(`stat-luck-i4S17qsf.webp`,import.meta.url).href,gQ=new URL(`stat-magic-Bi8iTW9T.webp`,import.meta.url).href,_Q=new URL(`stat-might-CIKYxqi4.webp`,import.meta.url).href,vQ=new URL(`stat-promotion-CwiPgDrl.webp`,import.meta.url).href,yQ=new URL(`stat-resistance-BiYz8UvL.webp`,import.meta.url).href,bQ=new URL(`stat-sorcery-Bt0-aoSe.webp`,import.meta.url).href,xQ=new URL(`stat-speed-y3yNWnuz.webp`,import.meta.url).href,SQ=new URL(`texture-brass_foil-Cqh8BccK.webp`,import.meta.url).href,CQ=new URL(`texture-panel_ink-Cop8ubj1.webp`,import.meta.url).href,wQ=new URL(`texture-paper_aged-z1kUvTpu.webp`,import.meta.url).href,TQ=new URL(`texture-paper_ledger-GrZYQJNc.webp`,import.meta.url).href,EQ=new URL(`ui-alert-XUBZL0vJ.webp`,import.meta.url).href,e$=new URL(`ui-autopilot-B13VkbNW.webp`,import.meta.url).href,t$=new URL(`ui-blacksmith-CnbBaukw.webp`,import.meta.url).href,n$=new URL(`ui-company-BET1a24g.webp`,import.meta.url).href,r$=new URL(`ui-crew-C49EHo66.webp`,import.meta.url).href,i$=new URL(`ui-dungeons-BRFgq2dK.webp`,import.meta.url).href,a$=new URL(`ui-gold-DuS_H8me.webp`,import.meta.url).href,o$=new URL(`ui-handbook-BvlQ2vvo.webp`,import.meta.url).href,s$=new URL(`ui-help-BaXb2eee.webp`,import.meta.url).href,c$=new URL(`ui-leave-CjOcxhV6.webp`,import.meta.url).href,l$=new URL(`ui-lock-DBojTPGR.webp`,import.meta.url).href,u$=new URL(`ui-roll-TYzxiwGD.webp`,import.meta.url).href,d$=new URL(`ui-settings-CB0QKTvg.webp`,import.meta.url).href,f$=new URL(`ui-souls-Fiveo_3o.webp`,import.meta.url).href,p$=new URL(`ui-speed-odevLciL.webp`,import.meta.url).href,m$=new URL(`ui-tavern-CwfRSAYu.webp`,import.meta.url).href,h$=Object.assign({"../art/v05/adventurers/barbarian_2.webp":v6,"../art/v05/adventurers/bard_2.webp":y6,"../art/v05/adventurers/cleric_2.webp":b6,"../art/v05/adventurers/knight_2.webp":x6,"../art/v05/adventurers/mage_2.webp":S6,"../art/v05/adventurers/paladin_2.webp":C6,"../art/v05/adventurers/ranger_2.webp":w6,"../art/v05/adventurers/rogue_2.webp":T6,"../art/v05/backgrounds/boss_final.webp":E6,"../art/v05/backgrounds/boss_mid.webp":eb,"../art/v05/backgrounds/boss_mini.webp":tb,"../art/v05/backgrounds/company_map.webp":nb,"../art/v05/backgrounds/forge.webp":rb,"../art/v05/boards/basement.webp":ib,"../art/v05/boards/crypt.webp":ab,"../art/v05/boards/foundry.webp":ob,"../art/v05/boards/kitchen.webp":sb,"../art/v05/boards/postal.webp":cb,"../art/v05/boards/sewer.webp":lb,"../art/v05/boards/tower.webp":ub,"../art/v05/boards/vault.webp":db,"../art/v05/characters/barbarian_a_01.webp":fb,"../art/v05/characters/barbarian_a_02.webp":pb,"../art/v05/characters/barbarian_a_03.webp":mb,"../art/v05/characters/barbarian_a_04.webp":hb,"../art/v05/characters/barbarian_a_05.webp":gb,"../art/v05/characters/barbarian_a_06.webp":_b,"../art/v05/characters/barbarian_a_07.webp":vb,"../art/v05/characters/barbarian_a_08.webp":yb,"../art/v05/characters/barbarian_a_09.webp":bb,"../art/v05/characters/barbarian_a_10.webp":xb,"../art/v05/characters/barbarian_a_11.webp":Sb,"../art/v05/characters/barbarian_a_12.webp":Cb,"../art/v05/characters/barbarian_b_01.webp":wb,"../art/v05/characters/barbarian_b_02.webp":Tb,"../art/v05/characters/barbarian_b_03.webp":Eb,"../art/v05/characters/barbarian_b_04.webp":e8,"../art/v05/characters/barbarian_b_05.webp":t8,"../art/v05/characters/barbarian_b_06.webp":n8,"../art/v05/characters/barbarian_b_07.webp":r8,"../art/v05/characters/barbarian_b_08.webp":i8,"../art/v05/characters/barbarian_b_09.webp":a8,"../art/v05/characters/barbarian_b_10.webp":o8,"../art/v05/characters/barbarian_b_11.webp":s8,"../art/v05/characters/barbarian_b_12.webp":c8,"../art/v05/characters/bard_a_01.webp":l8,"../art/v05/characters/bard_a_02.webp":u8,"../art/v05/characters/bard_a_03.webp":d8,"../art/v05/characters/bard_a_04.webp":f8,"../art/v05/characters/bard_a_05.webp":p8,"../art/v05/characters/bard_a_06.webp":m8,"../art/v05/characters/bard_a_07.webp":h8,"../art/v05/characters/bard_a_08.webp":g8,"../art/v05/characters/bard_a_09.webp":_8,"../art/v05/characters/bard_a_10.webp":v8,"../art/v05/characters/bard_a_11.webp":y8,"../art/v05/characters/bard_a_12.webp":b8,"../art/v05/characters/bard_b_01.webp":x8,"../art/v05/characters/bard_b_02.webp":S8,"../art/v05/characters/bard_b_03.webp":C8,"../art/v05/characters/bard_b_04.webp":w8,"../art/v05/characters/bard_b_05.webp":T8,"../art/v05/characters/bard_b_06.webp":E8,"../art/v05/characters/bard_b_07.webp":ex,"../art/v05/characters/bard_b_08.webp":tx,"../art/v05/characters/bard_b_09.webp":nx,"../art/v05/characters/bard_b_10.webp":rx,"../art/v05/characters/bard_b_11.webp":ix,"../art/v05/characters/bard_b_12.webp":ax,"../art/v05/characters/cleric_a_01.webp":ox,"../art/v05/characters/cleric_a_02.webp":sx,"../art/v05/characters/cleric_a_03.webp":cx,"../art/v05/characters/cleric_a_04.webp":lx,"../art/v05/characters/cleric_a_05.webp":ux,"../art/v05/characters/cleric_a_06.webp":dx,"../art/v05/characters/cleric_a_07.webp":fx,"../art/v05/characters/cleric_a_08.webp":px,"../art/v05/characters/cleric_a_09.webp":mx,"../art/v05/characters/cleric_a_10.webp":hx,"../art/v05/characters/cleric_a_11.webp":gx,"../art/v05/characters/cleric_a_12.webp":_x,"../art/v05/characters/cleric_b_01.webp":vx,"../art/v05/characters/cleric_b_02.webp":yx,"../art/v05/characters/cleric_b_03.webp":bx,"../art/v05/characters/cleric_b_04.webp":xx,"../art/v05/characters/cleric_b_05.webp":Sx,"../art/v05/characters/cleric_b_06.webp":Cx,"../art/v05/characters/cleric_b_07.webp":wx,"../art/v05/characters/cleric_b_08.webp":Tx,"../art/v05/characters/cleric_b_09.webp":Ex,"../art/v05/characters/cleric_b_10.webp":e5,"../art/v05/characters/cleric_b_11.webp":t5,"../art/v05/characters/cleric_b_12.webp":n5,"../art/v05/characters/knight_a_01.webp":r5,"../art/v05/characters/knight_a_02.webp":i5,"../art/v05/characters/knight_a_03.webp":a5,"../art/v05/characters/knight_a_04.webp":o5,"../art/v05/characters/knight_a_05.webp":s5,"../art/v05/characters/knight_a_06.webp":c5,"../art/v05/characters/knight_a_07.webp":l5,"../art/v05/characters/knight_a_08.webp":u5,"../art/v05/characters/knight_a_09.webp":d5,"../art/v05/characters/knight_a_10.webp":f5,"../art/v05/characters/knight_a_11.webp":p5,"../art/v05/characters/knight_a_12.webp":m5,"../art/v05/characters/knight_b_01.webp":h5,"../art/v05/characters/knight_b_02.webp":g5,"../art/v05/characters/knight_b_03.webp":_5,"../art/v05/characters/knight_b_04.webp":v5,"../art/v05/characters/knight_b_05.webp":y5,"../art/v05/characters/knight_b_06.webp":b5,"../art/v05/characters/knight_b_07.webp":x5,"../art/v05/characters/knight_b_08.webp":S5,"../art/v05/characters/knight_b_09.webp":C5,"../art/v05/characters/knight_b_10.webp":w5,"../art/v05/characters/knight_b_11.webp":T5,"../art/v05/characters/knight_b_12.webp":E5,"../art/v05/characters/mage_a_01.webp":e7,"../art/v05/characters/mage_a_02.webp":t7,"../art/v05/characters/mage_a_03.webp":n7,"../art/v05/characters/mage_a_04.webp":r7,"../art/v05/characters/mage_a_05.webp":i7,"../art/v05/characters/mage_a_06.webp":a7,"../art/v05/characters/mage_a_07.webp":o7,"../art/v05/characters/mage_a_08.webp":s7,"../art/v05/characters/mage_a_09.webp":c7,"../art/v05/characters/mage_a_10.webp":l7,"../art/v05/characters/mage_a_11.webp":u7,"../art/v05/characters/mage_a_12.webp":d7,"../art/v05/characters/mage_b_01.webp":f7,"../art/v05/characters/mage_b_02.webp":p7,"../art/v05/characters/mage_b_03.webp":m7,"../art/v05/characters/mage_b_04.webp":h7,"../art/v05/characters/mage_b_05.webp":g7,"../art/v05/characters/mage_b_06.webp":_7,"../art/v05/characters/mage_b_07.webp":v7,"../art/v05/characters/mage_b_08.webp":y7,"../art/v05/characters/mage_b_09.webp":b7,"../art/v05/characters/mage_b_10.webp":x7,"../art/v05/characters/mage_b_11.webp":S7,"../art/v05/characters/mage_b_12.webp":C7,"../art/v05/characters/paladin_a_01.webp":w7,"../art/v05/characters/paladin_a_02.webp":T7,"../art/v05/characters/paladin_a_03.webp":E7,"../art/v05/characters/paladin_a_04.webp":e9,"../art/v05/characters/paladin_a_05.webp":t9,"../art/v05/characters/paladin_a_06.webp":n9,"../art/v05/characters/paladin_a_07.webp":r9,"../art/v05/characters/paladin_a_08.webp":i9,"../art/v05/characters/paladin_a_09.webp":a9,"../art/v05/characters/paladin_a_10.webp":o9,"../art/v05/characters/paladin_a_11.webp":s9,"../art/v05/characters/paladin_a_12.webp":c9,"../art/v05/characters/paladin_b_01.webp":l9,"../art/v05/characters/paladin_b_02.webp":u9,"../art/v05/characters/paladin_b_03.webp":d9,"../art/v05/characters/paladin_b_04.webp":f9,"../art/v05/characters/paladin_b_05.webp":p9,"../art/v05/characters/paladin_b_06.webp":m9,"../art/v05/characters/paladin_b_07.webp":h9,"../art/v05/characters/paladin_b_08.webp":g9,"../art/v05/characters/paladin_b_09.webp":_9,"../art/v05/characters/paladin_b_10.webp":v9,"../art/v05/characters/paladin_b_11.webp":y9,"../art/v05/characters/paladin_b_12.webp":b9,"../art/v05/characters/ranger_a_01.webp":x9,"../art/v05/characters/ranger_a_02.webp":S9,"../art/v05/characters/ranger_a_03.webp":C9,"../art/v05/characters/ranger_a_04.webp":w9,"../art/v05/characters/ranger_a_05.webp":T9,"../art/v05/characters/ranger_a_06.webp":E9,"../art/v05/characters/ranger_a_07.webp":eS,"../art/v05/characters/ranger_a_08.webp":tS,"../art/v05/characters/ranger_a_09.webp":nS,"../art/v05/characters/ranger_a_10.webp":rS,"../art/v05/characters/ranger_a_11.webp":iS,"../art/v05/characters/ranger_a_12.webp":aS,"../art/v05/characters/ranger_b_01.webp":oS,"../art/v05/characters/ranger_b_02.webp":sS,"../art/v05/characters/ranger_b_03.webp":cS,"../art/v05/characters/ranger_b_04.webp":lS,"../art/v05/characters/ranger_b_05.webp":uS,"../art/v05/characters/ranger_b_06.webp":dS,"../art/v05/characters/ranger_b_07.webp":fS,"../art/v05/characters/ranger_b_08.webp":pS,"../art/v05/characters/ranger_b_09.webp":mS,"../art/v05/characters/ranger_b_10.webp":hS,"../art/v05/characters/ranger_b_11.webp":gS,"../art/v05/characters/ranger_b_12.webp":_S,"../art/v05/characters/rogue_a_01.webp":vS,"../art/v05/characters/rogue_a_02.webp":yS,"../art/v05/characters/rogue_a_03.webp":bS,"../art/v05/characters/rogue_a_04.webp":xS,"../art/v05/characters/rogue_a_05.webp":SS,"../art/v05/characters/rogue_a_06.webp":CS,"../art/v05/characters/rogue_a_07.webp":wS,"../art/v05/characters/rogue_a_08.webp":TS,"../art/v05/characters/rogue_a_09.webp":ES,"../art/v05/characters/rogue_a_10.webp":eC,"../art/v05/characters/rogue_a_11.webp":tC,"../art/v05/characters/rogue_a_12.webp":nC,"../art/v05/characters/rogue_b_01.webp":rC,"../art/v05/characters/rogue_b_02.webp":iC,"../art/v05/characters/rogue_b_03.webp":aC,"../art/v05/characters/rogue_b_04.webp":oC,"../art/v05/characters/rogue_b_05.webp":sC,"../art/v05/characters/rogue_b_06.webp":cC,"../art/v05/characters/rogue_b_07.webp":lC,"../art/v05/characters/rogue_b_08.webp":uC,"../art/v05/characters/rogue_b_09.webp":dC,"../art/v05/characters/rogue_b_10.webp":fC,"../art/v05/characters/rogue_b_11.webp":pC,"../art/v05/characters/rogue_b_12.webp":mC,"../art/v05/characters/special_a_01.webp":hC,"../art/v05/characters/special_a_02.webp":gC,"../art/v05/characters/special_a_03.webp":_C,"../art/v05/characters/special_a_04.webp":vC,"../art/v05/characters/special_a_05.webp":yC,"../art/v05/characters/special_a_06.webp":bC,"../art/v05/characters/special_a_07.webp":xC,"../art/v05/characters/special_a_08.webp":SC,"../art/v05/characters/special_a_09.webp":CC,"../art/v05/characters/special_a_10.webp":wC,"../art/v05/characters/special_a_11.webp":TC,"../art/v05/characters/special_a_12.webp":EC,"../art/v05/characters/special_b_01.webp":ew,"../art/v05/characters/special_b_02.webp":tw,"../art/v05/characters/special_b_03.webp":nw,"../art/v05/characters/special_b_04.webp":rw,"../art/v05/characters/special_b_05.webp":iw,"../art/v05/characters/special_b_06.webp":aw,"../art/v05/characters/special_b_07.webp":ow,"../art/v05/characters/special_b_08.webp":sw,"../art/v05/characters/special_b_09.webp":cw,"../art/v05/characters/special_b_10.webp":lw,"../art/v05/characters/special_b_11.webp":uw,"../art/v05/characters/special_b_12.webp":dw,"../art/v05/company/audit_absurd.webp":fw,"../art/v05/company/audit_armor.webp":pw,"../art/v05/company/audit_trinket.webp":mw,"../art/v05/company/audit_weapon.webp":hw,"../art/v05/company/boardroom.webp":gw,"../art/v05/company/branch_finance.webp":_w,"../art/v05/company/branch_hr.webp":vw,"../art/v05/company/branch_operations.webp":yw,"../art/v05/company/branch_rnd.webp":bw,"../art/v05/company/certificate.webp":xw,"../art/v05/company/investor_01.webp":Sw,"../art/v05/company/investor_02.webp":Cw,"../art/v05/company/investor_03.webp":ww,"../art/v05/company/investor_04.webp":Tw,"../art/v05/company/investor_05.webp":Ew,"../art/v05/company/investor_06.webp":eT,"../art/v05/company/stamp_audited.webp":tT,"../art/v05/company/strategy_bg.webp":nT,"../art/v05/company/talent_finance_01.webp":rT,"../art/v05/company/talent_finance_02.webp":iT,"../art/v05/company/talent_finance_03.webp":aT,"../art/v05/company/talent_finance_04.webp":oT,"../art/v05/company/talent_finance_05.webp":sT,"../art/v05/company/talent_finance_06.webp":cT,"../art/v05/company/talent_finance_07.webp":lT,"../art/v05/company/talent_finance_08.webp":uT,"../art/v05/company/talent_finance_09.webp":dT,"../art/v05/company/talent_finance_10.webp":fT,"../art/v05/company/talent_hr_01.webp":pT,"../art/v05/company/talent_hr_02.webp":mT,"../art/v05/company/talent_hr_03.webp":hT,"../art/v05/company/talent_hr_04.webp":gT,"../art/v05/company/talent_hr_05.webp":_T,"../art/v05/company/talent_hr_06.webp":vT,"../art/v05/company/talent_hr_07.webp":yT,"../art/v05/company/talent_hr_08.webp":bT,"../art/v05/company/talent_hr_09.webp":xT,"../art/v05/company/talent_hr_10.webp":ST,"../art/v05/company/talent_operations_01.webp":CT,"../art/v05/company/talent_operations_02.webp":wT,"../art/v05/company/talent_operations_03.webp":TT,"../art/v05/company/talent_operations_04.webp":ET,"../art/v05/company/talent_operations_05.webp":eE,"../art/v05/company/talent_operations_06.webp":tE,"../art/v05/company/talent_operations_07.webp":nE,"../art/v05/company/talent_operations_08.webp":rE,"../art/v05/company/talent_operations_09.webp":iE,"../art/v05/company/talent_operations_10.webp":aE,"../art/v05/company/talent_rnd_01.webp":oE,"../art/v05/company/talent_rnd_02.webp":sE,"../art/v05/company/talent_rnd_03.webp":cE,"../art/v05/company/talent_rnd_04.webp":lE,"../art/v05/company/talent_rnd_05.webp":uE,"../art/v05/company/talent_rnd_06.webp":dE,"../art/v05/company/talent_rnd_07.webp":fE,"../art/v05/company/talent_rnd_08.webp":pE,"../art/v05/company/talent_rnd_09.webp":mE,"../art/v05/company/talent_rnd_10.webp":hE,"../art/v05/directors/basement.webp":gE,"../art/v05/directors/crypt.webp":_E,"../art/v05/directors/foundry.webp":vE,"../art/v05/directors/portrait_basement.webp":yE,"../art/v05/directors/portrait_crypt.webp":bE,"../art/v05/directors/portrait_foundry.webp":xE,"../art/v05/directors/portrait_sewer.webp":SE,"../art/v05/directors/portrait_tower.webp":CE,"../art/v05/directors/portrait_vault.webp":wE,"../art/v05/directors/sewer.webp":TE,"../art/v05/directors/tower.webp":EE,"../art/v05/directors/vault.webp":eD,"../art/v05/effects/arcane_memo.webp":tD,"../art/v05/effects/chain_lightning.webp":nD,"../art/v05/effects/fireball.webp":rD,"../art/v05/effects/ice_shard.webp":iD,"../art/v05/effects/meteor.webp":aD,"../art/v05/effects/paper_cut.webp":oD,"../art/v05/effects/poison_cloud.webp":sD,"../art/v05/effects/throwing_stars.webp":cD,"../art/v05/fx/arcane_memo_evo_impact.webp":lD,"../art/v05/fx/arcane_memo_evo_proj.webp":uD,"../art/v05/fx/chain_lightning_evo_impact.webp":dD,"../art/v05/fx/chain_lightning_evo_proj.webp":fD,"../art/v05/fx/coin_shower.webp":pD,"../art/v05/fx/combo_chain_jump.webp":mD,"../art/v05/fx/combo_shatter.webp":hD,"../art/v05/fx/crit_burst.webp":gD,"../art/v05/fx/dodge_whoosh.webp":_D,"../art/v05/fx/fireball_evo_impact.webp":vD,"../art/v05/fx/fireball_evo_proj.webp":yD,"../art/v05/fx/gear_pour.webp":bD,"../art/v05/fx/heal_sparkle.webp":xD,"../art/v05/fx/hit_spark.webp":SD,"../art/v05/fx/ice_shard_evo_impact.webp":CD,"../art/v05/fx/ice_shard_evo_proj.webp":wD,"../art/v05/fx/ko_puff.webp":TD,"../art/v05/fx/loot_sack_states-bursting.webp":ED,"../art/v05/fx/loot_sack_states-empty.webp":eO,"../art/v05/fx/loot_sack_states-full.webp":tO,"../art/v05/fx/loot_sack_states-half.webp":nO,"../art/v05/fx/loot_sack_states.webp":rO,"../art/v05/fx/meteor_evo_impact.webp":iO,"../art/v05/fx/meteor_evo_proj.webp":aO,"../art/v05/fx/paper_cut_evo_impact.webp":oO,"../art/v05/fx/paper_cut_evo_proj.webp":sO,"../art/v05/fx/poison_cloud_evo_impact.webp":cO,"../art/v05/fx/poison_cloud_evo_proj.webp":lO,"../art/v05/fx/shield_bubble.webp":uO,"../art/v05/fx/soul_gain.webp":dO,"../art/v05/fx/status_bleed.webp":fO,"../art/v05/fx/status_burn.webp":pO,"../art/v05/fx/status_freeze.webp":mO,"../art/v05/fx/status_poison.webp":hO,"../art/v05/fx/status_shock.webp":gO,"../art/v05/fx/status_weaken.webp":_O,"../art/v05/fx/thief_dash.webp":vO,"../art/v05/fx/throwing_stars_evo_impact.webp":yO,"../art/v05/fx/throwing_stars_evo_proj.webp":bO,"../art/v05/fx/vault_door_states-ajar.webp":xO,"../art/v05/fx/vault_door_states-closed.webp":SO,"../art/v05/fx/vault_door_states-open.webp":CO,"../art/v05/fx/vault_door_states-open_glowing.webp":wO,"../art/v05/fx/vault_door_states.webp":TO,"../art/v05/gear/armor_apron_01.webp":EO,"../art/v05/gear/armor_apron_02.webp":ek,"../art/v05/gear/armor_apron_03.webp":tk,"../art/v05/gear/armor_boots_01.webp":nk,"../art/v05/gear/armor_boots_02.webp":rk,"../art/v05/gear/armor_boots_03.webp":ik,"../art/v05/gear/armor_cardigan_01.webp":ak,"../art/v05/gear/armor_cardigan_02.webp":ok,"../art/v05/gear/armor_cardigan_03.webp":sk,"../art/v05/gear/armor_cloak_01.webp":ck,"../art/v05/gear/armor_cloak_02.webp":lk,"../art/v05/gear/armor_cloak_03.webp":uk,"../art/v05/gear/armor_coat_01.webp":dk,"../art/v05/gear/armor_coat_02.webp":fk,"../art/v05/gear/armor_coat_03.webp":pk,"../art/v05/gear/armor_crown_01.webp":mk,"../art/v05/gear/armor_crown_02.webp":hk,"../art/v05/gear/armor_crown_03.webp":gk,"../art/v05/gear/armor_gauntlets_01.webp":_k,"../art/v05/gear/armor_gauntlets_02.webp":vk,"../art/v05/gear/armor_gauntlets_03.webp":yk,"../art/v05/gear/armor_goggles_01.webp":bk,"../art/v05/gear/armor_goggles_02.webp":xk,"../art/v05/gear/armor_goggles_03.webp":Sk,"../art/v05/gear/armor_hat_01.webp":Ck,"../art/v05/gear/armor_hat_02.webp":wk,"../art/v05/gear/armor_hat_03.webp":Tk,"../art/v05/gear/armor_helm_01.webp":Ek,"../art/v05/gear/armor_helm_02.webp":eA,"../art/v05/gear/armor_helm_03.webp":tA,"../art/v05/gear/armor_hood_01.webp":nA,"../art/v05/gear/armor_hood_02.webp":rA,"../art/v05/gear/armor_hood_03.webp":iA,"../art/v05/gear/armor_plate_01.webp":aA,"../art/v05/gear/armor_plate_02.webp":oA,"../art/v05/gear/armor_plate_03.webp":sA,"../art/v05/gear/armor_robe_01.webp":cA,"../art/v05/gear/armor_robe_02.webp":lA,"../art/v05/gear/armor_robe_03.webp":uA,"../art/v05/gear/armor_shield_01.webp":dA,"../art/v05/gear/armor_shield_02.webp":fA,"../art/v05/gear/armor_shield_03.webp":pA,"../art/v05/gear/armor_suit_01.webp":mA,"../art/v05/gear/armor_suit_02.webp":hA,"../art/v05/gear/armor_suit_03.webp":gA,"../art/v05/gear/armor_vest_01.webp":_A,"../art/v05/gear/armor_vest_02.webp":vA,"../art/v05/gear/armor_vest_03.webp":yA,"../art/v05/gear/trinket_abacus_01.webp":bA,"../art/v05/gear/trinket_abacus_02.webp":xA,"../art/v05/gear/trinket_abacus_03.webp":SA,"../art/v05/gear/trinket_amulet_01.webp":CA,"../art/v05/gear/trinket_amulet_02.webp":wA,"../art/v05/gear/trinket_amulet_03.webp":TA,"../art/v05/gear/trinket_clipboard_01.webp":EA,"../art/v05/gear/trinket_clipboard_02.webp":ej,"../art/v05/gear/trinket_clipboard_03.webp":tj,"../art/v05/gear/trinket_coin_01.webp":nj,"../art/v05/gear/trinket_coin_02.webp":rj,"../art/v05/gear/trinket_coin_03.webp":ij,"../art/v05/gear/trinket_cufflinks_01.webp":aj,"../art/v05/gear/trinket_cufflinks_02.webp":oj,"../art/v05/gear/trinket_cufflinks_03.webp":sj,"../art/v05/gear/trinket_fan_01.webp":cj,"../art/v05/gear/trinket_fan_02.webp":lj,"../art/v05/gear/trinket_fan_03.webp":uj,"../art/v05/gear/trinket_hourglass_01.webp":dj,"../art/v05/gear/trinket_hourglass_02.webp":fj,"../art/v05/gear/trinket_hourglass_03.webp":pj,"../art/v05/gear/trinket_inkwell_01.webp":mj,"../art/v05/gear/trinket_inkwell_02.webp":hj,"../art/v05/gear/trinket_inkwell_03.webp":gj,"../art/v05/gear/trinket_jar_01.webp":_j,"../art/v05/gear/trinket_jar_02.webp":vj,"../art/v05/gear/trinket_jar_03.webp":yj,"../art/v05/gear/trinket_lanyard_01.webp":bj,"../art/v05/gear/trinket_lanyard_02.webp":xj,"../art/v05/gear/trinket_lanyard_03.webp":Sj,"../art/v05/gear/trinket_mug_01.webp":Cj,"../art/v05/gear/trinket_mug_02.webp":wj,"../art/v05/gear/trinket_mug_03.webp":Tj,"../art/v05/gear/trinket_piggy_bank_01.webp":Ej,"../art/v05/gear/trinket_piggy_bank_02.webp":eM,"../art/v05/gear/trinket_piggy_bank_03.webp":tM,"../art/v05/gear/trinket_plant_01.webp":nM,"../art/v05/gear/trinket_plant_02.webp":rM,"../art/v05/gear/trinket_plant_03.webp":iM,"../art/v05/gear/trinket_ring_01.webp":aM,"../art/v05/gear/trinket_ring_02.webp":oM,"../art/v05/gear/trinket_ring_03.webp":sM,"../art/v05/gear/trinket_stamp_01.webp":cM,"../art/v05/gear/trinket_stamp_02.webp":lM,"../art/v05/gear/trinket_stamp_03.webp":uM,"../art/v05/gear/trinket_whistle_01.webp":dM,"../art/v05/gear/trinket_whistle_02.webp":fM,"../art/v05/gear/trinket_whistle_03.webp":pM,"../art/v05/gear/weapon_axe_01.webp":mM,"../art/v05/gear/weapon_axe_02.webp":hM,"../art/v05/gear/weapon_axe_03.webp":gM,"../art/v05/gear/weapon_bow_01.webp":_M,"../art/v05/gear/weapon_bow_02.webp":vM,"../art/v05/gear/weapon_bow_03.webp":yM,"../art/v05/gear/weapon_crossbow_01.webp":bM,"../art/v05/gear/weapon_crossbow_02.webp":xM,"../art/v05/gear/weapon_crossbow_03.webp":SM,"../art/v05/gear/weapon_dagger_01.webp":CM,"../art/v05/gear/weapon_dagger_02.webp":wM,"../art/v05/gear/weapon_dagger_03.webp":TM,"../art/v05/gear/weapon_fist_01.webp":EM,"../art/v05/gear/weapon_fist_02.webp":eN,"../art/v05/gear/weapon_fist_03.webp":tN,"../art/v05/gear/weapon_hammer_01.webp":nN,"../art/v05/gear/weapon_hammer_02.webp":rN,"../art/v05/gear/weapon_hammer_03.webp":iN,"../art/v05/gear/weapon_kitchen_01.webp":aN,"../art/v05/gear/weapon_kitchen_02.webp":oN,"../art/v05/gear/weapon_kitchen_03.webp":sN,"../art/v05/gear/weapon_mace_01.webp":cN,"../art/v05/gear/weapon_mace_02.webp":lN,"../art/v05/gear/weapon_mace_03.webp":uN,"../art/v05/gear/weapon_scepter_01.webp":dN,"../art/v05/gear/weapon_scepter_02.webp":fN,"../art/v05/gear/weapon_scepter_03.webp":pN,"../art/v05/gear/weapon_spear_01.webp":mN,"../art/v05/gear/weapon_spear_02.webp":hN,"../art/v05/gear/weapon_spear_03.webp":gN,"../art/v05/gear/weapon_staff_01.webp":_N,"../art/v05/gear/weapon_staff_02.webp":vN,"../art/v05/gear/weapon_staff_03.webp":yN,"../art/v05/gear/weapon_stationery_01.webp":bN,"../art/v05/gear/weapon_stationery_02.webp":xN,"../art/v05/gear/weapon_stationery_03.webp":SN,"../art/v05/gear/weapon_sword_steel_01.webp":CN,"../art/v05/gear/weapon_sword_steel_02.webp":wN,"../art/v05/gear/weapon_sword_steel_03.webp":TN,"../art/v05/gear/weapon_sword_wood_01.webp":EN,"../art/v05/gear/weapon_sword_wood_02.webp":eP,"../art/v05/gear/weapon_sword_wood_03.webp":tP,"../art/v05/gear/weapon_wand_01.webp":nP,"../art/v05/gear/weapon_wand_02.webp":rP,"../art/v05/gear/weapon_wand_03.webp":iP,"../art/v05/gear/weapon_whip_01.webp":aP,"../art/v05/gear/weapon_whip_02.webp":oP,"../art/v05/gear/weapon_whip_03.webp":sP,"../art/v05/icons/board-0.webp":cP,"../art/v05/icons/board-1.webp":lP,"../art/v05/icons/board-10.webp":uP,"../art/v05/icons/board-11.webp":dP,"../art/v05/icons/board-12.webp":fP,"../art/v05/icons/board-13.webp":pP,"../art/v05/icons/board-14.webp":mP,"../art/v05/icons/board-15.webp":hP,"../art/v05/icons/board-2.webp":gP,"../art/v05/icons/board-3.webp":_P,"../art/v05/icons/board-4.webp":vP,"../art/v05/icons/board-5.webp":yP,"../art/v05/icons/board-6.webp":bP,"../art/v05/icons/board-7.webp":xP,"../art/v05/icons/board-8.webp":SP,"../art/v05/icons/board-9.webp":CP,"../art/v05/icons/traps-0.webp":wP,"../art/v05/icons/traps-1.webp":TP,"../art/v05/icons/traps-10.webp":EP,"../art/v05/icons/traps-2.webp":eF,"../art/v05/icons/traps-3.webp":tF,"../art/v05/icons/traps-4.webp":nF,"../art/v05/icons/traps-5.webp":rF,"../art/v05/icons/traps-6.webp":iF,"../art/v05/icons/traps-7.webp":aF,"../art/v05/icons/traps-8.webp":oF,"../art/v05/icons/traps-9.webp":sF,"../art/v05/monsters/archdemon_vp_01.webp":cF,"../art/v05/monsters/archdemon_vp_02.webp":lF,"../art/v05/monsters/banshee_receptionist_01.webp":uF,"../art/v05/monsters/banshee_receptionist_02.webp":dF,"../art/v05/monsters/beholder_auditor_01.webp":fF,"../art/v05/monsters/beholder_auditor_02.webp":pF,"../art/v05/monsters/brimstone_golem_doorman_01.webp":mF,"../art/v05/monsters/brimstone_golem_doorman_02.webp":hF,"../art/v05/monsters/chimera_liaison_01.webp":gF,"../art/v05/monsters/chimera_liaison_02.webp":_F,"../art/v05/monsters/djinn_concierge_01.webp":vF,"../art/v05/monsters/djinn_concierge_02.webp":yF,"../art/v05/monsters/dragon_cfo_01.webp":bF,"../art/v05/monsters/dragon_cfo_02.webp":xF,"../art/v05/monsters/fallen_angel_chaplain_01.webp":SF,"../art/v05/monsters/fallen_angel_chaplain_02.webp":CF,"../art/v05/monsters/goblin_grunt_a_01.webp":wF,"../art/v05/monsters/goblin_grunt_a_02.webp":TF,"../art/v05/monsters/goblin_grunt_a_03.webp":EF,"../art/v05/monsters/goblin_grunt_a_04.webp":eI,"../art/v05/monsters/goblin_grunt_a_05.webp":tI,"../art/v05/monsters/goblin_grunt_a_06.webp":nI,"../art/v05/monsters/goblin_grunt_a_07.webp":rI,"../art/v05/monsters/goblin_grunt_a_08.webp":iI,"../art/v05/monsters/goblin_grunt_a_09.webp":aI,"../art/v05/monsters/goblin_grunt_a_10.webp":oI,"../art/v05/monsters/goblin_grunt_a_11.webp":sI,"../art/v05/monsters/goblin_grunt_a_12.webp":cI,"../art/v05/monsters/goblin_grunt_b_01.webp":lI,"../art/v05/monsters/goblin_grunt_b_02.webp":uI,"../art/v05/monsters/goblin_grunt_b_03.webp":dI,"../art/v05/monsters/goblin_grunt_b_04.webp":fI,"../art/v05/monsters/goblin_grunt_b_05.webp":pI,"../art/v05/monsters/goblin_grunt_b_06.webp":mI,"../art/v05/monsters/goblin_grunt_b_07.webp":hI,"../art/v05/monsters/goblin_grunt_b_08.webp":gI,"../art/v05/monsters/goblin_grunt_b_09.webp":_I,"../art/v05/monsters/goblin_grunt_b_10.webp":vI,"../art/v05/monsters/goblin_grunt_b_11.webp":yI,"../art/v05/monsters/goblin_grunt_b_12.webp":bI,"../art/v05/monsters/goblin_shaman_a_01.webp":xI,"../art/v05/monsters/goblin_shaman_a_02.webp":SI,"../art/v05/monsters/goblin_shaman_a_03.webp":CI,"../art/v05/monsters/goblin_shaman_a_04.webp":wI,"../art/v05/monsters/goblin_shaman_a_05.webp":TI,"../art/v05/monsters/goblin_shaman_a_06.webp":EI,"../art/v05/monsters/goblin_shaman_a_07.webp":eL,"../art/v05/monsters/goblin_shaman_a_08.webp":tL,"../art/v05/monsters/goblin_shaman_a_09.webp":nL,"../art/v05/monsters/goblin_shaman_a_10.webp":rL,"../art/v05/monsters/goblin_shaman_a_11.webp":iL,"../art/v05/monsters/goblin_shaman_a_12.webp":aL,"../art/v05/monsters/goblin_shaman_b_01.webp":oL,"../art/v05/monsters/goblin_shaman_b_02.webp":sL,"../art/v05/monsters/goblin_shaman_b_03.webp":cL,"../art/v05/monsters/goblin_shaman_b_04.webp":lL,"../art/v05/monsters/goblin_shaman_b_05.webp":uL,"../art/v05/monsters/goblin_shaman_b_06.webp":dL,"../art/v05/monsters/goblin_shaman_b_07.webp":fL,"../art/v05/monsters/goblin_shaman_b_08.webp":pL,"../art/v05/monsters/goblin_shaman_b_09.webp":mL,"../art/v05/monsters/goblin_shaman_b_10.webp":hL,"../art/v05/monsters/goblin_shaman_b_11.webp":gL,"../art/v05/monsters/goblin_shaman_b_12.webp":_L,"../art/v05/monsters/hydra_board_member_01.webp":vL,"../art/v05/monsters/hydra_board_member_02.webp":yL,"../art/v05/monsters/imp_marketing_a_01.webp":bL,"../art/v05/monsters/imp_marketing_a_02.webp":xL,"../art/v05/monsters/imp_marketing_a_03.webp":SL,"../art/v05/monsters/imp_marketing_a_04.webp":CL,"../art/v05/monsters/imp_marketing_a_05.webp":wL,"../art/v05/monsters/imp_marketing_a_06.webp":TL,"../art/v05/monsters/imp_marketing_a_07.webp":EL,"../art/v05/monsters/imp_marketing_a_08.webp":eR,"../art/v05/monsters/imp_marketing_a_09.webp":tR,"../art/v05/monsters/imp_marketing_a_10.webp":nR,"../art/v05/monsters/imp_marketing_a_11.webp":rR,"../art/v05/monsters/imp_marketing_a_12.webp":iR,"../art/v05/monsters/imp_marketing_b_01.webp":aR,"../art/v05/monsters/imp_marketing_b_02.webp":oR,"../art/v05/monsters/imp_marketing_b_03.webp":sR,"../art/v05/monsters/imp_marketing_b_04.webp":cR,"../art/v05/monsters/imp_marketing_b_05.webp":lR,"../art/v05/monsters/imp_marketing_b_06.webp":uR,"../art/v05/monsters/imp_marketing_b_07.webp":dR,"../art/v05/monsters/imp_marketing_b_08.webp":fR,"../art/v05/monsters/imp_marketing_b_09.webp":pR,"../art/v05/monsters/imp_marketing_b_10.webp":mR,"../art/v05/monsters/imp_marketing_b_11.webp":hR,"../art/v05/monsters/imp_marketing_b_12.webp":gR,"../art/v05/monsters/kraken_logistics_chief_01.webp":_R,"../art/v05/monsters/kraken_logistics_chief_02.webp":vR,"../art/v05/monsters/mimic_accountant_a_01.webp":yR,"../art/v05/monsters/mimic_accountant_a_02.webp":bR,"../art/v05/monsters/mimic_accountant_a_03.webp":xR,"../art/v05/monsters/mimic_accountant_a_04.webp":SR,"../art/v05/monsters/mimic_accountant_a_05.webp":CR,"../art/v05/monsters/mimic_accountant_a_06.webp":wR,"../art/v05/monsters/mimic_accountant_a_07.webp":TR,"../art/v05/monsters/mimic_accountant_a_08.webp":ER,"../art/v05/monsters/mimic_accountant_a_09.webp":ez,"../art/v05/monsters/mimic_accountant_a_10.webp":tz,"../art/v05/monsters/mimic_accountant_a_11.webp":nz,"../art/v05/monsters/mimic_accountant_a_12.webp":rz,"../art/v05/monsters/mimic_accountant_b_01.webp":iz,"../art/v05/monsters/mimic_accountant_b_02.webp":az,"../art/v05/monsters/mimic_accountant_b_03.webp":oz,"../art/v05/monsters/mimic_accountant_b_04.webp":sz,"../art/v05/monsters/mimic_accountant_b_05.webp":cz,"../art/v05/monsters/mimic_accountant_b_06.webp":lz,"../art/v05/monsters/mimic_accountant_b_07.webp":uz,"../art/v05/monsters/mimic_accountant_b_08.webp":dz,"../art/v05/monsters/mimic_accountant_b_09.webp":fz,"../art/v05/monsters/mimic_accountant_b_10.webp":pz,"../art/v05/monsters/mimic_accountant_b_11.webp":mz,"../art/v05/monsters/mimic_accountant_b_12.webp":hz,"../art/v05/monsters/office_staff_a_01.webp":gz,"../art/v05/monsters/office_staff_a_02.webp":_z,"../art/v05/monsters/office_staff_a_03.webp":vz,"../art/v05/monsters/office_staff_a_04.webp":yz,"../art/v05/monsters/office_staff_a_05.webp":bz,"../art/v05/monsters/office_staff_a_06.webp":xz,"../art/v05/monsters/office_staff_a_07.webp":Sz,"../art/v05/monsters/office_staff_a_08.webp":Cz,"../art/v05/monsters/office_staff_a_09.webp":wz,"../art/v05/monsters/office_staff_a_10.webp":Tz,"../art/v05/monsters/office_staff_a_11.webp":Ez,"../art/v05/monsters/office_staff_a_12.webp":eB,"../art/v05/monsters/office_staff_b_01.webp":tB,"../art/v05/monsters/office_staff_b_02.webp":nB,"../art/v05/monsters/office_staff_b_03.webp":rB,"../art/v05/monsters/office_staff_b_04.webp":iB,"../art/v05/monsters/office_staff_b_05.webp":aB,"../art/v05/monsters/office_staff_b_06.webp":oB,"../art/v05/monsters/office_staff_b_07.webp":sB,"../art/v05/monsters/office_staff_b_08.webp":cB,"../art/v05/monsters/office_staff_b_09.webp":lB,"../art/v05/monsters/office_staff_b_10.webp":uB,"../art/v05/monsters/office_staff_b_11.webp":dB,"../art/v05/monsters/office_staff_b_12.webp":fB,"../art/v05/monsters/ogre_bouncer_a_01.webp":pB,"../art/v05/monsters/ogre_bouncer_a_02.webp":mB,"../art/v05/monsters/ogre_bouncer_a_03.webp":hB,"../art/v05/monsters/ogre_bouncer_a_04.webp":gB,"../art/v05/monsters/ogre_bouncer_a_05.webp":_B,"../art/v05/monsters/ogre_bouncer_a_06.webp":vB,"../art/v05/monsters/ogre_bouncer_a_07.webp":yB,"../art/v05/monsters/ogre_bouncer_a_08.webp":bB,"../art/v05/monsters/ogre_bouncer_a_09.webp":xB,"../art/v05/monsters/ogre_bouncer_a_10.webp":SB,"../art/v05/monsters/ogre_bouncer_a_11.webp":CB,"../art/v05/monsters/ogre_bouncer_a_12.webp":wB,"../art/v05/monsters/ogre_bouncer_b_01.webp":TB,"../art/v05/monsters/ogre_bouncer_b_02.webp":EB,"../art/v05/monsters/ogre_bouncer_b_03.webp":eV,"../art/v05/monsters/ogre_bouncer_b_04.webp":tV,"../art/v05/monsters/ogre_bouncer_b_05.webp":nV,"../art/v05/monsters/ogre_bouncer_b_06.webp":rV,"../art/v05/monsters/ogre_bouncer_b_07.webp":iV,"../art/v05/monsters/ogre_bouncer_b_08.webp":aV,"../art/v05/monsters/ogre_bouncer_b_09.webp":oV,"../art/v05/monsters/ogre_bouncer_b_10.webp":sV,"../art/v05/monsters/ogre_bouncer_b_11.webp":cV,"../art/v05/monsters/ogre_bouncer_b_12.webp":lV,"../art/v05/monsters/plague_doctor_01.webp":uV,"../art/v05/monsters/plague_doctor_02.webp":dV,"../art/v05/monsters/skeleton_clerk_a_01.webp":fV,"../art/v05/monsters/skeleton_clerk_a_02.webp":pV,"../art/v05/monsters/skeleton_clerk_a_03.webp":mV,"../art/v05/monsters/skeleton_clerk_a_04.webp":hV,"../art/v05/monsters/skeleton_clerk_a_05.webp":gV,"../art/v05/monsters/skeleton_clerk_a_06.webp":_V,"../art/v05/monsters/skeleton_clerk_a_07.webp":vV,"../art/v05/monsters/skeleton_clerk_a_08.webp":yV,"../art/v05/monsters/skeleton_clerk_a_09.webp":bV,"../art/v05/monsters/skeleton_clerk_a_10.webp":xV,"../art/v05/monsters/skeleton_clerk_a_11.webp":SV,"../art/v05/monsters/skeleton_clerk_a_12.webp":CV,"../art/v05/monsters/skeleton_clerk_b_01.webp":wV,"../art/v05/monsters/skeleton_clerk_b_02.webp":TV,"../art/v05/monsters/skeleton_clerk_b_03.webp":EV,"../art/v05/monsters/skeleton_clerk_b_04.webp":eH,"../art/v05/monsters/skeleton_clerk_b_05.webp":tH,"../art/v05/monsters/skeleton_clerk_b_06.webp":nH,"../art/v05/monsters/skeleton_clerk_b_07.webp":rH,"../art/v05/monsters/skeleton_clerk_b_08.webp":iH,"../art/v05/monsters/skeleton_clerk_b_09.webp":aH,"../art/v05/monsters/skeleton_clerk_b_10.webp":oH,"../art/v05/monsters/skeleton_clerk_b_11.webp":sH,"../art/v05/monsters/skeleton_clerk_b_12.webp":cH,"../art/v05/monsters/slime_intern_a_01.webp":lH,"../art/v05/monsters/slime_intern_a_02.webp":uH,"../art/v05/monsters/slime_intern_a_03.webp":dH,"../art/v05/monsters/slime_intern_a_04.webp":fH,"../art/v05/monsters/slime_intern_a_05.webp":pH,"../art/v05/monsters/slime_intern_a_06.webp":mH,"../art/v05/monsters/slime_intern_a_07.webp":hH,"../art/v05/monsters/slime_intern_a_08.webp":gH,"../art/v05/monsters/slime_intern_a_09.webp":_H,"../art/v05/monsters/slime_intern_a_10.webp":vH,"../art/v05/monsters/slime_intern_a_11.webp":yH,"../art/v05/monsters/slime_intern_a_12.webp":bH,"../art/v05/monsters/slime_intern_b_01.webp":xH,"../art/v05/monsters/slime_intern_b_02.webp":SH,"../art/v05/monsters/slime_intern_b_03.webp":CH,"../art/v05/monsters/slime_intern_b_04.webp":wH,"../art/v05/monsters/slime_intern_b_05.webp":TH,"../art/v05/monsters/slime_intern_b_06.webp":EH,"../art/v05/monsters/slime_intern_b_07.webp":eU,"../art/v05/monsters/slime_intern_b_08.webp":tU,"../art/v05/monsters/slime_intern_b_09.webp":nU,"../art/v05/monsters/slime_intern_b_10.webp":rU,"../art/v05/monsters/slime_intern_b_11.webp":iU,"../art/v05/monsters/slime_intern_b_12.webp":aU,"../art/v05/monsters/spider_hr_a_01.webp":oU,"../art/v05/monsters/spider_hr_a_02.webp":sU,"../art/v05/monsters/spider_hr_a_03.webp":cU,"../art/v05/monsters/spider_hr_a_04.webp":lU,"../art/v05/monsters/spider_hr_a_05.webp":uU,"../art/v05/monsters/spider_hr_a_06.webp":dU,"../art/v05/monsters/spider_hr_a_07.webp":fU,"../art/v05/monsters/spider_hr_a_08.webp":pU,"../art/v05/monsters/spider_hr_a_09.webp":mU,"../art/v05/monsters/spider_hr_a_10.webp":hU,"../art/v05/monsters/spider_hr_a_11.webp":gU,"../art/v05/monsters/spider_hr_a_12.webp":_U,"../art/v05/monsters/spider_hr_b_01.webp":vU,"../art/v05/monsters/spider_hr_b_02.webp":yU,"../art/v05/monsters/spider_hr_b_03.webp":bU,"../art/v05/monsters/spider_hr_b_04.webp":xU,"../art/v05/monsters/spider_hr_b_05.webp":SU,"../art/v05/monsters/spider_hr_b_06.webp":CU,"../art/v05/monsters/spider_hr_b_07.webp":wU,"../art/v05/monsters/spider_hr_b_08.webp":TU,"../art/v05/monsters/spider_hr_b_09.webp":EU,"../art/v05/monsters/spider_hr_b_10.webp":eW,"../art/v05/monsters/spider_hr_b_11.webp":tW,"../art/v05/monsters/spider_hr_b_12.webp":nW,"../art/v05/monsters/wraith_auditor_01.webp":rW,"../art/v05/monsters/wraith_auditor_02.webp":iW,"../art/v05/portraits/champion_archmage.webp":aW,"../art/v05/portraits/champion_bard.webp":oW,"../art/v05/portraits/champion_paladin.webp":sW,"../art/v05/stages/basement-boss_final.webp":cW,"../art/v05/stages/basement-boss_mid.webp":lW,"../art/v05/stages/basement-boss_mini.webp":uW,"../art/v05/stages/crypt-boss_final.webp":dW,"../art/v05/stages/crypt-boss_mid.webp":fW,"../art/v05/stages/crypt-boss_mini.webp":pW,"../art/v05/stages/foundry-battle.webp":mW,"../art/v05/stages/foundry-boss_final.webp":hW,"../art/v05/stages/foundry-boss_mid.webp":gW,"../art/v05/stages/foundry-boss_mini.webp":_W,"../art/v05/stages/kitchen-battle.webp":vW,"../art/v05/stages/kitchen-boss_final.webp":yW,"../art/v05/stages/kitchen-boss_mid.webp":bW,"../art/v05/stages/kitchen-boss_mini.webp":xW,"../art/v05/stages/postal-battle.webp":SW,"../art/v05/stages/postal-boss_final.webp":CW,"../art/v05/stages/postal-boss_mid.webp":wW,"../art/v05/stages/postal-boss_mini.webp":TW,"../art/v05/stages/sewer-battle.webp":EW,"../art/v05/stages/sewer-boss_final.webp":eG,"../art/v05/stages/sewer-boss_mid.webp":tG,"../art/v05/stages/sewer-boss_mini.webp":nG,"../art/v05/stages/tower-battle.webp":rG,"../art/v05/stages/tower-boss_final.webp":iG,"../art/v05/stages/tower-boss_mid.webp":aG,"../art/v05/stages/tower-boss_mini.webp":oG,"../art/v05/stages/vault-boss_final.webp":sG,"../art/v05/stages/vault-boss_mid.webp":cG,"../art/v05/stages/vault-boss_mini.webp":lG,"../art/v05/tiles/basement-build.webp":uG,"../art/v05/tiles/basement-campfire.webp":dG,"../art/v05/tiles/basement-card_shrine.webp":fG,"../art/v05/tiles/basement-corner.webp":pG,"../art/v05/tiles/basement-corridor.webp":mG,"../art/v05/tiles/basement-final.webp":hG,"../art/v05/tiles/basement-memo.webp":gG,"../art/v05/tiles/basement-mid.webp":_G,"../art/v05/tiles/basement-mini.webp":vG,"../art/v05/tiles/basement-minion_room.webp":yG,"../art/v05/tiles/basement-path.webp":bG,"../art/v05/tiles/basement-prop.webp":xG,"../art/v05/tiles/basement-shrine.webp":SG,"../art/v05/tiles/basement-start.webp":CG,"../art/v05/tiles/basement-trap.webp":wG,"../art/v05/tiles/basement-vault.webp":TG,"../art/v05/tiles/crypt-build.webp":EG,"../art/v05/tiles/crypt-campfire.webp":eK,"../art/v05/tiles/crypt-card_shrine.webp":tK,"../art/v05/tiles/crypt-corner.webp":nK,"../art/v05/tiles/crypt-corridor.webp":rK,"../art/v05/tiles/crypt-final.webp":iK,"../art/v05/tiles/crypt-memo.webp":aK,"../art/v05/tiles/crypt-mid.webp":oK,"../art/v05/tiles/crypt-mini.webp":sK,"../art/v05/tiles/crypt-minion_room.webp":cK,"../art/v05/tiles/crypt-path.webp":lK,"../art/v05/tiles/crypt-prop.webp":uK,"../art/v05/tiles/crypt-shrine.webp":dK,"../art/v05/tiles/crypt-start.webp":fK,"../art/v05/tiles/crypt-trap.webp":pK,"../art/v05/tiles/crypt-vault.webp":mK,"../art/v05/tiles/foundry-build.webp":hK,"../art/v05/tiles/foundry-campfire.webp":gK,"../art/v05/tiles/foundry-card_shrine.webp":_K,"../art/v05/tiles/foundry-corner.webp":vK,"../art/v05/tiles/foundry-corridor.webp":yK,"../art/v05/tiles/foundry-final.webp":bK,"../art/v05/tiles/foundry-memo.webp":xK,"../art/v05/tiles/foundry-mid.webp":SK,"../art/v05/tiles/foundry-mini.webp":CK,"../art/v05/tiles/foundry-minion_room.webp":wK,"../art/v05/tiles/foundry-path.webp":TK,"../art/v05/tiles/foundry-prop.webp":EK,"../art/v05/tiles/foundry-shrine.webp":eq,"../art/v05/tiles/foundry-start.webp":tq,"../art/v05/tiles/foundry-trap.webp":nq,"../art/v05/tiles/foundry-vault.webp":rq,"../art/v05/tiles/kitchen-build.webp":iq,"../art/v05/tiles/kitchen-campfire.webp":aq,"../art/v05/tiles/kitchen-card_shrine.webp":oq,"../art/v05/tiles/kitchen-corridor.webp":sq,"../art/v05/tiles/kitchen-final.webp":cq,"../art/v05/tiles/kitchen-grill.webp":lq,"../art/v05/tiles/kitchen-memo.webp":uq,"../art/v05/tiles/kitchen-mid.webp":dq,"../art/v05/tiles/kitchen-mini.webp":fq,"../art/v05/tiles/kitchen-minion_room.webp":pq,"../art/v05/tiles/kitchen-path.webp":mq,"../art/v05/tiles/kitchen-shrine.webp":hq,"../art/v05/tiles/kitchen-start.webp":gq,"../art/v05/tiles/kitchen-trap.webp":_q,"../art/v05/tiles/kitchen-vault.webp":vq,"../art/v05/tiles/kitchen-walk_in.webp":yq,"../art/v05/tiles/postal-build.webp":bq,"../art/v05/tiles/postal-campfire.webp":xq,"../art/v05/tiles/postal-card_shrine.webp":Sq,"../art/v05/tiles/postal-corridor.webp":Cq,"../art/v05/tiles/postal-dead_letter.webp":wq,"../art/v05/tiles/postal-final.webp":Tq,"../art/v05/tiles/postal-memo.webp":Eq,"../art/v05/tiles/postal-mid.webp":eJ,"../art/v05/tiles/postal-mini.webp":tJ,"../art/v05/tiles/postal-minion_room.webp":nJ,"../art/v05/tiles/postal-path.webp":rJ,"../art/v05/tiles/postal-shrine.webp":iJ,"../art/v05/tiles/postal-sorting.webp":aJ,"../art/v05/tiles/postal-start.webp":oJ,"../art/v05/tiles/postal-trap.webp":sJ,"../art/v05/tiles/postal-vault.webp":cJ,"../art/v05/tiles/sewer-build.webp":lJ,"../art/v05/tiles/sewer-campfire.webp":uJ,"../art/v05/tiles/sewer-card_shrine.webp":dJ,"../art/v05/tiles/sewer-corner.webp":fJ,"../art/v05/tiles/sewer-corridor.webp":pJ,"../art/v05/tiles/sewer-final.webp":mJ,"../art/v05/tiles/sewer-memo.webp":hJ,"../art/v05/tiles/sewer-mid.webp":gJ,"../art/v05/tiles/sewer-mini.webp":_J,"../art/v05/tiles/sewer-minion_room.webp":vJ,"../art/v05/tiles/sewer-path.webp":yJ,"../art/v05/tiles/sewer-prop.webp":bJ,"../art/v05/tiles/sewer-shrine.webp":xJ,"../art/v05/tiles/sewer-start.webp":SJ,"../art/v05/tiles/sewer-trap.webp":CJ,"../art/v05/tiles/sewer-vault.webp":wJ,"../art/v05/tiles/tower-build.webp":TJ,"../art/v05/tiles/tower-campfire.webp":EJ,"../art/v05/tiles/tower-card_shrine.webp":eY,"../art/v05/tiles/tower-corner.webp":tY,"../art/v05/tiles/tower-corridor.webp":nY,"../art/v05/tiles/tower-final.webp":rY,"../art/v05/tiles/tower-memo.webp":iY,"../art/v05/tiles/tower-mid.webp":aY,"../art/v05/tiles/tower-mini.webp":oY,"../art/v05/tiles/tower-minion_room.webp":sY,"../art/v05/tiles/tower-path.webp":cY,"../art/v05/tiles/tower-prop.webp":lY,"../art/v05/tiles/tower-shrine.webp":uY,"../art/v05/tiles/tower-start.webp":dY,"../art/v05/tiles/tower-trap.webp":fY,"../art/v05/tiles/tower-vault.webp":pY,"../art/v05/tiles/vault-build.webp":mY,"../art/v05/tiles/vault-campfire.webp":hY,"../art/v05/tiles/vault-card_shrine.webp":gY,"../art/v05/tiles/vault-corner.webp":_Y,"../art/v05/tiles/vault-corridor.webp":vY,"../art/v05/tiles/vault-final.webp":yY,"../art/v05/tiles/vault-memo.webp":bY,"../art/v05/tiles/vault-mid.webp":xY,"../art/v05/tiles/vault-mini.webp":SY,"../art/v05/tiles/vault-minion_room.webp":CY,"../art/v05/tiles/vault-path.webp":wY,"../art/v05/tiles/vault-prop.webp":TY,"../art/v05/tiles/vault-shrine.webp":EY,"../art/v05/tiles/vault-start.webp":eX,"../art/v05/tiles/vault-trap.webp":tX,"../art/v05/tiles/vault-vault.webp":nX,"../art/v05/traps/fire_jet-lv1.webp":rX,"../art/v05/traps/fire_jet-lv10.webp":iX,"../art/v05/traps/fire_jet-lv25.webp":aX,"../art/v05/traps/fire_jet-triggered.webp":oX,"../art/v05/traps/ice_floor-lv1.webp":sX,"../art/v05/traps/ice_floor-lv10.webp":cX,"../art/v05/traps/ice_floor-lv25.webp":lX,"../art/v05/traps/ice_floor-triggered.webp":uX,"../art/v05/traps/lightning_rod-lv1.webp":dX,"../art/v05/traps/lightning_rod-lv10.webp":fX,"../art/v05/traps/lightning_rod-lv25.webp":pX,"../art/v05/traps/lightning_rod-triggered.webp":mX,"../art/v05/traps/net-lv1.webp":hX,"../art/v05/traps/net-lv10.webp":gX,"../art/v05/traps/net-lv25.webp":_X,"../art/v05/traps/net-triggered.webp":vX,"../art/v05/traps/poison_gas-lv1.webp":yX,"../art/v05/traps/poison_gas-lv10.webp":bX,"../art/v05/traps/poison_gas-lv25.webp":xX,"../art/v05/traps/poison_gas-triggered.webp":SX,"../art/v05/traps/spikes-lv1.webp":CX,"../art/v05/traps/spikes-lv10.webp":wX,"../art/v05/traps/spikes-lv25.webp":TX,"../art/v05/traps/spikes-triggered.webp":EX,"../art/v05/ui/chest-legendary_closed.webp":eZ,"../art/v05/ui/chest-legendary_open.webp":tZ,"../art/v05/ui/chest-rare_closed.webp":nZ,"../art/v05/ui/chest-rare_open.webp":rZ,"../art/v05/ui/chest-supply_closed.webp":iZ,"../art/v05/ui/chest-supply_open.webp":aZ,"../art/v05/ui/rank-rank_1.webp":oZ,"../art/v05/ui/rank-rank_10.webp":sZ,"../art/v05/ui/rank-rank_11.webp":cZ,"../art/v05/ui/rank-rank_12.webp":lZ,"../art/v05/ui/rank-rank_2.webp":uZ,"../art/v05/ui/rank-rank_3.webp":dZ,"../art/v05/ui/rank-rank_4.webp":fZ,"../art/v05/ui/rank-rank_5.webp":pZ,"../art/v05/ui/rank-rank_6.webp":mZ,"../art/v05/ui/rank-rank_7.webp":hZ,"../art/v05/ui/rank-rank_8.webp":gZ,"../art/v05/ui/rank-rank_9.webp":_Z,"../art/v05/ui/stamp-approved.webp":vZ,"../art/v05/ui/stamp-certified.webp":yZ,"../art/v05/ui/stamp-confidential.webp":bZ,"../art/v05/ui/stamp-even.webp":xZ,"../art/v05/ui/stamp-favoured.webp":SZ,"../art/v05/ui/stamp-filed.webp":CZ,"../art/v05/ui/stamp-past_due.webp":wZ,"../art/v05/ui/stamp-promoted.webp":TZ,"../art/v05/ui/stamp-risky.webp":EZ,"../art/v05/ui/stamp-void.webp":eQ,"../art/v05/ui/stamp-written_off.webp":tQ,"../art/v05/ui/stat-attack.webp":nQ,"../art/v05/ui/stat-bone_pile.webp":rQ,"../art/v05/ui/stat-bones.webp":iQ,"../art/v05/ui/stat-card.webp":aQ,"../art/v05/ui/stat-chest.webp":oQ,"../art/v05/ui/stat-crit.webp":sQ,"../art/v05/ui/stat-defence.webp":cQ,"../art/v05/ui/stat-dodge.webp":lQ,"../art/v05/ui/stat-gem_cluster.webp":uQ,"../art/v05/ui/stat-gems.webp":dQ,"../art/v05/ui/stat-grit.webp":fQ,"../art/v05/ui/stat-hp.webp":pQ,"../art/v05/ui/stat-hustle.webp":mQ,"../art/v05/ui/stat-luck.webp":hQ,"../art/v05/ui/stat-magic.webp":gQ,"../art/v05/ui/stat-might.webp":_Q,"../art/v05/ui/stat-promotion.webp":vQ,"../art/v05/ui/stat-resistance.webp":yQ,"../art/v05/ui/stat-sorcery.webp":bQ,"../art/v05/ui/stat-speed.webp":xQ,"../art/v05/ui/texture-brass_foil.webp":SQ,"../art/v05/ui/texture-panel_ink.webp":CQ,"../art/v05/ui/texture-paper_aged.webp":wQ,"../art/v05/ui/texture-paper_ledger.webp":TQ,"../art/v05/ui/ui-alert.webp":EQ,"../art/v05/ui/ui-autopilot.webp":e$,"../art/v05/ui/ui-blacksmith.webp":t$,"../art/v05/ui/ui-company.webp":n$,"../art/v05/ui/ui-crew.webp":r$,"../art/v05/ui/ui-dungeons.webp":i$,"../art/v05/ui/ui-gold.webp":a$,"../art/v05/ui/ui-handbook.webp":o$,"../art/v05/ui/ui-help.webp":s$,"../art/v05/ui/ui-leave.webp":c$,"../art/v05/ui/ui-lock.webp":l$,"../art/v05/ui/ui-roll.webp":u$,"../art/v05/ui/ui-settings.webp":d$,"../art/v05/ui/ui-souls.webp":f$,"../art/v05/ui/ui-speed.webp":p$,"../art/v05/ui/ui-tavern.webp":m$}),g$=(e,t)=>h$[`../art/v05/${e}/${t}.webp`],_$=Object.assign({"../art/adventurers/barbarian.webp":sy,"../art/adventurers/bard.webp":cy,"../art/adventurers/champion_archmage.webp":ly,"../art/adventurers/champion_bard.webp":uy,"../art/adventurers/champion_paladin.webp":dy,"../art/adventurers/cleric.webp":fy,"../art/adventurers/knight.webp":py,"../art/adventurers/mage.webp":my,"../art/adventurers/paladin.webp":hy,"../art/adventurers/ranger.webp":gy,"../art/adventurers/rogue.webp":_y,"../art/backgrounds/battle_basement.webp":vy,"../art/backgrounds/battle_crypt.webp":yy,"../art/backgrounds/battle_vault.webp":by,"../art/backgrounds/bg_blacksmith.webp":Y,"../art/backgrounds/bg_company.webp":xy,"../art/backgrounds/bg_tavern.webp":X,"../art/icons/gear-armor-0.webp":Z,"../art/icons/gear-armor-1.webp":Sy,"../art/icons/gear-armor-10.webp":Cy,"../art/icons/gear-armor-11.webp":wy,"../art/icons/gear-armor-12.webp":Ty,"../art/icons/gear-armor-13.webp":Ey,"../art/icons/gear-armor-14.webp":e2,"../art/icons/gear-armor-15.webp":t2,"../art/icons/gear-armor-16.webp":n2,"../art/icons/gear-armor-17.webp":r2,"../art/icons/gear-armor-18.webp":i2,"../art/icons/gear-armor-19.webp":a2,"../art/icons/gear-armor-2.webp":o2,"../art/icons/gear-armor-3.webp":s2,"../art/icons/gear-armor-4.webp":c2,"../art/icons/gear-armor-5.webp":l2,"../art/icons/gear-armor-6.webp":u2,"../art/icons/gear-armor-7.webp":`data:image/webp;base64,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`,"../art/icons/gear-armor-8.webp":d2,"../art/icons/gear-armor-9.webp":f2,"../art/icons/gear-trinkets-0.webp":p2,"../art/icons/gear-trinkets-1.webp":m2,"../art/icons/gear-trinkets-10.webp":h2,"../art/icons/gear-trinkets-11.webp":g2,"../art/icons/gear-trinkets-12.webp":_2,"../art/icons/gear-trinkets-13.webp":`data:image/webp;base64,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`,"../art/icons/gear-trinkets-14.webp":v2,"../art/icons/gear-trinkets-15.webp":y2,"../art/icons/gear-trinkets-16.webp":b2,"../art/icons/gear-trinkets-17.webp":x2,"../art/icons/gear-trinkets-18.webp":S2,"../art/icons/gear-trinkets-19.webp":C2,"../art/icons/gear-trinkets-2.webp":w2,"../art/icons/gear-trinkets-3.webp":T2,"../art/icons/gear-trinkets-4.webp":E2,"../art/icons/gear-trinkets-5.webp":e4,"../art/icons/gear-trinkets-6.webp":t4,"../art/icons/gear-trinkets-7.webp":n4,"../art/icons/gear-trinkets-8.webp":r4,"../art/icons/gear-trinkets-9.webp":i4,"../art/icons/gear-weapons-0.webp":a4,"../art/icons/gear-weapons-1.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-10.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-11.webp":o4,"../art/icons/gear-weapons-12.webp":s4,"../art/icons/gear-weapons-13.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-14.webp":c4,"../art/icons/gear-weapons-15.webp":l4,"../art/icons/gear-weapons-16.webp":u4,"../art/icons/gear-weapons-17.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-18.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-19.webp":d4,"../art/icons/gear-weapons-2.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-3.webp":`data:image/webp;base64,UklGRhQOAABXRUJQVlA4WAoAAAAQAAAAfwAAfwAAQUxQSIYGAAABCYZt20aC7d5jJPtv/HWDiP5PAG5qBLck5CDiDhWSCgGmOsQb0QL8ASQrO5HZkC10yS9735uDywzFbdtG1v5j507af0RMgPYCOSp8V6plTVGjTCTZijMfsGRfNfc/Iy5u4qiKmIAJ8IRt2yFJ27Zt+xmRWVmV2bau27Zt27ZtDm3btm3bZuO+WmW7Oisjzn2QkVE3IuYRMQHE2DrIJXAPRC41hSAl2Vz3CcOPk1LI4aZPuOPejz07QFghJ73Zo++xbTP+8mUIOgo57Ts++uadXo5+9XydQKR1/ydeL+3lAeLnXygTiOy/86NvRi8GYdZe/QaYBiJXu/f9rkJmATg597SvBRFHrv3sp+5lkxRjy2HyAiLi5o+7696YEZCwFBVHh2tEHH7Q3jwLskAY0PpYB9H5LN+U6BeA0dJ0kIWZWwtBpl8Uh7FVaoO5JVFsCQvkeIb6XJ4BqURhWD/TqglrYxrMQFEY09lJsIJ685AIkBlscaaH6iFfBQMI4QGQn2pTi2bNoL4tanW0hatPajYcMP3uU4FJZ+eow9D9F0I2YovWxCZy5YnPfT01kth6PNeiBkN89Wow/0kn3dFakN+fRv7Da5PgyhMHTjZKWGiAncwvouoL8eFRHhQo7XFT/WLH19MIGGFKGpSf7dRAiI95jwDZoFIym+NNXHkMf+vmeR+mtLHD7DLVn+T3+hSmfwuAFqdbyFWn9It36fIfXju70qbyk/yG32sZ8JbMhTN/OpPiqrMe1c4AUd6GoW3tpqn8EK95rzwAuIxtrG37DgdUeeaR+zL1lRd4aGRfh+oPvtK9opBVypZIdh7aRi3e71gvEdGlEGp0LnGUGlTcfi8LYAs4Hdp5iRRVX8JtrpYnYErbqDG0r22qWCKWEvdODGCXMKjX2jNCJSuCFAeFeOpQABC4yABJa/cuKrp97+UvE4iDNtu5FIQENsbISWfHQVXU9V5xgwtfesPvCTYQ4qWPCpAEMkQE0Nl7bMiqpPVLHeyqOf+Rdx0nEAnxxbsjpQUQR3bua1PJOjnGRqq8ESY++J6zKMkP/FBWqX439h/aThVbCz8npBbRTU5/5lN/gue8JmOwC4Rbh/dRxYafbgYLI+wGC9/5xPSHLgeoqDigoUMBVdKvjzdsgQAcG2xMHAlisIuGW/vbppqzTYvAQCmn2RGDDWA6lz22k2o203+RpUGFsQwC484VD6uiUDxlASoh6LMwxZ7deTSlsv3jqSQGZCNAALIYbFg/dbBlVZX166+RkTukCsgSgEADcHbua8NUuLJ3feWX62ub26+8v5lA0WBjx/mffY4qj/zrPe9eWV3feZPbX2ZbErbSv3L866crDTZ+8KXcTvbd4s7X25VIGuQivvEDqdoKZbUvfet/xGgP6jeRbz3/OMGVByjd+855Sltgu3nm1e/vUYuBF40mLiPAEBv6xosubjrPeqHikvxkJ4L7TFm7MTedkuVr1yRUmXTg0q28yJR3bIj+61HpIT7rSC6E+Q/a2HHoykOusBAv/1UhgUB97pMRhTEOjSRUt8Rbn5wFjACEcQz0SwWOTbnKYryiZQYa5d1IJ3VEoUAGq7oY3T/igIRtQNnJ8aWNnVc8sqNJUB+w0aCylU1fRBADTfznqb+sxfZlr3X96x8LIEM6u5ZUljnTaOZIg3Tu3Cr97Uvc8rmX6IUoMXliV6isEMePKoiBTuYuztrqM62XPjda6p4+PtGmumd3tCOFEiieWuxSqJDf8NMHN91d/NdYQmUrWz6WuwgFwuTZVcl9iKEX3JiV7twC1S1mD7WsIttsnFgYouwVzvd6YRfVbV04dIVcqADIN00F17XLC1FoYOZ1Q/imPldWDH8a2ZULMIiYxpWmgKrfcQBAIQByI3Z3nYr+8fHdeR9CkGQXZpNgEvnSqCTsAjU3JuY6aAZz1WcHCBIYUG95YixC0+YGNzmcSEgCRGN9dDSTyKU++J7DF/IgUWjN/2sORQux5+OP7OUJZTfP/VuKeFz6al0FSlozf2sgauRqIwiVgH/8FcX6MNcMlHZY+yaK1Kbi0FVBJexkZp06FQcuZQEqMLDYqRVIZcraTKc1s/K2m3YDUhFkc8O1Inje45AGWFpa2VEryNd9wqVwQBgHFidDE9cJJJe+xrEWgAi90eW1BrWrXZc61kzkyMqJlY2lUEPpzgONuJRl+WpvZYVaDiPbsvNJtt4ITWo6dif/RtoaAbme/mAAOreRLVZQOCBoBwAA0CMAnQEqgACAAD5JJI5FIqIhEsxdNCgEhLKAaxbony8sTzcCnA72+PmA+2b3lPQv5R3WT/sZ7AH7M9ZD+1/7k/AB/Gf63/684U/i34Mfpn5I97/ic9g+3HIX58/TPzP/hOJfeJ/zXeDQAfV/ia70XCtUAPy//w/ZT/tP/B5Vvzb/M+wH/Jv6d/v/7v7PXs99DD9USlNrpvuD7UOutccqmQ6FiA+POHou0cTlu/DoUE581sBGaLZDTGP5YKlLrjfHYnsq36te2gkgeif52fu6YKEwKqGgIbiIwH0uq+ncuPhc0ODx6nNLjyGKZQ6ZC2zqUVsSGZgcFlT9t0HPt0D1E3Tup+mv+aKf7EfAvD6lYNn+0UsRmktfro0+xTaXnGfafx5zRZyQAAD+/gbQLHurIGEDpFT+DDf1L8FJ1Nx9pAvO8JmD+vuBm/6hEZDsaCeaVx1FzN5XJXWpjmKBmSvAqvv5jTGV9tvaZWQx/mxGbzBy4mHQehACsiyWCjd9PYl0y5oozwteBdzxUFn7hnfq1Sy3LBukF64FlFU9rW+usuQUSrVPXvFhCkQkrC/3XliLgJLFRof8Gffv2UKerrzHrgn3pFB1Xbg/7rz9JYlvbO/24aonjErvP/lPPFaEXa0wGMj9V338b3V+twtZ/7kuyNWobaz5yN/tENttZH7cwrUKMSxAJQyGtYimbAAUlQ86hsNyY8gwT43uDOnD0hX6x0wRsCd5QUF++DMJU7+AMgW9DRa/S6uAaR2/u0u7yfcGEW1KlblPCbmHyRTNXYfMot+suJeCTCje8+vfclvK4+E+ZGNe7TkILUNwlemhBGc8tszEVZWmvg6Hl5EdJQ8wU8oh/BDII75NVqH50L4UTFZONQ9E+5DSLFwiyIlzVk+mdivIerAjnMhyd22sGNhQFBcj7Ti3QLS8ZuB15qOjxJnGSYCyV507hbKd/4aoQJiAmLqxGFMofByd/op4mpD4PebRqRitpOPlHUk8XpHsAB9jngBid5pLcg8k8rTzwuk8ZiSkStnQcDTBjBmEtZCcH2YY5SjAQfQiGAXdnYOLEko1pfDDIgz4a9cmuHdGYPNV1NbPzAdVCL5zqnSB7Ykgw+30esQQbscwsm6e8cj3sYjnBTzKqVjxe/Yb0ognc9M5rmL4aQcjQQmL4caTRCSg1Wk2sqc7TYFL8DW9sDFRy3YKULMBun9Huf1tDC46gY+taOgVNZTPvLQgFhpzue8eksObER0+ODRIcMoZ08L3EHJx2sAcmkRzVfCCS1lJQFg76pjZ+K4LUR07RyeNK33gin5p/qKfKX/YnQ3MyzJ+Y8T+GVmkLZk04iOuHp74RfrkWSvkuftilUThRcQZNjuDKzh6E1/Tja7tEyVD58XONvz0jUpFSLLgSXOfOH60YOSterf797PxPUpVsmVI4YC4osx6dbYAVgHHsMgFHUXARfnaeZSFiG3jvMRkk86A6sH3sWntv2WaO3Y/tgznEbch9Xv7Zz9q2GGCCcZhHQvOBiBcw8/LjOdlQKcEr7tsuGavAHfUD+/vfLwUTYq07Z58DinYuO/ToVn99/e4QVjmg9lnT58zZ/ha/phVa6IOIrt/Q1KW0G4TP8WLJaiZ/y1JN8MzjxpEI+4PhpWMls3m4txOdLocNWglrM+zAhu4Ff0cjAOttAAWCGbNZJ/4iTqGhzET2TlWz8l2Xb9E7vaLKcSUCU3QGX8TB9ATdJbEgqyCrcCcOaeXh7/xvErzUFkz4At4MFniJQ5TiNdfJNKJ5/1D8yc4Amzsz09wFnir5PVdb5YtM/bTADIsW3ASuo4SmaHGILenZd05TZsXjNO25cnur/JlD6HW7Y8eQxEEGSxgj7GLnRraLRbLo2JoPO4R6O2yeWKXWI5K803ClDu2O8ltBL/0Z9sQfONBxp6123jbzNpBix+uxRLSbzIq2bzwA8C8vf/xxSK5TPBICHCwSETwmYkprKXxaaWxUUrz+nd7T5CoLX2acL9t/0gdGvNaSYaz9u+NvZ3W6fKambWhiC20EEzu8s2W/Ecex0/0izZ1l0gXPkvPVC+1gxPFenzBp/LhR+8LDOveQQmcOZC14mW80lwRz3eaTIc7Afj8e0UAAXsVQeF6C9paiXzYkyzCstmVJzYJvprIN3wnWHT0kxNNVpPuwX59WTuwZQ3hV9zfpxNwikIXKew+Vba081QdwoPueOUf8F/RXhELPJw0FO32976f1HPmYZNdFiopjhJ+U35wFqi+xn9gbtFy4wgOWUX6asv+SmW128z9NHcAIxqTlOf+j5j36/m8s+yQzuHIWhr6VKWT4B67L9Nlea2MWVBH7+U77FqAWS+Eyqu8mGERhu/GfcTyJrY9MQ6J4NyE/9n8LtdRvHEJLjS0YVO3RNR5/3tNw1WFmVc4JME2yX+gPSGP0NzvFgqIgEc787jxXXtirVq1xpr3qstn0Hvrh/xJMCKoBK9Wtnw5O9yC6KVsKo+fPlmDH4/I7MR7149YxASaGoKKceXIbCOyyX0JeCukAAAAAAAA`,"../art/icons/gear-weapons-4.webp":f4,"../art/icons/gear-weapons-5.webp":p4,"../art/icons/gear-weapons-6.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-7.webp":m4,"../art/icons/gear-weapons-8.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-9.webp":`data:image/webp;base64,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`,"../art/icons/ranks-0.webp":h4,"../art/icons/ranks-1.webp":g4,"../art/icons/ranks-10.webp":_4,"../art/icons/ranks-11.webp":v4,"../art/icons/ranks-2.webp":y4,"../art/icons/ranks-3.webp":b4,"../art/icons/ranks-4.webp":x4,"../art/icons/ranks-5.webp":S4,"../art/icons/ranks-6.webp":C4,"../art/icons/ranks-7.webp":w4,"../art/icons/ranks-8.webp":T4,"../art/icons/ranks-9.webp":E4,"../art/icons/ui-0.webp":e3,"../art/icons/ui-1.webp":t3,"../art/icons/ui-10.webp":n3,"../art/icons/ui-11.webp":r3,"../art/icons/ui-12.webp":i3,"../art/icons/ui-13.webp":a3,"../art/icons/ui-14.webp":o3,"../art/icons/ui-15.webp":s3,"../art/icons/ui-2.webp":c3,"../art/icons/ui-3.webp":`data:image/webp;base64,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`,"../art/icons/ui-4.webp":l3,"../art/icons/ui-5.webp":u3,"../art/icons/ui-6.webp":d3,"../art/icons/ui-7.webp":f3,"../art/icons/ui-8.webp":p3,"../art/icons/ui-9.webp":m3,"../art/monsters/goblin_grunt.webp":h3,"../art/monsters/goblin_shaman.webp":g3,"../art/monsters/imp_marketing.webp":_3,"../art/monsters/mimic_accountant.webp":v3,"../art/monsters/ogre_bouncer.webp":y3,"../art/monsters/skeleton_clerk.webp":b3,"../art/monsters/slime_intern.webp":x3,"../art/monsters/spider_hr.webp":S3}),v$=(e,t)=>e.startsWith(`v05/`)?g$(e.slice(4),t):_$[`../art/${e}/${t}.webp`],y$={goblin_grunt:p6(`GOBLIN_GUARD`,`recover`),slime_intern:p6(`SLIME_ARCHIVIST`,`recover`),goblin_shaman:p6(`GOBLIN_KING`,`anticipate`),skeleton_clerk:p6(`SKELETON_CLERK`,`recover`),mimic_accountant:p6(`MIMIC`,`recover`),imp_marketing:p6(`GARGOYLE`,`recover`),ogre_bouncer:p6(`WARDEN`,`recover`),spider_hr:p6(`SPIDER`,`recover`),...Object.fromEntries([[`hellhound_courier`,`GOBLIN_GUARD`],[`gargoyle_night_guard`,`GARGOYLE`],[`kobold_trap_technician`,`GOBLIN_GUARD`],[`orc_union_rep`,`GOBLIN_KING`],[`mummy_records_clerk`,`SKELETON_CLERK`],[`gremlin_it`,`GOBLIN_GUARD`],[`cultist_compliance_officer`,`SKELETON_CLERK`],[`wisp_consultant`,`GHOST`],[`succubus_sales_rep`,`GHOST`],[`lich_accountant`,`SKELETON_CLERK`],[`minotaur_middle_manager`,`WARDEN`],[`werewolf_night_lead`,`WARDEN`],[`banshee_receptionist`,`GHOST`],[`plague_doctor`,`SKELETON_CLERK`],[`brimstone_golem_doorman`,`WARDEN`],[`wraith_auditor`,`GHOST`],[`fallen_angel_chaplain`,`GHOST`],[`beholder_auditor`,`SLIME_ARCHIVIST`],[`djinn_concierge`,`GHOST`],[`chimera_liaison`,`GARGOYLE`],[`hydra_board_member`,`SPIDER`],[`dragon_cfo`,`GARGOYLE`],[`kraken_logistics_chief`,`SPIDER`],[`archdemon_vp`,`GOBLIN_KING`]].map(([e,t])=>[e,p6(t,`anticipate`)]))},b$={knight:p6(`WARRIOR`,`recover`),mage:p6(`MAGE`,`recover`),cleric:p6(`CLERIC`,`recover`),rogue:p6(`ROGUE`,`recover`),ranger:p6(`RANGER`,`recover`),barbarian:{sheet:`adventurers`,index:3},bard:{sheet:`adventurers`,index:10},paladin:p6(`PALADIN`,`recover`),champion_paladin:p6(`PALADIN`,`anticipate`),champion_archmage:p6(`MAGE`,`anticipate`),champion_bard:{sheet:`adventurers`,index:11}};function x$({kind:e,id:t,className:n=``,style:r}){let i=v$(e===`monster`?`monsters`:`adventurers`,t);if(i)return $.jsx(`img`,{src:i,alt:``,"aria-hidden":`true`,className:`v4-sprite ${n}`,style:r,draggable:!1});let a=(e===`monster`?y$:b$)[t]??{sheet:`employees`,index:0};return $.jsx(u6,{...a,className:`v4-sprite v4-sprite-atlas ${n}`,style:r})}var S$=e=>{let t=g6(e);return t?v$(`v05/gear`,t):void 0};function C$({defId:e,rarity:t,className:n=``}){let r=gr(e),i=S$(e)??v$(`icons`,`${r.icon.sheet}-${r.icon.cell}`),a=[...e].reduce((e,t)=>e*31+t.charCodeAt(0)>>>0,7)%36;return $.jsx(`span`,{className:`v4-gear-icon rarity-${t} ${n}`,"data-art":g6(e)??void 0,children:i?$.jsx(`img`,{src:i,alt:``,"aria-hidden":`true`,draggable:!1,loading:`lazy`}):$.jsx(u6,{sheet:`gear`,index:a})})}function w$({id:e,children:t}){let n=v$(`backgrounds`,e);return n?$.jsxs(`div`,{className:`v4-scene-banner`,children:[$.jsx(`img`,{src:n,alt:``,"aria-hidden":`true`,draggable:!1}),t]}):null}function T$({id:e}){let t=v$(`backgrounds`,e);return t?$.jsx(`img`,{className:`v4-bg-img`,src:t,alt:``,"aria-hidden":`true`,draggable:!1}):$.jsx(`div`,{className:`v4-bg-fallback v4-bg-${e}`,"aria-hidden":`true`})}var E$=[`gold`,`soul`,`might`,`grit`,`hustle`,`luck`,`sorcery`,`crew`,`tavern`,`blacksmith`,`floor`,`card`,`chest`,`promotion`,`lock`,`speed`],De={gold:`🪙`,soul:`👻`,might:`💪`,grit:`🛡️`,hustle:`👟`,luck:`🍀`,sorcery:`📖`,crew:`👺`,tavern:`🍺`,blacksmith:`⚒️`,floor:`🪜`,card:`🃏`,chest:`🧰`,promotion:`💼`,lock:`🔒`,speed:`⏩`,company:`🏢`,settings:`⚙️`,help:`❔`,roll:`🎲`,autopilot:`🔁`,leave:`🚪`,alert:`❗`,handbook:`📘`,hp:`❤️`,attack:`⚔️`,defence:`🛡️`,magic:`✨`,resistance:`🔰`,crit:`💥`,dodge:`💨`,bones:`🦴`,gems:`💎`,bone_pile:`🦴`,gem_cluster:`💎`},Oe={gold:[`ui`,`gold`],soul:[`ui`,`souls`],crew:[`ui`,`crew`],tavern:[`ui`,`tavern`],blacksmith:[`ui`,`blacksmith`],floor:[`ui`,`dungeons`],lock:[`ui`,`lock`],speed:[`ui`,`speed`],company:[`ui`,`company`],settings:[`ui`,`settings`],help:[`ui`,`help`],roll:[`ui`,`roll`],autopilot:[`ui`,`autopilot`],leave:[`ui`,`leave`],alert:[`ui`,`alert`],handbook:[`ui`,`handbook`],might:[`stat`,`might`],grit:[`stat`,`grit`],hustle:[`stat`,`hustle`],luck:[`stat`,`luck`],sorcery:[`stat`,`sorcery`],card:[`stat`,`card`],chest:[`stat`,`chest`],promotion:[`stat`,`promotion`],hp:[`stat`,`hp`],attack:[`stat`,`attack`],defence:[`stat`,`defence`],magic:[`stat`,`magic`],resistance:[`stat`,`resistance`],crit:[`stat`,`crit`],dodge:[`stat`,`dodge`],bones:[`stat`,`bones`],gems:[`stat`,`gems`],bone_pile:[`stat`,`bone_pile`],gem_cluster:[`stat`,`gem_cluster`]},ke=(e,t)=>v$(`v05/ui`,`${e}-${t}`);function Ae({name:e,className:t=``}){let n=function(e){let t=Oe[e],n=E$.indexOf(e);return(t?ke(t[0],t[1]):void 0)??(n>=0?v$(`icons`,`ui-${n}`):void 0)}(e);return n?$.jsx(`img`,{className:`v4-ui-icon ${t}`,src:n,alt:``,"aria-hidden":`true`,draggable:!1}):$.jsx(`span`,{className:`v4-ui-icon v4-ui-emoji ${t}`,"aria-hidden":`true`,children:De[e]})}var je=e=>{let t=Math.max(1,Math.min(12,Math.round(e)||1));return ke(`rank`,`rank_${t}`)??v$(`icons`,`ranks-${t-1}`)};function Me({rank:e}){let t=je(e);return t?$.jsx(`img`,{className:`v4-rank-badge`,src:t,alt:``,"aria-hidden":`true`,"data-rank":e}):$.jsx(`span`,{className:`v4-rank-badge v4-rank-fallback`,"aria-hidden":`true`,children:e})}var Ne=e=>e.trim().toLowerCase().replace(/[\s-]+/g,`_`),Pe=e=>{let t=Ne(e);return t===`audited`?v$(`v05/company`,`stamp_audited`):ke(`stamp`,t)},Fe=(e,t)=>ke(`chest`,`${e}_${t?`open`:`closed`}`),Ie={throwing_stars_evo_proj:{name:`Hazard Pay Stars`,kind:`projectile`,fps:null,loop:!1,skillId:`throwing_stars`,evolved:!0,statusId:null,combo:null,element:`physical`,anchor:`center`,frames:2,parts:[`body`,`trail`]},throwing_stars_evo_impact:{name:`Hazard Pay Stars Impact`,kind:`impact`,fps:12,loop:!1,skillId:`throwing_stars`,evolved:!0,statusId:null,combo:null,element:`physical`,anchor:`center`,frames:4},fireball_evo_proj:{name:`Inferno`,kind:`projectile`,fps:null,loop:!1,skillId:`fireball`,evolved:!0,statusId:null,combo:null,element:`fire`,anchor:`center`,frames:2,parts:[`body`,`trail`]},fireball_evo_impact:{name:`Inferno Impact`,kind:`impact`,fps:12,loop:!1,skillId:`fireball`,evolved:!0,statusId:null,combo:null,element:`fire`,anchor:`center`,frames:4},chain_lightning_evo_proj:{name:`Storm Front`,kind:`projectile`,fps:null,loop:!1,skillId:`chain_lightning`,evolved:!0,statusId:null,combo:null,element:`shock`,anchor:`center`,frames:2,parts:[`body`,`trail`]},chain_lightning_evo_impact:{name:`Storm Front Impact`,kind:`impact`,fps:12,loop:!1,skillId:`chain_lightning`,evolved:!0,statusId:null,combo:null,element:`shock`,anchor:`center`,frames:4},ice_shard_evo_proj:{name:`Glacier`,kind:`projectile`,fps:null,loop:!1,skillId:`ice_shard`,evolved:!0,statusId:null,combo:null,element:`ice`,anchor:`center`,frames:2,parts:[`body`,`trail`]},ice_shard_evo_impact:{name:`Glacier Impact`,kind:`impact`,fps:12,loop:!1,skillId:`ice_shard`,evolved:!0,statusId:null,combo:null,element:`ice`,anchor:`center`,frames:4},poison_cloud_evo_proj:{name:`Toxic Workplace`,kind:`projectile`,fps:null,loop:!1,skillId:`poison_cloud`,evolved:!0,statusId:null,combo:null,element:`poison`,anchor:`center`,frames:2,parts:[`body`,`trail`]},poison_cloud_evo_impact:{name:`Toxic Workplace Impact`,kind:`impact`,fps:12,loop:!1,skillId:`poison_cloud`,evolved:!0,statusId:null,combo:null,element:`poison`,anchor:`center`,frames:4},meteor_evo_proj:{name:`Extinction Event`,kind:`projectile`,fps:null,loop:!1,skillId:`meteor`,evolved:!0,statusId:null,combo:null,element:`fire`,anchor:`center`,frames:2,parts:[`body`,`trail`]},meteor_evo_impact:{name:`Extinction Event Impact`,kind:`impact`,fps:12,loop:!1,skillId:`meteor`,evolved:!0,statusId:null,combo:null,element:`fire`,anchor:`center`,frames:4},paper_cut_evo_proj:{name:`Thousand Cuts`,kind:`projectile`,fps:null,loop:!1,skillId:`paper_cut`,evolved:!0,statusId:null,combo:null,element:`physical`,anchor:`center`,frames:2,parts:[`body`,`trail`]},paper_cut_evo_impact:{name:`Thousand Cuts Impact`,kind:`impact`,fps:12,loop:!1,skillId:`paper_cut`,evolved:!0,statusId:null,combo:null,element:`physical`,anchor:`center`,frames:4},arcane_memo_evo_proj:{name:`Mandatory Reading`,kind:`projectile`,fps:null,loop:!1,skillId:`arcane_memo`,evolved:!0,statusId:null,combo:null,element:`magic`,anchor:`center`,frames:2,parts:[`body`,`trail`]},arcane_memo_evo_impact:{name:`Mandatory Reading Impact`,kind:`impact`,fps:12,loop:!1,skillId:`arcane_memo`,evolved:!0,statusId:null,combo:null,element:`magic`,anchor:`center`,frames:4},combo_shatter:{name:`Combo Shatter`,kind:`impact`,fps:12,loop:!1,skillId:null,evolved:!1,statusId:null,combo:`shatter`,element:`ice`,anchor:`center`,frames:4},combo_chain_jump:{name:`Combo Chain Jump`,kind:`impact`,fps:12,loop:!1,skillId:null,evolved:!1,statusId:null,combo:`chain_jump`,element:`shock`,anchor:`center`,frames:4},hit_spark:{name:`Hit Spark`,kind:`impact`,fps:12,loop:!1,skillId:null,evolved:!1,statusId:null,combo:null,element:`physical`,anchor:`center`,frames:4},crit_burst:{name:`Critical Burst`,kind:`impact`,fps:12,loop:!1,skillId:null,evolved:!1,statusId:null,combo:null,element:`physical`,anchor:`center`,frames:4},heal_sparkle:{name:`Heal Sparkle`,kind:`impact`,fps:12,loop:!1,skillId:null,evolved:!1,statusId:null,combo:null,element:`magic`,anchor:`center`,frames:4},shield_bubble:{name:`Shield Bubble`,kind:`loop`,fps:8,loop:!0,skillId:null,evolved:!1,statusId:null,combo:null,element:`magic`,anchor:`torso`,frames:4},ko_puff:{name:`KO Puff`,kind:`impact`,fps:12,loop:!1,skillId:null,evolved:!1,statusId:null,combo:null,element:`physical`,anchor:`center`,frames:4},dodge_whoosh:{name:`Dodge Whoosh`,kind:`impact`,fps:12,loop:!1,skillId:null,evolved:!1,statusId:null,combo:null,element:`physical`,anchor:`center`,frames:4},status_burn:{name:`Burn`,kind:`loop`,fps:8,loop:!0,skillId:null,evolved:!1,statusId:`burn`,combo:null,element:`fire`,anchor:`torso`,frames:4},status_freeze:{name:`Freeze`,kind:`loop`,fps:8,loop:!0,skillId:null,evolved:!1,statusId:`freeze`,combo:null,element:`ice`,anchor:`torso`,frames:4},status_shock:{name:`Shock`,kind:`loop`,fps:8,loop:!0,skillId:null,evolved:!1,statusId:`shock`,combo:null,element:`shock`,anchor:`torso`,frames:4},status_poison:{name:`Poison`,kind:`loop`,fps:8,loop:!0,skillId:null,evolved:!1,statusId:`poison`,combo:null,element:`poison`,anchor:`torso`,frames:4},status_bleed:{name:`Bleed`,kind:`loop`,fps:8,loop:!0,skillId:null,evolved:!1,statusId:`bleed`,combo:null,element:`physical`,anchor:`torso`,frames:4},status_weaken:{name:`Weaken`,kind:`loop`,fps:8,loop:!0,skillId:null,evolved:!1,statusId:null,combo:null,element:`magic`,anchor:`torso`,frames:4},coin_shower:{name:`Coin Shower`,kind:`loop`,fps:8,loop:!0,skillId:null,evolved:!1,statusId:null,combo:null,element:`physical`,anchor:`center`,frames:4},gear_pour:{name:`Gear Pour`,kind:`impact`,fps:12,loop:!1,skillId:null,evolved:!1,statusId:null,combo:null,element:`physical`,anchor:`center`,frames:4},soul_gain:{name:`Soul Gain`,kind:`impact`,fps:12,loop:!1,skillId:null,evolved:!1,statusId:null,combo:null,element:`magic`,anchor:`center`,frames:4},thief_dash:{name:`Thief Dash`,kind:`impact`,fps:12,loop:!1,skillId:null,evolved:!1,statusId:null,combo:null,element:`physical`,anchor:`ground`,frames:4,baseline:.6875},loot_sack_states:{name:`Loot Sack States`,kind:`states`,fps:null,loop:!1,skillId:null,evolved:!1,statusId:null,combo:null,element:`physical`,anchor:`ground`,frames:4,baseline:.8938,states:[`empty`,`half`,`full`,`bursting`],baselines:{empty:.8938,half:.8875,full:.8938,bursting:.8938}},vault_door_states:{name:`Vault Door States`,kind:`states`,fps:null,loop:!1,skillId:null,evolved:!1,statusId:null,combo:null,element:`physical`,anchor:`ground`,frames:4,baseline:.8938,states:[`closed`,`ajar`,`open`,`open_glowing`],baselines:{closed:.8875,ajar:.8875,open:.8938,open_glowing:.8875}}},Le=Object.keys(Ie),Re=[`hit_spark`,`crit_burst`,`heal_sparkle`,`shield_bubble`,`ko_puff`,`dodge_whoosh`],ze=[`closed`,`ajar`,`open`,`open_glowing`];function Be(e,t){let n=Ie[e];return!n||n.anchor!==`ground`?1:(t===void 0?void 0:n.baselines?.[t])??n.baseline??1}function Ve(e,t){let n=Math.max(0,e)+Math.max(0,t);if(e<=0||n<=0)return`empty`;let r=e/n;return r<.34?`half`:r<.67?`full`:`bursting`}var He=e=>Le.find(t=>e(Ie[t],t)),Ue={evolvedProjectile:e=>He(t=>t.kind===`projectile`&&t.evolved&&t.skillId===e),evolvedImpact:e=>He(t=>t.kind===`impact`&&t.evolved&&t.skillId===e),statusLoop:e=>He((t,n)=>t.kind===`loop`&&(t.statusId===e||n===`status_${e}`)),combo:e=>He(t=>t.combo===e),generic:e=>Re.includes(e)&&Ie[e]?e:void 0},We=g$,Ge={start:0,minion_room:1,trap:2,vault:3,campfire:4,shrine:5,build:6,card_shrine:7,memo:8,corridor:9,mini:10,mid:11,final:12,die:13,alarm:14,sack:15},Ke={start:`🚪`,minion_room:`🛡️`,trap:`⚠️`,vault:`💰`,campfire:`🔥`,shrine:`⛩️`,build:`🔨`,card_shrine:`🃏`,memo:`✉️`,corridor:`▫️`,mini:`👹`,mid:`👺`,final:`💀`,die:`🎲`,alarm:`🔔`,sack:`💰`},qe={spikes:0,fire_jet:1,ice_floor:2,lightning_rod:3,poison_gas:4,net:5},Je={spikes:`📌`,fire_jet:`🔥`,ice_floor:`🧊`,lightning_rod:`⚡`,poison_gas:`☠️`,net:`🕸️`},Ye={burn:6,freeze:7,shock:8,poison:9,bleed:10},Xe={burn:`🔥`,freeze:`❄️`,shock:`⚡`,poison:`🧪`,bleed:`🩸`},Ze={throwing_stars:`✴️`,fireball:`🔥`,chain_lightning:`⚡`,ice_shard:`🧊`,poison_cloud:`☁️`,meteor:`☄️`,paper_cut:`📄`,arcane_memo:`📜`},Qe=e=>e.replace(/_/g,` `),$e=e=>We(`characters`,e),Dt=e=>We(`monsters`,e),Ot=e=>We(`adventurers`,e),kt=e=>We(`fx`,e),At=e=>We(`effects`,e),jt=e=>Ge[e]===void 0?void 0:We(`icons`,`board-${Ge[e]}`),Mt=e=>qe[e]===void 0?void 0:We(`icons`,`traps-${qe[e]}`),Nt=e=>Ye[e]===void 0?void 0:We(`icons`,`traps-${Ye[e]}`),Pt=(e,t)=>We(`boards`,h6(e,t))??We(`boards`,e),Ft=e=>We(`backgrounds`,`boss_${e}`),It=e=>We(`directors`,e),Lt=e=>We(`directors`,`portrait_${e}`),Rt=e=>We(`company`,e),zt=e=>Rt(`audit_${e}`),Bt=e=>Rt(`grade_${xi(e)}`);function Vt({look:e,classId:t,pose:n=`idle`,className:r=``,style:i}){let a=e?$e(e):void 0;if(a)return $.jsx(`div`,{className:`v5-char v5-char-${n} ${r}`,"data-pose":n,"data-look":e,"aria-hidden":`true`,style:{width:`100%`,aspectRatio:`1`,backgroundImage:`url("${a}")`,backgroundRepeat:`no-repeat`,backgroundSize:`200% 100%`,backgroundPosition:n===`action`?`100% 0%`:`0% 0%`,...i}});let o=e?Ot(e):void 0;return $.jsx(`div`,{className:`v5-char v5-char-fallback ${r}`,"data-pose":n,"data-look":e??t,"aria-hidden":`true`,style:{width:`100%`,aspectRatio:`1`,...i},children:o?$.jsx(`img`,{className:`v4-sprite`,src:o,alt:``,draggable:!1}):$.jsx(x$,{kind:`adventurer`,id:t})})}function Ht({url:e,look:t,pose:n,kind:r,className:i,style:a}){return $.jsx(`div`,{className:`${r} ${r}-${n} ${i}`,"data-pose":n,"data-look":t,"aria-hidden":`true`,style:{width:`100%`,aspectRatio:`1`,backgroundImage:`url("${e}")`,backgroundRepeat:`no-repeat`,backgroundSize:`200% 100%`,backgroundPosition:n===`action`?`100% 0%`:`0% 0%`,...a}})}function Ut({look:e,type:t,pose:n=`idle`,className:r=``,style:i}){let a=e?Dt(e):void 0;return a?$.jsx(Ht,{url:a,look:e,pose:n,kind:`v5-mon`,className:r,style:i}):$.jsx(`div`,{className:`v5-mon v5-mon-fallback ${r}`,"data-pose":n,"data-look":e??t,"aria-hidden":`true`,style:{width:`100%`,aspectRatio:`1`,...i},children:$.jsx(x$,{kind:`monster`,id:t})})}function Wt({theme:e,pose:t=`idle`,crown:n=!0,className:r=``,style:i}){let a=It(e);return a?$.jsx(Ht,{url:a,look:`director_${e}`,pose:t,kind:`v7-dir-art`,className:r,style:i}):$.jsx(Gt,{theme:e,pose:t,crown:n,className:r,style:i})}function Gt({theme:e,pose:t=`idle`,crown:n=!0,className:r=``,style:i}){return $.jsxs($.Fragment,{children:[n&&$.jsx(`span`,{className:`v7-crown`,"aria-hidden":`true`}),$.jsx(Ut,{type:vh[e].placeholder,pose:t,className:r,style:i})]})}var Kt=e=>!!It(e),qt=new Map(Ta.map(e=>[e.id,e.role]));function Jt({look:e,pose:t=`idle`,className:n=``,style:r}){let i=Dt(e);if(i)return $.jsx(Ht,{url:i,look:e,pose:t,kind:`v5-staff`,className:n,style:r});let a=qt.get(e)??`Office staff`;return $.jsx(`span`,{className:`v5-staff v5-staff-fallback ${n}`,"data-pose":t,"data-look":e,role:`img`,"aria-label":a,title:a,style:r,children:`💼`})}var Yt=new Set,Xt=[];function Zt(e){if(typeof Image>`u`)return 0;let t=0;for(let n of e){let e=$e(n);if(!e||Yt.has(e))continue;Yt.add(e);let r=new Image;r.decoding=`async`,r.src=e,Xt.push(r),Xt.length>64&&Xt.shift(),t+=1}return t}function Qt({url:e,fallback:t,name:n,kind:r,className:i=``,style:a}){return e?$.jsx(`img`,{className:`v5-icon v5-icon-${r} ${i}`,src:e,alt:``,"aria-hidden":`true`,draggable:!1,loading:`lazy`,style:a}):$.jsx(`span`,{className:`v5-icon v5-icon-fallback v5-icon-${r} ${i}`,role:`img`,"aria-label":Qe(n),title:Qe(n),style:a,children:t})}function $t({skill:e,className:t=``,style:n}){return $.jsx(Qt,{url:At(e),fallback:Ze[e]??`✨`,name:e,kind:`effect`,className:t,style:n})}function Dn({id:e,kit:t,className:n=``,style:r}){let i=Hn(t??``,e)??Hn(Vn[e]??``,e);return i?$.jsx(Qt,{url:i,fallback:`▫️`,name:e,kind:`tile`,className:n,style:r}):C.includes(e)?$.jsx(On,{id:e,className:n,style:r}):$.jsx(Qt,{url:jt(e),fallback:Ke[e]??`▫️`,name:e,kind:`tile`,className:n,style:r})}function On({id:e,className:t=``,style:n}){return $.jsx(`span`,{className:`v5-icon v5-icon-fallback v5-icon-tile v7b-tile-icon ${t}`,"data-tile":e,role:`img`,"aria-label":Qe(e),title:Qe(e),style:n,children:$.jsx(`i`,{"aria-hidden":`true`})})}function kn({trap:e,level:t,triggered:n=!1,className:r=``,style:i}){let a=Un(e,t??1);if(a){let o=n?Wn(e):void 0;return $.jsxs(`span`,{className:`v5-icon v5-icon-trap v8-trap ${r}`,"data-trap":e,"data-look":_6(e,t??1)??void 0,"data-triggered":o?`true`:void 0,role:`img`,"aria-label":Qe(e),style:i,children:[$.jsx(`img`,{src:a,alt:``,"aria-hidden":`true`,draggable:!1,loading:`lazy`}),o&&$.jsx(`img`,{className:`v8-trap-fire`,src:o,alt:``,"aria-hidden":`true`,draggable:!1})]})}return $.jsx(Qt,{url:Mt(e),fallback:Je[e]??`⚠️`,name:e,kind:`trap`,className:r,style:i})}function An({status:e,className:t=``,style:n}){return $.jsx(Qt,{url:Nt(e),fallback:Xe[e]??`•`,name:e,kind:`status`,className:t,style:n})}var jn=`@keyframes v5fx-frames{from{background-position-x:0%}to{background-position-x:100%}}
@keyframes v5fx-fade{0%,75%{opacity:1}100%{opacity:0}}
.v5-fx{position:relative;pointer-events:none;background-repeat:no-repeat}
.v5-fx-layer{position:absolute;inset:0;background-repeat:no-repeat;background-size:200% 100%}
.v5-fx-body{background-position:0% 0%}
.v5-fx-trail{background-position:100% 0%;transform:translateX(var(--fx-trail-offset,-45%))}`,Mn=`v5-fx-keyframes`;function Nn({id:e,className:t=``,style:n,play:r,durationMs:i,flip:a=!1}){let o=Ie[e],s=kt(e);if(!o||!s)return null;let c=[o.anchor===`ground`?Pn(Be(e)):``,a?`scaleX(-1)`:``].filter(Boolean).join(` `),l={width:`100%`,aspectRatio:`1`,...c?{transform:c}:{},...n},u=$.jsx(`style`,{href:Mn,precedence:`default`,children:jn});if(o.kind===`projectile`){let n={backgroundImage:`url("${s}")`};return $.jsxs(`div`,{className:`v5-fx v5-fx-projectile ${t}`,"data-fx":e,"aria-hidden":`true`,style:l,children:[u,$.jsx(`div`,{className:`v5-fx-layer v5-fx-trail`,style:n}),$.jsx(`div`,{className:`v5-fx-layer v5-fx-body`,style:n})]})}if(o.kind===`states`)return $.jsx(Xn,{id:e,state:o.states?.[0]??``,className:t,style:n});let d=Math.max(1,o.frames),f=r??(o.loop?`loop`:`once`),p=Math.max(16,Math.round(i??d*1e3/(o.fps||12))),m=d>1?`v5fx-frames ${p}ms steps(${d}, jump-none) 0ms ${f===`loop`?`infinite`:`1 both`}`:``,h=f===`once`?`v5fx-fade ${p}ms linear 0ms 1 both`:``;return $.jsx(`div`,{className:`v5-fx v5-fx-${o.kind} ${t}`,"data-fx":e,"data-play":f,"aria-hidden":`true`,style:{backgroundImage:`url("${s}")`,backgroundSize:`${d*100}% 100%`,backgroundPosition:`0% 0%`,animation:[m,h].filter(Boolean).join(`, `)||void 0,...l},children:u})}var Pn=e=>e>=.999?``:`translateY(${Math.round((1-e)*1e3)/10}%)`,Fn=(e,t)=>We(`stages`,`${e}-${t}`),In=e=>e===`crypt`||e===`foundry`?`crypt`:e===`vault`||e===`tower`||e===`kitchen`?`vault`:`basement`,Ln=(e,t)=>t?Fn(e,`boss_${t}`)??Ft(t):Fn(e,`battle`),Rn=(e,t)=>Fn(e,`boss_${t}`)??Ft(t),zn=(e,t)=>m6.biome.stages[e]?.[t?`boss_${t}`:`battle`]??null,Bn=(e,t)=>h6(e,t),Vn={sorting:`postal`,dead_letter:`postal`,walk_in:`kitchen`,grill:`kitchen`},Hn=(e,t)=>e?We(`tiles`,`${e}-${t}`):void 0,Un=(e,t=1)=>{let n=_6(e,t);return n?We(`traps`,`${e}-${n}`):void 0},Wn=e=>We(`traps`,`${e}-triggered`),Gn=e=>We(`portraits`,e);function Kn({id:e,look:t,classId:n,pose:r=`idle`,className:i=``}){let a=Gn(e);return a?$.jsx(`div`,{className:`v8-champion ${i}`,"data-champion":e,"aria-hidden":`true`,children:$.jsx(`img`,{src:a,alt:``,draggable:!1})}):$.jsx(Vt,{look:t,classId:n,pose:r,className:i})}function qn({raid:e,hero:t,pose:n=`idle`}){let r=function(e,t){return!e.info.champion||t.id!==`h:0`?null:N.adventurers.champions.find(e=>e.name===t.name)?.id??null}(e,t);return r?$.jsx(Kn,{id:r,look:t.look,classId:t.classId,pose:n}):$.jsx(Vt,{look:t.look,classId:t.classId,pose:n})}var Jn=(e,t)=>We(`fx`,`${e}-${t}`),Yn={loot_sack_states:`💰`,vault_door_states:`🚪`};function Xn({id:e,state:t,className:n=``,style:r}){let i=Jn(e,t),a=`${Ie[e]?.name??Qe(e)}: ${Qe(t)}`,o=Pn(Be(e,t));return i?$.jsx(`span`,{className:`v8-state ${n}`,"data-fx":e,"data-state":t,"data-anchor":Ie[e]?.anchor,role:`img`,"aria-label":a,style:r,children:$.jsx(`img`,{src:i,alt:``,"aria-hidden":`true`,draggable:!1,style:o?{transform:o}:void 0})}):$.jsx(`span`,{className:`v8-state v8-state-fallback ${n}`,"data-fx":e,"data-state":t,role:`img`,"aria-label":a,title:a,style:r,children:Yn[e]??`▫️`})}var Zn=({state:e,className:t,style:n})=>$.jsx(Xn,{id:`loot_sack_states`,state:e,className:t,style:n}),Qn=({state:e,className:t,style:n})=>$.jsx(Xn,{id:`vault_door_states`,state:e,className:t,style:n}),$n=e=>Rt(e);function Dr({id:e,pose:t=`idle`,className:n=``,style:r}){let i=$n(e);return i?$.jsx(`div`,{className:`v8-investor ${n}`,"data-investor":e,style:r,"aria-hidden":`true`,children:$.jsx(Ht,{url:i,look:e,pose:t,kind:`v8-investor-art`,className:``,style:{transform:Pn(Or)}})}):$.jsx(`span`,{className:`v8-investor v8-investor-fallback ${n}`,"data-investor":e,role:`img`,"aria-label":`Investor`,style:r,children:`🎩`})}var Or=225/256,kr=(e,t)=>Rt(`talent_${e}_${String(t).padStart(2,`0`)}`),Ar=e=>Rt(`branch_${e}`);function jr({roles:e,staffKey:t,line:n,fallbackLine:r,className:i=``}){let a=to(e,t);return n=n??function(e,t){let n=oo[e];if(n?.length)return n[Math.floor(rt(t,`staff-quip`).nextFloat()*n.length)]}(a.id,t)??r,$.jsxs(`div`,{className:`v5-staffcam ${i}`,children:[$.jsx(`span`,{className:`v5-staff-art`,children:$.jsx(Jt,{look:a.id})}),$.jsxs(`span`,{className:`v5-staff-copy`,children:[$.jsx(`small`,{children:a.role}),n&&$.jsx(`q`,{children:n})]})]})}var Mr=950,Nr=e=>Math.max(320,Math.round(Mr/e));function Pr(e){let t=[];for(let n of e){let e=n.kind===`action`||n.kind===`start`||n.kind===`end`||t.length===0,r=t[t.length-1];e||!r||r.events[0].kind===`end`?t.push({events:[n]}):r.events.push(n)}return t}var Fr=null,Ir=!0,Lr=e=>{Ir=e};function Rr(){if(!Ir||typeof window>`u`)return null;let e=window.AudioContext??window.webkitAudioContext;return e?((Fr??=new e).state===`suspended`&&Fr.resume(),Fr):null}function zr(e,t,n,r,i,a,o){let s=e.createOscillator(),c=e.createGain();s.type=i,s.frequency.setValueAtTime(t,e.currentTime+n),o&&s.frequency.exponentialRampToValueAtTime(o,e.currentTime+n+r),c.gain.setValueAtTime(1e-4,e.currentTime+n),c.gain.exponentialRampToValueAtTime(a,e.currentTime+n+.01),c.gain.exponentialRampToValueAtTime(1e-4,e.currentTime+n+r),s.connect(c).connect(e.destination),s.start(e.currentTime+n),s.stop(e.currentTime+n+r+.02)}function Br(e,t,n,r=0){let i=e.createBuffer(1,Math.floor(e.sampleRate*t),e.sampleRate),a=i.getChannelData(0);for(let e=0;e<a.length;e++)a[e]=(Math.random()*2-1)*(1-e/a.length);let o=e.createBufferSource(),s=e.createGain(),c=e.createBiquadFilter();c.type=`lowpass`,c.frequency.value=1800,s.gain.value=n,o.buffer=i,o.connect(c).connect(s).connect(e.destination),o.start(e.currentTime+r)}function Vr(e){let t=Rr();if(t)switch(e){case`tap`:zr(t,660,0,.05,`triangle`,.08);break;case`card`:zr(t,520,0,.08,`triangle`,.1),zr(t,780,.06,.1,`triangle`,.1);break;case`hit`:Br(t,.08,.25),zr(t,180,0,.08,`square`,.06,90);break;case`crit`:Br(t,.12,.35),zr(t,880,0,.12,`sawtooth`,.08,440);break;case`ko`:zr(t,300,0,.25,`triangle`,.12,80),Br(t,.2,.15,.05);break;case`heal`:zr(t,523,0,.12,`sine`,.1),zr(t,784,.08,.15,`sine`,.1);break;case`miss`:zr(t,900,0,.08,`sine`,.05,1400);break;case`coin`:zr(t,988,0,.06,`square`,.06),zr(t,1319,.06,.12,`square`,.06);break;case`level`:[523,659,784,1047].forEach((e,n)=>zr(t,e,n*.06,.12,`triangle`,.09));break;case`rankup`:[392,523,659,784,1047,1319].forEach((e,n)=>zr(t,e,n*.09,.3,`triangle`,.11));break;case`win`:[523,659,784].forEach((e,n)=>zr(t,e,n*.1,.25,`triangle`,.1));break;case`lose`:[392,330,262].forEach((e,n)=>zr(t,e,n*.14,.3,`sine`,.1))}}var Hr=!0,Ur=e=>{Hr=e};function Wr(e=12){Hr&&typeof navigator<`u`&&`vibrate`in navigator&&navigator.vibrate(e)}var Gr=e=>Object.fromEntries(e.map(e=>[e,[]])),Kr={directors:()=>E.map(e=>({id:e,title:``,bio:``,auraName:`Aura`,auraFlavor:``,abilityName:vh[e].abilityName,abilityFlavor:``,lines:Gr(dl)})),talents:()=>si.map(e=>({id:e.id,name:e.name,blurb:e.blurb,nodes:e.nodes.map((e,t)=>({node:t+1,title:e.title,flavor:``}))})),careers:()=>({grades:[..._i.map((e,t)=>({index:t,title:e.name,line:``})),{index:_i.length,title:`Legendary Distinction`,line:``}],paths:Object.fromEntries(y.map(e=>[e,Object.fromEntries(ta[e].map(e=>[e.id,{name:e.name,flavor:``}]))])),choose:[],promotion:[],renewal:{offer:[],ceremony:[]}}),caseFiles:()=>({pages:vg.map(e=>({id:e,title:e===`special`?`Special Cases`:N.adventurers.classes.find(t=>t.id===e)?.name??e,subtitle:``})),cards:{},lines:Gr(vl)}),daily:()=>({objectives:Object.fromEntries(u0.map(e=>[e,[]])),briefing:{headers:[],allDone:[],streak:[]}}),audit:()=>({stages:wl.map(e=>({id:e,name:``,floorNames:[]})),seniorTitles:[`Senior Auditor`],lines:Gr(Tl)}),buyout:()=>({investors:nu.map((e,t)=>({id:e,name:`Investor ${t+1}`,firm:``,title:``,pitch:``,signLine:``})),ceremony:{certificateTitle:`Share Certificate`,opening:[],terms:[],signed:[]}})},qr=function(){let e={directors:pl(lu(`directors`),Kr.directors()),talents:hl(lu(`talents`),Kr.talents()),careers:_l(lu(`careers`),Kr.careers()),caseFiles:bl(lu(`caseFiles`),Kr.caseFiles(),Tg().map(e=>e.id)),daily:Cl(lu(`daily`),Kr.daily()),audit:tu(lu(`audit`),Kr.audit()),buyout:iu(lu(`buyout`),Kr.buyout()),divisions:pu};for(let[t,n]of Object.entries(e))t!==`divisions`&&uu(t,n.problems);return e}();Object.fromEntries(Object.entries(qr).map(([e,t])=>[e,{status:t.problems.length?`partial`:t.delivered.length?`delivered`:`placeholder`,delivered:t.delivered.length,problems:t.problems}]));var Jr=e=>[...e].reduce((e,t)=>Math.imul(e,31)+t.charCodeAt(0)>>>0,0x811c9dc5),Yr=(e,t)=>e.length?e[Jr(t)%e.length]:void 0,Xr=(e,t)=>e.replace(/\{([a-z]+)\}/g,(e,n)=>n in t?String(t[n]):e),Zr=e=>e||void 0,Qr=e=>qr.directors.value.find(t=>t.id===e),$r=e=>Qr(e).abilityName,Di=e=>Qr(e).auraName,Oi=e=>Zr(Qr(e).title),ki=e=>Zr(Qr(e).bio),Ai=(e,t,n)=>Yr(Qr(e).lines[t],`${e}:${t}:${n}`),ji=e=>qr.talents.value.find(t=>t.id===e),Mi=e=>ji(e).name,Ni=e=>ji(e).blurb,Pi=(e,t)=>ji(e).nodes.find(e=>e.node===t)?.title??`Node ${t}`,Fi=(e,t)=>Zr(ji(e).nodes.find(e=>e.node===t)?.flavor??``);function Ii(e){let t=xi(e),n=qr.careers.value.grades.find(e=>e.index===t).title;return t===_i.length?`${n} ${e-_i.length+1}`:n}var Li=(e,t)=>qr.careers.value.paths[e]?.[t]?.name??ta[e]?.find(e=>e.id===t)?.name??t,Ri=e=>qr.caseFiles.value.pages.find(t=>t.id===e)?.title??e;function zi(e){let t=Yr(qr.daily.value.objectives[e.kind]??[],`${e.kind}:${e.id}`);if(!t)return;let n=N.adventurers.classes.find(t=>t.id===e.classId)?.name??`adventurer`;return Xr(t,{n:e.target,class:n})}var Bi=e=>e.rarity===`absurd`?`absurd`:gr(e.defId).slot,Vi=e=>qr.audit.value.stages.find(t=>t.id===e),Hi=e=>Zr(Vi(e).name),Ui=(e,t)=>{let n=Vi(e).floorNames;return n.length?n[(Math.max(1,t)-1)%n.length]:void 0},Wi=e=>Yr(qr.audit.value.seniorTitles,`senior:${e}`)??`Senior Auditor`,Gi=(e,t,n={})=>{let r=Yr(qr.audit.value.lines[e],`${e}:${t}`);return r?Xr(r,n):void 0},Ki=e=>qr.buyout.value.investors.find(t=>t.id===e),qi=()=>qr.buyout.value.ceremony,Ji=(e,t,n=0)=>{let r=Yr(qr.buyout.value.ceremony[e],`${e}:${t}`);return r?Xr(r,{shares:n}):void 0},Yi=e=>pu.value.find(t=>t.id===e);function Xi(e,t,n){let r=n>2&&t%2==1,i=n>2?Math.floor(t/2):t;return{back:r,bottom:r?19:4,inset:1+i*(n>2?21:24)+(r?11:0)}}function Zi(e,t,n){let r=Xi(e,t,n);return{x:e===`crew`?r.inset+15:100-r.inset-15,y:100-r.bottom-(r.back?22:24)}}var Qi=[`burn`,`freeze`,`shock`,`poison`,`bleed`],$i={stun:`Stunned!`,stunned:`Stunned!`,frozen:`Frozen!`,weaken:`ATK ↓`,execute:`Laid off!`,shatter:`SHATTER!`,glacier:`Glacier!`,revive:`Back up!`};function Da({battle:e,speed:t,onDone:n,theme:r=`basement`,bossGate:i,evolved:a,stage:o}){let s=l.useMemo(()=>Pr(e.events),[e]),[c,u]=l.useState(0),[d,f]=l.useState([]),[p,m]=l.useState([]),[h,g]=l.useState([]),[_,v]=l.useState(null),[y,b]=l.useState(null),x=l.useRef(!1),ee=l.useMemo(()=>new Map(e.units.map((e,t)=>[e.id,t])),[e]),te=l.useMemo(()=>({crew:e.units.filter(e=>e.side===`crew`).length,enemy:e.units.filter(e=>e.side===`enemy`).length}),[e]),S=Nr(t);l.useEffect(()=>{u(0),f([]),m([]),g([]),v(null),x.current=!1},[e]),l.useEffect(()=>{if(c>=s.length-1){let e=window.setTimeout(()=>{x.current||(x.current=!0,n())},900);return()=>window.clearTimeout(e)}let e=window.setTimeout(()=>u(e=>e+1),S);return()=>window.clearTimeout(e)},[c,s.length,S,n]),l.useEffect(()=>{let t=s[c];if(!t)return;let n=[],r=[],i=[],o=(e,t,n,r=0)=>{t&&!i.some(n=>n.unit===e&&n.fx===t)&&i.push({key:`${n}:${t}`,unit:e,fx:t,delay:r})},l=Math.min(650,Math.max(260,S*.8)),u=0,d=null,p=!1,h=t.events[0]?.kind===`action`?t.events[0]:void 0,_=h?.actor?ee.get(h.actor):void 0,y=new Set;for(let i of t.events){let t=i.target?ee.get(i.target):void 0;if(t===void 0)continue;let s=`${c}:${i.i}`,f=T.includes(i.special)?i.special:void 0;if(i.kind===`damage`&&_!==void 0&&i.actor===h?.actor&&t!==_){if(f)y.has(`${f}:${t}`)||(y.add(`${f}:${t}`),r.push({key:s,from:_,to:t,skill:f,kind:`skill`,evolved:!!a?.has(f)})),a?.has(f)&&o(t,Ue.evolvedImpact(f),s,l*.85),f===`chain_lightning`&&u++>0&&o(t,Ue.combo(`chain_jump`),s,l*.85);else if(!r.some(e=>e.to===t&&!e.skill)){let n=e.units[_],i=n.side===`enemy`?j[n.kind]?.attack===`magic`||n.kind===`ranger`:Ce[n.kind]?.attack===`magic`;r.push({key:s,from:_,to:t,kind:i?n.kind===`ranger`?`arrow`:`orb`:`slash`})}}if(i.kind===`damage`)n.push({key:s,unit:t,text:`−${U(i.amount??0)}`,kind:i.crit?`crit`:`damage`}),i.crit&&(p=!0),d=i.crit?`crit`:d??`hit`,[`burn`,`poison`,`bleed`].includes(i.special??``)||o(t,Ue.generic(i.crit?`crit_burst`:`hit_spark`),s,i.actor===h?.actor&&t!==_?l*.8:0);else if(i.kind===`heal`)n.push({key:s,unit:t,text:`+${U(i.amount??0)}`,kind:`heal`}),d??=`heal`,o(t,Ue.generic(`heal_sparkle`),s);else if(i.kind===`shield`)o(t,Ue.generic(`shield_bubble`),s);else if(i.kind===`miss`)n.push({key:s,unit:t,text:`Dodged!`,kind:`miss`}),d??=`miss`,o(t,Ue.generic(`dodge_whoosh`),s);else if(i.kind===`status`&&i.special&&i.special!==`haste_party`){let e=Qi.includes(i.special)?i.special:void 0;n.push({key:s,unit:t,text:e?``:$i[i.special]??``,kind:`status`,status:e}),o(t,e?Ue.statusLoop(e):i.special===`weaken`?Ue.statusLoop(`weaken`):i.special===`shatter`?Ue.combo(`shatter`):i.special===`frozen`?Ue.statusLoop(`freeze`):void 0,s)}else i.kind===`ko`&&(d=`ko`,o(t,Ue.generic(`ko_puff`),s,120))}d&&(Vr(d),d===`crit`||d===`ko`)&&Wr(d===`ko`?25:14),(p||_!==void 0&&e.units[_].kind===`ogre_bouncer`&&t.events.some(e=>e.kind===`damage`))&&b(`s${c}`);let x=h?.special;x&&_!==void 0&&v({key:`b${c}`,text:Oa(e,_,x)}),n.length&&f(e=>[...e,...n.filter(e=>e.text||e.status)]),r.length&&m(e=>[...e,...r]),i.length&&g(e=>[...e,...i].slice(-24))},[c,s,ee,e]),l.useEffect(()=>{if(!_)return;let e=window.setTimeout(()=>v(null),800);return()=>window.clearTimeout(e)},[_]),l.useEffect(()=>{if(!y)return;let e=window.setTimeout(()=>b(null),360);return()=>window.clearTimeout(e)},[y]);let C=s[c],w=C?.events.at(-1)?.hp??e.events[0].hp,ne=C?.events[0]?.kind===`action`?C.events[0].actor:void 0,E=new Set(C?.events.filter(e=>e.kind===`damage`&&(e.amount??0)>0).map(e=>e.target)),re=new Set(C?.events.filter(e=>e.kind===`damage`&&e.crit).map(e=>e.target)),D=new Set(C?.events.filter(e=>e.kind===`heal`).map(e=>e.target)),O=C?.events.find(e=>e.kind===`damage`||e.kind===`heal`||e.kind===`ko`||e.kind===`status`)?.text??C?.events[0]?.text??``,ie=o??Ln(r,i),ae=o?null:zn(r,i),oe={"--beat":`${S}ms`,"--fx":`650ms`};return $.jsxs(`section`,{className:`v4-battle`,"aria-label":`Auto battle`,children:[$.jsxs(`div`,{className:`v4-arena v5-arena ${y?`v5-shake`:``}`,"data-speed":t,style:oe,children:[ie?$.jsx(`img`,{className:`v4-bg-img`,src:ie,alt:``,"aria-hidden":`true`,draggable:!1,"data-floor-top":ae?.floorTop,style:ae?{objectPosition:`50% 100%`}:void 0}):$.jsx(T$,{id:`battle_${In(r)}`}),e.units.map((e,t)=>{let n=(w[t]??0)>0,r=e.side===`crew`?eg(e.id):null,i=ne===e.id,a=e.side===`enemy`?j[e.kind]?.attack===`magic`||e.kind===`ranger`:Ce[e.kind]?.attack===`magic`,o=[`v4-fighter`,`v4-${e.side}`,Xi(e.side,e.slot,te[e.side]).back?`v5-back`:`v5-front`,e.boss?`v4-boss`:``,Eh(e.id)?`v7-director`:``,n?``:`v4-ko v5-ko`,i?a?`v5-cast`:`v5-lunge`:``,E.has(e.id)?re.has(e.id)?`v5-hit v5-crit-hit`:`v5-hit`:``,D.has(e.id)?`v5-healed`:``].filter(Boolean).join(` `);return $.jsxs(`div`,{"data-fighter":e.id,"data-kind":e.kind,className:o,style:{...function(e,t,n){let r=Xi(e,t,n),i=r.back?10+t:30+t,a=n<=2?`clamp(96px, 30%, 136px)`:n===3?`clamp(84px, 26%, 120px)`:`clamp(76px, 23%, 108px)`;return e===`crew`?{bottom:`${r.bottom}%`,left:`${r.inset}%`,zIndex:i,width:a}:{bottom:`${r.bottom}%`,right:`${r.inset}%`,zIndex:i,width:a}}(e.side,e.slot,te[e.side]),"--idle-delay":`${t*173%900}ms`},children:[$.jsxs(`div`,{className:`v4-fighter-body`,children:[Eh(e.id)&&!(r&&Kt(r))&&$.jsx(`span`,{className:`v7-crown`,"aria-hidden":`true`}),$.jsx(`div`,{className:`v5-breathe`,children:e.side===`enemy`&&e.look?$.jsx(Vt,{look:e.look,classId:j[e.kind]?e.kind:`knight`,pose:i&&n?`action`:`idle`}):r?$.jsx(Wt,{theme:r,crown:!1,pose:i&&n?`action`:`idle`}):e.side===`crew`?$.jsx(Ut,{look:e.look,type:e.kind,pose:i&&n?`action`:`idle`}):$.jsx(x$,{kind:`adventurer`,id:e.kind})}),D.has(e.id)&&$.jsxs(`span`,{className:`v5-heal-sparkles`,"aria-hidden":`true`,children:[$.jsx(`i`,{}),$.jsx(`i`,{}),$.jsx(`i`,{})]}),!n&&e.side===`enemy`&&$.jsx(`span`,{className:`v5-soul`,"aria-label":`${e.name}'s soul, collected`,children:$.jsx(Ae,{name:`soul`})})]},i||E.has(e.id)||D.has(e.id)?`b${c}`:`idle`),$.jsx(`div`,{className:`v4-hpbar`,"aria-label":`${e.name} HP`,children:$.jsx(`i`,{style:{width:`${Math.max(0,Math.min(100,(w[t]??0)/e.maxHp*100))}%`}})}),$.jsx(`span`,{className:`v4-fighter-name`,children:e.name}),d.filter(e=>e.unit===t).map(e=>$.jsx(`span`,{className:`v4-float v4-float-${e.kind}`,style:{animationDuration:`650ms`},onAnimationEnd:()=>f(t=>t.filter(t=>t.key!==e.key)),children:e.status?$.jsx(An,{status:e.status}):e.text},e.key))]},e.id)}),p.map(t=>{let n=e.units[t.from],r=e.units[t.to],i=Zi(n.side,n.slot,te[n.side]),a=Zi(r.side,r.slot,te[r.side]),o={"--x0":`${i.x}%`,"--y0":`${i.y}%`,"--x1":`${a.x}%`,"--y1":`${a.y}%`,"--flip":n.side===`enemy`?`-1`:`1`,animationDuration:`${Math.min(650,Math.max(260,S*.8))}ms`};return $.jsx(`span`,{className:`v5-shot v5-shot-${t.kind}`,"data-from":n.kind,style:o,"aria-hidden":`true`,onAnimationEnd:()=>m(e=>e.filter(e=>e.key!==t.key)),children:t.skill?t.evolved&&Ue.evolvedProjectile(t.skill)?$.jsx(Nn,{id:Ue.evolvedProjectile(t.skill),flip:n.side===`enemy`}):$.jsx($t,{skill:t.skill}):$.jsx(`i`,{})},t.key)}),h.map(t=>{let n=e.units[t.unit],r=Zi(n.side,n.slot,te[n.side]);return $.jsx(`span`,{className:`v5-impact`,style:{left:`${r.x}%`,top:`${r.y}%`,animationDuration:`650ms`,animationDelay:`${Math.round(t.delay)}ms`},onAnimationEnd:e=>{e.target===e.currentTarget&&g(e=>e.filter(e=>e.key!==t.key))},children:$.jsx(Nn,{id:t.fx,play:`once`,durationMs:420,style:{animationDelay:`${Math.round(t.delay)}ms`}})},t.key)}),_&&$.jsx(`div`,{className:`v4-special-banner`,style:{animationDuration:`800ms`},children:_.text},_.key)]}),$.jsx(`p`,{className:`v4-battle-caption`,"aria-live":`polite`,children:O}),$.jsx(`div`,{className:`v4-battle-progress`,children:$.jsx(`i`,{style:{width:`${c/Math.max(1,s.length-1)*100}%`}})})]})}function Oa(e,t,n){if(T.includes(n))return Cu(n).name;let r=e.units[t],i=eg(r.id);return i?$r(i):r.side===`crew`&&Ce[r.kind]?_r(r.kind).specialName:j[r.kind]?vr(r.kind).specialName:`Special!`}var ka=o(),Aa=[],ja=1,Ma=!1,Na=()=>typeof window<`u`&&typeof window.history?.pushState==`function`;function Pa(){!Ma&&Aa.length&&Na()&&(window.history.pushState({da:!0},``),Ma=!0)}var Fa={push(e){let t=ja++;return Aa.push({id:t,run:e}),Pa(),t},remove(e){let t=Aa.findIndex(t=>t.id===e);t>=0&&Aa.splice(t,1)},pop(){let e=Aa.pop();return e?(e.run(),!0):!1}};Na()&&window.addEventListener(`popstate`,()=>{Ma=!1,Fa.pop(),Pa()});function Ia(e,t){let n=l.useRef(t);n.current=t,l.useEffect(()=>{if(!e)return;let t=Fa.push(()=>n.current());return()=>Fa.remove(t)},[e])}var La=0,Ra=new Set,za=()=>Ra.forEach(e=>e());function Ba(){return l.useSyncExternalStore(e=>(Ra.add(e),()=>Ra.delete(e)),()=>La>0,()=>!1)}function Va({kind:e,title:t,meta:n=[],stamp:r,children:i,className:a=``}){return $.jsxs(`section`,{className:`v6-sheet ${a}`,"data-kind":e,children:[$.jsxs(`header`,{className:`v6-sheet-head`,children:[$.jsx(`h3`,{className:`v6-sheet-title`,children:t}),r]}),n.length>0&&$.jsx(`dl`,{className:`v6-sheet-meta`,children:n.map(([e,t])=>$.jsxs(`div`,{children:[$.jsx(`dt`,{children:e}),$.jsx(`dd`,{children:t})]},e))}),$.jsx(`div`,{className:`v6-sheet-body`,children:i})]})}function Ha({text:e,tone:t,art:n}){let r=Pe(n??e);return r?$.jsx(`span`,{className:`v6-stamp v8-stamp-art`,"data-tone":t,"data-stamp":n??Ne(e),role:`img`,"aria-label":e,children:$.jsx(`img`,{src:r,alt:``,draggable:!1})}):$.jsx(`span`,{className:`v6-stamp`,"data-tone":t,"aria-label":e,children:e})}function Ua({rows:e}){return $.jsx(`table`,{className:`v6-ledger`,children:$.jsx(`tbody`,{children:e.map((e,t)=>$.jsxs(`tr`,{"data-tone":e.tone,children:[$.jsx(`th`,{scope:`row`,children:e.label}),$.jsx(`td`,{children:e.value})]},t))})})}function Wa({open:e,onClose:t,title:n,children:r,wide:i=!1}){if(Ia(e,t),l.useEffect(()=>{if(e)return La+=1,za(),()=>{--La,za()}},[e]),l.useEffect(()=>{if(!e||typeof window>`u`)return;let n=e=>{e.key===`Escape`&&t()};return window.addEventListener(`keydown`,n),()=>window.removeEventListener(`keydown`,n)},[e,t]),!e)return null;let a=$.jsx(`div`,{className:`v6-drawer-scrim`,onClick:t,children:$.jsxs(`div`,{className:`v6-drawer ${i?`wide`:``}`,role:`dialog`,"aria-modal":`true`,"aria-label":typeof n==`string`?n:void 0,onClick:e=>e.stopPropagation(),children:[$.jsxs(`header`,{className:`v6-drawer-head`,children:[$.jsx(`span`,{className:`v6-drawer-grip`,"aria-hidden":`true`}),$.jsx(`h2`,{children:n}),$.jsx(`button`,{type:`button`,className:`v6-drawer-x`,"aria-label":`Close`,onClick:t,children:`✕`})]}),$.jsx(`div`,{className:`v6-drawer-body`,children:r})]})});return typeof document<`u`&&document.body?ka.createPortal(a,document.body):a}var Ga=[`strategy_board`,`case_files`,`daily_briefing`,`directors`,`item_audits`,`ranked_monsters`,`contracts`,`careers`,`buyout`],Ka=[`strategy_board`,`case_files`,`daily_briefing`,`directors`,`item_audits`,`ranked_monsters`,`careers`,`buyout`],qa=[`Shares`,`Mastery`,`Tenure`,`Director`,`Career grade`,`Renewal star`,`Promotion (monster)`,`Contract`,`Pity`,`Briefing streak`,`Talent`],Ja=[`raids`,`forks`,`alarm`,`stations`,`traps`,`cards`,`loot`,`managers`,`promotion`,`blacksmith`,`autopilot`,`tavern`,`crew`,`forge`,`treasury`,...Ga],Ya=[`intro`,`stations`,`roll`,`tiles`,`alarm`,`fork`,`outcome`],Xa=[`forks`,`cards`,`blacksmith`,`managers`,`soul_tuning`,`treasury`,...Ka],Za=[`Overtime`,`Shatter`,`Ticket Booth`,`Loot sack`,`Fortify`,`Replay`,`Boss alarm`,`Station`,`Evolve`,`Theft`,`Bones`,`Gems`,`Supervisor`,...qa],Qa={pageTitle:32,pageBody:420,pageExample:160,coach:110,explainerTitle:32,explainerBody:220,glossary:110},$a=[{id:`raids`,title:`Raids and the Board`,body:`One party of adventurers raids at a time. Each turn they roll a die and walk that far around your floor plan, and the tile they land on happens to them: rooms start fights, traps hurt, campfires heal. Every lap past the Ticket Booth pays you. You win when every hero is down; they win by beating your final boss. Win 5, 6, 8, then 10 raids to clear a dungeon. Repeat customers are the business model.`,example:`A party rolls a 3 and lands on Surprise Floor Spikes: every hero loses 9% of their max HP. Nobody files a complaint in time.`},{id:`forks`,title:`Forks`,body:`Some corridors split. When the party reaches a fork, the move pauses and you choose the corridor; they walk the rest of their roll that way. Herd them into traps and staffed rooms, and away from campfires and the vault. Auto-path chooses for you. Free will is not included in the admission price.`,example:`A roll of 5 stops at a fork after 2 steps. Take the shortcut and the last 3 steps end in a staffed minion room.`},{id:`alarm`,title:`Boss Alarm and Bosses`,body:`The boss alarm counts turns. On set turns (8, 16 and 24 in the first dungeon) it rings and pulls the party into your mini-boss, then the mid-boss, then the final boss at the Dungeon Heart. Down every hero at any boss and you win. If they get past the mini- or mid-boss, the raid goes on and your crew picks a card. If they beat the final boss, they win. An unstaffed boss room is waved through.`,example:`Turn 8: the alarm rings and the party is marched into the mini-boss room. Attendance is mandatory.`},{id:`stations`,title:`Stations and Rooms`,body:`A station is a post your monsters guard: a minion room on the board or one of the three boss rooms. A minion room holds 1 monster (2 from level 15); boss rooms seat 1, 2 and 3, gaining a seat at ranks 3 and 6. Each monster holds one post at a time. An unstaffed room is just a room. Between rolls you can restaff the dungeon being raided, but knocked-out monsters stay out until the raid ends.`,example:`Move your goblin into the room two tiles past the Ticket Booth. Every party that lands there now has a meeting with a goblin.`},{id:`traps`,title:`Traps and Building`,body:`A trap hits every standing hero for a share of their max HP when the party lands on it. Some add burn, freeze, shock or poison; a net holds the party for a turn. Spend gold to upgrade rooms and traps or to turn an empty corridor into a trap. Upgrades last for every later raid. A Build Permit tile offers a free upgrade or Fortify mid-raid. Capital expenditure, but pointier.`,example:`Upgrade Surprise Floor Spikes from level 1 to 6 and each landing takes 13% of every hero’s max HP instead of 9%.`},{id:`cards`,title:`Cards, Skills and Evolutions`,body:`When the party lands on a Card Shrine, or gets past your mini- or mid-boss, you pick one of three: a card (a crew-wide perk such as lifesteal or thorns) or a skill your stationed monsters cast in fights. Picking a skill again levels it up; at level 5 it evolves into a stronger form. Cards and skills last for this raid only. The training budget resets at the end of every raid.`,example:`Pick Fireball three times and it hits 50% harder than at level 1. Two more picks and it evolves into Inferno.`},{id:`loot`,title:`Loot, Souls and Theft`,body:`Every hero your crew downs drops all their gear and their soul, and you keep both whatever happens. Win the raid and you also take the prize pot, their loot sack with interest and their pocket money. Lose and each survivor still hands over one item at the door, you get a small consolation, and they steal 15% of your gold (capped) plus your best unlocked, unworn item. Lock what you love.`,example:`They win while you hold 1,000 gold: they leave with 150 of it and your best spare sword. Lock the sword next time.`},{id:`managers`,title:`Managers and Passive Income`,body:`Clear a dungeon and you can hire its manager. A managed dungeon earns gold, souls and a trickle of gems every hour, and its stationed monsters earn XP, even while you are away (up to 8 hours, 12 from rank 4). Tap Collect to bank it. Room and trap levels and staff raise the income; supervisor levels multiply it. Middle management, finally useful.`,example:`Hire dungeon 1’s manager, come back after lunch and tap Collect: three hours of gold and souls, filed and banked.`},{id:`promotion`,title:`Promotion and Reviews`,body:`Your rank is your job title. Spend gold on the five core attributes; each is capped at 10 × your rank. To promote, raise every core attribute to the cap and pass your performance review by winning enough raids in total (1, then 3, 6, 10…). Each promotion raises the caps, pays 20 gems and unlocks things: soul tuning at rank 2, the Blacksmith at rank 3. The ladder has no top you will enjoy.`,example:`As a Dungeon Intern, raise all five attributes to 10 and win 1 raid. File the paperwork. Congratulations, Shift Supervisor.`},{id:`blacksmith`,title:`The Blacksmith`,body:`Opens at rank 3 on the Gear tab. Upgrade gear with bones and gold, up to level 100. Merge three copies of the same item and rarity into one of the next rarity; Auto-merge does every eligible stack at once, highest rarity first. Reforge rerolls an item’s bonus stat for bones. Salvage scraps a spare item for bones. Locked and worn items are never merged or salvaged. Absurd merges wait for rank 9.`,example:`Three common Discount Wooden Swords merge into one uncommon one, at the highest level of the three.`},{id:`autopilot`,title:`Autopilot`,body:`Autopilot plays the dull parts. Off: you roll and choose everything. Auto-roll: it rolls; you choose forks, cards, builds and memos. Auto-path: it also herds the party at forks. Auto-continue: it does all of that, takes the picks and starts the next raid by itself. Change it any time on the raid screen. Delegation is a leadership skill.`,example:`Set Auto-continue, put the phone down, and the dungeon keeps taking meetings without you.`},{id:`tavern`,title:`The Tavern`,body:`The Tavern lists monsters looking for work. Hiring is free until you employ 5 monsters; each hire after that costs more. A new hire reports to the first open post in your newest dungeon, or the break room if there is none. The candidates change after every raid, and better monster types join the pool as your rank rises. Every position is entry level. Forever.`,example:`Your sixth monster costs 30 gold. The seventh costs more. That is how hiring works everywhere, apparently.`},{id:`crew`,title:`Crew and Gear`,body:`The Crew tab holds every personnel file. Each monster has a type, a level and three gear slots: weapon, armor and trinket. Monsters earn XP from raids they fight in and from managed dungeons. Open a file to change gear or move the monster to another post. Auto-equip hands out the best gear, frontier dungeon first; pin Keep my loadout to protect a hand-built set.`,example:`Tap Auto-equip best gear: your Dungeon Heart crew gets the sharpest swords before the break room gets anything.`},{id:`forge`,title:`Bones and the Forge`,body:`Bones are the everyday forge currency. You earn them automatically on the board: every step the party takes, plus more when a trap hits them, a battle is fought or a hero goes down. They are banked the moment you earn them, so you keep them win or lose. Spend bones at the Blacksmith to upgrade, reforge and salvage gear. Rare and better items carry one bonus stat, called an affix.`,example:`In dungeon 1, a party walking 6 tiles earns you 12 bones before anyone is even hurt.`},{id:`treasury`,title:`Gems and the Treasury`,body:`Gems are the rare currency. You earn them from first clears, champion raids, promotions and, slowly, managers. The Treasury sells chests of gear: a Supply Crate for gold, a Rare Chest for 40 gems (at least one rare item) and a Legendary Chest for 120 gems (at least one epic, and a legendary by the 10th chest at the latest). Chest items suit your newest dungeon.`,example:`Clear dungeon 1 for 30 gems, get promoted for 20 more, and buy a Rare Chest: three items, one of them rare or better.`}],Do=e=>Math.round((e-1)*100),Oo=e=>wf({dungeons:[{n:e,cleared:!0}]}),ko=x[0],Ao=N.adventurers.classes.find(e=>e.id===ko)?.name??ko,jo=Array.from({length:24},(e,t)=>t+2).find(e=>ot(e)===ot(1))??7,Mo=_i.slice(1,4).map(e=>`${e.name} at ${e.level}`).join(`, `),No=bf.unlockDungeon,Po=bf.unlockDungeon+3,Fo=[{id:`strategy_board`,title:`The Strategy Board`,body:`The Strategy Board, on the Company tab, sells permanent upgrades for souls. Four branches of 10 nodes: Operations (traps, rooms, building), Human Resources (hiring, XP, extra slots), Finance (gold, supervisors, less theft) and R&D (skills, cards, evolutions). Each node needs the one before it in its branch, and every node bought raises the price of all the others. Strategy is budgeting with a whiteboard.`,example:`Nodes cost ${di(0)}, ${di(1)}, then ${di(2)} souls. ${ai.buildOption} Operations nodes: traps +${ii.trapDamagePct*ai.buildOption}% damage and a 4th build option.`},{id:`case_files`,title:`Case Files`,body:`Every hero your crew downs files one copy of their card in Case Files, on the Company tab. Each hero class has a page of looks, and Special Cases collects the story parties and champions you defeat. Complete a page to claim ${yg.gems} gems and a free Rare Chest; Special Cases pays a free Legendary Chest. Shred spare copies at 5 per gem. The heroes are gone; the paperwork is forever.`,example:`The ${Ao} page holds ${Eg(ko).cards.length} cards. File them all for ${yg.gems} gems and a Rare Chest. 10 spare copies shred into 2 gems.`},{id:`daily_briefing`,title:`The Daily Shift Briefing`,body:`Each day the Home tab posts three objectives, such as downing heroes, winning raids, upgrading or hiring. They change at local midnight. Each finished objective pays ${d0.perObjective} gems when you claim it; claiming all three also opens a free Supply Crate and extends your streak. Every ${d0.streakDays}th day in a row with all three claimed pays ${d0.streakGems} gems more. Miss a day and the streak starts over. HR notices.`,example:`Claim all three today: ${3*d0.perObjective} gems and a Supply Crate. Keep it up and day ${d0.streakDays} pays ${3*d0.perObjective+d0.streakGems} gems plus the crate.`},{id:`directors`,title:`Directors and the Chair`,body:`The first time you clear a dungeon of a theme, that theme’s Lord joins your Board of Directors. Seat one in a dungeon’s Director's Chair, on Home: the Director fights in that dungeon’s final-boss battle and its aura covers the whole dungeon. Level Directors with souls, up to ${bh.levelsPerRank} levels per company rank. Each later first clear of the same theme adds tenure: +${bh.tenurePct}% stats. Board seats are not decorative.`,example:`Clear dungeon 1 and its Lord joins: ${vh[ot(1)].auraText}. Level 2 costs ${tg(1)} souls. Dungeon ${jo} shares the theme: +${bh.tenurePct}% tenure.`},{id:`item_audits`,title:`Item Audits and Mastery`,body:`Open an item on the Gear tab and choose Internal audit. Up to ${W.crewMax} monsters fight Internal Auditors floor by floor, for a bones fee. Each floor cleared adds +${W.floorMastery} mastery at once; every ${W.seniorEvery}th floor is a Senior Auditor worth +${W.seniorMastery} and bones. Mastery adds to the item’s level for its stats, even past 100. Wounds carry over, healed ${W.healPct}% a floor. Cash out any time: gains stay.`,example:`Auditing a common item costs ${y1({rarity:`common`,mastery:0})} bones, a rare one ${y1({rarity:`rare`,mastery:0})}. Clear ${W.seniorEvery} floors: +${(W.seniorEvery-1)*W.floorMastery+W.seniorMastery} mastery, Senior Auditor included.`},{id:`ranked_monsters`,title:`Monster Ranks and Merging`,body:`Every monster has a rank: common, uncommon, rare, epic, legendary or mythic. Higher ranks have more HP, attack, defence, magic and resistance. The Tavern offers uncommon types from company rank ${ue.uncommon}, rare from ${ue.rare}, epic from ${ue.epic}. Promote by merging three of one type and rank into one of the next rank, up to ${le.maxRarity}, for gold. The keeper takes the highest level; the other two leave.`,example:`Three common goblins merge into one uncommon goblin with ${Do(ae.uncommon)}% higher main stats. At company rank 1 the paperwork costs ${ts({rank:1},`common`)} gold.`},{id:`contracts`,title:`Hiring and Mythic Contracts`,body:`Contracts, on the Hire tab and in the Treasury, trade gems for a guaranteed recruit. A Hiring Contract costs ${pe.gems} gems for a legendary monster; a Mythic Contract costs ${me.gems} gems for a mythic one. Mythic never comes from the Tavern or from merging. Pity: after ${pe.pity-1} contracts in a row bring a type you already employ, the next brings one you don’t, while any remain. Reloading changes nothing. Nice try.`,example:`There are ${go.length} legendary types. If two Hiring Contracts in a row bring types you have, the third (${pe.gems} gems) brings a new one.`},{id:`careers`,title:`Careers, Grades and Renewal`,body:`Monsters earn career grades by level: ${Mo} and beyond. Each grade above Intern adds +2% to their main stats. At ${_i[1].name} (level 10) choose one of three career paths on the Crew tab, free; switching later costs 30 gems. A monster’s level cap is ${tt(1)} × company rank. At the cap, Career Renewal sends it back to level 1 for souls and a star: +10% stats, +${tt(0,1)} cap.`,example:`At rank 2 a monster caps at ${tt(2)}. Renew for ${Ci(0)} souls: level 1, one star, +10% stats, cap ${tt(2,1)}. The next renewal costs ${Ci(1)}.`},{id:`buyout`,title:`The Investor Buyout`,body:`Once dungeon ${bf.unlockDungeon} is cleared, you can sell the company to investors. Gold, rank, training, dungeons and monster levels reset. What you collected stays: monsters with their rank, career, stars and gear, items, gems, souls, Case Files, the Strategy Board and Directors. You get shares; each adds +${bf.sharePct}% gold, XP, bones and monster stats for good. Clear deeper first for more shares.`,example:`Sell after clearing dungeon ${No}: ${Oo(No)} shares, +${Oo(No)*bf.sharePct}% for good. Hold out to dungeon ${Po}: ${Oo(Po)} shares, +${Oo(Po)*bf.sharePct}%.`}];$a.push(...Fo);var Io={intro:`This Incident Report is today’s raiding party. Your job: they leave poorer, or not at all.`,stations:`Your monsters guard the rooms on this floor plan. Tap a room to see who is on shift.`,roll:`Tap Roll. The party walks that many tiles, and whatever they land on happens to them.`,tiles:`Traps hurt them, campfires heal them, staffed rooms start fights. The board does the paperwork.`,alarm:`The boss alarm counts turns. When it rings, the party is dragged to your next boss.`,fork:`A fork. Tap a corridor to herd them toward traps and staffed rooms, away from the campfire.`,outcome:`Raid filed. Downed heroes paid in gear and souls; winners take a cut. Same time next raid.`},Lo={forks:{title:`Forks: You Choose`,body:`The party stopped at a fork. Tap a corridor and they walk the rest of their roll that way. Steer them into traps and staffed rooms. Auto-path can do this for you, minus the satisfaction.`},cards:{title:`Card Shrine`,body:`Pick one of three: a perk for your whole crew or a skill your monsters cast in fights. Picking a skill again levels it; level 5 evolves it. All of it resets when the raid ends.`},blacksmith:{title:`The Blacksmith Is Open`,body:`Rank 3 opens the Blacksmith on the Gear tab: upgrade gear with bones and gold, merge three copies into a rarer one, reforge bonus stats, salvage spares. Auto-merge does the tedious part.`},managers:{title:`Dungeon Cleared`,body:`This dungeon is cleared and the next one is open. Hire its manager to earn gold, souls and gems every hour, even offline, then tap Collect. Level the supervisor to multiply it.`},soul_tuning:{title:`Soul Tuning`,body:`Rank 2 lets you spend souls on fine-tuning: permanent boosts to one stat at a time, such as attack, HP or crit, for your whole crew. Souls come from downed heroes. Ethically sourced, mostly.`},treasury:{title:`A Chest Is Affordable`,body:`You can afford a chest in the Treasury. Supply Crates cost gold; Rare and Legendary Chests cost gems and guarantee better rarities. Items suit your newest dungeon. Spending is encouraged.`},strategy_board:{title:`Souls to Spend`,body:`You can afford a Strategy Board node. It is on the Company tab: four branches of 10 permanent upgrades, bought with souls. Every node raises the price of all the others, so pick an order.`},case_files:{title:`Case Files`,body:`Every hero you down files a card in Case Files, on the Company tab. Complete a class page for ${yg.gems} gems and a Rare Chest. Shred spare copies at 5 per gem. Nobody leaves without a record.`},daily_briefing:{title:`Your Daily Shift Briefing`,body:`Three objectives a day, here on Home. Each claimed pays ${d0.perObjective} gems; all three open a free Supply Crate. Claim all three ${d0.streakDays} days running for ${d0.streakGems} gems more. New orders at midnight.`},directors:{title:`A Director Joins the Board`,body:`A Lord joined your Board of Directors. Seat them in a dungeon’s Director’s Chair on Home: they fight in its final-boss battle and their aura covers the dungeon. Level them with souls.`},item_audits:{title:`Item Audits`,body:`Open an item on the Gear tab and choose Internal audit. Your crew fights auditors floor by floor; each floor adds +${W.floorMastery} mastery, raising the item’s stats past level 100. Cash out any time: gains stay.`},ranked_monsters:{title:`Three of a Kind`,body:`You have three monsters of one type and rank. Open one on the Crew tab and Promote: the other two merge into it, one rank up (to ${le.maxRarity} at most), for gold. It keeps the highest level.`},careers:{title:`Promoted to Associate`,body:`A monster reached ${_i[1].name} (level 10). Open its file on the Crew tab and choose a career path, free. Each grade adds +2% stats; at the level cap, Career Renewal adds a star.`},buyout:{title:`Investors Are Interested`,body:`Dungeon ${bf.unlockDungeon} is cleared, so you can sell the company. Gold, rank, training, dungeons and levels reset; monsters, gear, gems and souls stay. Each share: +${bf.sharePct}% gold, XP, bones and stats, for good.`}},Ro={Overtime:`From a battle’s 60th action, damage is ×1.5 and healing ×0.5. Nobody gets paid extra.`,Shatter:`Ice Shard hitting a burning hero ends the burn and deals 50% bonus damage. A frank exchange of views.`,"Ticket Booth":`The start tile. Every lap the party passes it, they pay you a ticket fee in gold.`,"Loot sack":`Gold the heroes grab from your vault. Beat them and you get it back with 50% interest.`,Fortify:`A build option: your next boss room’s crew fights 25% stronger for the rest of the raid.`,Replay:`Raiding a dungeon you already cleared. Easier parties, still paid, still counts for your review.`,"Boss alarm":`A turn counter. When it rings, the party is pulled into your next boss room, ready or not.`,Station:`A post your monsters guard: a minion room or a boss room. One post per monster.`,Evolve:`A raid skill picked up to level 5 becomes its stronger evolved form until the raid ends.`,Theft:`If heroes win, they take 15% of your gold (capped) and your best unlocked, unworn item.`,Bones:`Common currency earned on every board move, trap hit, battle and downed hero. Spent at the Forge.`,Gems:`Rare currency from first clears, champion wins, promotions and managers. Buys chests of gear.`,Supervisor:`A dungeon’s manager. Level them up with gold to multiply that dungeon’s gold and soul income.`,Shares:`Earned by an Investor Buyout. Each adds +${bf.sharePct}% gold, XP, bones and monster stats, permanently.`,Mastery:`Bonus levels from Item Audits. Added to an item’s level for its stats, with no cap.`,Tenure:`A Director’s seniority: +${bh.tenurePct}% stats for each later first clear of a dungeon of its theme.`,Director:`A theme’s Lord on your board. Seated in a dungeon’s chair, it fights the final-boss battle there.`,"Career grade":`A monster’s title by level, ${_i[0].name} to ${_i.at(-1).name}. Each grade above ${_i[0].name} adds +2% stats.`,"Renewal star":`From Career Renewal at the level cap: back to level 1, +10% stats and +${tt(0,1)} level cap, for good.`,"Promotion (monster)":`Merging three monsters of one type and rank into one of the next rank, up to ${le.maxRarity}, for gold.`,Contract:`Gems for a guaranteed recruit: ${pe.gems} for a legendary, ${me.gems} for a mythic. Pity applies.`,Pity:`Contract insurance: after ${pe.pity-1} in a row bring types you employ, the next brings a new one.`,"Briefing streak":`Days in a row with all three briefing objectives claimed. Every ${d0.streakDays}th day pays +${d0.streakGems} gems.`,Talent:`A Strategy Board node: a permanent upgrade bought with souls. Each one bought makes every other dearer.`},zo=e=>typeof e==`object`&&!!e&&!Array.isArray(e),Bo=(e,t)=>typeof e==`string`&&e.trim().length>0&&e.length<=t,Vo=function(e){let t=[],n={pages:$a.map(e=>({...e})),coach:{...Io},explainers:{...Lo},glossary:{...Ro}};if(e===void 0)return{...n,problems:t};if(!zo(e))return{...n,problems:[`handbook.json must be an object`]};let r=(n,r)=>{let i=e[n];if(i===void 0)return[];if(!Array.isArray(i))return t.push(`${n} must be an array`),[];let a=new Set;return i.filter(e=>{let i=zo(e)?e.id:void 0;return typeof i!=`string`||!r.includes(i)?(t.push(`${n}: unknown id ${JSON.stringify(i)}`),!1):a.has(i)?(t.push(`${n}: duplicate id "${i}"`),!1):(a.add(i),!0)})};for(let e of r(`pages`,Ja))Bo(e.title,Qa.pageTitle)&&Bo(e.body,Qa.pageBody)&&Bo(e.example,Qa.pageExample)?n.pages=n.pages.map(t=>t.id===e.id?{id:t.id,title:e.title,body:e.body,example:e.example}:t):t.push(`pages.${String(e.id)}: title ≤ ${Qa.pageTitle}, body ≤ ${Qa.pageBody} and example ≤ ${Qa.pageExample} chars, all non-empty`);for(let e of r(`coach`,Ya))Bo(e.line,Qa.coach)?n.coach[e.id]=e.line:t.push(`coach.${String(e.id)}: line must be 1–${Qa.coach} chars`);for(let e of r(`explainers`,Xa))Bo(e.title,Qa.explainerTitle)&&Bo(e.body,Qa.explainerBody)?n.explainers[e.id]={title:e.title,body:e.body}:t.push(`explainers.${String(e.id)}: title ≤ ${Qa.explainerTitle} and body ≤ ${Qa.explainerBody} chars, non-empty`);if(e.glossary!==void 0){if(!zo(e.glossary))t.push(`glossary must be an object`);else for(let[r,i]of Object.entries(e.glossary)){let e=Za.find(e=>e.toLowerCase()===r.toLowerCase());e?Bo(i,Qa.glossary)?n.glossary[e]=i:t.push(`glossary.${r}: must be 1–${Qa.glossary} chars`):t.push(`glossary: unknown term "${r}"`)}}return{...n,problems:t}}(function(e){if(typeof e==`string`)try{return JSON.parse(e)}catch{return null}}(Object.assign({"../../content/handbook.json":bn})[`../../content/handbook.json`]));Vo.problems.length;var Ho=Vo.pages,Uo=Vo.coach,Wo=Vo.explainers;Vo.glossary,Vo.problems;var Go=e=>Ho.find(t=>t.id===e)??$a.find(t=>t.id===e),Ko=e=>e.seen??[];function qo(e,t){return Ko(e).includes(t)}function Jo(e,t){return qo(e,t)?e:{...e,seen:[...Ko(e),t]}}function Yo(e){let t=Ko(e).filter(e=>e!==`orientation`&&!e.startsWith(`coach:`));return{...e,seen:t.includes(`orientation-requested`)?t:[...t,`orientation-requested`]}}function Xo(e,t=!1){return qo(e,`orientation`)?!1:e.counters.raids<=1||t||qo(e,`orientation-requested`)}var Zo=e=>(e.seen??[]).some(e=>e.startsWith(`coach:`));function Qo(e,t=!1){if(!Xo(e,t))return null;let n=t=>!qo(e,`coach:${t}`),r=e.raid;if(!r){let t=e.counters.raids<=1?e.counters.raids===1:Zo(e);return e.lastOutcome&&t&&n(`outcome`)?`outcome`:null}return r.stage===`fork`?n(`fork`)?`fork`:null:r.stage===`roll`?r.turn===0&&n(`intro`)?`intro`:r.turn===0&&n(`stations`)?`stations`:r.turn<=1&&n(`roll`)?`roll`:r.log.some(e=>e.roll!==null)&&n(`tiles`)?`tiles`:r.turn>=2&&n(`alarm`)?`alarm`:null:null}var $o={caseFilesCards:10,auditItemLevel:20},Ds=e=>vg.reduce((t,n)=>t+t_(e,n).owned,0);function Os(e){let t=new Map;for(let n of e.monsters){let e=uo(n);if(!ns(e))continue;let r=`${n.type}:${e}`,i=(t.get(r)??0)+1;if(i>=3)return!0;t.set(r,i)}return!1}var ks=e=>tp.some(t=>(t.currency===`gold`?e.gold:e.gems)>=sp(e,t.id));function As(e,t,n={}){if(qo(e,t)||Xo(e))return!1;switch(t){case`forks`:return e.raid?.stage===`fork`;case`cards`:return e.raid?.stage===`pick`;case`blacksmith`:return e.rank>=et.blacksmith;case`soul_tuning`:return e.rank>=et.soulTuning;case`managers`:return e.dungeons.some(e=>e.cleared);case`treasury`:return!!n.chestAffordable;case`strategy_board`:return ui(e)<si.length*10&&e.souls>=fi(e);case`case_files`:return n_(e).length>0||Ds(e)>=$o.caseFilesCards;case`daily_briefing`:return e.rank>1;case`directors`:return rg(e).length>0;case`item_audits`:return e.rank>=et.blacksmith||e.inventory.some(e=>e.level>=$o.auditItemLevel);case`ranked_monsters`:return Os(e);case`careers`:return e.monsters.some(e=>e.level>=10);case`buyout`:return Cf(e)>=bf.unlockDungeon;default:return!1}}function js(e,t,n={}){return t.find(t=>As(e,t,n))??null}var Ms={home:[`managers`,`forks`,`cards`],crew:[],gear:[`blacksmith`,`treasury`],hire:[],company:[`soul_tuning`]},Ns={home:[`daily_briefing`,`directors`],crew:[`ranked_monsters`,`careers`],gear:[`item_audits`],hire:[`ranked_monsters`],company:[`buyout`,`strategy_board`,`case_files`,`directors`]};function Ps(e,t){if(Xo(e))return null;let n=Ms[t];return n.length&&js(e,n,{chestAffordable:n.includes(`treasury`)&&ks(e)})?null:js(e,Ns[t])}function Fs({company:e,act:t,forced:n=!1}){let r=Qo(e,n);if(!r)return null;let i=r===`outcome`;return $.jsxs(`aside`,{className:`v6h-coach`,role:`status`,"aria-live":`polite`,"aria-label":`Orientation`,"data-step":r,children:[$.jsx(jr,{roles:[`executive assistant`],staffKey:`coach`,line:Uo[r],className:`v6h-coach-cameo`}),$.jsxs(`div`,{className:`v6h-coach-actions`,children:[$.jsxs(`small`,{className:`v6h-coach-count`,"aria-label":`Step ${Ya.indexOf(r)+1} of ${Ya.length}`,children:[Ya.indexOf(r)+1,`/`,Ya.length]}),$.jsx(`button`,{type:`button`,className:`v6h-btn primary`,onClick:()=>t(e=>i?function(e,t){return t.reduce(Jo,e)}(e,[`coach:outcome`,`orientation`]):Jo(e,`coach:${r}`)),children:i?`Done`:`Next`}),!i&&$.jsx(`button`,{type:`button`,className:`v6h-btn ghost`,onClick:()=>t(e=>Jo(e,`orientation`)),children:`Skip tour`})]})]})}function Is({company:e,act:t,now:n}){let r=rf(e);return $.jsxs(`div`,{className:`v7b-switcher`,role:`tablist`,"aria-label":`Divisions`,children:[r.map(r=>{let i=r.id!==`hq`&&!ef(e),a=r.active?r.opened?`${r.opened} dungeon${r.opened===1?``:`s`} open`:`Open`:r.block??(r.opened?`${r.cleared} cleared`:`Not opened yet`);return $.jsxs(`button`,{type:`button`,role:`tab`,className:`v7b-tab`,"data-division":r.id,"data-locked":i,"aria-selected":r.active,disabled:!r.active&&r.block!==null,title:r.block??(r.id===`hq`?r.name:`${r.name}: ${Yi(r.id).description}`),onClick:()=>{r.active||t(e=>cf(e,r.id,n?n():Date.now()))},children:[$.jsx(`b`,{children:r.name}),$.jsx(`small`,{children:a})]},r.id)}),(()=>{let e=r.find(e=>e.active&&e.id!==`hq`),t=e?Yi(e.id).rule:``;return t?$.jsx(`small`,{className:`v8-division-rule`,children:t}):null})()]})}function Ls({raid:e}){if(!e||e.division!==`postal`)return null;let t=e.parcels??0,n=e.parcelsStolen??0,r=n*yd.gemsEach;return $.jsxs(`span`,{className:`v7b-parcels`,title:`Parcels: land the party on a Dead Letter Office to steal one`,"aria-label":`Parcels: ${t} carried, ${n} stolen`,children:[Array.from({length:t},(e,t)=>$.jsx(`i`,{className:`v7b-parcel`,"aria-hidden":`true`},`c${t}`)),Array.from({length:n},(e,t)=>$.jsx(`i`,{className:`v7b-parcel`,"data-stolen":`true`,"aria-hidden":`true`},`s${t}`)),$.jsxs(`span`,{children:[t,` carried · `,n,` stolen`]}),r>0&&$.jsxs(`small`,{children:[`+`,r,` gem`,r===1?``:`s`]})]})}function Rs({raid:e}){if(!e||e.division!==`kitchen`)return null;let t=Math.min(bd.max,Math.max(0,e.heat??0)),n=t>=bd.max;return $.jsxs(`span`,{className:`v7b-heat`,"data-overtime":n,role:`meter`,"aria-label":`Kitchen heat`,"aria-valuemin":0,"aria-valuemax":bd.max,"aria-valuenow":t,children:[$.jsx(`span`,{children:`Heat`}),$.jsx(`span`,{className:`v7b-heat-bar`,children:$.jsx(`i`,{style:{width:`${t/bd.max*100}%`}})}),$.jsxs(`span`,{children:[t,`/`,bd.max]}),n?$.jsx(`small`,{children:`Overtime from the first swing`}):$.jsxs(`small`,{children:[`+`,bd.perTurn,` a turn`]})]})}var zs={forks:`forks`,cards:`cards`,blacksmith:`blacksmith`,managers:`managers`,soul_tuning:`promotion`,treasury:`treasury`,strategy_board:`strategy_board`,case_files:`case_files`,daily_briefing:`daily_briefing`,directors:`directors`,item_audits:`item_audits`,ranked_monsters:`ranked_monsters`,careers:`careers`,buyout:`buyout`},Bs=e=>`§${Ho.findIndex(t=>t.id===e)+1}`;function Vs({page:e}){return $.jsxs(Va,{kind:`memo`,title:e.title,meta:[[`Section`,Bs(e.id)],[`Dept.`,`Onboarding`]],className:`v6h-page`,children:[$.jsx(`p`,{className:`v6h-page-body`,children:e.body}),$.jsxs(`p`,{className:`v6h-example`,children:[$.jsx(`b`,{className:`v6-label`,children:`Example`}),` `,e.example]})]})}function Hs({topic:e,className:t=``}){let[n,r]=l.useState(null),i=Go(e);return $.jsxs($.Fragment,{children:[$.jsx(`button`,{type:`button`,className:`v6h-help ${t}`,"aria-label":`Help: ${i.title}`,"aria-haspopup":`dialog`,onClick:()=>r(`page`),children:`?`}),$.jsxs(Wa,{open:n===`page`,onClose:()=>r(null),title:`Employee Handbook`,children:[$.jsx(Vs,{page:i}),$.jsx(`button`,{type:`button`,className:`v6h-link`,onClick:()=>r(`book`),children:`Open the full Handbook ›`})]}),$.jsx(Us,{open:n===`book`,onClose:()=>r(null),initial:e})]})}function Us({open:e,onClose:t,initial:n,onReplayOrientation:r}){let[i,a]=l.useState(n??null);l.useEffect(()=>{e&&a(n??null)},[e,n]);let o=i?Go(i):null;return $.jsx(Wa,{open:e,onClose:t,title:`Employee Handbook`,wide:!0,children:o?$.jsxs($.Fragment,{children:[$.jsx(`button`,{type:`button`,className:`v6h-link back`,onClick:()=>a(null),children:`‹ Contents`}),$.jsx(Vs,{page:o})]}):$.jsxs($.Fragment,{children:[$.jsx(`p`,{className:`v6h-fineprint`,children:`Required reading. Nobody reads it. Be the exception.`}),$.jsx(`ol`,{className:`v6h-index`,children:Ho.map((e,t)=>$.jsx(`li`,{children:$.jsxs(`button`,{type:`button`,onClick:()=>a(e.id),children:[$.jsxs(`span`,{className:`v6h-index-no`,children:[`§`,t+1]}),$.jsx(`span`,{className:`v6h-index-title`,children:e.title}),$.jsx(`span`,{"aria-hidden":`true`,children:`›`})]})},e.id))}),r&&$.jsx(`button`,{type:`button`,className:`v6h-btn`,onClick:()=>{r(),t()},children:`Replay orientation`})]})})}function Ws({id:e,company:t,act:n,when:r=!0}){let[i,a]=l.useState(!1),o=r&&!qo(t,e),s=Wo[e],c=()=>n(t=>Jo(t,e));return $.jsxs($.Fragment,{children:[$.jsx(Wa,{open:o&&!i,onClose:c,title:s.title,children:$.jsxs(`div`,{className:`v6h-explainer`,children:[$.jsx(Ha,{text:`New policy`,tone:`certified`}),$.jsx(`p`,{children:s.body}),$.jsxs(`div`,{className:`v6h-row`,children:[$.jsx(`button`,{type:`button`,className:`v6h-btn primary`,onClick:c,children:`Got it`}),$.jsx(`button`,{type:`button`,className:`v6h-link`,onClick:()=>a(!0),children:`Read the Handbook page ›`})]})]})}),$.jsx(Us,{open:o&&i,onClose:()=>{a(!1),c()},initial:zs[e]})]})}var Gs=new Map;function Ks({screen:e,company:t,act:n}){let r=Ps(t,e),i=Gs.get(e);r&&!i&&Gs.set(e,r);let a=r&&(!i||i===r)?r:null;return a?$.jsx(Ws,{id:a,company:t,act:n},a):null}function qs({company:e,act:t,onStart:n}){return e.counters.raids>1&&!qo(e,`orientation-offer`)&&!qo(e,`orientation`)&&!Zo(e)?$.jsxs(`section`,{className:`v6h-offer`,"aria-label":`Orientation available`,children:[$.jsx(`span`,{className:`v6-label`,children:`Orientation available`}),$.jsx(jr,{roles:[`executive assistant`],staffKey:`coach`,line:`We have a new two-minute guided raid. Attendance optional, for once.`}),$.jsxs(`div`,{className:`v6h-row`,children:[$.jsx(`button`,{type:`button`,className:`v6h-btn primary`,onClick:()=>{t(e=>Yo(Jo(e,`orientation-offer`))),n?.()},children:`Take the 2-minute orientation`}),$.jsx(`button`,{type:`button`,className:`v6h-btn`,onClick:()=>t(e=>Jo(Jo(e,`orientation-offer`),`orientation`)),children:`No thanks`})]})]}):null}var Js=46,Ys={mini:`Mini-boss`,mid:`Mid-boss`,final:`Final boss`},Xs={mini:0,mid:1,final:2};function Zs({company:e,d:t,token:n,reach:r,forkOptions:i=[],onChoose:a,onTile:o,onBossRoom:s,monsterHp:c={},gatesDone:u,follow:d=!0,spotlight:f,promoted:p,scrollTail:m}){let h=xp(t),g=l.useRef(null),[_,v]=l.useState({w:360,h:420});l.useLayoutEffect(()=>{let e=g.current;if(!e)return;let t=()=>v({w:e.clientWidth,h:e.clientHeight});t();let n=typeof ResizeObserver<`u`?new ResizeObserver(t):null;return n?.observe(e),()=>n?.disconnect()},[]);let y=Math.max(280,_.w),b=y*B,x=e=>{let t=h.pos[e]??h.pos[0];return{x:t.x*y,y:t.y*y}},ee=n?x(n.at):{x:y/2,y:b/2},te=f==null?p?x(p.tile):ee:x(f),S=d?Math.min(0,Math.max(_.h-b-(f==null?0:_.h*.6),(f==null?_.h/2:_.h*.28)-te.y)):0,C=Bn(t.theme,Ed(e)),w=Pt(t.theme,Ed(e)),T=h.chords.map(e=>e.y*y).sort((e,t)=>e-t),ne=T.length===2?[[.11*y,T[0]],[T[0],T[1]],[T[1],b-.11*y]]:[[0,b/3],[b/3,2*b/3],[2*b/3,b]],E=[{gate:`final`,band:ne[0]},{gate:`mid`,band:ne[1]},{gate:`mini`,band:ne[2]}];return $.jsxs(`div`,{className:`v5-board-viewport ${m===void 0?``:`v61-scroll`}`,ref:g,children:[m!==void 0&&$.jsx(`div`,{className:`v61-scroll-spacer`,"aria-hidden":`true`,style:{height:b+m}}),$.jsxs(`div`,{className:`v5-board v5-plan`,style:{width:y,height:b,transform:`translateY(${S}px)`},children:[w?$.jsx(`img`,{className:`v5-plan-bg`,src:w,alt:``,"aria-hidden":`true`,draggable:!1}):$.jsx(`div`,{className:`v5-plan-bg v5-plan-fallback`}),E.map(({gate:n,band:r})=>{let i=t.bosses[n],a=u!==void 0&&u>Xs[n],o=u===Xs[n],l=Rn(C,n);return $.jsxs(s?`button`:`div`,{...s?{type:`button`,onClick:()=>s(n),"aria-label":`Staff the ${Ys[n]} room`}:{},className:`v5-plan-room ${a?`done`:``} ${o?`next`:``} ${s?`tappable`:``}`,style:{left:y*.24,width:y*.52,top:(r[0]+r[1])/2-y*.14,height:y*.28},children:[l&&$.jsx(`img`,{src:l,alt:``,"aria-hidden":`true`,draggable:!1}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:z.board.bosses[n]}),$.jsxs(`small`,{children:[Ys[n],` · `,i.length?`${i.length} on duty`:`unstaffed`,a?` · cleared`:o?` · next`:``]}),$.jsx(`i`,{className:`v6-room-crew`,children:i.map(t=>{let n=e.monsters.find(e=>e.uid===t);return n?$.jsx(Ut,{look:n.look,type:n.type,className:(c[t]??1)<=0?`down`:``},t):null})})]})]},n)}),$.jsx(`svg`,{className:`v5-plan-paths`,width:y,height:b,"aria-hidden":`true`,children:h.links.flatMap((e,t)=>e.map(e=>{let n=x(t),r=x(e);return $.jsx(`line`,{x1:n.x,y1:n.y,x2:r.x,y2:r.y,className:h.chords.some(n=>n.nodes.includes(e)||n.nodes.includes(t))?`shortcut`:``},`${t}-${e}`)}))}),t.tiles.map((e,s)=>{let u=x(s),d=e.kind===`minion_room`?t.rooms[String(s)]??[]:[],m=d.filter(e=>(c[e]??1)>0).length,h=r?.get(s),g=i.includes(s),_=!!o&&(e.kind===`minion_room`||e.kind===`trap`||e.kind===`corridor`),v=e.kind===`trap`?Tu(e.trap??`spikes`).name:wu(e.kind).name,y=g?()=>a?.(s):_?()=>o({tile:s}):void 0;return l.createElement(y?`button`:`div`,{...y?{type:`button`,onClick:y,"aria-label":g?`Send them this way: ${v}`:`Manage ${v}`}:{title:v},className:`v5-node v5-tile-${e.kind} ${h?`reach`:``} ${g?`fork-option`:``} ${_?`manageable`:``} ${n?.at===s?`here`:``} ${f===s?`v61-spotlight`:``} ${p?.tile===s?`v61-promoted`:``}`,key:p?.tile===s?`p${p.key}`:s,style:{left:u.x-Js/2,top:u.y-Js/2,width:Js,height:Js}},e.kind===`trap`?$.jsx(kn,{trap:e.trap??`spikes`,level:e.level,triggered:n?.at===s}):$.jsx(Dn,{id:e.kind,kit:C}),(e.kind===`trap`||e.kind===`minion_room`)&&e.level>1&&$.jsx(`span`,{className:`v5-tile-level`,children:e.level}),e.kind===`minion_room`&&$.jsxs(`span`,{className:`v5-tile-staff ${!d.length||!m?`empty`:``}`,children:[m,`/`,d.length]}),h&&$.jsx(`span`,{className:`v5-tile-step`,children:h}))}),p&&(()=>{let e=x(p.tile),t=Math.max(72-e.x,Math.min(0,y-72-e.x));return $.jsxs(`div`,{className:`v61-promo`,style:{left:e.x,top:e.y,"--shift":`${t}px`},"aria-live":`polite`,children:[Array.from({length:18},(e,t)=>$.jsx(`i`,{style:{"--a":`${t*20}deg`,"--d":`${40+t%3*18}px`,"--c":[`var(--gold6)`,`var(--hot)`,`var(--crimson)`,`#fff3c4`][t%4]}},t)),$.jsx(`b`,{children:p.label})]},p.key)})(),n&&$.jsxs(`div`,{className:`v5-token ${n.hopping?`hop`:``}`,style:{transform:`translate(${ee.x-29}px, ${ee.y-46}px)`},children:[$.jsx(Vt,{look:n.look,classId:n.classId,pose:`idle`}),$.jsx(`span`,{className:`v5-token-count`,children:n.count})]})]})]})}var Qs={mini:`Mini-boss room`,mid:`Mid-boss room`,final:`Dungeon Heart`},$s=(e,t)=>{let n=oh(e,t);return Math.round(n.hp/4+Math.max(n.atk,n.mag)+n.def+n.res)};function Dc({company:e,act:t,n,target:r,onClose:i}){if(!r)return null;let a=H(e,n);if(`gate`in r)return $.jsxs(Wa,{open:!0,onClose:i,title:Qs[r.gate],children:[$.jsx(`p`,{className:`v4-muted`,children:`Boss rooms fight every raid when the alarm pulls the party in. Put your strongest here.`}),$.jsx(kc,{company:e,act:t,n,post:{kind:`boss`,gate:r.gate},onDone:i})]});let o=a.tiles[r.tile];if(!o)return null;if(o.kind===`minion_room`){let s=om(e,n,r.tile),c=Ep(a,{kind:`room`,tile:r.tile},e);return $.jsxs(Wa,{open:!0,onClose:i,title:`Minion room · Lv ${o.level}`,children:[$.jsxs(`div`,{className:`v6-manage-row`,children:[$.jsx(Dn,{id:`minion_room`}),$.jsxs(`span`,{children:[$.jsxs(`b`,{children:[c,` guard slot`,c>1?`s`:``]}),$.jsxs(`small`,{children:[`+`,(M.roomLevelBonusPct+hi(e).roomLevelBonusPct)*(o.level-1),`% monster stats here · a 2nd desk at Lv 15`]})]}),$.jsxs(`button`,{type:`button`,className:`v4-buy`,disabled:e.gold<s,onClick:()=>t(e=>gm(e,n,r.tile),`level`),children:[`Lv `,o.level+1,` `,$.jsx(Ae,{name:`gold`}),U(s)]})]}),$.jsx(kc,{company:e,act:t,n,post:{kind:`room`,tile:r.tile},onDone:i})]})}if(o.kind===`trap`){let a=o.trap??`spikes`,s=om(e,n,r.tile);return $.jsxs(Wa,{open:!0,onClose:i,title:`${Tu(a).name} · Lv ${o.level}`,children:[$.jsxs(`div`,{className:`v6-manage-row`,children:[$.jsx(kn,{trap:a,level:o.level}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:Tu(a).description}),$.jsxs(`small`,{children:[`Hits each hero for `,(bt(a,o.level)*hi(e).trapDamageMult).toFixed(1),`% of max HP → `,(bt(a,o.level+1)*hi(e).trapDamageMult).toFixed(1),`% at Lv `,o.level+1]})]})]}),$.jsxs(`button`,{type:`button`,className:`v4-buy`,disabled:e.gold<s,onClick:()=>t(e=>gm(e,n,r.tile),`level`),children:[`Upgrade to Lv `,o.level+1,` · `,$.jsx(Ae,{name:`gold`}),U(s)]})]})}if(o.kind===`corridor`){let a=sm(e,n);return $.jsxs(Wa,{open:!0,onClose:i,title:`Empty corridor`,children:[$.jsxs(`p`,{className:`v4-muted`,children:[`Build a trap here. Every trap built raises the price of the next. Cost: `,$.jsx(Ae,{name:`gold`}),U(a)]}),$.jsx(`div`,{className:`v5-options`,children:w.map(o=>$.jsxs(`button`,{type:`button`,className:`v5-option`,disabled:e.gold<a,onClick:()=>{t(e=>ym(e,n,r.tile,o),`level`),i()},children:[$.jsx(kn,{trap:o}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:Tu(o).name}),$.jsx(`small`,{children:Tu(o).description})]})]},o))})]})}return $.jsx(Wa,{open:!0,onClose:i,title:wu(o.kind).name,children:$.jsx(`p`,{children:wu(o.kind).description})})}function Oc(e,t){let n=Tp(e,t);return n?n.post.kind===`boss`?`D${n.n} ${Qs[n.post.gate]}`:`D${n.n} room ${n.post.tile}`:`Break room`}function kc({company:e,act:t,n,post:r,onDone:i}){let a=H(e,n),o=r.kind===`boss`?a.bosses[r.gate]:a.rooms[String(r.tile)]??[],s=Ep(a,r,e),[c,u]=l.useState(o),[d,f]=l.useState(!1),p=e.raid?.dungeon===n?e.raid.monsterHp:{},m=e.raid?.dungeon===n&&e.raid.stage===`battle`,h=l.useMemo(()=>e.monsters.map(t=>({m:t,power:$s(e,t),here:o.includes(t.uid),free:!Tp(e,t.uid),down:(p[t.uid]??1)<=0})).sort((e,t)=>Number(t.here)-Number(e.here)||Number(t.free)-Number(e.free)||t.power-e.power),[e,o,p]),g=h.filter(e=>d||e.here||e.free||c.includes(e.m.uid)),_=h.length-g.length,v=e=>u(t=>t.includes(e)?t.filter(t=>t!==e):t.length<s?[...t,e]:t);return $.jsxs(`div`,{className:`v6-staff-picker`,children:[$.jsxs(`div`,{className:`v6-picker-head`,children:[$.jsxs(`span`,{className:`v6-label`,children:[c.length,`/`,s,` assigned`]}),$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>u(e=>{let t=[...e];for(let e of h)t.length<s&&!t.includes(e.m.uid)&&(e.free||e.here)&&!e.down&&t.push(e.m.uid);return t}),disabled:c.length>=s||!h.some(e=>!c.includes(e.m.uid)&&(e.free||e.here)&&!e.down),children:c.length>=s?`All desks filled`:`Fill with best available`})]}),m&&$.jsx(`p`,{className:`v5-warning`,children:`Stations are locked during a fight. Change them after the battle.`}),$.jsx(`div`,{className:`v5-roster`,children:g.map(({m:t,power:n,here:r,free:i,down:a})=>{let o=c.includes(t.uid);return $.jsxs(`button`,{type:`button`,className:`v5-roster-row ${o?`on`:``} ${a?`down`:``}`,"aria-pressed":o,disabled:a&&!o,onClick:()=>v(t.uid),children:[$.jsx(`span`,{className:`v5-portrait`,children:$.jsx(Ut,{look:t.look,type:t.type})}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:t.name??_r(t.type).name}),` `,$.jsxs(`small`,{children:[_r(t.type).name,` · Lv `,t.level]}),$.jsx(`br`,{}),$.jsx(`small`,{children:a?`Knocked out this raid`:o?r?`On duty here`:i?`Assigning from the break room`:`Move from ${Oc(e,t.uid)}`:i?`Break room · available`:`On ${Oc(e,t.uid)}`})]}),$.jsxs(`small`,{className:`v5-roster-stats`,children:[`PWR `,U(n)]})]},t.uid)})}),_>0&&$.jsxs(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>f(!0),children:[`Show `,_,` monster`,_===1?``:`s`,` on other posts`]}),!h.some(e=>e.free)&&!d&&$.jsx(`p`,{className:`v4-muted`,children:`Everyone is posted somewhere. Hire more at the Tavern (Hire tab), or show monsters on other posts to move them.`}),$.jsx(`button`,{type:`button`,className:`v4-primary`,disabled:m,onClick:()=>{t(e=>am(e,n,r,c),`tap`),i()},children:`Save assignments`})]})}var Ac={hp:`HP`,atk:`attack`,def:`defence`,mag:`magic`,res:`resistance`,spd:`speed`,crit:`crit chance`,critdmg:`crit damage`,dodge:`dodge`,goldfind:`gold find`},jc={hp:`HP`,atk:`ATK`,def:`DEF`,mag:`MAG`,res:`RES`,spd:`SPD`,crit:`CRIT`,critdmg:`C.DMG`,dodge:`DODGE`,goldfind:`GOLD`},Mc={tank:`Tank`,bruiser:`Bruiser`,caster:`Caster`,support:`Support`};function Nc(e){let t=e.value;switch(e.type){case`stat_pct`:return e.stat===`crit`||e.stat===`dodge`?`+${t} ${Ac[e.stat]}`:`+${t}% ${Ac[e.stat??`atk`]}`;case`heal_after_wave`:return`Heal ${t}% HP after each wave`;case`revive_once`:return`Revive one fallen monster at ${t}% HP`;case`lifesteal`:return`Heal for ${t}% of damage dealt`;case`thorns`:return`Reflect ${t}% of damage taken`;case`gold_pct`:return`+${t}% gold this shift`;case`souls_pct`:return`+${t}% souls this shift`;case`double_strike_chance`:return`${t}% chance to strike twice`;case`shield_start`:return`Start each wave with a ${t}% HP shield`;case`execute_below`:return`Knock out adventurers below ${t}% HP`}}function Pc(e){return Object.entries(be[e]).map(([e,t])=>e===`crit`||e===`critdmg`||e===`dodge`?`+${t} ${Ac[e]}`:e===`goldfind`?`+${t}% gold find`:`×${(1+t/100).toFixed(2)} ${Ac[e]}`).join(` · `)+` per level`}var Fc={mini:`Mini-boss`,mid:`Mid-boss`,final:`Final boss`},Ic=[{id:`off`,label:`Off`,hint:`You roll and choose every move.`},{id:`roll`,label:`Auto-roll`,hint:`Rolls for you; you pick forks and cards.`},{id:`path`,label:`Auto-path`,hint:`Rolls and herds the party at forks; you pick cards.`},{id:`continue`,label:`Auto-continue`,hint:`Plays on by itself: rolls, forks, picks and the next raid.`}],Lc=e=>({off:0,roll:1,path:2,continue:3})[e],Rc=e=>e?`${e.turn}:${e.move??`-`}:${e.kind}`:``;function zc(e,t){let n=H(e,t.dungeon),r=xp(n),i=e=>{let i=e,a=0;for(let e=0;e<5;e++){let e=n.tiles[i];e.kind===`trap`&&(a+=2),e.kind===`minion_room`&&(a+=(n.rooms[String(i)]??[]).filter(e=>(t.monsterHp[e]??1)>0).length*2),(e.kind===`campfire`||e.kind===`shrine`||e.kind===`vault`)&&(a-=2),i=r.links[i]?.[0]??i}return a},a=t.fork?.options??[];return a.reduce((e,t)=>i(t)>i(e)?t:e,a[0]??0)}function Bc({company:e,act:t,speed:n,onSpeed:r,autopilot:i,onAutopilot:a,onHQ:o=()=>{}}){let s=e.raid,c=H(e,s.dungeon),u=xp(c),[d,f]=l.useState(s.pos),[p,m]=l.useState({kind:`settled`}),[h,g]=l.useState(null),[_,v]=l.useState(s.turn===0),[y,b]=l.useState(null),[x,ee]=l.useState(0),[te,S]=l.useState(null);l.useEffect(()=>{if(!te)return;let e=window.setTimeout(()=>S(null),Math.max(1600,2600/n));return()=>window.clearTimeout(e)},[te,n]),l.useEffect(()=>{ee(0)},[s.turn]);let C=l.useCallback(e=>{let n=s.build?.[e];if(n){if(n.kind!==`fortify`){let e=c.tiles[n.tile];S({tile:n.tile,label:n.kind===`add_trap`?`New trap`:`Level ${(e&&`level`in e?e.level:1)+1}`,key:Date.now()})}t(t=>t.raid?.stage===`build`?c1(t,e):t,`level`)}},[s.build,c,t]),w=Ba(),T=l.useRef(Rc(s.log.at(-1))),ne=l.useRef(s.turn),E=p.kind===`settled`,re=l.useRef(n);re.current=n;let D=Lc(i);l.useEffect(()=>{Zt(s.heroes.map(e=>e.look))},[s.heroes]),l.useEffect(()=>{let e=s.log.at(-1),t=Rc(e);if(e&&t!==T.current){if(T.current=t,e.path?.length){let t=e.path;e.roll&&ne.current!==e.turn?(ne.current=e.turn,m({kind:`dice`,value:e.roll}),Vr(`card`),window.setTimeout(()=>m(e=>e.kind===`dice`?{kind:`hop`,path:t,step:0}:e),Math.max(650,Math.round(1150/re.current)))):m({kind:`hop`,path:t,step:0})}else f(s.pos),g({key:t,text:e.text,kind:e.kind}),e.kind===`boss`&&(Vr(`crit`),Wr(30)),m({kind:`pause`})}},[s.log,s.pos]);let O=Math.max(110,Math.round(260/n));l.useEffect(()=>{if(p.kind!==`hop`)return;if(p.step>=p.path.length){let e=s.log.at(-1);m(s.stage===`roll`||s.stage===`fork`?{kind:`settled`}:{kind:`pause`}),e&&(g({key:Rc(e),text:e.text,kind:e.kind}),e.lap&&Vr(`coin`),s.stage===`battle`&&Vr(`crit`));return}let e=window.setTimeout(()=>{f(p.path[p.step]),Vr(`tap`),m({...p,step:p.step+1})},O);return()=>window.clearTimeout(e)},[p,O,s.log,s.stage]),l.useEffect(()=>{if(p.kind!==`pause`)return;let e=window.setTimeout(()=>m({kind:`settled`}),Math.max(550,Math.round(1100/n)));return()=>window.clearTimeout(e)},[p,n]),l.useEffect(()=>{if(!h)return;let e=window.setTimeout(()=>g(null),Math.max(1400,2600/n));return()=>window.clearTimeout(e)},[h,n]);let ie=l.useCallback(()=>{v(!1),t(e=>e.raid?.stage===`roll`?E_(e):e)},[t]),ae=l.useCallback(e=>t(t=>t.raid?.stage===`fork`?function(e,t){let n=h_(e,`fork`),r=n.fork??f_(`There is no fork to choose.`);return r.options.includes(t)||f_(`That corridor is not an option.`),e1(e,{...n,stage:`roll`,fork:null},r.die,r.steps,t)}(t,e):t,`tap`),[t]);l.useEffect(()=>{if(D===0||!E||_||w||te)return;let r=Math.max(450,1e3/n),i=null;if(s.stage===`roll`&&D>=1)i=ie;else if(s.stage===`fork`&&D>=2)i=()=>ae(zc(e,s));else if(D>=3&&s.stage===`pick`&&s.offer?.length){let e=s.offer.find(i1)??s.offer[0];i=()=>t(t=>o1(t,e),`card`)}else D>=3&&s.stage===`build`&&s.build?.length?i=()=>C(0):D>=3&&s.stage===`memo`&&(i=()=>t(e=>l1(e,0),`card`));if(!i)return;let a=window.setTimeout(i,r);return()=>window.clearTimeout(a)},[D,E,_,w,te,C,s.stage,s.turn,s.moves,ie,ae,n,t,e,s]);let oe=function(e,t){return Lc(e)>=3?Math.max(1500,Math.round(4e3/Math.max(1,t))):null}(i,n);l.useEffect(()=>{if(!_||oe===null||w)return;let e=window.setTimeout(()=>v(!1),oe);return()=>window.clearTimeout(e)},[_,oe,w]);let se=l.useCallback(()=>t(e=>e.raid?.stage===`battle`?T_(e):e,`tap`),[t]),ce=Sp(c),le=s.gatesDone<3?ce[s.gatesDone]:null,ue=le!==null&&s.turn+1>=le,de=E&&s.stage===`roll`&&!s.netted&&!ue?_p(u,s.pos):new Map,fe=E&&s.stage===`fork`?s.fork?.options??[]:[],pe=c.tiles[d];return $.jsxs(`div`,{className:`v5-raid`,children:[$.jsxs(`div`,{className:`v6-raid-top`,children:[$.jsx(`button`,{type:`button`,className:`v4-secondary v6-hq`,onClick:o,children:`‹ HQ`}),$.jsxs(`span`,{className:`v6-label`,children:[s.info.champion?`Champion raid`:s.replay?`Replay raid`:`Raid ${s.raidNo}`,` · Dungeon `,s.dungeon]}),$.jsxs(`span`,{className:`v6-raid-wallet`,children:[$.jsx(Ae,{name:`gold`}),U(e.gold),` `,$.jsx(Ae,{name:`soul`}),U(e.souls)]})]}),$.jsx(Hc,{r:s}),$.jsx(Ls,{raid:s}),$.jsx(Rs,{raid:s}),$.jsx(Uc,{r:s,gates:ce}),$.jsxs(`div`,{className:`v5-board-wrap`,children:[$.jsxs(`p`,{className:`v5-here`,children:[$.jsx(`b`,{children:`Here`}),` `,pe?pe.kind===`trap`?Tu(pe.trap??`spikes`).name:wu(pe.kind).name:`—`,$.jsxs(`span`,{children:[$.jsx(`b`,{children:`Ahead`}),` `,le===null?`The Dungeon Heart`:`${z.board.bosses[[`mini`,`mid`,`final`][s.gatesDone]]} in ${Math.max(0,le-s.turn)} turn${le-s.turn===1?``:`s`}`]})]}),$.jsx(Zs,{company:e,d:c,token:{at:d,look:(s.heroes.find(e=>e.hp>0)??s.heroes[0]).look,classId:(s.heroes.find(e=>e.hp>0)??s.heroes[0]).classId,count:__(s).length,hopping:p.kind===`hop`},reach:de,forkOptions:fe,onChoose:ae,monsterHp:s.monsterHp,gatesDone:s.gatesDone,spotlight:E&&s.stage===`build`&&D<3?Kc(s.build?.[x]):null,promoted:te,onTile:E&&(s.stage===`roll`||s.stage===`fork`)?b:void 0,onBossRoom:E&&(s.stage===`roll`||s.stage===`fork`)?e=>b({gate:e}):void 0}),p.kind===`dice`&&$.jsxs(`div`,{className:`v5-dice-stage`,"aria-live":`polite`,children:[$.jsx(Vc,{value:p.value,rolling:!0,big:!0}),$.jsx(`b`,{className:`v5-dice-result`,children:p.value},p.value)]}),fe.length>0&&$.jsxs(`div`,{className:`v5-fork-bar`,role:`group`,"aria-label":`Choose a corridor`,children:[$.jsx(`small`,{children:`The corridor forks — herd them:`}),fe.map(e=>{let t=u.chords.some(t=>t.nodes[0]===e),n=s.fork?gp(u,s.fork.at,s.fork.steps,e):null,r=n?.path[n.path.length-1]??e,i=c.tiles[r],a=i.kind===`trap`?Tu(i.trap??`spikes`).name:wu(i.kind).name;return $.jsxs(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>ae(e),children:[t?`Shortcut`:`Outer corridor`,` `,$.jsx(`small`,{children:n?.stop?`→ ${a}, then another fork`:`lands on ${a}`})]},e)})]})]}),$.jsx(`p`,{className:`v6-ticker ${h?`fresh`:``} v6-ticker-${h?.kind??s.log.at(-1)?.kind??`start`}`,role:`status`,"aria-live":`polite`,children:s.log.at(-1)?.text??s.info.intro},h?.key??`idle`),$.jsx(Fs,{company:e,act:t}),$.jsx(Ws,{id:`forks`,company:e,act:t,when:As(e,`forks`)}),$.jsx(Ws,{id:`cards`,company:e,act:t,when:As(e,`cards`)}),$.jsxs(`div`,{className:`v5-autopilot`,role:`group`,"aria-label":`Autopilot`,children:[$.jsxs(`small`,{children:[`Autopilot `,$.jsx(Hs,{topic:`autopilot`})]}),Ic.map(e=>$.jsx(`button`,{type:`button`,"aria-pressed":i===e.id,onClick:()=>a(e.id),children:e.label},e.id)),$.jsx(`p`,{children:Ic.find(e=>e.id===i).hint})]}),$.jsxs(`div`,{className:`v5-raid-controls`,children:[$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>{window.confirm(`Leave this raid? It counts as a loss; the party leaves with its loot (minus one item each), but nothing is stolen.`)&&t(p1)},children:`Leave`}),$.jsxs(`button`,{type:`button`,className:`v5-roll ${p.kind===`dice`?`rolling`:``}`,disabled:!E||s.stage!==`roll`,onClick:ie,"aria-label":`Roll the die`,children:[$.jsx(Vc,{value:p.kind===`dice`?p.value:s.log.at(-1)?.roll??1,rolling:!1}),$.jsx(`span`,{children:ue?`Boss!`:`Roll dice`})]}),$.jsx(`div`,{className:`v4-speed`,role:`group`,"aria-label":`Speed`,children:[1,2,4].map(e=>$.jsxs(`button`,{type:`button`,"aria-pressed":n===e,onClick:()=>r(e),children:[e,`×`]},e))})]}),_&&s.turn===0&&$.jsx(Wc,{r:s,auto:oe!==null,onGo:()=>{v(!1),Vr(`card`)}}),E&&s.stage===`battle`&&s.battle&&$.jsxs(`div`,{className:`v5-overlay v5-battle-overlay`,children:[$.jsxs(`header`,{className:`v5-battle-head`,children:[$.jsx(`b`,{children:s.context?.kind===`boss`?z.board.bosses[s.context.gate]:wu(`minion_room`).name}),$.jsx(`span`,{children:s.info.name})]}),$.jsx(Da,{battle:s.battle,speed:n,onDone:se,theme:Bn(c.theme,Ed(e)),bossGate:s.context?.kind===`boss`?s.context.gate:void 0,evolved:new Set(Object.entries(s.skills).filter(([,e])=>e>=5).map(([e])=>e))}),$.jsxs(`div`,{className:`v4-battle-controls`,children:[$.jsx(`div`,{className:`v4-speed`,role:`group`,"aria-label":`Battle speed`,children:[1,2,4].map(e=>$.jsxs(`button`,{type:`button`,"aria-pressed":n===e,onClick:()=>r(e),children:[e,`×`]},e))}),$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:se,children:`Skip ›`})]})]}),$.jsx(Dc,{company:e,act:t,n:s.dungeon,target:y,onClose:()=>b(null)}),E&&s.stage===`pick`&&D<3&&$.jsx(Gc,{r:s,act:t}),E&&s.stage===`build`&&D<3&&$.jsx(Xc,{company:e,r:s,pick:x,onPick:ee,onTake:C}),E&&s.stage===`memo`&&D<3&&$.jsx(Qc,{r:s,act:t})]})}function Vc({value:e,rolling:t,big:n=!1}){let r={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};return $.jsx(`span`,{className:`v5-die ${n?`big`:``} ${t?`tumble`:``}`,"aria-hidden":`true`,children:Array.from({length:9},(t,n)=>$.jsx(`i`,{className:r[e]?.includes(n)?`on`:``},n))})}function Hc({r:e}){let[t,n]=l.useState(!1);return $.jsxs(`section`,{className:`v5-party v6-party`,"aria-label":`Raiding party`,children:[$.jsxs(`button`,{type:`button`,className:`v5-party-name v6-party-open`,onClick:()=>n(!0),children:[$.jsx(`b`,{children:e.info.name}),$.jsx(`small`,{children:`Party file ›`})]}),$.jsxs(Wa,{open:t,onClose:()=>n(!1),title:e.info.name,children:[$.jsxs(`p`,{children:[$.jsx(`b`,{children:`Purpose of visit:`}),` `,e.info.goal]}),e.heroes.map(t=>$.jsxs(`div`,{className:`v6-hero-row ${t.hp<=0?`down`:``}`,children:[$.jsx(`span`,{className:`v5-portrait`,children:$.jsx(qn,{raid:e,hero:t})}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:t.name}),$.jsxs(`small`,{children:[`Lv `,t.level,` `,N.adventurers.classes.find(e=>e.id===t.classId)?.name??t.classId,` · `,t.hp<=0?`down (soul collected)`:`${Math.round(t.hp)}/${t.maxHp} HP`]}),$.jsxs(`small`,{children:[`Carrying `,t.gear.length,` item`,t.gear.length===1?``:`s`,t.pending.length?` · arriving with ${t.pending.join(`, `)}`:``]})]})]},t.id)),$.jsxs(`p`,{className:`v4-muted`,children:[`Loot sack: `,U(e.sack),` gold. Win and you take it back with 50% interest. Every hero you down drops everything they carry.`]})]}),$.jsx(`div`,{className:`v5-party-heroes`,children:e.heroes.map(t=>$.jsxs(`div`,{className:`v5-hero-chip ${t.hp<=0?`down`:``}`,children:[$.jsxs(`div`,{className:`v5-hero-portrait`,children:[$.jsx(qn,{raid:e,hero:t}),t.hp<=0&&$.jsx(`span`,{className:`v5-soul small`,"aria-label":`Soul collected`,children:$.jsx(Ae,{name:`soul`})})]}),$.jsx(`span`,{className:`v5-hero-name`,children:t.name}),$.jsx(`div`,{className:`v4-hpbar`,children:$.jsx(`i`,{style:{width:`${Math.max(0,Math.min(100,t.hp/t.maxHp*100))}%`}})}),$.jsx(`span`,{className:`v5-hero-status`,children:t.pending.map(e=>$.jsx(An,{status:e},e))})]},t.id))}),$.jsxs(`div`,{className:`v5-party-meta`,children:[$.jsxs(`span`,{title:`Loot sack`,children:[$.jsx(Zn,{state:Ve(e.sack,e.pot)}),` `,U(e.sack)]}),$.jsxs(`span`,{title:`Laps`,children:[`Lap `,e.laps+1]}),Object.entries(e.skills).map(([e,t])=>$.jsxs(`span`,{className:`v5-skill-chip`,title:Cu(e).name,children:[$.jsx($t,{skill:e}),` `,t]},e))]})]})}function Uc({r:e,gates:t}){let n=t[2],r=Math.min(100,e.turn/n*100);return $.jsxs(`div`,{className:`v5-alarm`,"aria-label":`Boss alarm: turn ${e.turn} of ${n}`,children:[$.jsx(Dn,{id:`alarm`,className:`v5-alarm-bell`}),$.jsxs(`div`,{className:`v5-alarm-track`,children:[$.jsx(`i`,{style:{width:`${r}%`}}),[`mini`,`mid`,`final`].map((r,i)=>$.jsx(`span`,{className:`v5-alarm-gate ${e.gatesDone>i?`done`:``}`,style:{left:`${t[i]/n*100}%`},title:`${Fc[r]} at turn ${t[i]}`,children:$.jsx(Dn,{id:r})},r))]}),$.jsxs(`small`,{children:[e.turn,`/`,n]})]})}function Wc({r:e,onGo:t,auto:n=!1}){let r=e.info.champion?`Extreme`:e.heroes.length>=4?`High`:e.heroes.length>=2?`Moderate`:`Unusual`;return $.jsxs(`div`,{className:`v5-overlay v5-intro`,role:`dialog`,"aria-label":`Incident report: a raiding party arrives`,children:[$.jsxs(Va,{kind:`report`,title:`Incident Report`,stamp:$.jsx(Ha,{text:e.info.champion?`Priority`:`Filed`,tone:e.info.champion?`void`:`pending`}),meta:[[`Case`,`DA-${e.dungeon}-${e.raidNo}`],[`Filed by`,`Front Desk`],[`Party`,e.info.name],[`Threat`,r]],children:[$.jsxs(`p`,{children:[$.jsx(`b`,{children:`Purpose of visit:`}),` `,e.info.goal]}),$.jsx(`div`,{className:`v5-intro-heroes`,children:e.heroes.map((t,n)=>$.jsxs(`figure`,{style:{animationDelay:`${n*120}ms`},children:[$.jsx(qn,{raid:e,hero:t,pose:`action`}),$.jsxs(`figcaption`,{children:[$.jsx(`b`,{children:t.name}),$.jsxs(`small`,{children:[`Lv `,t.level,` `,N.adventurers.classes.find(e=>e.id===t.classId)?.name??t.classId]}),$.jsx(`q`,{children:t.line})]})]},t.id))}),$.jsxs(`blockquote`,{children:[`“`,e.info.intro,`”`]})]}),n&&$.jsx(`p`,{className:`v5-autonext`,children:`Auto-continue opens the doors in a moment.`}),$.jsx(`button`,{type:`button`,className:`v4-primary v4-big`,onClick:t,children:`Open the doors`})]})}function Gc({r:e,act:t}){return $.jsx(`div`,{className:`v5-overlay v5-sheet-overlay`,children:$.jsxs(`div`,{className:`v5-sheet`,children:[$.jsx(`h3`,{children:`Card shrine — teach your monsters a trick`}),$.jsx(`div`,{className:`v4-cards`,children:(e.offer??[]).flatMap((n,r)=>{if(i1(n)){let i=a1(n),a=e.skills[i]??0,o=Cu(i),s=a+1>=5;return[$.jsxs(`button`,{type:`button`,className:`v4-card v5-skill-card ${s?`evolve`:``}`,style:{animationDelay:`${r*90}ms`},onClick:()=>t(e=>o1(e,n),`card`),children:[$.jsx($t,{skill:i,className:`v5-card-art`}),$.jsx(`span`,{className:`v4-card-rarity`,children:a?s?`Evolve!`:`Lv ${a} → ${a+1}`:`New skill`}),$.jsx(`strong`,{children:s?o.evolvedName:o.name}),$.jsx(`small`,{children:s?o.evolvedFlavor:o.flavor})]},n)]}let i=N.cards.find(e=>e.id===n);return i?[$.jsxs(`button`,{type:`button`,className:`v4-card rarity-card-${i.rarity}`,style:{animationDelay:`${r*90}ms`},onClick:()=>t(e=>o1(e,n),`card`),children:[$.jsx(`span`,{className:`v4-card-rarity`,children:i.rarity}),$.jsx(`strong`,{children:i.name}),$.jsx(`span`,{className:`v4-card-effect`,children:Nc(i.effect)}),$.jsx(`small`,{children:i.flavor})]},n)]:[]})})]})})}var Kc=e=>e&&e.kind!==`fortify`?e.tile:null;function qc(e,t,n){let r=new Map([[t,0]]),i=[t];for(;i.length;){let t=i.shift();if(t===n)return r.get(t);for(let n of e[t]??[])r.has(n)||(r.set(n,r.get(t)+1),i.push(n))}return null}function Jc(e,t,n){let r=qc(e,t,n),i=qc(e,n,t);return r===0?`right where the party stands`:r!==null&&(i===null||r<=i)?`${r} tile${r===1?``:`s`} ahead of the party`:i===null?`on the floor plan`:`${i} tile${i===1?``:`s`} behind the party`}function Yc(e,t,n,r){let i=H(e,t);if(n.kind===`fortify`)return{title:`Fortify the ${Fc[n.gate]} room`,where:`Boss room`,detail:`Everyone stationed there fights with +25% stats for the rest of this raid.`};let a=Jc(xp(i).links,r,n.tile);if(n.kind===`add_trap`){let e=Tu(n.trap);return{title:`New trap: ${e.name}`,where:`Empty corridor, ${a}`,detail:`${e.description} Heroes who land on it get hurt, and it earns bones every time it fires.`}}let o=i.tiles[n.tile];if(o?.kind===`trap`)return{title:`Upgrade ${Tu(o.trap??`spikes`).name}: Lv ${o.level} → ${o.level+1}`,where:`Your trap, ${a}`,detail:`Hits harder every time a hero lands on it, and raises supervisor income.`};let s=o&&`level`in o?o.level:1,c=mt(s+1)>mt(s);return{title:`Expand minion room: Lv ${s} → ${s+1}`,where:`Minion room, ${a}`,detail:c?`Unlocks another staff desk in this room: post one more monster here.`:`Raises supervisor income. At Lv 15 the room gets a second staff desk.`}}function Xc({company:e,r:t,pick:n,onPick:r,onTake:i}){let a=t.build??[],o=H(e,t.dungeon).tiles;return $.jsxs(`div`,{className:`v61-build`,role:`dialog`,"aria-label":`Build site: one free job`,children:[$.jsxs(`header`,{children:[$.jsx(Dn,{id:`build`}),$.jsxs(`div`,{children:[$.jsx(`span`,{className:`v6-label`,children:`Build site`}),$.jsx(`b`,{children:`The contractors offer one free job`}),$.jsx(`small`,{children:`Tap an option to see it on the floor plan, then sign off.`})]})]}),$.jsx(`div`,{className:`v61-build-options`,role:`radiogroup`,children:a.map((i,a)=>{let s=Yc(e,t.dungeon,i,t.pos);return $.jsxs(`button`,{type:`button`,role:`radio`,"aria-checked":n===a,className:`v61-build-option ${n===a?`on`:``}`,onClick:()=>r(a),children:[i.kind===`add_trap`?$.jsx(kn,{trap:i.trap}):i.kind===`fortify`?$.jsx(Dn,{id:i.gate}):$.jsx(Dn,{id:o[i.tile]?.kind??`build`}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:s.title}),$.jsx(`small`,{className:`v61-where`,children:s.where}),$.jsx(`small`,{children:s.detail})]})]},a)})}),$.jsx(`button`,{type:`button`,className:`v4-primary v61-signoff`,disabled:!a[n],onClick:()=>i(n),children:`Sign off on this job`})]})}var Zc={gold_gain:`Gain gold`,gold_loss:`Lose gold`,party_heal:`Heroes heal`,party_damage:`Heroes take damage`,party_buff:`Heroes get stronger`,monster_heal:`Monsters heal`,trap_upgrade:`Traps level up`,card_draw:`Draw a card`,soul_gain:`Gain souls`,nothing:`Nothing happens`};function Qc({r:e,act:t}){let n=z.memos.find(t=>t.id===e.memo)??z.memos[0];return $.jsx(`div`,{className:`v5-overlay v5-sheet-overlay`,children:$.jsxs(`div`,{className:`v5-sheet v5-memo`,children:[$.jsx(jr,{roles:[`mailroom`,`courier`],staffKey:`memo:${e.turn}`,fallbackLine:`Memo for management. Sign here, please.`,className:`compact`}),$.jsx(`h3`,{children:n.title}),$.jsx(`p`,{children:n.text}),$.jsx(`div`,{className:`v5-options`,children:n.choices.map((e,n)=>$.jsxs(`button`,{type:`button`,className:`v5-option`,onClick:()=>t(e=>l1(e,n),`card`),children:[$.jsx(`b`,{children:e.label}),$.jsxs(`small`,{children:[Zc[e.effect],e.effect!==`nothing`&&e.effect!==`card_draw`?` (${e.value})`:``]})]},n))})]})})}var $c=(e,t,n=`${t}s`)=>e===1?t:n,Dl=e=>N.adventurers.classes.find(t=>t.id===e)?.name??`adventurer`;function Ol(e){switch(e.kind){case`down`:return`Down ${e.target} ${$c(e.target,`hero`,`heroes`)}`;case`down_class`:return`Down ${e.target} ${Dl(e.classId)} ${$c(e.target,`hero`,`heroes`)}`;case`win`:return`Win ${e.target} ${$c(e.target,`raid`)}`;case`upgrade`:return`Upgrade or build ${e.target} rooms or traps`;case`hire`:return`Hire ${e.target} ${$c(e.target,`monster`)}`;case`merge`:return`Merge ${e.target} ${$c(e.target,`item`)} at the Forge`;case`chest`:return`Buy and open a chest in the Treasury`;case`collect`:return`Collect supervisor income`;case`traps`:return`Herd parties through ${e.target} of your traps`}}var kl=(e,t)=>e.daily?.date===t?e.daily:x0(e,t).daily;function Al(e,t,n){let r=e.daily?.date;l.useEffect(()=>{r!==n&&t(e=>x0(e,n))},[r,n,t])}function jl({company:e,act:t,today:n}){let r=n??h0(new Date);Al(e,t,r);let i=kl(e,r),a={...e,daily:i},o=i.claimed.filter(Boolean).length,s=i.streak%d0.streakDays;return $.jsxs(`div`,{className:`v7-clipboard`,"data-date":r,children:[$.jsx(`ul`,{className:`v7-objectives`,children:i.objectives.map((e,n)=>{let o=S0(a,e),s=!i.claimed[n]&&C0(a,e),c=i.claimed[n]?`claimed`:s?`ready`:`open`;return $.jsxs(`li`,{className:`v7-objective`,"data-state":c,"data-kind":e.kind,children:[$.jsx(`b`,{children:Ol(e)}),zi(e)&&$.jsx(`em`,{className:`v7-dim`,children:zi(e)}),$.jsx(`div`,{className:`v7-bar ${o>=e.target?`done`:``}`,role:`progressbar`,"aria-valuemin":0,"aria-valuemax":e.target,"aria-valuenow":o,children:$.jsx(`i`,{style:{width:`${100*o/e.target}%`}})}),$.jsxs(`small`,{children:[o,`/`,e.target,` · reward `,d0.perObjective,` gems`]}),i.claimed[n]?$.jsx(`span`,{className:`v7-badge quiet`,children:`Filed`}):$.jsx(`button`,{type:`button`,className:`v7-btn`,disabled:!s,onClick:()=>t(e=>T0(x0(e,r),n),`coin`),children:`Claim`})]},e.id)})}),$.jsxs(`div`,{className:`v7-briefing-foot`,children:[$.jsxs(`span`,{children:[o,`/`,i.objectives.length,` filed today · all three: a free Supply Crate`]}),$.jsxs(`span`,{children:[`Streak: `,i.streak,` `,$c(i.streak,`day`),` · every `,d0.streakDays,`th day in a row pays +`,d0.streakGems,` gems`]}),$.jsx(`span`,{className:`v7-streak`,"aria-label":`${s} of ${d0.streakDays} days toward the streak bonus`,children:Array.from({length:d0.streakDays},(e,t)=>$.jsx(`i`,{"data-on":t<s||s===0&&i.streak>0},t))}),$.jsx(`span`,{className:`v7-dim`,children:`A new briefing arrives every day at midnight, local time.`})]})]})}function Ml({company:e,act:t,today:n}){let r=n??h0(new Date);Al(e,t,r);let[i,a]=l.useState(!1),o=kl(e,r),s=w0({...e,daily:o}),c=o.claimed.filter(Boolean).length;return $.jsxs($.Fragment,{children:[$.jsxs(`button`,{type:`button`,className:`v7-entry v7-clipboard`,"aria-haspopup":`dialog`,onClick:()=>a(!0),"data-ready":s,children:[$.jsxs(`b`,{children:[`Today’s Briefing · `,c,`/`,o.objectives.length]}),$.jsx(`small`,{children:o.objectives.map(Ol).join(` · `)}),s>0?$.jsxs(`span`,{className:`v7-badge`,children:[s,` to claim`]}):$.jsxs(`span`,{className:`v7-badge quiet`,children:[`Streak `,o.streak]})]}),$.jsx(Wa,{open:i,onClose:()=>a(!1),title:`Daily Shift Briefing`,children:$.jsx(jl,{company:e,act:t,today:r})})]})}function Nl({company:e,act:t,n}){let[r,i]=l.useState(!1),a=H(e,n),o=pm(a,e),s=fm(a,e);if(!o&&!s)return null;let c=e.raid?.dungeon===n,u=gt(n),d=e=>{t(e,`tap`),i(!1)};return $.jsxs($.Fragment,{children:[$.jsxs(`button`,{type:`button`,className:`v61-temps-chip`,onClick:()=>i(!0),children:[$.jsx(`span`,{className:`v6-label`,children:`Temp Agency`}),$.jsx(`b`,{children:s?`${s} temp${s===1?``:`s`} on duty`:`${o} empty desk${o===1?``:`s`}`})]}),$.jsxs(Wa,{open:r,onClose:()=>i(!1),title:`Temp Agency`,children:[$.jsxs(`p`,{className:`v4-muted`,children:[`Temps fill empty desks so a dungeon can run short-staffed. They fight at `,Math.round(ht.strength*100),`% of a real hire, never level up or wear gear, and each draws `,$.jsx(Ae,{name:`gold`}),U(u),` from every raid's winnings. Post a real monster and the temp at that desk goes home on their own.`]}),$.jsx(`p`,{className:`v4-muted small`,children:`Tip: temps in boss rooms matter most. Filling every minion room adds fights more than wins.`}),c&&$.jsx(`p`,{className:`v61-note`,children:`This dungeon is being raided. Staffing changes wait until the raid ends.`}),$.jsxs(`div`,{className:`v61-temps-actions`,children:[o>0&&$.jsx(`button`,{type:`button`,className:`v4-primary`,disabled:c,onClick:()=>d(e=>mm(e,n,!0)),children:`Temps for boss rooms`}),o>0&&$.jsxs(`button`,{type:`button`,className:`v4-secondary`,disabled:c,onClick:()=>d(e=>mm(e,n)),children:[`Fill every desk (`,o,`)`]}),s>0&&$.jsx(`button`,{type:`button`,className:`v4-secondary`,disabled:c,onClick:()=>d(e=>hm(e,n)),children:`Send temps home`})]})]})]})}var Pl=(e,t)=>`D${t} · ${st(t,Su(H(e,t).theme).name)}`;function Fl({id:e,pose:t=`idle`,small:n=!1,locked:r=!1}){let i=Lt(e);return $.jsx(`span`,{className:`v7-portrait ${n?`small`:``}`,"data-theme":e,"data-locked":r?`true`:void 0,"data-art":i?`true`:void 0,"aria-hidden":`true`,children:i?$.jsx(`img`,{src:i,alt:``,draggable:!1,style:{width:`100%`,height:`100%`,objectFit:`contain`}}):$.jsx(Wt,{theme:e,pose:t})})}var Il=e=>`${vh[e].auraText} · ${$r(e)}`;function Ll({company:e,act:t}){let n=rg(e).length;return $.jsxs(`section`,{className:`v7-directors`,"aria-label":`Directors`,children:[$.jsxs(`h2`,{className:`v4-section-title`,children:[`Board of Directors `,$.jsxs(`small`,{children:[n,` / `,E.length,` seated on the board`]})]}),$.jsx(`p`,{className:`v7-intro`,children:`Each dungeon theme’s Lord joins the board the first time you clear a dungeon of that theme. Seat a Director in a dungeon’s Director’s Chair: their aura covers every battle there, and they fight in person at the Dungeon Heart, using their ability every 3rd action. Clearing a later dungeon of the same theme adds tenure (+10% stats).`}),E.map(n=>{let r=ig(e,n);return r?$.jsx(zl,{company:e,act:t,dir:r},n):$.jsx(Rl,{id:n},n)})]})}function Rl({id:e}){return $.jsxs(`article`,{className:`v7-dir-card`,"data-locked":`true`,"data-director":e,children:[$.jsxs(`div`,{className:`v7-dir-head`,children:[$.jsx(Fl,{id:e,locked:!0}),$.jsxs(`div`,{children:[$.jsx(`h3`,{children:`Vacant seat`}),$.jsxs(`small`,{children:[`Clear a `,Su(e).name,` dungeon to recruit `,Th(e),`.`]})]})]}),$.jsxs(`p`,{className:`v7-perk`,children:[$.jsx(`b`,{children:`Aura`}),` `,vh[e].auraText]})]})}function zl({company:e,act:t,dir:n}){let[r,i]=l.useState(!1),a=vh[n.id],o=og(e,n),s=ng(e.rank),c=tg(n.level),u=ag(e,n.id),d=n.level>=s?`At the level cap (${s})`:e.souls<c?`Need ${U(c-e.souls)} more souls`:null;return $.jsxs(`article`,{className:`v7-dir-card`,"data-director":n.id,children:[$.jsxs(`div`,{className:`v7-dir-head`,children:[$.jsx(Fl,{id:n.id}),$.jsxs(`div`,{children:[$.jsx(`h3`,{children:Th(n.id)}),$.jsx(`small`,{children:Oi(n.id)??`Lord of ${Su(n.id).name}`}),$.jsxs(`div`,{className:`v7-dir-tags`,children:[$.jsxs(`span`,{className:`v7-tag`,children:[`Lv `,n.level,` / `,s]}),$.jsxs(`span`,{className:`v7-tag`,children:[`Tenure `,n.tenure,n.tenure?` (+${n.tenure*10}%)`:``]}),$.jsx(`span`,{className:`v7-tag ${u?`hot`:``}`,children:u?`Sits in D${u}`:`Unseated`})]})]})]}),$.jsx(`dl`,{className:`v7-stats`,children:[`hp`,`atk`,`def`,`spd`].map(e=>$.jsxs(`div`,{children:[$.jsx(`dt`,{children:e.toUpperCase()}),$.jsx(`dd`,{children:U(Math.round(o[e]))})]},e))}),ki(n.id)&&$.jsx(`p`,{className:`v7-intro`,children:ki(n.id)}),$.jsxs(`p`,{className:`v7-perk`,children:[$.jsx(`b`,{children:Di(n.id)||`Aura`}),` `,a.auraText,` (every battle in their dungeon)`]}),$.jsxs(`p`,{className:`v7-perk`,children:[$.jsx(`b`,{children:$r(n.id)}),` `,a.abilityText,` (every 3rd action, in the Dungeon Heart)`,Qr(n.id).abilityFlavor?$.jsxs($.Fragment,{children:[$.jsx(`br`,{}),$.jsx(`em`,{children:Qr(n.id).abilityFlavor})]}):null]}),$.jsxs(`div`,{className:`v7-row`,children:[$.jsxs(`button`,{type:`button`,className:`v7d-btn primary`,disabled:!!d,onClick:()=>t(e=>fg(e,n.id),`level`),children:[`Level up`,$.jsx(`small`,{children:d??`${U(c)} souls`})]}),$.jsxs(`button`,{type:`button`,className:`v7d-btn`,"aria-expanded":r,onClick:()=>i(e=>!e),children:[u?`Reassign`:`Assign`,$.jsx(`small`,{children:`Director’s Chair`})]})]}),r&&$.jsx(Bl,{company:e,act:t,id:n.id,onDone:()=>i(!1)})]})}function Bl({company:e,act:t,id:n,onDone:r}){let i=ag(e,n);return $.jsxs(`div`,{className:`v7-picker`,role:`list`,"aria-label":`Seat ${Th(n)}`,children:[e.dungeons.map(a=>{let o=a.director&&a.director!==n?Th(a.director):null;return $.jsx(`button`,{type:`button`,role:`listitem`,className:`v7-pick`,"aria-pressed":i===a.n,onClick:()=>{t(e=>mg(e,a.n,n),`tap`),r?.()},children:$.jsxs(`span`,{children:[$.jsx(`b`,{children:Pl(e,a.n)}),$.jsx(`small`,{children:i===a.n?`Sits here now`:o?`Replaces ${o}`:`Empty chair`})]})},a.n)}),i!==null&&$.jsx(`button`,{type:`button`,className:`v7-pick`,onClick:()=>{t(e=>mg(e,i,null),`tap`),r?.()},children:$.jsxs(`span`,{children:[$.jsx(`b`,{children:`Unseat`}),$.jsx(`small`,{children:`Leave every chair`})]})})]})}function Vl({company:e,act:t,n}){let[r,i]=l.useState(!1),a=H(e,n),o=a.director?ig(e,a.director):void 0,s=rg(e);return s.length?$.jsxs(`div`,{className:`v7-directors`,children:[$.jsxs(`div`,{className:`v7-chair`,"data-empty":o?void 0:`true`,"aria-label":`Director’s Chair`,children:[o&&$.jsx(Fl,{id:o.id,small:!0}),$.jsxs(`span`,{className:`v7-chair-copy`,children:[$.jsx(`small`,{children:`Director’s Chair`}),$.jsx(`b`,{children:o?Th(o.id):`Empty`}),$.jsx(`small`,{children:o?`Lv ${o.level} · ${Il(o.id)}`:`Seat a Director: aura on every battle here, and a boss at the Heart.`})]}),$.jsx(`button`,{type:`button`,className:`v7d-btn`,"aria-expanded":r,onClick:()=>i(e=>!e),children:o?`Change`:`Seat`})]}),r&&$.jsxs(`div`,{className:`v7-picker`,role:`list`,"aria-label":`Choose a Director`,children:[s.map(r=>{let a=ag(e,r.id);return $.jsxs(`button`,{type:`button`,role:`listitem`,className:`v7-pick`,"aria-pressed":a===n,onClick:()=>{t(e=>mg(e,n,r.id),`tap`),i(!1)},children:[$.jsx(Fl,{id:r.id,small:!0}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:Th(r.id)}),$.jsxs(`small`,{children:[`Lv `,r.level,` · `,Il(r.id),a&&a!==n?` · leaves D${a}`:``]})]})]},r.id)}),o&&$.jsx(`button`,{type:`button`,className:`v7-pick`,onClick:()=>{t(e=>mg(e,n,null),`tap`),i(!1)},children:$.jsxs(`span`,{children:[$.jsx(`b`,{children:`Empty the chair`}),$.jsxs(`small`,{children:[Th(o.id),` goes back to the boardroom`]})]})})]})]}):$.jsx(`div`,{className:`v7-chair`,"data-empty":`true`,"aria-label":`Director’s Chair`,children:$.jsxs(`span`,{className:`v7-chair-copy`,children:[$.jsx(`small`,{children:`Director’s Chair`}),$.jsx(`b`,{children:`Empty`}),$.jsx(`small`,{children:`Clear a dungeon to recruit its Lord as a Director.`})]})})}function Hl(e=5e3){let[t,n]=l.useState(()=>Date.now());return l.useEffect(()=>{let t=window.setInterval(()=>n(Date.now()),e);return()=>window.clearInterval(t)},[e]),t}var Ul=(e,t)=>{let n=H(e,t);return st(n.n,Su(n.theme).name)};function Wl({company:e,act:t,focus:n,onFocus:r}){let i=e.dungeons.filter(e=>!e.cleared).at(-1)??e.dungeons.at(-1),[a,o]=l.useState(n??i.n);l.useEffect(()=>{n&&o(n)},[n]);let s=H(e,e.dungeons.some(e=>e.n===a)?a:i.n),[c,u]=l.useState(null),[d,f]=l.useState(!1),[p,m]=l.useState(!1),h=Hl(),g=it(s.n),_=s.cleared?g:Math.min(g,s.raidsWon+1),v=l.useMemo(()=>s.cleared?null:hd(`${e.seed}:d${s.n}`,s.n,_,g).info,[e.seed,s.n,s.cleared,_,g]),y=wp(s).length,b=Cm(e,s,h),x=e.dungeons.findIndex(e=>e.n===s.n),ee=t=>{let n=e.dungeons[x+t];n&&(Vr(`tap`),o(n.n),r?.(n.n))};return $.jsxs(`div`,{className:`v6-home`,children:[$.jsx(qs,{company:e,act:t}),ef(e)&&$.jsx(Is,{company:e,act:t}),$.jsx(Ws,{id:`managers`,company:e,act:t,when:As(e,`managers`)}),$.jsx(Ks,{screen:`home`,company:e,act:t}),$.jsxs(`header`,{className:`v6-home-head`,children:[$.jsxs(`div`,{children:[$.jsxs(`span`,{className:`v6-label`,children:[`Dungeon `,s.n,` · `,s.cleared?`Cleared · ${s.raidsWon} raids repelled`:`Raid ${_} of ${g}`]}),$.jsx(`h1`,{children:Ul(e,s.n)})]}),$.jsxs(`div`,{className:`v6-home-nav`,children:[$.jsx(`button`,{type:`button`,className:`v4-secondary`,"aria-label":`Previous dungeon`,disabled:x<=0,onClick:()=>ee(-1),children:`‹`}),$.jsx(`button`,{type:`button`,className:`v4-secondary`,"aria-label":`Next dungeon`,disabled:x>=e.dungeons.length-1,onClick:()=>ee(1),children:`›`}),$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>f(!0),children:`All`})]})]}),$.jsxs(`div`,{className:`v6-home-chips`,children:[v&&$.jsxs(`div`,{className:`v6-chip`,children:[$.jsx(`span`,{className:`v6-label`,children:`Next party`}),v.name]}),$.jsxs(`button`,{type:`button`,className:`v6-chip`,onClick:()=>m(!0),children:[$.jsx(`span`,{className:`v6-label`,children:s.manager?`Supervisor Lv ${s.manager.level}`:s.cleared?`Hire a supervisor`:`Supervisor`}),s.manager?$.jsxs($.Fragment,{children:[`Collect `,$.jsx(Ae,{name:`gold`}),U(b.gold),` `,$.jsx(Ae,{name:`soul`}),U(b.souls),b.items>0?` · ${b.items} gear`:``]}):s.cleared?$.jsxs($.Fragment,{children:[`From `,$.jsx(Ae,{name:`gold`}),U(xt(s.n))]}):`Clear the dungeon to hire`]})]}),$.jsxs(`div`,{className:`v7-home-row`,children:[$.jsx(Ml,{company:e,act:t}),$.jsx(Nl,{company:e,act:t,n:s.n}),(e.directors??[]).length>0&&$.jsx(Vl,{company:e,act:t,n:s.n})]}),$.jsxs(`div`,{className:`v6-home-plan`,children:[$.jsx(Zs,{company:e,d:s,follow:!1,scrollTail:110,onTile:e.raid?.dungeon===s.n?void 0:u,onBossRoom:e.raid?.dungeon===s.n?void 0:e=>u({gate:e})}),$.jsx(`p`,{className:`v6-plan-hint`,children:e.raid?.dungeon===s.n?`Raid on: manage rooms between rolls`:`Tap a room, trap or boss room to staff or upgrade it`}),$.jsxs(`button`,{type:`button`,className:`v6-play`,disabled:!y||!!e.raid,onClick:()=>t(e=>b_(e,s.n),`card`),children:[$.jsx(`b`,{children:e.raid?`Raid in progress`:s.cleared?`Replay raid`:`Open for raids`}),$.jsx(`small`,{children:y?e.raid?`Use Return above`:v?v.name:`Random party at top difficulty`:`Station monsters first — tap a boss room`})]})]}),$.jsx(Dc,{company:e,act:t,n:s.n,target:c,onClose:()=>u(null)}),$.jsxs(Wa,{open:p,onClose:()=>m(!1),title:`${Ul(e,s.n)} · Supervisor`,children:[!s.cleared&&$.jsxs(`p`,{className:`v4-muted`,children:[`Clear this dungeon (`,s.raidsWon,`/`,g,` raids) to hire a supervisor who runs it while you're away: gold, souls and a trickle of gems every hour.`]}),s.cleared&&!s.manager&&$.jsxs($.Fragment,{children:[$.jsxs(`p`,{children:[`Hire `,$.jsx(`b`,{children:Su(s.theme).managerName}),`, `,Su(s.theme).managerTitle,`. “`,Su(s.theme).managerLine,`”`]}),$.jsxs(`button`,{type:`button`,className:`v4-primary`,disabled:e.gold<xt(s.n),onClick:()=>t(e=>bm(e,s.n,Date.now()),`coin`),children:[`Hire · `,$.jsx(Ae,{name:`gold`}),U(xt(s.n))]})]}),s.manager&&$.jsxs($.Fragment,{children:[$.jsxs(`p`,{children:[$.jsx(`b`,{children:Su(s.theme).managerName}),` · Lv `,s.manager.level,` supervisor · income ×`,en(s.manager.level).toFixed(2)]}),$.jsxs(`button`,{type:`button`,className:`v4-primary`,disabled:b.gold<=0&&b.souls<=0&&s.lastClaim<=h,onClick:()=>t(e=>wm(e,s.n,Date.now(),dc),`coin`),children:[`Collect `,$.jsx(Ae,{name:`gold`}),U(b.gold),` `,$.jsx(Ae,{name:`soul`}),U(b.souls),b.items>0?` · ${b.items} gear`:``]}),$.jsxs(`button`,{type:`button`,className:`v4-buy`,disabled:e.gold<Et(s.n,s.manager.level),onClick:()=>t(e=>Sm(wm(e,s.n,Date.now(),dc),s.n),`level`),children:[`Promote to Lv `,s.manager.level+1,` (×`,en(s.manager.level+1).toFixed(2),`) · `,$.jsx(Ae,{name:`gold`}),U(Et(s.n,s.manager.level))]}),$.jsxs(`p`,{className:`v4-muted`,children:[`Every level adds 25% income; every 10th level doubles it. Earnings bank for up to `,e.rank>=4?12:8,` hours.`]})]})]}),$.jsx(Wa,{open:d,onClose:()=>f(!1),title:`Dungeon portfolio`,children:[...e.dungeons].reverse().map(t=>{let n=Cm(e,t,h);return $.jsxs(`button`,{type:`button`,className:`v6-portfolio-row ${t.n===s.n?`on`:``}`,onClick:()=>{o(t.n),r?.(t.n),f(!1)},children:[$.jsxs(`span`,{className:`v5-dungeon-num`,children:[`#`,t.n]}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:Ul(e,t.n)}),$.jsxs(`small`,{children:[t.cleared?`Cleared · ${t.manager?`supervisor Lv ${t.manager.level}`:`no supervisor`}`:`${t.raidsWon}/${it(t.n)} raids`,` · `,wp(t).length,` on staff`]})]}),t.manager&&n.gold>0&&$.jsxs(`small`,{className:`v6-portfolio-income`,children:[$.jsx(Ae,{name:`gold`}),U(n.gold)]})]},t.n)})})]})}var Gl=260,Kl=()=>typeof window<`u`&&!!window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches;function ql(e,t=!1){return e?[...ze]:t?[`closed`]:[`closed`,`ajar`]}var Jl=(e,t=!1,n=0)=>e?n>0?`full`:`empty`:t?`half`:`bursting`;function Yl({won:e,abandoned:t=!1,gold:n,souls:r,items:i,stolen:a}){let o=ql(e,t),[s,c]=l.useState(()=>Kl()?o.length-1:0);l.useEffect(()=>{if(s>=o.length-1)return;let e=window.setTimeout(()=>c(e=>e+1),Gl);return()=>window.clearTimeout(e)},[s,o.length]);let u=o[Math.min(s,o.length-1)],d=s>=o.length-1;return $.jsxs(`div`,{className:`v8-loot`,"data-won":e?`true`:`false`,"aria-hidden":`true`,children:[$.jsxs(`span`,{className:`v8-loot-item`,"data-role":`vault`,children:[$.jsx(Qn,{state:u}),e&&d&&n>0&&$.jsx(Nn,{id:`coin_shower`,play:`loop`}),e&&d&&r>0&&$.jsx(Nn,{id:`soul_gain`,play:`once`})]}),$.jsxs(`span`,{className:`v8-loot-item`,"data-role":`sack`,children:[$.jsx(Zn,{state:Jl(e,t,n)}),e&&i>0&&$.jsx(Nn,{id:`gear_pour`,play:`once`}),!e&&a&&$.jsx(Nn,{id:`thief_dash`,play:`once`})]})]})}var Xl=e=>st(e.n,Su(e.theme).name);function Zl({company:e,act:t,speed:n,onSpeed:r,autopilot:i=`off`,onAutopilot:a=()=>{},showRaid:o=!0,onRaidOpen:s=()=>{}}){let[c,u]=l.useState(void 0);return e.raid&&o?$.jsx(Bc,{company:e,act:t,speed:n,onSpeed:r,autopilot:i,onAutopilot:a,onHQ:()=>s(!1)}):e.lastOutcome?$.jsx(Ou,{company:e,act:t,autopilot:i,onAutopilot:a,openStations:e=>{t(m1),u(e)}}):$.jsx(Wl,{company:e,act:t,focus:c,onFocus:u})}var Ql=0;function $l(e,t,n=Du){return n.has(t)?Ql:(n.add(t),Ql=e?0:Ql+1)}var Du=new Set;function Ou({company:e,act:t,openStations:n,autopilot:r,onAutopilot:i}){let a=e.lastOutcome,o=H(e,a.dungeon),s=a.newDungeon??a.dungeon,c=wp(H(e,s)).length>0,u=$l(a.won,`${a.dungeon}:${a.raidNo??``}:${e.counters.raids}`),d=u>=3,f=Ba(),[p,m]=l.useState(r===`continue`&&c&&!d?4:0);l.useEffect(()=>{if(r!==`continue`||!c||d){m(0);return}if(p<=0||f)return;let e=window.setTimeout(()=>{p===1&&t(e=>e.lastOutcome?b_(m1(e),s):e,`card`),m(p-1)},1e3);return()=>window.clearTimeout(e)},[r,p,c,s,t,d,f]);let h=a.bones??0,g=a.gems??0,_=[...a.won?[{label:`Raid pot, loot sack & hero purses`,value:`+${U(a.gold)} gold`,tone:`gain`}]:a.gold>0?[{label:`Consolation (heroes downed)`,value:`+${U(a.gold)} gold`,tone:`gain`}]:[],...a.stolenGold?[{label:`Theft`,value:`−${U(a.stolenGold)} gold`,tone:`loss`}]:[],...a.stolenItem?[{label:`Treasure stolen`,value:`${a.stolenItem.rarity} item`,tone:`loss`}]:[],...a.souls?[{label:`Souls collected`,value:`+${U(a.souls)}`,tone:`gain`}]:[],...h?[{label:`Bones (board actions)`,value:`+${U(h)}`,tone:`gain`}]:[],...g?[{label:`Gems`,value:`+${g}`,tone:`gain`}]:[],{label:`Staff training (XP)`,value:`+${U(a.xp)}`},...a.items.length?[{label:`Assets acquired`,value:`${a.items.length} item${a.items.length===1?``:`s`}`}]:[],...a.director?[{label:a.director.joined?`Joined the Board of Directors`:`Director tenure`,value:a.director.joined?Th(a.director.id):`${Th(a.director.id)} · tenure ${a.director.tenure}`,tone:`gain`}]:[],...a.temps?[{label:`Temp payroll (${a.temps} temp${a.temps===1?``:`s`})`,value:`−${U(a.salary??0)}`,tone:`loss`}]:[],...a.issued?[{label:`Issued to crew (auto-equip)`,value:`${a.issued} change${a.issued===1?``:`s`}`}]:[]];return $.jsxs(`div`,{className:`v4-screen v5-outcome ${a.won?`won`:`lost`}`,children:[$.jsxs(Va,{kind:`statement`,title:`Quarterly Statement`,meta:[[`Account`,Xl(o)],[`Re`,a.partyName]],stamp:$.jsx(Ha,{text:a.won?`Approved`:a.abandoned?`Void`:`Written off`,tone:a.won?`approved`:`void`}),children:[$.jsx(`p`,{className:`v6-outcome-headline`,children:a.won?`Raid repelled.`:a.abandoned?`Raid abandoned.`:`The heroes got away with it.`}),$.jsxs(`blockquote`,{children:[`“`,a.line,`”`]}),$.jsx(Yl,{won:a.won,abandoned:!!a.abandoned,gold:a.gold,souls:a.souls??0,items:a.items.length,stolen:!!a.stolenGold||!!a.stolenItem}),$.jsx(Ua,{rows:_}),a.director&&(()=>{let e=Ai(a.director.id,a.director.joined?`join`:`tenure`,`${a.dungeon}:${a.raidNo??``}`);return e?$.jsxs(`blockquote`,{className:`v8-director-line`,children:[Th(a.director.id),`: “`,e,`”`]}):null})(),a.items.length>0&&$.jsx(`div`,{className:`v5-loot-pour`,"aria-label":`Gear acquired`,children:a.items.map((e,t)=>$.jsx(`span`,{style:{animationDelay:`${t*110}ms`},children:$.jsx(C$,{defId:e.defId,rarity:e.rarity})},t))}),a.cleared&&$.jsxs(`p`,{className:`v4-unlock`,children:[`Dungeon cleared. `,a.newDungeon?`${Xl(H(e,a.newDungeon))} is now open, and `:``,`you can hire a supervisor to run `,Xl(o),` for passive income.`]})]}),a.won&&a.items.length>0&&$.jsx(jr,{roles:[`appraiser`],staffKey:`appraiser`,line:`${a.items.length} piece${a.items.length===1?``:`s`} of gear logged into the vault.`,className:`compact`}),!a.won&&!a.abandoned&&$.jsx(jr,{roles:[`security`],staffKey:`stations`,fallbackLine:`In my defence, they had a very convincing clipboard.`,className:`compact`}),$.jsx(Fs,{company:e,act:t}),r===`continue`&&d&&$.jsxs(`p`,{className:`v61-note`,children:[`Auto-continue paused: `,u,` raids lost in a row. Thieves take gold and gear on every loss, so strengthen the crew (staff, gear, room upgrades) or replay an easier dungeon before starting the next raid.`]}),p>0&&$.jsxs(`p`,{className:`v5-autonext`,children:[`Auto-continue: next raid in `,p,`… `,$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>i(`path`),children:`Stop`})]}),r===`continue`&&!c&&$.jsx(`p`,{className:`v5-warning`,children:`Auto-continue paused: staff the new dungeon first.`}),$.jsxs(`div`,{className:`v5-outcome-actions`,children:[$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>t(m1,`tap`),children:`Back to the dungeon`}),c?$.jsx(`button`,{type:`button`,className:`v4-primary`,onClick:()=>t(e=>b_(m1(e),s),`card`),children:a.newDungeon?`Next dungeon`:`Next raid`}):$.jsx(`button`,{type:`button`,className:`v4-primary`,onClick:()=>n(s),children:`Staff the new dungeon`})]})]})}var ku={grade_up:`Grade up`,rarity_promotion:`Promoted`,career_renewal:`Renewed`},Au=e=>({uid:e.uid,grade:yi(e.level).index,rarity:co(uo(e)),renewals:Si(e)}),ju=e=>!!Ie[e]&&!!kt(e);function Mu(e){let t=Au(e),n=l.useRef(t),r=l.useRef(0),[i,a]=l.useState(null);return l.useEffect(()=>{let e=function(e,t){return e.uid===t.uid?t.renewals>e.renewals?`career_renewal`:t.rarity>e.rarity?`rarity_promotion`:t.grade>e.grade?`grade_up`:null:null}(n.current,t);n.current=t,e&&(r.current+=1,a({kind:e,key:r.current}))},[t.uid,t.grade,t.rarity,t.renewals]),i}var Nu=[`var(--gold6)`,`var(--hot)`,`var(--crimson)`,`#fff3c4`];function Pu({kind:e,label:t=ku[e],onDone:n}){return ju(e)?$.jsx(`span`,{className:`v7-career-fx`,"data-career-fx":e,"data-art":`true`,"aria-live":`polite`,"aria-label":t,style:{position:`absolute`,left:`50%`,top:0,width:160,transform:`translate(-50%, -40%)`,pointerEvents:`none`,zIndex:8},onAnimationEnd:e=>{e.target!==e.currentTarget&&n?.()},children:$.jsx(Nn,{id:e,play:`once`})}):$.jsxs(`div`,{className:`v61-promo v7-career-fx`,"data-career-fx":e,"aria-live":`polite`,style:{left:`50%`,top:24},onAnimationEnd:e=>{e.target.tagName===`B`&&n?.()},children:[Array.from({length:18},(e,t)=>$.jsx(`i`,{style:{"--a":`${t*20}deg`,"--d":`${40+t%3*18}px`,"--c":Nu[t%4]}},t)),$.jsx(`b`,{children:t})]})}function Fu({monster:e}){let t=Mu(e),[n,r]=l.useState(0);return!t||n===t.key?null:$.jsx(Pu,{kind:t.kind,onDone:()=>r(t.key)},t.key)}function Iu({level:e,compact:t=!1}){let n=yi(e),r=Ii(n.index),i=Bt(n.index);return $.jsxs(`span`,{className:`v7-grade grade-${Math.min(n.index,8)} ${t?`compact`:``}`,"data-grade":n.index,"data-art":i?`true`:void 0,title:r,children:[i?$.jsx(`img`,{src:i,alt:``,"aria-hidden":`true`,draggable:!1,style:{width:`1.8em`,height:`1.8em`}}):$.jsx(`b`,{"aria-hidden":`true`,children:n.index+1}),!t&&$.jsx(`span`,{children:r})]})}function Lu({stars:e}){return e<=0?null:$.jsxs(`span`,{className:`v7-stars`,"data-stars":e,"aria-label":`${e} Career Renewal star${e===1?``:`s`}`,children:[Array.from({length:Math.min(e,5)},(e,t)=>$.jsx(`i`,{},t)),e>5&&$.jsxs(`small`,{children:[`×`,e]})]})}function Ru({company:e,monster:t,act:n,initialMode:r=`idle`}){let[i,a]=l.useState(r),o=yi(t.level),s=Si(t),c=wi(e,t),u=la(t),d=sa(t.type),f=!!e.raid,p=Ci(s),m=yi(o.next);return $.jsxs(`section`,{className:`v7-career`,"data-career-panel":!0,style:{position:`relative`},children:[$.jsx(Fu,{monster:t}),$.jsxs(`header`,{className:`v7-career-head`,children:[$.jsx(Iu,{level:t.level}),$.jsxs(`span`,{className:`v7-career-meta`,children:[$.jsxs(`small`,{children:[`Lv `,t.level,` of `,c,o.next<=c?` · ${Ii(m.index)} at Lv ${o.next}`:``]}),$.jsxs(`small`,{children:[`Grade bonus +`,bi(t.level),`% stats`,s?` · Renewal +${10*s}%`:``]})]}),$.jsx(Lu,{stars:s})]}),u?$.jsxs(`div`,{className:`v7-career-current`,"data-career":u.id,children:[$.jsx(`span`,{className:`v6-label`,children:`Career path`}),$.jsx(`b`,{children:Li(t.type,u.id)}),$.jsx(`small`,{children:oa(u)}),$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>a(i===`respec`?`idle`:`respec`),children:i===`respec`?`Keep this path`:`Change path · 30 gems`})]}):t.level>=10?$.jsxs(`div`,{className:`v7-career-choose`,"data-choose-career":!0,children:[$.jsx(`span`,{className:`v6-label`,children:`Promotion to Associate`}),$.jsx(`h4`,{children:`Choose your career path`}),$.jsxs(`p`,{className:`v4-muted`,children:[`Pick once; it is free now. Changing later costs `,30,` gems.`]}),d.map(e=>$.jsxs(`button`,{type:`button`,className:`v7-path`,"data-path":e.id,onClick:()=>n(n=>ga(n,t.uid,e.id),`level`),children:[$.jsx(`b`,{children:Li(t.type,e.id)}),$.jsx(`small`,{children:oa(e)})]},e.id))]}):$.jsxs(`p`,{className:`v4-muted v7-career-locked`,children:[`Career paths open at Lv `,10,` (Associate): `,10-t.level,` to go. `,2,`% stats for every grade.`]}),u&&i===`respec`&&$.jsx(`div`,{className:`v7-career-choose`,"data-respec":!0,children:d.filter(e=>e.id!==u.id).map(r=>$.jsxs(`button`,{type:`button`,className:`v7-path`,"data-path":r.id,disabled:f||e.gems<30,onClick:()=>{n(e=>_a(e,t.uid,r.id),`level`),a(`idle`)},children:[$.jsx(`b`,{children:Li(t.type,r.id)}),$.jsx(`small`,{children:oa(r)}),$.jsx(`em`,{children:f?`After the raid`:`30 gems`})]},r.id))}),t.level>=c?i===`renew`?$.jsxs(`div`,{className:`v7-renewal-confirm`,role:`alertdialog`,"aria-label":`Career Renewal`,"data-renew-confirm":!0,children:[$.jsx(`h4`,{children:`Career Renewal (optional)`}),$.jsxs(`p`,{children:[`Back to Lv 1, with a permanent Renewal star: +`,10,`% stats and +25 to the level cap.`]}),$.jsxs(`p`,{className:`v7-kept`,children:[$.jsx(`b`,{children:`Kept:`}),` name, look, personality, gear, career path and loadout pin. Stars are kept through Investor Buyouts too.`]}),$.jsxs(`p`,{className:`v7-cost`,children:[`Costs `,U(p),` souls · you have `,U(e.souls)]}),$.jsxs(`div`,{className:`v4-detail-actions`,children:[$.jsx(`button`,{type:`button`,className:`v4-primary`,disabled:f||e.souls<p,onClick:()=>{n(e=>va(e,t.uid),`rankup`),a(`idle`)},children:`Renew contract`}),$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>a(`idle`),children:`Not now`})]})]}):$.jsxs(`button`,{type:`button`,className:`v4-primary v7-renew`,"data-renew":!0,onClick:()=>a(`renew`),children:[`Career Renewal · `,U(p),` souls`]}):s>0||t.level>=c-5?$.jsxs(`small`,{className:`v4-muted`,children:[`Career Renewal opens at the level cap (Lv `,c,`).`]}):null]})}var zu={common:`Common`,uncommon:`Uncommon`,rare:`Rare`,epic:`Epic`,legendary:`Legendary`,mythic:`Mythic`},Bu=e=>`v7-rarity-frame rarity-${uo(e)}`;function Vu({rarity:e}){return $.jsx(`span`,{className:`v7-rarity-badge rarity-${e}`,"data-rarity":e,children:zu[e]})}function Hu({company:e,act:t}){let n=l.useRef(0),r=e.gems??0,i=new Set(e.monsters.map(e=>e.type)),a=i=>{let a=i===`mythic`?me:pe,o=i===`mythic`?xo(e):bo(e),s=i===`mythic`?wo(e):Co(e);return $.jsxs(`div`,{className:`v7-contract rarity-${i}`,"data-contract":i,children:[$.jsxs(`span`,{className:`v7-contract-copy`,children:[$.jsx(`b`,{children:i===`mythic`?`Mythic Contract`:`Hiring Contract`}),$.jsxs(`small`,{children:[i===`mythic`?`A mythic recruit of a legendary type.`:`A guaranteed legendary recruit.`,` `,s?`This one guarantees a type you do not have yet.`:`A new type is guaranteed within ${a.pity-o} contract${a.pity-o===1?``:`s`}.`]})]}),$.jsxs(`button`,{type:`button`,className:`v4-buy`,disabled:r<a.gems,onClick:()=>{Date.now()-n.current<900||(n.current=Date.now(),t(e=>i===`mythic`?es(e):Eo(e),`rankup`))},children:[`Sign · `,a.gems,` gems`]})]})};return $.jsxs(`section`,{className:`v7-contracts`,"data-hiring-contracts":!0,children:[$.jsxs(`h3`,{className:`v4-section-title`,children:[`Executive search `,$.jsxs(`small`,{children:[go.filter(e=>i.has(e)).length,` of `,go.length,` legendary types on staff · `,r,` gems`]})]}),a(`legendary`),a(`mythic`)]})}var Uu=e=>e.name??_r(e.type).name;function Wu({company:e,monster:t,act:n,initialPick:r}){let i=uo(t),a=ns(i),o=as(e,t.uid),s=as(e,t.uid,{includePinned:!0}).filter(e=>e.keepLoadout),[c,u]=l.useState(r??o.slice(0,2).map(e=>e.uid)),d=c.filter(t=>e.monsters.some(e=>e.uid===t));if(!a)return $.jsx(`section`,{className:`v7-promote`,"data-promote":`none`,children:$.jsxs(`small`,{className:`v4-muted`,children:[zu[i],`: merging reaches Epic at most. Legendary and Mythic come from contracts.`]})});let f=d.some(e=>s.some(t=>t.uid===e)),p=null,m=``;try{p=os(e,t.uid,d,{includePinned:f})}catch(e){m=e.message}let h=e=>u(d.includes(e)?d.filter(t=>t!==e):[...d,e].slice(-2)),g=e=>$.jsxs(`button`,{type:`button`,className:`v7-donor ${d.includes(e.uid)?`on`:``} ${Bu(e)}`,"data-donor":e.uid,"aria-pressed":d.includes(e.uid),onClick:()=>h(e.uid),children:[$.jsx(`span`,{className:`v5-portrait tiny`,children:$.jsx(Ut,{look:e.look,type:e.type})}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:Uu(e)}),$.jsxs(`small`,{children:[`Lv `,e.level,e.career?` · has a career`:``,e.renewals?` · ${e.renewals} renewal${e.renewals===1?``:`s`}`:``,Object.keys(e.gear).length?` · gear goes to stockroom`:``]})]})]},e.uid),_=oh(e,t),v=p?oh(e,p.result):null;return $.jsxs(`section`,{className:`v7-promote`,"data-promote":a,children:[$.jsxs(`h4`,{children:[`Promote to `,$.jsx(Vu,{rarity:a})]}),$.jsxs(`p`,{className:`v4-muted`,children:[`Merge two other `,zu[i],` `,_r(t.type).name,`s into `,Uu(t),`. `,Uu(t),` keeps name, look, personality, career, renewals and gear; the two others leave the company.`]}),o.length+s.length<2&&$.jsxs(`p`,{className:`v4-muted`,"data-promote-short":!0,children:[`Needs two more `,zu[i],` `,_r(t.type).name,`s (`,o.length+s.length,` available).`]}),$.jsx(`div`,{className:`v7-donors`,children:o.map(g)}),s.length>0&&$.jsxs($.Fragment,{children:[$.jsxs(`h5`,{className:`v5-pick-head`,children:[`Pinned `,$.jsx(`small`,{children:`only merged if you pick them`})]}),$.jsx(`div`,{className:`v7-donors`,children:s.map(g)})]}),p&&v&&$.jsxs(`div`,{className:`v7-promote-preview`,"data-promote-preview":!0,children:[$.jsxs(`span`,{children:[$.jsx(Vu,{rarity:p.from}),` Lv `,t.level,` → `,$.jsx(Vu,{rarity:p.to}),` Lv `,p.level]}),$.jsxs(`small`,{children:[`HP `,U(_.hp),` → `,U(v.hp),` · ATK `,U(_.atk),` → `,U(v.atk),` · MAG `,U(_.mag),` → `,U(v.mag),` · DEF `,U(_.def),` → `,U(v.def)]})]}),m&&d.length===2&&$.jsx(`p`,{className:`v4-muted`,children:m}),$.jsxs(`button`,{type:`button`,className:`v4-primary`,disabled:!p||e.gold<p.fee,onClick:()=>{n(e=>ss(e,t.uid,d,{includePinned:f}),`rankup`),u([])},children:[`Promote · `,p?U(p.fee):`—`,` gold`]})]})}var Gu=new Set([`crit`,`critdmg`,`dodge`,`goldfind`]),Ku=(e,t)=>Gu.has(e)?`${Math.round(t*10)/10}%`:U(Math.round(t)),qu=e=>Object.entries(ys(e)).map(([e,t])=>`${jc[e]} +${Ku(e,t)}`).join(` · `),Ju=e=>e.name??_r(e.type).name;function Yu(e,t){let n=Tp(e,t);if(!n)return`Break room`;let r=H(e,n.n),i=n.post.kind===`boss`?{mini:`Mini-boss room`,mid:`Mid-boss room`,final:`Dungeon Heart`}[n.post.gate]:`Minion room ${n.post.tile}`;return`${st(r.n,Su(r.theme).name)} · ${i}`}var Xu=e=>N.adventurers.personalities.find(t=>t.id===e)?.name??``;function Zu({company:e,monster:t,onOpen:n}){let r=Ce[t.type],i=t.level>=tt(e.rank,t.renewals),a=Tp(e,t.uid);return $.jsxs(`button`,{type:`button`,className:`v4-monster-card v61-row ${a?``:`idle`} ${Bu(t)}`,onClick:n,children:[$.jsx(`span`,{className:`v5-portrait`,children:$.jsx(Ut,{look:t.look,type:t.type})}),$.jsxs(`span`,{className:`v4-monster-copy`,children:[$.jsxs(`strong`,{children:[Ju(t),` `,$.jsx(`small`,{className:`v5-type-tag`,children:_r(t.type).name}),` `,$.jsx(Vu,{rarity:uo(t)}),` `,$.jsx(Iu,{level:t.level,compact:!0})]}),$.jsxs(`small`,{children:[Mc[r.role],` · Lv `,t.level,i?` (max)`:``,` · `,$.jsx(`span`,{className:a?`v61-duty`:`v61-break`,children:Yu(e,t.uid)})]}),$.jsx(`span`,{className:`v4-meter thin`,children:$.jsx(`i`,{style:{width:`${i?100:t.xp/uc(t.level)*100}%`}})})]}),$.jsxs(`span`,{className:`v61-pwr`,children:[$.jsx(`small`,{children:`PWR`}),$.jsx(`b`,{children:U($s(e,t))})]})]})}function Qu({company:e,act:t,monster:n,onNotice:r}){let[i,a]=l.useState(null),[o,s]=l.useState(null),c=Tp(e,n.uid),u=oh(e,n),d=Ce[n.type],f=Ec(e),p=t=>{let n=e.inventory.find(e=>e.uid===t);return ge[n.rarity]*(1+.1*(n.level-1))};return $.jsxs(`div`,{className:`v61-file`,children:[$.jsxs(`div`,{className:`v61-file-head`,children:[$.jsx(`span`,{className:`v5-portrait big`,children:$.jsx(Ut,{look:n.look,type:n.type})}),$.jsxs(`div`,{children:[$.jsxs(`span`,{className:`v6-label`,children:[_r(n.type).name,` · `,Mc[d.role],n.personality?` · ${Xu(n.personality)}`:``]}),o===null?$.jsxs(`h3`,{className:`v61-name`,children:[Ju(n),` `,$.jsx(`button`,{type:`button`,className:`v61-link`,onClick:()=>s(Ju(n)),children:`Rename`})]}):$.jsxs(`form`,{className:`v61-rename`,onSubmit:e=>{e.preventDefault();try{t(e=>el(e,n.uid,o),`tap`),r(`Name-change form filed: ${f} gold.`),s(null)}catch(e){r(e.message)}},children:[$.jsx(`input`,{"aria-label":`New name`,value:o,maxLength:24,autoFocus:!0,onChange:e=>s(e.target.value)}),$.jsxs(`button`,{type:`submit`,className:`v4-primary`,disabled:!o.trim()||o.trim()===Ju(n)||e.gold<f,children:[`File · `,$.jsx(Ae,{name:`gold`}),U(f)]}),$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>s(null),children:`Cancel`})]}),$.jsxs(`p`,{className:`v4-muted`,children:[`Lv `,n.level,` / `,tt(e.rank,n.renewals),` · `,U(n.xp),` / `,U(uc(n.level)),` XP`]})]})]}),$.jsx(`p`,{className:`v4-muted`,children:_r(n.type).description}),$.jsx(`h4`,{className:`v6-label`,children:`Performance review`}),$.jsx(`dl`,{className:`v61-stats`,children:[`hp`,`atk`,`mag`,`def`,`res`,`spd`,`crit`,`critdmg`,`dodge`,`goldfind`].map(e=>$.jsxs(`div`,{children:[$.jsx(`dt`,{title:Ac[e],children:jc[e]}),$.jsx(`dd`,{children:Ku(e,u[e])})]},e))}),$.jsxs(`p`,{className:`v4-muted small`,children:[`Attacks with `,d.attack===`magic`?`magic (MAG vs RES)`:`weapons (ATK vs DEF)`,d.taunt?` · draws enemy attacks`:``,`. Includes gear, training and rank bonuses.`]}),$.jsxs(`p`,{className:`v4-muted small`,children:[`Careers and promotions `,$.jsx(Hs,{topic:`careers`}),` `,$.jsx(Hs,{topic:`ranked_monsters`})]}),$.jsx(Ru,{company:e,monster:n,act:t}),$.jsx(Wu,{company:e,monster:n,act:t}),$.jsx(`h4`,{className:`v6-label`,children:`Posting`}),$.jsx(`p`,{className:c?`v61-duty`:`v61-break`,children:Yu(e,n.uid)}),!c&&$.jsx(`p`,{className:`v4-muted small`,children:`In the break room: hired but not posted anywhere, so not fighting and not earning. Tap a room on Home to post them.`}),$.jsxs(`div`,{className:`v4-detail-actions`,children:[$.jsx(`button`,{type:`button`,className:`v4-secondary`,disabled:!c||e.raid?.dungeon===c.n&&e.raid.stage===`battle`,onClick:()=>t(e=>function(e,t){let n=Tp(e,t);return n?(rm(e,n.n)&&vp(im),{...e,dungeons:e.dungeons.map(e=>em(e,[t]))}):e}(e,n.uid),`tap`),children:`Send to break room`}),$.jsxs(`label`,{className:`v4-toggle`,children:[$.jsx(`input`,{type:`checkbox`,checked:!!n.keepLoadout,onChange:e=>{let r=e.target.checked;t(e=>({...e,monsters:e.monsters.map(e=>e.uid===n.uid?{...e,keepLoadout:r}:e)}))}}),` Keep my loadout (auto-equip skips them)`]})]}),$.jsx(`h4`,{className:`v6-label`,children:`Equipment`}),$.jsx(`div`,{className:`v4-gear-slots`,children:h.map(t=>{let r=n.gear[t],o=r&&e.inventory.find(e=>e.uid===r);return $.jsxs(`button`,{type:`button`,className:`v4-gear-slot ${i===t?`selected`:``}`,onClick:()=>a(i===t?null:t),children:[o?$.jsx(C$,{defId:o.defId,rarity:o.rarity}):$.jsx(`i`,{className:`v4-empty-slot`}),$.jsxs(`span`,{children:[$.jsx(`small`,{children:t}),$.jsx(`b`,{children:o?gr(o.defId).name:`Empty`}),o&&$.jsxs(`small`,{children:[`Lv `,o.level,` · `,qu(o)]})]})]},t)})}),i&&$.jsxs(`div`,{className:`v4-gear-picker`,role:`list`,children:[n.gear[i]&&$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>{t(e=>_c(e,n.uid,i),`tap`),a(null)},children:`Unequip`}),(()=>{let o=t=>e.monsters.find(e=>Object.values(e.gear).includes(t)),s=e.inventory.filter(e=>gr(e.defId).slot===i&&e.uid!==n.gear[i]).sort((e,t)=>p(t.uid)-p(e.uid)),c=s.filter(e=>!o(e.uid)).slice(0,30),l=s.filter(e=>o(e.uid)).slice(0,30),u=e=>{let i=o(e.uid);return $.jsxs(`button`,{type:`button`,role:`listitem`,className:`v4-pick-item rarity-${e.rarity} ${i?`v5-worn`:``}`,onClick:()=>{t(t=>gc(t,n.uid,e.uid),`tap`),i&&r(`${gr(e.defId).name} moved from ${Ju(i)} to ${Ju(n)}.`),a(null)},children:[$.jsx(C$,{defId:e.defId,rarity:e.rarity}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:gr(e.defId).name}),$.jsxs(`small`,{children:[e.rarity,` · Lv `,e.level,` · `,qu(e)]})]}),i&&$.jsxs(`span`,{className:`v5-worn-by`,children:[$.jsx(`span`,{className:`v5-portrait tiny`,children:$.jsx(Ut,{look:i.look,type:i.type})}),$.jsxs(`small`,{children:[`Take from `,Ju(i)]})]})]},e.uid)};return $.jsxs($.Fragment,{children:[$.jsxs(`h4`,{className:`v5-pick-head`,children:[`Available `,$.jsx(`small`,{children:c.length})]}),c.length?c.map(u):$.jsxs(`p`,{className:`v4-muted`,children:[`No spare `,i,`s: everything is being worn.`]}),l.length>0&&$.jsxs($.Fragment,{children:[$.jsxs(`h4`,{className:`v5-pick-head`,children:[`Worn by other monsters `,$.jsx(`small`,{children:`equipping takes it off them`})]}),l.map(u)]})]})})()]})]})}function $u({company:e,act:t,onNotice:n=()=>{}}){let[r,i]=l.useState(null),[a,o]=l.useState(`all`),[s,c]=l.useState(`power`),u=e.monsters.find(e=>e.uid===r),d=t=>Tp(e,t.uid)?.n??0,f=e.monsters.filter(e=>d(e)>0).length,p=new Map;for(let t of e.monsters){let e=d(t);e&&p.set(e,(p.get(e)??0)+1)}let m=e.monsters.filter(e=>a===`all`||(a===`duty`?d(e)>0:a===`break`?d(e)===0:d(e)===Number(a.slice(1)))),h=new Map(m.map(t=>[t.uid,$s(e,t)]));m.sort((e,t)=>s===`power`?h.get(t.uid)-h.get(e.uid):s===`level`?t.level-e.level:Ju(e).localeCompare(Ju(t)));let g=[{id:`all`,label:`All ${e.monsters.length}`},{id:`duty`,label:`On duty ${f}`},{id:`break`,label:`Break room ${e.monsters.length-f}`},...[...p.keys()].sort((e,t)=>e-t).map(e=>({id:`d${e}`,label:`D${e} · ${p.get(e)}`}))];return $.jsxs(`div`,{className:`v4-screen v4-crew`,children:[$.jsxs(`div`,{className:`v6-crew-tools`,children:[$.jsx(`button`,{type:`button`,className:`v4-primary`,disabled:!!e.raid,onClick:()=>{let r=0;try{r=gh(e).changes.length}catch{}t(e=>gh(e).company,`level`),n(r?`Auto-equip: ${r} upgrade${r===1?``:`s`} issued.`:`Everyone already has their best gear.`)},children:e.raid?`Auto-equip paused during a raid`:`Auto-equip best gear`}),$.jsxs(`label`,{className:`v4-toggle`,children:[$.jsx(`input`,{type:`checkbox`,checked:e.prefs.autoEquip,onChange:e=>{let n=e.target.checked;t(e=>({...e,prefs:{...e.prefs,autoEquip:n}}))}}),` Auto-equip after each raid`]})]}),$.jsxs(`h3`,{className:`v4-section-title`,children:[`Personnel `,$.jsx(Hs,{topic:`crew`})]}),$.jsx(`div`,{className:`v61-filters`,role:`radiogroup`,"aria-label":`Show`,children:g.map(e=>$.jsx(`button`,{type:`button`,role:`radio`,"aria-checked":a===e.id,className:`g6-chip ${a===e.id?`on`:``}`,onClick:()=>o(e.id),children:e.label},e.id))}),$.jsxs(`div`,{className:`v61-sort`,children:[$.jsx(`span`,{className:`v6-label`,children:`Sort`}),[`power`,`level`,`name`].map(e=>$.jsx(`button`,{type:`button`,"aria-pressed":s===e,className:`g6-chip ${s===e?`on`:``}`,onClick:()=>c(e),children:e===`power`?`Power`:e===`level`?`Level`:`Name`},e))]}),a===`break`&&$.jsxs(`p`,{className:`v61-note`,children:[`The `,$.jsx(`b`,{children:`break room`}),` is where hired monsters wait when they aren't posted to a dungeon. They don't fight, earn or gain supervisor XP there. Tap a room on Home to post them.`]}),$.jsx(`div`,{className:`v4-monster-list`,children:m.map(t=>$.jsx(Zu,{company:e,monster:t,onOpen:()=>i(t.uid)},t.uid))}),!m.length&&$.jsx(`p`,{className:`v4-muted`,children:`Nobody here.`}),$.jsx(Wa,{open:!!u,onClose:()=>i(null),title:`Personnel file`,wide:!0,children:u&&$.jsx(Qu,{company:e,act:t,monster:u,onNotice:n},u.uid)})]})}var Dd=()=>$.jsx(`i`,{className:`v7-glyph v7-soul`,"aria-hidden":`true`});function Od({company:e,act:t}){let n=fi(e),r=Rt(`strategy_bg`);return $.jsxs(`div`,{className:`v7-board ${r?`v8-board-art`:``}`,style:r?{"--board-art":`url("${r}")`}:void 0,children:[$.jsxs(`div`,{className:`v7-board-head`,children:[$.jsxs(`span`,{children:[$.jsx(Dd,{}),` `,$.jsx(`b`,{className:`v6-num`,children:U(e.souls)}),` souls · `,ui(e),`/`,si.length*10,` nodes`]}),$.jsxs(`span`,{className:`v7-dim`,children:[`Next node: `,U(n),` souls. Every node bought raises the price of all the others.`]})]}),$.jsx(`div`,{className:`v7-lanes`,children:si.map(r=>$.jsx(kd,{branch:r,company:e,act:t,cost:n},r.id))})]})}function kd({branch:e,company:t,act:n,cost:r}){let i=t.talents?.[e.id]??0;return $.jsxs(`section`,{className:`v7-lane`,"data-branch":e.id,"aria-label":Mi(e.id),children:[$.jsxs(`h3`,{children:[Ar(e.id)&&$.jsx(`img`,{className:`v8-branch-icon`,src:Ar(e.id),alt:``,"aria-hidden":`true`,draggable:!1}),Mi(e.id)]}),$.jsxs(`small`,{children:[Ni(e.id),` `,i,`/`,10]}),$.jsx(`ol`,{className:`v7-nodes`,children:e.nodes.map((a,o)=>{let s=o<i?`owned`:o===i?`next`:`locked`;return $.jsxs(`li`,{className:`v7-node`,"data-state":s,"data-milestone":!!a.milestone,children:[kr(e.id,o+1)?$.jsx(`img`,{className:`v8-node-icon`,src:kr(e.id,o+1),alt:``,"aria-hidden":`true`,draggable:!1,loading:`lazy`,"data-node":o+1}):$.jsx(`span`,{children:o+1}),$.jsx(`b`,{children:Pi(e.id,o+1)}),$.jsx(`small`,{children:a.text}),Fi(e.id,o+1)&&$.jsx(`em`,{className:`v8-node-flavor`,children:Fi(e.id,o+1)}),s===`next`&&$.jsxs(`button`,{type:`button`,className:`v7-btn`,disabled:t.souls<r,onClick:()=>n(t=>mi(t,e.id),`level`),children:[`Approve `,$.jsx(Dd,{}),` `,U(r)]})]},o)})})]})}function Ad({company:e,act:t}){let[n,r]=l.useState(!1),i=fi(e),a=e.souls>=i&&ui(e)<si.length*10;return $.jsxs($.Fragment,{children:[$.jsxs(`button`,{type:`button`,className:`v7-entry`,"aria-haspopup":`dialog`,onClick:()=>r(!0),children:[$.jsx(`b`,{children:`Strategy Board`}),$.jsxs(`small`,{children:[ui(e),`/`,si.length*10,` nodes approved · next `,U(i),` souls`]}),a?$.jsx(`span`,{className:`v7-badge`,children:`Ready`}):$.jsx(`span`,{className:`v7-badge quiet`,children:`Board`})]}),$.jsx(Wa,{open:n,onClose:()=>r(!1),title:`Strategy Board`,wide:!0,children:$.jsx(Od,{company:e,act:t})})]})}var jd=e=>Ri(e),Md=()=>$.jsx(`i`,{className:`v7-glyph v7-gem`,"aria-hidden":`true`}),Nd=e=>vg.reduce((t,n)=>t+t_(e,n).owned,0),Pd=()=>vg.reduce((e,t)=>e+Eg(t).cards.length,0);function Fd({company:e,act:t,initialPage:n}){let[r,i]=l.useState(n??n_(e)[0]??vg[0]),a=t_(e,r),o=r===_g,s=o?`a free Legendary Chest`:`${yg.gems} gems and a free Rare Chest`,c=r_(e),u=i_(e);return $.jsxs(`div`,{className:`v7-binder`,"data-page":r,children:[$.jsxs(`p`,{className:`v7-dim`,children:[`Every adventurer your dungeon downs files a card. Defeat story parties and champions for Special Cases. `,Nd(e),`/`,Pd(),` on file.`]}),$.jsx(`div`,{className:`v7-tabs`,role:`tablist`,"aria-label":`Case Files pages`,children:vg.map(t=>{let n=t_(e,t);return $.jsxs(`button`,{type:`button`,role:`tab`,"aria-selected":t===r,"data-complete":n.complete,onClick:()=>i(t),children:[jd(t),` `,n.owned,`/`,n.total]},t)})}),$.jsxs(`section`,{className:`v7-page-head`,"aria-label":`${jd(r)} page`,children:[$.jsx(`h3`,{children:jd(r)}),$.jsx(`div`,{className:`v7-bar ${a.complete?`done`:``}`,role:`progressbar`,"aria-valuemin":0,"aria-valuemax":a.total,"aria-valuenow":a.owned,children:$.jsx(`i`,{style:{width:`${a.total?100*a.owned/a.total:0}%`}})}),$.jsxs(`div`,{className:`v7-page-row`,children:[$.jsxs(`span`,{children:[a.owned,`/`,a.total,` filed · complete the page for `,s]}),a.claimed?$.jsx(`span`,{className:`v7-badge quiet`,children:`Claimed`}):$.jsx(`button`,{type:`button`,className:`v7-btn`,disabled:!a.complete,onClick:()=>t(e=>u_(e,r),`coin`),children:`Claim`})]})]}),o?$.jsx(Ld,{company:e}):$.jsx(Id,{company:e,page:r}),$.jsxs(`div`,{className:`v7-shred`,children:[$.jsxs(`span`,{className:`v7-dim`,children:[c,` duplicate cop`,c===1?`y`:`ies`,` · every `,5,` shred into 1 `,$.jsx(Md,{})]}),$.jsxs(`button`,{type:`button`,className:`v7-btn ghost`,disabled:u<1,onClick:()=>t(l_,`coin`),children:[`Shred duplicates`,u>0?$.jsxs($.Fragment,{children:[` +`,u,` `,$.jsx(Md,{})]}):null]})]})]})}function Id({company:e,page:t}){return $.jsx(`div`,{className:`v7-grid`,children:Eg(t).cards.map((n,r)=>{let i=e_(e,n);return $.jsxs(`figure`,{className:`v7-card`,"data-owned":i>0,"data-card":n,children:[i>1&&$.jsxs(`span`,{className:`v7-copies`,"aria-label":`${i} copies`,children:[`×`,i]}),$.jsx(Vt,{look:n,classId:t,className:`v7-card-art`}),$.jsx(`figcaption`,{children:i>0?`No. ${String(r+1).padStart(2,`0`)}`:`???`})]},n)})})}function Ld({company:e}){return $.jsx(`div`,{className:`v7-grid v7-special`,children:Tg().map(t=>{let n=e_(e,t.id);return $.jsxs(`figure`,{className:`v7-card`,"data-owned":n>0,"data-card":t.id,children:[$.jsx(Vt,{look:t.look,classId:t.classId,className:`v7-card-art`}),$.jsxs(`figcaption`,{children:[n>0?t.name:`Unsolved case`,$.jsx(`small`,{children:t.note})]})]},t.id)})})}function Rd({company:e,act:t}){let[n,r]=l.useState(!1),i=n_(e).length;return $.jsxs($.Fragment,{children:[$.jsxs(`button`,{type:`button`,className:`v7-entry`,"aria-haspopup":`dialog`,onClick:()=>r(!0),children:[$.jsx(`b`,{children:`Case Files`}),$.jsxs(`small`,{children:[Nd(e),`/`,Pd(),` adventurers on file · `,r_(e),` duplicates`]}),i>0?$.jsxs(`span`,{className:`v7-badge`,children:[i,` reward`,i>1?`s`:``]}):$.jsx(`span`,{className:`v7-badge quiet`,children:`Binder`})]}),$.jsx(Wa,{open:n,onClose:()=>r(!1),title:`Case Files`,wide:!0,children:$.jsx(Fd,{company:e,act:t})})]})}function zd({lead:e,signing:t}){let n=Rt(`boardroom`),r=[0,1,2].map(t=>nu[(e+t)%nu.length]);return n?$.jsxs(`div`,{className:`v8-boardroom`,"data-signing":t?`true`:void 0,children:[$.jsx(`img`,{src:n,alt:``,"aria-hidden":`true`,draggable:!1}),r.map((e,n)=>$.jsx(Dr,{id:e,pose:t&&n===0?`action`:`idle`,style:{left:`${6+n*31}%`}},e))]}):null}function Bd({shares:e}){let t=Rt(`certificate`),n=qi().certificateTitle,r=Ji(`signed`,String(e),e);return t?$.jsxs(`div`,{className:`v8-certificate`,role:`img`,"aria-label":`${n}: ${e} shares`,children:[$.jsx(`img`,{src:t,alt:``,"aria-hidden":`true`,draggable:!1}),$.jsx(`b`,{children:n}),r&&$.jsx(`small`,{children:r})]}):r?$.jsx(`p`,{className:`v61-note`,children:r}):null}var Vd=e=>`+${Math.round((e-1)*100)}%`;function Hd({company:e,act:t,onNotice:n=()=>{}}){let[r,i]=l.useState(!1),[a,o]=l.useState(!1),s=Ef(e),c=e.shares??0,u=wf(e),d=Tf({shares:c+u}),f=()=>{i(!1),o(!1)},p=(e.buyouts??0)%nu.length,m=Ki(nu[p]),h=`${e.buyouts??0}:${u}`;return $.jsxs($.Fragment,{children:[$.jsxs(`button`,{type:`button`,className:`v6-handbook-row`,onClick:()=>i(!0),children:[$.jsx(`span`,{className:`v6-label`,children:`Sell to investors`}),$.jsxs(`b`,{children:[u>0?`Offer on the table: ${u} shares (${Vd(d)} on everything)`:`Opens after dungeon ${bf.unlockDungeon} is cleared`,c?` · holding ${c}`:``]})]}),$.jsxs(Wa,{open:r,onClose:f,title:`Investor Buyout`,wide:!0,children:[$.jsxs(`p`,{className:`v4-muted`,children:[`How buyouts work `,$.jsx(Hs,{topic:`buyout`})]}),$.jsxs(Va,{kind:`letter`,title:`Term sheet`,meta:[[`From`,`The Board of Infernal Investors`],[`Re`,`Acquisition of your dungeon company`],[`Deepest dungeon cleared`,String(Cf(e))]],stamp:$.jsx(Ha,{text:u>0&&!s?`Offer`:`Pending`,tone:u>0&&!s?`certified`:`pending`}),children:[$.jsx(zd,{lead:p,signing:a}),m.pitch&&$.jsxs(`blockquote`,{children:[`“`,m.pitch,`” `,$.jsxs(`small`,{children:[`— `,m.name,`, `,m.title,`, `,m.firm]})]}),Ji(`opening`,h)&&$.jsx(`p`,{children:Ji(`opening`,h)}),$.jsx(`p`,{children:`We buy the company, you keep running it. Start over at dungeon 1 with a fat stack of shares; every share makes everything you do pay more, forever. The deeper you go before selling, the bigger the offer.`}),$.jsx(Ua,{rows:[{label:`New shares`,value:u,tone:`gain`},{label:`Shares held after signing`,value:c+u},{label:`Bonus to gold, XP, bones and monster stats`,value:Vd(d),tone:`total`}]}),Ji(`terms`,h)&&$.jsx(`p`,{className:`v4-muted`,children:Ji(`terms`,h)}),$.jsx(`h4`,{className:`v6-label`,children:`Resets`}),$.jsx(`p`,{className:`v4-muted`,children:`Gold, rank and company training; all dungeons (back to dungeon 1) and their supervisors; monster levels (back to 1).`}),$.jsx(`h4`,{className:`v6-label`,children:`You keep`}),$.jsx(`p`,{className:`v4-muted`,children:`Every monster (name, look, rank, career, stars, gear), all gear, souls and soul tuning, the Strategy Board, bones, gems, chest pity, Directors, Case Files and the daily briefing.`}),s&&$.jsx(`p`,{className:`v61-note`,children:s}),!s&&!a&&$.jsx(`button`,{type:`button`,className:`v4-primary`,onClick:()=>o(!0),children:`Sign the term sheet`}),!s&&a&&$.jsxs(`div`,{className:`g6-clear-confirm`,children:[$.jsx(Bd,{shares:u}),m.signLine&&$.jsx(`p`,{children:$.jsxs(`i`,{children:[`“`,m.signLine,`”`]})}),$.jsx(`p`,{children:`Final answer? Your dungeons and levels reset now; the shares are yours for good.`}),$.jsx(`button`,{type:`button`,className:`g6-btn danger`,onClick:()=>{t(e=>ep(e,Date.now()),`rankup`),n(`Company sold. ${u} shares issued: ${Vd(d)} on everything.`),f()},children:`Yes, sell the company`}),$.jsx(`button`,{type:`button`,className:`g6-btn`,onClick:()=>o(!1),children:`Not yet`})]})]})]})]})}function Ud(e,t){for(let n=0;n<1e3;n++){let n=e.attributes[t]+1;if(n>xr(e.rank)||e.gold<br(n,e.rank))break;e=ec(e,t)}return e}function Wd({company:e,act:t,onNotice:n=()=>{}}){let r=xr(e.rank),i=f.reduce((t,n)=>t+Math.min(e.attributes[n],r)-Math.min(e.attributes[n],xr(e.rank-1)),0),a=cn(e.rank),o=Sr(e.attributes,e.rank)&&e.counters.raidsWon>=a&&e.rank<12,[s,c]=l.useState(!1),[u,d]=l.useState(!1);return $.jsxs(`div`,{className:`v4-screen v4-company`,children:[$.jsxs(`button`,{type:`button`,className:`v6-handbook-row`,onClick:()=>c(!0),children:[$.jsx(`span`,{className:`v6-label`,children:`Employee Handbook`}),$.jsx(`b`,{children:`How everything works · replay the orientation`})]}),$.jsxs(`div`,{className:`v7-company-row`,children:[$.jsx(Ad,{company:e,act:t}),$.jsx(Rd,{company:e,act:t}),$.jsx(Hd,{company:e,act:t,onNotice:n}),$.jsxs(`button`,{type:`button`,className:`v6-handbook-row`,onClick:()=>d(!0),children:[$.jsx(`span`,{className:`v6-label`,children:`The Board of Directors`}),$.jsxs(`b`,{children:[(e.directors??[]).length,` of 6 Lords on the board`]})]})]}),$.jsx(Wa,{open:u,onClose:()=>d(!1),title:`Board of Directors`,wide:!0,children:$.jsx(Ll,{company:e,act:t})}),$.jsx(Us,{open:s,onClose:()=>c(!1),onReplayOrientation:()=>{t(Yo),c(!1)}}),$.jsx(w$,{id:`bg_company`}),$.jsx(jr,{roles:[`payroll`],staffKey:`payroll`,fallbackLine:`Training invoices go through me. The first one’s on the house.`,className:`compact`}),$.jsxs(`section`,{className:`v4-rank-card`,children:[$.jsx(Me,{rank:e.rank}),$.jsxs(`div`,{className:`v4-rank-copy`,children:[$.jsxs(`small`,{children:[`Rank `,e.rank]}),$.jsx(`h2`,{children:yr(e.rank)}),$.jsx(`div`,{className:`v4-meter`,"aria-label":`${i} of 50 levels this rank`,children:$.jsx(`i`,{style:{width:`${i/50*100}%`}})}),$.jsxs(`p`,{children:[i,`/50 training levels · Review: `,a,` raids won `,e.counters.raidsWon>=a?`✓`:`(${e.counters.raidsWon} so far)`]})]}),$.jsx(`button`,{type:`button`,className:`v4-primary ${o?`v4-glow`:``}`,disabled:!o,onClick:()=>t(tc,`rankup`),children:e.rank>=12?`Top of the ladder`:o?`Promote to ${yr(e.rank+1)}`:`Promotion`})]}),$.jsxs(`h3`,{className:`v4-section-title`,children:[`Company training `,$.jsx(`small`,{children:`applies to every monster`})]}),$.jsx(`ul`,{className:`v4-attr-list`,children:f.map(n=>{let i=e.attributes[n],a=i>=r,o=br(i+1,e.rank),s=N.company.attributes.find(e=>e.id===n);return $.jsxs(`li`,{className:`v4-attr`,children:[$.jsx(Ae,{name:n}),$.jsxs(`div`,{className:`v4-attr-copy`,children:[$.jsxs(`strong`,{children:[s?.name??n,` `,$.jsxs(`span`,{children:[`Lv `,i,`/`,r]})]}),$.jsx(`small`,{children:Pc(n)}),$.jsx(`div`,{className:`v4-meter thin`,children:$.jsx(`i`,{style:{width:`${(i-xr(e.rank-1))/10*100}%`}})})]}),$.jsxs(`div`,{className:`v4-attr-buy`,children:[$.jsx(`button`,{type:`button`,className:`v4-buy`,disabled:a||e.gold<o,onClick:()=>t(e=>ec(e,n),`coin`),children:a?`Capped`:o===0?`Free`:$.jsxs($.Fragment,{children:[$.jsx(Ae,{name:`gold`}),` `,U(o)]})}),!a&&$.jsx(`button`,{type:`button`,className:`v4-buy-max`,disabled:e.gold<o,onClick:()=>t(e=>Ud(e,n),`coin`),children:`Max`})]})]},n)})}),$.jsxs(`h3`,{className:`v4-section-title`,children:[`Soul fine-tuning `,$.jsx(`small`,{children:`permanent, one stat at a time`})]}),e.rank<et.soulTuning?$.jsxs(`p`,{className:`v4-locked`,children:[$.jsx(Ae,{name:`lock`}),` Unlocks at `,yr(et.soulTuning),` (rank `,et.soulTuning,`). Souls you collect now are saved.`]}):$.jsx(`ul`,{className:`v4-soul-list`,children:p.map(n=>{let r=e.soulLevels[n],i=P(r+1),a=k[n],o=nc(n),s=o!==null&&r>=o;return $.jsxs(`li`,{children:[$.jsxs(`span`,{children:[Ac[n],` `,$.jsxs(`small`,{children:[`Lv `,r,o===null?``:`/${o}`,` · +`,a,n===`crit`||n===`critdmg`||n===`dodge`?``:`%`,` each`]})]}),$.jsx(`button`,{type:`button`,className:`v4-buy small`,disabled:s||e.souls<i,onClick:()=>t(e=>rc(e,n),`heal`),children:s?`Capped`:$.jsxs($.Fragment,{children:[$.jsx(Ae,{name:`soul`}),` `,U(i)]})})]},n)})})]})}var Gd=e=>e.name??_r(e.type).name,Kd=e=>gr(e.defId).name,qd=e=>e.charAt(0).toUpperCase()+e.slice(1),Jd=(e,t)=>{let n=Tp(e,t);return n?`D${n.n} ${n.post.kind===`boss`?`${n.post.gate} boss`:`room`}`:`Break room`},Yd=(e,t)=>{let n=oh(e,t);return Math.round(n.hp/4+Math.max(n.atk,n.mag)+n.def+n.res)};function Xd({company:e,act:t,itemUid:n,speed:r=2,onClose:i}){let a=e.audit??null;return a&&a.stage===`battle`&&a.battle?$.jsx(Of,{company:e,act:t,run:a,speed:r}):a&&a.stage===`done`?$.jsx(kf,{company:e,act:t,run:a,onClose:i}):a?$.jsx(Df,{company:e,act:t,run:a}):$.jsx(Qd,{company:e,act:t,itemUid:n})}function Zd({item:e}){return $.jsxs(`div`,{className:`v7-audit-item`,children:[$.jsx(C$,{defId:e.defId,rarity:e.rarity}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:Kd(e)}),$.jsxs(`small`,{className:`v7-note`,children:[` `,qd(e.rarity),` · Lv `,e.level,e.mastery?` + ${e.mastery} mastery`:``,` · `,C1(e)??`Never audited`]})]})]})}function Qd({company:e,act:t,itemUid:n}){let r=l.useMemo(()=>[...e.inventory].sort((e,t)=>vs(t)-vs(e)).slice(0,40),[e.inventory]),[i,a]=l.useState(n??r[0]?.uid),o=e.inventory.find(e=>e.uid===i),[s,c]=l.useState(null),u=s??(o?T1(e,o.uid):[]),d=o?y1(o):0,f=e=>c(u.includes(e)?u.filter(t=>t!==e):u.length<W.crewMax?[...u,e]:u),p=o?e.raid?`Audits can’t start while a raid is in progress`:u.length?e.bones<d?`Need ${U(d-e.bones)} more bones`:null:`Pick at least one monster`:`Pick an item to audit`,m=[...e.monsters].sort((t,n)=>Number(u.includes(n.uid))-Number(u.includes(t.uid))||Yd(e,n)-Yd(e,t));return $.jsxs(`section`,{className:`v7-audit`,"aria-label":`Item Audit`,children:[$.jsxs(Va,{kind:`order`,title:`Audit request`,meta:[[`Entry fee`,o?`${U(d)} bones`:`—`],[`Bones on hand`,U(e.bones)]],children:[$.jsxs(`p`,{className:`v7-note`,children:[`Internal Auditors inspect the item floor by floor. Each floor cleared adds +1 mastery (+3 on every 10th, a Senior Auditor, plus bones). Mastery raises the item’s stats past level 100. The crew keeps its wounds between floors and heals `,W.healPct,`% after each one. Cash out whenever you like: what you earned stays.`]}),o?$.jsx(Zd,{item:o}):$.jsx(`p`,{className:`v7-warn`,children:`No items in the stockroom yet.`})]}),!n&&r.length>1&&$.jsxs(`details`,{className:`v7-picker`,children:[$.jsx(`summary`,{className:`v7d-btn`,children:`Choose another item`}),r.map(e=>$.jsxs(`button`,{type:`button`,className:`v7-pick`,"aria-pressed":e.uid===i,onClick:()=>{a(e.uid),c(null)},children:[$.jsx(C$,{defId:e.defId,rarity:e.rarity}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:Kd(e)}),$.jsxs(`small`,{children:[qd(e.rarity),` · Lv `,vs(e),C1(e)?` · ${C1(e)}`:``]})]})]},e.uid))]}),$.jsxs(`h3`,{className:`v4-section-title`,children:[`Audit crew `,$.jsxs(`small`,{children:[u.length,` / `,W.crewMax]})]}),$.jsx(`div`,{className:`v7-picker`,role:`list`,"aria-label":`Audit crew`,children:m.map(t=>$.jsx(`button`,{type:`button`,role:`listitem`,className:`v7-pick`,"aria-pressed":u.includes(t.uid),disabled:!u.includes(t.uid)&&u.length>=W.crewMax,onClick:()=>f(t.uid),children:$.jsxs(`span`,{children:[$.jsx(`b`,{children:Gd(t)}),$.jsxs(`small`,{children:[`Lv `,t.level,` · power `,U(Yd(e,t)),` · `,Jd(e,t.uid),i&&Object.values(t.gear).includes(i)?` · wears this item`:``]})]})},t.uid))}),$.jsxs(`button`,{type:`button`,className:`v7d-btn primary`,disabled:!!p,onClick:()=>o&&t(e=>n0(e,o.uid,u),`tap`),children:[`Open the audit`,$.jsx(`small`,{children:p??`${U(d)} bones`})]})]})}function $d({company:e,run:t}){return $.jsx(`div`,{className:`v7-audit`,children:t.crew.map(n=>{let r=e.monsters.find(e=>e.uid===n);if(!r)return null;let i=Math.max(1,Math.round(oh(e,r).hp)),a=Math.min(i,t.hp[n]??i);return $.jsxs(`div`,{className:`v7-hp`,"data-down":a<=0?`true`:void 0,children:[$.jsx(`span`,{children:Gd(r)}),$.jsx(`i`,{"aria-label":`${Gd(r)} HP ${Math.round(a)} of ${i}`,children:$.jsx(`b`,{style:{width:`${Math.max(0,a/i*100)}%`}})})]},n)})})}function Df({company:e,act:t,run:n}){let[r]=l.useState(()=>Date.now()),i=e.inventory.find(e=>e.uid===n.item),a=v1(n.floor),o=s0(n).length,s=i?Bi(i):null,c=i?n.last?.won?Gi(v1(n.last.floor)?`seniorCleared`:`floorCleared`,`${n.item}:${n.last.floor}`,{floor:n.last.floor,item:Kd(i)}):n.gained.floors?void 0:Gi(`start`,n.item,{item:Kd(i)}):void 0,u=e.raid?`Audits pause while a raid is in progress`:i?o?null:`The whole crew is down`:`The audited item is gone`;return $.jsxs(`section`,{className:`v7-audit`,"aria-label":`Item Audit`,children:[$.jsxs(Va,{kind:`order`,title:`Audit · ${i?Kd(i):`missing item`}`,meta:[[`Mastery this run`,`+${n.gained.mastery}`],[`Floors cleared`,String(n.gained.floors)]],stamp:n.last?.won?$.jsx(Ha,{text:`PASSED`,tone:`approved`,art:`audited`}):void 0,children:[n.last?.won&&$.jsxs(`p`,{className:`v7-note`,children:[`Floor `,n.last.floor,` cleared: +`,n.last.mastery,` mastery`,n.last.bones?`, +${U(n.last.bones)} bones`:``,`. The crew heals `,W.healPct,`%.`]}),c&&$.jsxs(`blockquote`,{children:[`“`,c,`”`]}),$.jsxs(`p`,{className:`v7-floor`,children:[$.jsxs(`small`,{children:[`Next`,s&&Ui(s,n.floor)?` · ${Ui(s,n.floor)}`:``]}),`Floor `,n.floor]}),a?$.jsxs(`p`,{className:`v7-senior`,children:[Wi(n.floor),` floor: +`,x1(n.floor),` mastery and `,i?U(b1(i.rarity,n.floor)):0,` bones`]}):$.jsxs(`p`,{className:`v7-note`,children:[`Clear it for +`,x1(n.floor),` mastery. Senior Auditor on floor `,Math.ceil(n.floor/W.seniorEvery)*W.seniorEvery,`.`]}),i&&$.jsx(Zd,{item:i})]}),$.jsx($d,{company:e,run:n}),u&&$.jsx(`p`,{className:`v7-warn`,children:u}),$.jsxs(`div`,{className:`v7-row`,children:[$.jsxs(`button`,{type:`button`,className:`v7d-btn primary`,disabled:!!u,onClick:()=>t(r0,`tap`),children:[n.gained.floors?`Continue`:`Begin`,$.jsxs(`small`,{children:[`Floor `,n.floor]})]}),$.jsxs(`button`,{type:`button`,className:`v7d-btn`,onClick:()=>{Date.now()-r<450||t(a0,`tap`)},children:[`Cash out`,$.jsxs(`small`,{children:[`Keep +`,n.gained.mastery,` mastery`]})]})]})]})}function Of({company:e,act:t,run:n,speed:r}){let i=e.inventory.find(e=>e.uid===n.item),a=l.useCallback(()=>t(i0),[t]);return $.jsxs(`section`,{className:`v7-audit`,"aria-label":`Item Audit battle`,children:[$.jsxs(`p`,{className:`v7-floor`,children:[$.jsxs(`small`,{children:[i?`${Kd(i)}${Hi(Bi(i))?` · ${Hi(Bi(i))}`:``}`:`Audit`,v1(n.floor)?` · ${Wi(n.floor)}`:``]}),`Floor `,n.floor]}),$.jsx(Da,{battle:n.battle,speed:r,onDone:a,theme:`tower`,stage:i?zt(Bi(i)):void 0}),$.jsx(`button`,{type:`button`,className:`v7d-btn`,onClick:a,children:`Skip to the result`})]})}function kf({company:e,act:t,run:n,onClose:r}){let i=e.inventory.find(e=>e.uid===n.item),a=n.result===`fallen`;return $.jsxs(`section`,{className:`v7-audit`,"aria-label":`Audit report`,children:[$.jsxs(Va,{kind:`report`,title:`Audit Report`,meta:[[`Item`,i?Kd(i):`missing`],[`Outcome`,a?`Crew down on floor ${n.floor}`:`Cashed out`]],stamp:$.jsx(Ha,{text:a?`CREW DOWN`:`CERTIFIED`,tone:a?`void`:`certified`}),children:[$.jsx(Ua,{rows:[{label:`Floors cleared`,value:String(n.gained.floors)},{label:`Mastery gained`,value:`+${n.gained.mastery}`,tone:n.gained.mastery?`gain`:void 0},{label:`Bones from Senior Auditors`,value:`+${U(n.gained.bones)}`,tone:n.gained.bones?`gain`:void 0},{label:`Deepest floor (all audits)`,value:i?.auditDepth?`Floor ${i.auditDepth}`:`—`,tone:`total`}]}),i&&$.jsx(Zd,{item:i}),$.jsxs(`p`,{className:`v7-note`,children:[`Mastery is already on the item`,a?`, whatever happened on the last floor`:``,`.`]}),(()=>{let e=a?Gi(`fallen`,`${n.item}:${n.floor}`,{floor:n.floor}):Gi(`cashOut`,`${n.item}:${n.gained.mastery}`,{mastery:n.gained.mastery});return e?$.jsxs(`blockquote`,{children:[`“`,e,`”`]}):null})()]}),$.jsx(`button`,{type:`button`,className:`v7d-btn primary`,onClick:()=>{t(o0,`tap`),r?.()},children:`File the report`})]})}var Af=new Set([`crit`,`critdmg`,`dodge`,`goldfind`]),jf=(e,t)=>Af.has(e)?t.toFixed(1):U(Math.round(t)),Mf=new Set([`legendary`,`mythic`,`absurd`]),Nf={supply:`Requisition form 1-A`,rare:`Requisition form 3-R`,legendary:`Executive form 9-L`},Pf=e=>e.charAt(0).toUpperCase()+e.slice(1),Ff=e=>e.guarantee?`At least 1 ${Pf(e.guarantee)} or better.`:`No guarantee. It’s a crate.`,If=(e,t)=>t.pity?Math.max(1,t.pity-(e.chestPity??0)):null,Lf=[{id:`all`,label:`All`},{id:`weapon`,label:`Weapon`},{id:`armor`,label:`Armor`},{id:`trinket`,label:`Trinket`}],Rf=[{id:`rarity`,label:`Rarity`},{id:`level`,label:`Level`},{id:`newest`,label:`Newest`}],zf=e=>e.name??_r(e.type).name,Bf=e=>e.rank>=et.blacksmith,Vf=()=>`Opens at ${yr(et.blacksmith)} (rank ${et.blacksmith})`,Hf=e=>({"--rc":`var(--r-${e})`}),Uf=e=>bc(e);function Wf(e){let t=new Map;for(let n of e.monsters)for(let e of Object.values(n.gear))e&&t.set(e,n);return t}function Gf(e){let t=e.dungeons.filter(e=>!e.cleared).at(-1)??e.dungeons.at(-1),n=t?[t,...e.dungeons.filter(e=>e!==t).sort((e,t)=>t.n-e.n)]:[],r=[];for(let e of n){let t=Object.keys(e.rooms).map(Number).sort((e,t)=>e-t).flatMap(t=>e.rooms[String(t)]??[]);for(let n of[...e.bosses.final,...e.bosses.mid,...e.bosses.mini,...t])r.includes(n)||r.push(n)}for(let t of[...e.monsters].sort((e,t)=>t.level-e.level))r.includes(t.uid)||r.push(t.uid);return r}function Kf(e){return Object.entries(ys(e)).filter(e=>typeof e[1]==`number`)}function qf(e){let t=new Map;for(let n of e){let e=`${gr(n.defId).name} ${n.from}→${n.to}`;t.set(e,(t.get(e)??0)+1)}return[...t].map(([e,t])=>t>1?`${e} ×${t}`:e).join(`, `)}function Jf(){return $.jsx(`i`,{className:`g6-glyph g6-bone`,"aria-hidden":`true`})}function Yf(){return $.jsx(`i`,{className:`g6-glyph g6-gem`,"aria-hidden":`true`})}function Xf(){return $.jsx(`i`,{className:`g6-glyph g6-lock`,"aria-hidden":`true`})}function Zf({id:e,opening:t=!1}){let n=Fe(e,!1),r=Fe(e,!0);return n&&r?$.jsxs(`span`,{className:`g6-chest v8-chest-art ${t?`opening`:``}`,"data-chest":e,"aria-hidden":`true`,children:[$.jsx(`img`,{className:`v8-chest-closed`,src:n,alt:``,draggable:!1}),$.jsx(`img`,{className:`v8-chest-open`,src:r,alt:``,draggable:!1})]}):$.jsxs(`span`,{className:`g6-chest ${t?`opening`:``}`,"data-chest":e,"aria-hidden":`true`,children:[$.jsx(`span`,{className:`g6-chest-lid`,children:$.jsx(`i`,{})}),$.jsxs(`span`,{className:`g6-chest-body`,children:[$.jsx(`i`,{className:`g6-chest-band l`}),$.jsx(`i`,{className:`g6-chest-band r`}),$.jsx(`i`,{className:`g6-chest-plate`})]})]})}function Qf({bones:e,gold:t,gems:n}){return $.jsxs(`span`,{className:`g6-cost`,children:[e!==void 0&&$.jsxs(`span`,{children:[$.jsx(Jf,{}),U(e)]}),t!==void 0&&$.jsxs(`span`,{children:[$.jsx(Ae,{name:`gold`}),U(t)]}),n!==void 0&&$.jsxs(`span`,{children:[$.jsx(Yf,{}),U(n)]})]})}function $f({company:e,item:t,owner:n,act:r,onClose:i,onAudit:a}){let o=gr(t.defId),s=Bf(e),c=Uf(t),l=t.level>=100,u=s?l?`Already at max level`:e.bones<c.bones?`Need ${U(c.bones-e.bones)} more bones`:e.gold<c.gold?`Need ${U(c.gold-e.gold)} more gold`:null:Vf(),d=Kf(t),f=l?[]:Kf(_s({...t,level:t.level+1})),p=new Map(f),m=xs(t),h=s?t.rarity===`common`?`Commons hold no affix`:e.bones<m?`Need ${U(m-e.bones)} more bones`:null:Vf(),g=Cs(t),_=s?t.locked?`Unlock it first`:n?`Worn by ${zf(n)}`:null:Vf(),v=t.locked?`Unlock it first`:n?`Worn by ${zf(n)}`:null,y=xc(e,t.uid),b=he[he.indexOf(t.rarity)+1],x=y.length>=2&&!!b,ee=s?b===`absurd`&&e.rank<et.absurdMerge?`Absurd merges open at rank ${et.absurdMerge}`:null:Vf();return $.jsxs(`div`,{className:`g6-item`,"data-rarity":t.rarity,style:Hf(t.rarity),children:[$.jsxs(`header`,{className:`g6-item-head`,children:[$.jsx(C$,{defId:t.defId,rarity:t.rarity,className:`big`}),$.jsxs(`div`,{children:[$.jsxs(`span`,{className:`g6-rarity`,children:[t.rarity,` · `,o.slot]}),$.jsx(`h3`,{className:`g6-item-name`,children:o.name}),$.jsxs(`span`,{className:`g6-item-level v6-num`,children:[`Lv `,t.level,`/`,100,t.locked?` · Locked`:``]})]})]}),o.description&&$.jsx(`p`,{className:`g6-dim`,children:o.description}),$.jsxs(`table`,{className:`g6-stats`,children:[$.jsx(`thead`,{children:$.jsxs(`tr`,{children:[$.jsx(`th`,{scope:`col`,children:`Stat`}),$.jsx(`th`,{scope:`col`,children:`Now`}),!l&&$.jsxs(`th`,{scope:`col`,children:[`Lv `,t.level+1]})]})}),$.jsx(`tbody`,{children:d.map(([e,n])=>$.jsxs(`tr`,{className:t.affix?.stat===e?`affix`:``,children:[$.jsx(`th`,{scope:`row`,children:jc[e]}),$.jsxs(`td`,{className:`v6-num`,children:[`+`,jf(e,n)]}),!l&&$.jsxs(`td`,{className:`v6-num g6-next`,children:[`+`,jf(e,p.get(e)??n)]})]},e))})]}),t.affix?$.jsxs(`p`,{className:`g6-affix`,children:[`Affix `,$.jsxs(`b`,{children:[`+`,jf(t.affix.stat,t.affix.value),` `,jc[t.affix.stat]]})]}):$.jsx(`p`,{className:`g6-dim`,children:`No affix. Uncommon and better drops may roll one.`}),$.jsx(`div`,{className:`g6-wearer-line`,children:n?$.jsxs($.Fragment,{children:[$.jsx(`span`,{className:`g6-mini`,children:$.jsx(Ut,{look:n.look,type:n.type})}),`Worn by `,$.jsx(`b`,{children:zf(n)})]}):`In storage, not worn.`}),$.jsxs(`div`,{className:`g6-actions`,children:[$.jsxs(`button`,{type:`button`,className:`g6-btn primary`,disabled:!!u,onClick:()=>r(e=>yc(e,t.uid),`level`),children:[$.jsx(`span`,{children:`Upgrade`}),$.jsx(Qf,{bones:c.bones,gold:c.gold}),u&&$.jsx(`small`,{children:u})]}),$.jsxs(`button`,{type:`button`,className:`g6-btn`,disabled:!!h,onClick:()=>r(e=>Ss(e,t.uid),`rankup`),children:[$.jsx(`span`,{children:t.affix?`Reforge ${jc[t.affix.stat]}`:`Add affix`}),$.jsx(Qf,{bones:m}),h&&$.jsx(`small`,{children:h})]}),a&&$.jsxs(`button`,{type:`button`,className:`g6-btn`,disabled:!!e.raid||!!e.audit,onClick:()=>a(t.uid),children:[$.jsx(`span`,{children:`Internal audit`}),$.jsx(`small`,{children:e.raid?`Not during a raid`:e.audit?`Another audit is open`:`Fight floors inside it for mastery${C1(t)?` · ${C1(t)}`:``}${t.mastery?` · +${t.mastery} mastery`:``}`})]}),x&&$.jsxs(`button`,{type:`button`,className:`g6-btn`,disabled:!!ee,onClick:()=>r(e=>Sc(e,t.uid),`rankup`),children:[$.jsxs(`span`,{children:[`Merge 3 → `,b]}),ee&&$.jsx(`small`,{children:ee})]}),$.jsx(`button`,{type:`button`,className:`g6-btn`,onClick:()=>r(e=>Cc(e,t.uid),`tap`),children:$.jsx(`span`,{children:t.locked?`Unlock`:`Lock`})}),$.jsxs(`button`,{type:`button`,className:`g6-btn danger`,disabled:!!_,onClick:()=>{i(),r(e=>ws(e,t.uid),`coin`)},children:[$.jsx(`span`,{children:`Salvage`}),$.jsx(Qf,{bones:g}),_&&$.jsx(`small`,{children:_})]}),$.jsxs(`button`,{type:`button`,className:`g6-btn danger`,disabled:!!v,onClick:()=>{i(),r(e=>Tc(e,t.uid),`coin`)},children:[$.jsx(`span`,{children:`Sell`}),$.jsx(Qf,{gold:fc(t)}),v&&$.jsx(`small`,{children:v})]})]})]})}var Dp=[{rarity:`common`,label:`Common`},{rarity:`uncommon`,label:`Uncommon & below`},{rarity:`rare`,label:`Rare & below`},{rarity:`epic`,label:`Epic & below`}];function Op({company:e,act:t,onNotice:n}){let[r,i]=l.useState(`common`),[a,o]=l.useState(null),s=Ts(e,r),c=s.reduce((e,t)=>e+fc(t),0),u=s.reduce((e,t)=>e+Cs(t),0),d=e.rank>=et.blacksmith,f=e=>{o(null),e===`sell`?(t(e=>function(e,t){let n=Ts(e,t),r=new Set(n.map(e=>e.uid)),i=n.reduce((e,t)=>e+fc(t),0);return{company:{...e,gold:e.gold+i,inventory:e.inventory.filter(e=>!r.has(e.uid))},count:n.length,gold:i}}(e,r).company,`coin`),n(`Liquidated ${s.length} item${s.length===1?``:`s`} for ${U(c)} gold.`)):(t(e=>function(e,t){ls(e);let n=Ts(e,t),r=new Set(n.map(e=>e.uid)),i=n.reduce((e,t)=>e+Cs(t),0);return{company:{...e,bones:e.bones+i,inventory:e.inventory.filter(e=>!r.has(e.uid))},count:n.length,bones:i}}(e,r).company,`coin`),n(`Salvaged ${s.length} item${s.length===1?``:`s`} for ${U(u)} bones.`))};return $.jsxs(`section`,{className:`g6-clear`,"aria-label":`Clear out spare gear`,children:[$.jsxs(`header`,{children:[$.jsx(`span`,{className:`v6-label`,children:`Clear-out sale`}),$.jsx(`small`,{children:`Spare gear only: never worn or locked items. Lock anything you want to keep.`})]}),$.jsx(`div`,{className:`g6-clear-tiers`,role:`radiogroup`,"aria-label":`Rarity to clear`,children:Dp.map(e=>$.jsx(`button`,{type:`button`,role:`radio`,"aria-checked":r===e.rarity,className:`g6-chip rarity-${e.rarity} ${r===e.rarity?`on`:``}`,onClick:()=>{i(e.rarity),o(null)},children:e.label},e.rarity))}),a?$.jsxs(`div`,{className:`g6-clear-confirm`,children:[$.jsxs(`p`,{children:[a===`sell`?`Sell ${s.length} item${s.length===1?``:`s`} for ${U(c)} gold?`:`Salvage ${s.length} item${s.length===1?``:`s`} for ${U(u)} bones?`,` This can't be undone.`]}),$.jsxs(`button`,{type:`button`,className:`g6-btn danger`,onClick:()=>f(a),children:[`Yes, `,a,` them`]}),$.jsx(`button`,{type:`button`,className:`g6-btn`,onClick:()=>o(null),children:`Cancel`})]}):$.jsxs(`div`,{className:`g6-clear-actions`,children:[$.jsxs(`button`,{type:`button`,className:`g6-btn primary`,disabled:!s.length,onClick:()=>o(`sell`),children:[`Sell `,s.length,` · `,$.jsx(Ae,{name:`gold`}),U(c)]}),$.jsx(`button`,{type:`button`,className:`g6-btn`,disabled:!s.length||!d,onClick:()=>o(`salvage`),children:d?$.jsxs($.Fragment,{children:[`Salvage `,s.length,` · `,$.jsx(`i`,{className:`g6-glyph g6-bone`,"aria-hidden":`true`}),U(u)]}):`Salvage opens at rank ${et.blacksmith}`})]})]})}function kp({company:e,worn:t,onPick:n}){let[r,i]=l.useState(`all`),[a,o]=l.useState(`rarity`),s=new Map(e.inventory.map((e,t)=>[e.uid,t])),c=e.inventory.filter(e=>r===`all`||gr(e.defId).slot===r).sort((e,t)=>{let n=he.indexOf(t.rarity)-he.indexOf(e.rarity),r=t.level-e.level,i=s.get(t.uid)-s.get(e.uid);return a===`rarity`?n||r||i:a===`level`&&(r||n)||i});return $.jsxs(`section`,{className:`g6-inventory`,"aria-label":`Inventory`,children:[$.jsxs(`div`,{className:`g6-filters`,children:[$.jsx(`div`,{className:`g6-chips`,role:`group`,"aria-label":`Slot`,children:Lf.map(e=>$.jsx(`button`,{type:`button`,className:`g6-chip`,"aria-pressed":r===e.id,onClick:()=>i(e.id),children:e.label},e.id))}),$.jsx(`div`,{className:`g6-chips`,role:`group`,"aria-label":`Sort`,children:Rf.map(e=>$.jsx(`button`,{type:`button`,className:`g6-chip sort`,"aria-pressed":a===e.id,onClick:()=>o(e.id),children:e.label},e.id))})]}),$.jsxs(`p`,{className:`g6-dim g6-count v6-num`,children:[c.length,` of `,e.inventory.length,` item`,e.inventory.length===1?``:`s`]}),c.length?$.jsx(`div`,{className:`g6-grid`,role:`list`,children:c.map(e=>{let r=t.get(e.uid);return $.jsxs(`button`,{type:`button`,role:`listitem`,className:`g6-cell`,"data-rarity":e.rarity,style:Hf(e.rarity),onClick:()=>n(e.uid),"aria-label":`${gr(e.defId).name}, ${e.rarity}, level ${e.level}${r?`, worn by ${zf(r)}`:``}${e.locked?`, locked`:``}`,children:[$.jsx(C$,{defId:e.defId,rarity:e.rarity}),$.jsx(`small`,{className:`g6-cell-lv v6-num`,children:e.level}),r&&$.jsx(`span`,{className:`g6-badge worn`,title:`Worn by ${zf(r)}`,children:$.jsx(Ut,{look:r.look,type:r.type})}),e.locked&&$.jsx(`span`,{className:`g6-badge locked`,title:`Locked`,children:$.jsx(Xf,{})}),e.affix&&$.jsx(`span`,{className:`g6-badge affix`,"aria-hidden":`true`})]},e.uid)})}):$.jsx(`p`,{className:`g6-empty`,children:e.inventory.length?`Nothing in this slot.`:`Storage is empty. Heroes drop gear when your crew downs them, and the Treasury sells chests.`})]})}function Ap({company:e,worn:t,act:n,onPick:r}){if(!Bf(e))return $.jsxs(`section`,{className:`g6-locked`,"aria-label":`Forge locked`,children:[$.jsx(Xf,{}),$.jsx(`h3`,{children:`The Forge is closed`}),$.jsxs(`p`,{children:[Vf(),`. Unlocks upgrading with bones, reforging affixes, salvaging gear for bones, merging three of a kind and Auto-merge.`]}),$.jsx(`p`,{className:`g6-dim`,children:`You can still equip, lock and sell gear, and open chests in the Treasury.`})]});let i=Gf(e),a=e.inventory.filter(e=>t.has(e.uid)).sort((e,n)=>i.indexOf(t.get(e.uid).uid)-i.indexOf(t.get(n.uid).uid)||gr(e.defId).slot.localeCompare(gr(n.defId).slot));return $.jsxs(`section`,{className:`g6-forge`,"aria-label":`Forge`,children:[$.jsxs(`h3`,{className:`g6-h`,children:[`Upgrade worn gear `,$.jsx(`small`,{children:`front-line staff first`})]}),!a.length&&$.jsx(`p`,{className:`g6-empty`,children:`Nobody is wearing anything. Try Auto-equip best gear.`}),$.jsx(`ul`,{className:`g6-forge-list`,children:a.map(i=>{let a=t.get(i.uid),o=Uf(i),s=i.level>=100,c=!s&&e.bones>=o.bones&&e.gold>=o.gold;return $.jsxs(`li`,{className:`g6-forge-row`,style:Hf(i.rarity),children:[$.jsxs(`button`,{type:`button`,className:`g6-forge-item`,onClick:()=>r(i.uid),"aria-label":`${gr(i.defId).name} details`,children:[$.jsx(C$,{defId:i.defId,rarity:i.rarity}),$.jsxs(`span`,{className:`g6-forge-copy`,children:[$.jsx(`b`,{children:gr(i.defId).name}),$.jsxs(`small`,{children:[$.jsx(`span`,{className:`g6-mini`,children:$.jsx(Ut,{look:a.look,type:a.type})}),zf(a),` · Lv `,i.level]})]})]}),$.jsx(`button`,{type:`button`,className:`g6-btn primary compact`,disabled:!c,onClick:()=>n(e=>yc(e,i.uid),`level`),"aria-label":`Upgrade ${gr(i.defId).name}`,children:s?$.jsx(`span`,{children:`Max`}):$.jsxs($.Fragment,{children:[$.jsx(`span`,{children:`Upgrade`}),$.jsx(Qf,{bones:o.bones,gold:o.gold})]})})]},i.uid)})})]})}function jp({company:e,onOpen:t}){return $.jsxs(`section`,{className:`g6-treasury`,"aria-label":`Treasury`,children:[$.jsxs(`h3`,{className:`g6-h`,children:[`Treasury `,$.jsx(`small`,{children:`chests of gear, paid in gold or gems`})]}),$.jsx(`div`,{className:`g6-chests`,children:tp.map(n=>{let r=sp(e,n.id),i=n.currency===`gold`?e.gold:e.gems,a=If(e,n);return $.jsxs(`article`,{className:`g6-chest-card`,"data-chest":n.id,children:[$.jsx(Zf,{id:n.id}),$.jsxs(`div`,{className:`g6-chest-copy`,children:[$.jsx(`span`,{className:`g6-rarity`,children:Nf[n.id]}),$.jsx(`h4`,{children:n.name}),$.jsxs(`p`,{className:`v6-num`,children:[n.items,` items · `,Ff(n)]}),a!==null&&$.jsxs(`p`,{className:`g6-pity v6-num`,children:[`Guaranteed Legendary within `,a,` chest`,a===1?``:`s`]})]}),$.jsxs(`button`,{type:`button`,className:`g6-btn primary`,disabled:i<r,onClick:()=>t(n.id),"aria-label":`Open ${n.name} for ${r} ${n.currency}`,children:[$.jsx(`span`,{children:`Open`}),n.currency===`gold`?$.jsx(Qf,{gold:r}):$.jsx(Qf,{gems:r}),i<r&&$.jsxs(`small`,{children:[`Need `,U(r-i),` more `,n.currency]})]})]},n.id)})})]})}function Mp({chest:e,items:t,onEquip:n,onClose:r}){Ia(!0,r);let i=tp.find(t=>t.id===e)?.name??`Chest`;return $.jsx(`div`,{className:`g6-reveal`,role:`dialog`,"aria-modal":`true`,"aria-label":`${i} opened`,children:$.jsxs(`div`,{className:`g6-reveal-stage`,children:[$.jsx(`h2`,{className:`g6-reveal-title`,children:i}),$.jsx(Zf,{id:e,opening:!0}),$.jsx(`ul`,{className:`g6-reveal-items`,children:t.map((e,t)=>$.jsxs(`li`,{className:`g6-reveal-item ${Mf.has(e.rarity)?`burst`:``}`,"data-rarity":e.rarity,style:{...Hf(e.rarity),animationDelay:`${900+t*180}ms`},children:[$.jsx(C$,{defId:e.defId,rarity:e.rarity,className:`big`}),$.jsx(`span`,{className:`g6-rarity`,children:e.rarity}),$.jsx(`b`,{children:gr(e.defId).name}),e.affix&&$.jsxs(`small`,{children:[`+`,jf(e.affix.stat,e.affix.value),` `,jc[e.affix.stat]]})]},e.uid))}),$.jsxs(`div`,{className:`g6-reveal-actions`,style:{animationDelay:`${900+t.length*180}ms`},children:[$.jsx(`button`,{type:`button`,className:`g6-btn primary`,onClick:n,children:$.jsx(`span`,{children:`Equip best`})}),$.jsx(`button`,{type:`button`,className:`g6-btn`,onClick:r,children:$.jsx(`span`,{children:`Done`})})]})]})})}function Np({company:e,act:t,onNotice:n=()=>{},initialTab:r=`inventory`,initialItem:i=null}){let[a,o]=l.useState(r),[s,c]=l.useState(i),[u,d]=l.useState(null),[f,p]=l.useState(null),m=l.useRef(null),h=l.useRef(!1),g=()=>{h.current=!1,p(null)},_=l.useMemo(()=>Wf(e),[e]),v=e.inventory.find(e=>e.uid===s)??null;l.useEffect(()=>{let t=m.current;if(!t||(e.chestsOpened??0)<=t.opened)return;m.current=null;let n=tp.find(e=>e.id===t.chest)?.items??0,r=e.inventory.filter(e=>!t.before.has(e.uid));p({chest:t.chest,items:r.length?r:e.inventory.slice(-n)})},[e]);let y=()=>{let r=0;try{r=gh(e).changes.length}catch(e){n(e.message);return}r?(t(e=>gh(e).company,`tap`),n(`Auto-equip: ${r} change${r===1?``:`s`}.`)):n(`Everyone already wears their best gear.`)};return $.jsxs(`div`,{className:`v4-screen g6-screen`,children:[$.jsxs(`header`,{className:`g6-head`,children:[$.jsxs(`div`,{className:`g6-balance`,"aria-label":`Forge and Treasury balances`,children:[$.jsxs(`span`,{className:`g6-res bones`,"aria-label":`Bones ${e.bones}`,children:[$.jsx(Jf,{}),$.jsx(`b`,{className:`v6-num`,children:U(e.bones)}),$.jsx(`small`,{children:`Bones`})]}),$.jsxs(`span`,{className:`g6-res gems`,"aria-label":`Gems ${e.gems}`,children:[$.jsx(Yf,{}),$.jsx(`b`,{className:`v6-num`,children:U(e.gems)}),$.jsx(`small`,{children:`Gems`})]})]}),$.jsxs(`div`,{className:`g6-head-actions`,children:[$.jsxs(`button`,{type:`button`,className:`g6-btn primary`,disabled:!!e.raid,onClick:y,children:[$.jsx(`span`,{children:`Auto-equip best gear`}),e.raid&&$.jsx(`small`,{children:`Paused during a raid`})]}),$.jsxs(`button`,{type:`button`,className:`g6-btn`,disabled:!Bf(e),onClick:()=>{let r=[];try{r=bs(e).merges}catch(e){n(e.message);return}r.length?(t(e=>bs(e).company,`rankup`),n(`${r.length} merge${r.length===1?``:`s`}: ${qf(r)}.`)):n(`Nothing to merge: no unlocked, unworn sets of three.`)},children:[$.jsx(`span`,{children:`Auto-merge`}),!Bf(e)&&$.jsx(`small`,{children:Vf()})]})]})]}),$.jsx(`nav`,{className:`g6-tabs`,role:`tablist`,"aria-label":`Gear sections`,children:[{id:`inventory`,label:`Inventory`},{id:`forge`,label:`Forge`},{id:`treasury`,label:`Treasury`}].map(t=>$.jsxs(`button`,{type:`button`,role:`tab`,"aria-selected":a===t.id,className:`g6-tab`,onClick:()=>o(t.id),children:[t.label,t.id===`forge`&&!Bf(e)&&$.jsx(Xf,{})]},t.id))}),e.audit&&!u&&$.jsxs(`button`,{type:`button`,className:`v6-handbook-row`,onClick:()=>d(e.audit.item),children:[$.jsx(`span`,{className:`v6-label`,children:`Audit in progress`}),$.jsxs(`b`,{children:[`Floor `,e.audit.floor,` · tap to continue`]})]}),a===`inventory`&&$.jsx(Op,{company:e,act:t,onNotice:n}),a===`inventory`&&$.jsx(kp,{company:e,worn:_,onPick:c}),a===`forge`&&$.jsx(Ap,{company:e,worn:_,act:t,onPick:c}),a===`treasury`&&$.jsx(Hu,{company:e,act:t}),a===`treasury`&&$.jsx(jp,{company:e,onOpen:n=>{if(m.current||h.current||f)return;h.current=!0;let r={chest:n,opened:e.chestsOpened??0,before:new Set(e.inventory.map(e=>e.uid))};m.current=r,t(e=>dp(e,n).company,`coin`),window.setTimeout(()=>{m.current===r&&(m.current=null,h.current=!1)},1500)}}),$.jsx(Wa,{open:!!v,onClose:()=>c(null),title:v?`Item file`:``,children:v&&$.jsx($f,{company:e,item:v,owner:_.get(v.uid),act:t,onClose:()=>c(null),onAudit:e=>{c(null),d(e)}})}),$.jsx(Wa,{open:!!u,onClose:()=>d(null),title:`Internal audit`,wide:!0,children:u&&$.jsx(Xd,{company:e,act:t,itemUid:e.audit?.item??u??void 0,onClose:()=>d(null)})}),f&&$.jsx(Mp,{chest:f.chest,items:f.items,onEquip:()=>{y(),g()},onClose:g})]})}function Pp({company:e,act:t}){let n=oc(e),[r,i]=l.useState(null);l.useEffect(()=>{if(r===null)return;let e=window.setTimeout(()=>i(null),900);return()=>window.clearTimeout(e)},[r]);let a=N.floors.tavern,o=a.barkeepLines[e.tavern.refresh%a.barkeepLines.length];return $.jsxs(`div`,{className:`v4-screen v4-tavern`,children:[$.jsx(w$,{id:`bg_tavern`}),$.jsx(jr,{roles:[`hr recruiter`,`recruiter`],staffKey:`recruiter`,fallbackLine:`Every hire reports to the first open post. I do the paperwork.`,className:`compact`}),$.jsxs(`div`,{className:`v4-tavern-board`,children:[$.jsx(`h2`,{children:a.boardTitle}),$.jsxs(`p`,{children:[`“`,o,`”`]}),$.jsxs(`small`,{children:[e.monsters.length,` on staff · new hires report to the first open post · new faces after every raid`]})]}),$.jsx(`div`,{className:`v4-candidates`,children:e.tavern.candidates.map((a,o)=>{let s=_r(a),c=Ce[a],l=ac(e)[o],u=n[o],d=vo(e,a,u),f=N.adventurers.personalities.find(e=>e.id===l.personality);return $.jsxs(`article`,{"data-candidate":a,"data-rarity":u,className:`v4-candidate ${Bu({type:a,rarity:u})}`,children:[$.jsx(`span`,{className:`v5-portrait big`,children:$.jsx(Ut,{look:l.look,type:a,pose:`action`})}),$.jsxs(`div`,{className:`v4-candidate-copy`,children:[$.jsxs(`strong`,{children:[l.name,` `,$.jsxs(`small`,{className:`v5-type-tag`,children:[`the `,s.name]}),` `,$.jsx(Vu,{rarity:u})]}),$.jsxs(`small`,{children:[Mc[c.role],` · `,c.attack===`magic`?`magic`:`physical`,f?` · ${f.name}: ${f.description}`:``]}),$.jsxs(`p`,{children:[$.jsxs(`b`,{children:[s.specialName,`:`]}),` `,s.specialFlavor]}),$.jsx(`q`,{children:s.hireLines[0]})]}),$.jsx(`button`,{type:`button`,className:`v4-buy`,disabled:e.gold<d||r===o,onClick:()=>{r!==o&&(i(o),t(e=>lc(e,o),`coin`))},children:r===o?`Hired ✓`:$.jsxs($.Fragment,{children:[`Hire · `,d===0?`Free`:$.jsxs($.Fragment,{children:[$.jsx(Ae,{name:`gold`}),` `,U(d)]})]})})]},`${a}-${o}`)})}),$.jsx(Hu,{company:e,act:t})]})}var Fp={version:`0.7.1`,sha:`ec5033b`,date:`2026-12-23`},Ip=()=>[`v${Fp.version}`,`build ${Fp.sha}`,Fp.date].filter(Boolean).join(` · `),Lp={home:`raids`,crew:`crew`,gear:`blacksmith`,hire:`tavern`,company:`promotion`};function Rp({onBack:e}){return Ia(!0,e),null}function zp({active:e,onBack:t}){return Ia(e,t),null}function Bp({active:e,onBack:t}){return Ia(e,t),l.useEffect(()=>{if(!e)return;let n=e=>{e.key===`Escape`&&t()};return window.addEventListener(`keydown`,n),()=>window.removeEventListener(`keydown`,n)},[e,t]),null}var Vp=[{id:`home`,label:`Home`,icon:`floor`},{id:`crew`,label:`Crew`,icon:`crew`},{id:`gear`,label:`Gear`,icon:`blacksmith`},{id:`hire`,label:`Hire`,icon:`tavern`},{id:`company`,label:`Company`,icon:`promotion`}];function Hp(e){let t=e.dungeons.filter(e=>!e.cleared).at(-1),n=Date.now(),r=_h(e),i=f.find(t=>e.attributes[t]<xr(e.rank));return{home:e.dungeons.some(t=>Cm(e,t,n).gold>0)||!!t&&wp(t).length<3,hire:e.gold>=cc(e),gear:r,company:Sr(e.attributes,e.rank)&&e.counters.raidsWon>=cn(e.rank)||!!i&&e.gold>=br(e.attributes[i]+1,e.rank)}}var Up=`dungeon-architect:v04:settings`,Wp=()=>`company-${Array.from(crypto.getRandomValues(new Uint32Array(2)),e=>e.toString(16)).join(``)}`;function Gp(){if(typeof window>`u`)return{company:Em(`ssr`),error:null};let e=ay(window.localStorage);return e.status===`ok`?{company:e.company,error:null}:e.status===`error`?{company:Em(Wp()),error:e.message}:{company:Em(Wp()),error:null}}var Kp=class extends l.Component{state={error:null};static getDerivedStateFromError(e){return{error:e}}backupAndReset=()=>{try{let e=window.localStorage.getItem(Ev);e&&window.localStorage.setItem(`${Ev}:backup-${Date.now()}`,e),window.localStorage.removeItem(Ev)}catch{}window.location.reload()};render(){return this.state.error?$.jsx(`main`,{className:`v4-app`,children:$.jsx(`div`,{className:`v4-content`,children:$.jsxs(`div`,{className:`v4-locked-card`,role:`alert`,children:[$.jsx(`h2`,{children:`The dungeon tripped over its own paperwork`}),$.jsxs(`p`,{children:[`Something went wrong: `,this.state.error.message]}),$.jsx(`p`,{children:`Your save is untouched. Try reloading first. If it keeps happening, back up the save and start a fresh company (the backup stays on this device).`}),$.jsx(`button`,{type:`button`,className:`v4-primary`,onClick:()=>window.location.reload(),children:`Reload`}),$.jsx(`button`,{type:`button`,className:`v4-secondary danger`,onClick:this.backupAndReset,children:`Back up save and start fresh`})]})})}):this.props.children}},qp=document.getElementById(`root`);if(!qp)throw Error(`Missing application root`);u.createRoot(qp).render($.jsx(l.StrictMode,{children:$.jsx(Kp,{children:$.jsx(function(){let[{company:e,error:t},n]=l.useState(Gp),[r,i]=l.useState(`home`),[a,o]=l.useState(!0),s=l.useRef(void 0);l.useEffect(()=>{let t=e.raid?.seed;t&&t!==s.current&&o(!0),s.current=t},[e.raid?.seed]);let[c,u]=l.useState(null),[d,f]=l.useState(null),[p,m]=l.useState([]),[h,g]=l.useState(!1),[_,v]=l.useState(()=>{try{return{sound:!0,haptics:!0,speed:1,autopilot:`off`,...JSON.parse(window.localStorage.getItem(Up)??`{}`)}}catch{return{sound:!0,haptics:!0,speed:1,autopilot:`off`}}}),y=l.useRef(!!t);l.useEffect(()=>{Lr(_.sound),Ur(_.haptics);try{window.localStorage.setItem(Up,JSON.stringify(_))}catch{}},[_]),l.useEffect(()=>{if(!y.current)try{oy(window.localStorage,e)}catch{u(`Progress could not be saved on this device.`)}},[e]),l.useEffect(()=>{if(!c)return;let e=window.setTimeout(()=>u(null),2600);return()=>window.clearTimeout(e)},[c]);let b=l.useCallback((e,t)=>{n(n=>{try{let r=e(n.company);r.rank>n.company.rank&&window.setTimeout(()=>f(r.rank),0);let i=r.monsters.filter(e=>(n.company.monsters.find(t=>t.uid===e.uid)?.level??e.level)<e.level),a=i.length>0;return a&&window.setTimeout(()=>m(e=>[...e,...i.slice(0,3).map(e=>({key:`${e.uid}:${e.level}:${Date.now()}`,uid:e.uid,level:e.level}))].slice(-3)),0),t&&Vr(a?`level`:t),Wr(8),{...n,company:r}}catch(e){return window.setTimeout(()=>u(e.message),0),Vr(`miss`),n}})},[]),x=!!e.raid&&a,ee=l.useCallback(()=>g(!1),[]),te=l.useRef(null);l.useLayoutEffect(()=>{te.current?.scrollTo?.(0,0)},[r]);let S=l.useCallback(()=>f(null),[]),C=l.useMemo(()=>Hp(e),[e]),w=$.jsx(Zl,{company:e,act:b,speed:_.speed,onSpeed:e=>v(t=>({...t,speed:e})),autopilot:_.autopilot,onAutopilot:e=>v(t=>({...t,autopilot:e})),showRaid:a,onRaidOpen:o});return x?$.jsxs(`main`,{className:`v4-app v6-raid-mode`,children:[$.jsx(`div`,{className:`v4-content v6-raid-content`,children:w}),c&&$.jsx(`div`,{className:`v4-toast`,role:`status`,children:c}),$.jsx(Rp,{onBack:()=>o(!1)})]}):$.jsxs(`main`,{className:`v4-app`,children:[$.jsxs(`header`,{className:`v4-header`,children:[$.jsxs(`button`,{type:`button`,className:`v4-header-rank v6-rank-button`,onClick:()=>{Vr(`tap`),i(`company`)},"aria-label":`Company and rank`,children:[$.jsx(Me,{rank:e.rank}),$.jsxs(`span`,{children:[$.jsxs(`small`,{children:[`Rank `,e.rank]}),$.jsx(`b`,{children:yr(e.rank)})]})]}),$.jsxs(`div`,{className:`v4-wallet`,children:[$.jsxs(`span`,{"aria-label":`Gold ${e.gold}`,children:[$.jsx(Ae,{name:`gold`}),U(e.gold)]}),$.jsxs(`span`,{"aria-label":`Souls ${e.souls}`,children:[$.jsx(Ae,{name:`soul`}),U(e.souls)]}),$.jsxs(`span`,{"aria-label":`Bones ${e.bones}`,className:`v6-wallet-extra`,children:[$.jsx(`i`,{className:`g6-glyph g6-bone`,"aria-hidden":`true`}),U(e.bones)]}),$.jsxs(`span`,{"aria-label":`Gems ${e.gems}`,className:`v6-wallet-extra`,children:[$.jsx(`i`,{className:`g6-glyph g6-gem`,"aria-hidden":`true`}),U(e.gems)]})]}),$.jsx(Hs,{topic:Lp[r],className:`v4-icon-button`}),$.jsx(`button`,{type:`button`,className:`v4-icon-button`,"aria-label":`Settings`,onClick:()=>g(!0),children:`⚙`})]}),$.jsxs(`div`,{className:`v4-content`,ref:te,children:[t&&$.jsxs(`div`,{className:`v4-banner`,role:`alert`,children:[`Your saved company couldn’t be read (`,t,`). It has not been changed. Playing here won’t save until you start a new company in Settings.`]}),e.raid&&!a&&$.jsxs(`button`,{type:`button`,className:`v6-raid-pill`,onClick:()=>{Vr(`tap`),i(`home`),o(!0)},children:[`Raid in progress · `,$.jsx(`b`,{children:`Return`})]}),r===`home`&&w,r===`crew`&&$.jsx($u,{company:e,act:b,onNotice:u}),r===`company`&&$.jsx(Wd,{company:e,act:b,onNotice:u}),r===`gear`&&$.jsx(Np,{company:e,act:b,onNotice:u}),r===`hire`&&$.jsx(Pp,{company:e,act:b})]}),$.jsx(`nav`,{className:`v4-tabs`,"aria-label":`Main`,children:Vp.map(e=>$.jsxs(`button`,{type:`button`,"aria-current":r===e.id?`page`:void 0,onClick:()=>{Vr(`tap`),i(e.id)},children:[$.jsx(Ae,{name:e.icon}),$.jsx(`span`,{children:e.label}),C[e.id]&&$.jsx(`i`,{className:`v4-tab-dot`,"aria-label":`Something to do`})]},e.id))}),$.jsx(zp,{active:r!==`home`,onBack:()=>i(`home`)}),(r===`crew`||r===`gear`||r===`hire`||r===`company`)&&$.jsx(Ks,{screen:r,company:e,act:b}),$.jsx(Bp,{active:h,onBack:ee}),$.jsx(Bp,{active:d!==null,onBack:S}),r===`company`&&$.jsx(Ws,{id:`soul_tuning`,company:e,act:b,when:As(e,`soul_tuning`)}),r===`gear`&&(()=>{let t=js(e,[`blacksmith`,`treasury`],{chestAffordable:tp.some(t=>(t.currency===`gold`?e.gold:e.gems)>=sp(e,t.id))});return t?$.jsx(Ws,{id:t,company:e,act:b}):null})(),c&&$.jsx(`div`,{className:`v4-toast`,role:`status`,children:c}),p.length>0&&$.jsx(`div`,{className:`v5-levelups`,"aria-live":`polite`,children:p.map(t=>{let n=e.monsters.find(e=>e.uid===t.uid);return n?$.jsxs(`div`,{className:`v5-levelup`,onAnimationEnd:()=>m(e=>e.filter(e=>e.key!==t.key)),children:[$.jsx(`span`,{className:`v5-portrait`,children:$.jsx(Ut,{look:n.look,type:n.type,pose:`action`})}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:n.name??_r(n.type).name}),$.jsxs(`small`,{children:[`reached level `,t.level,`!`]})]})]},t.key):null})}),d&&$.jsxs(`div`,{className:`v4-ceremony`,role:`dialog`,"aria-label":`Promotion`,children:[$.jsx(`div`,{className:`v4-confetti`,"aria-hidden":`true`,children:Array.from({length:24},(e,t)=>$.jsx(`i`,{style:{"--i":t}},t))}),$.jsx(Me,{rank:d}),$.jsxs(`div`,{className:`v5-applause`,children:[$.jsx(jr,{roles:[`executive assistant`],staffKey:`promo-a`,className:`compact`}),$.jsx(jr,{roles:[`pr executive`],staffKey:`promo-b`,className:`compact`})]}),$.jsx(`small`,{children:`Promotion`}),$.jsx(`h2`,{children:yr(d)}),$.jsx(`p`,{children:N.company.ranks.find(e=>e.rank===d)?.promotionSpeech}),d===et.soulTuning&&$.jsx(`p`,{className:`v4-unlock`,children:`Unlocked: soul fine-tuning!`}),d===et.blacksmith&&$.jsx(`p`,{className:`v4-unlock`,children:`Unlocked: the Blacksmith — level up and merge your gear!`}),(d===3||d===6)&&$.jsx(`p`,{className:`v4-unlock`,children:`Unlocked: +1 desk in every boss room!`}),d===5&&$.jsx(`p`,{className:`v4-unlock`,children:`Unlocked: rarer tavern hires!`}),d===4&&$.jsx(`p`,{className:`v4-unlock`,children:`Unlocked: managers bank up to 12 hours of passive income!`}),$.jsx(`button`,{type:`button`,className:`v4-primary v4-big`,onClick:()=>f(null),children:`Back to work`})]}),h&&$.jsx(`div`,{className:`v4-sheet-backdrop`,onClick:()=>g(!1),children:$.jsxs(`div`,{className:`v4-sheet`,role:`dialog`,"aria-label":`Settings`,onClick:e=>e.stopPropagation(),children:[$.jsx(`h2`,{children:`Settings`}),$.jsxs(`label`,{className:`v4-toggle`,children:[$.jsx(`input`,{type:`checkbox`,checked:_.sound,onChange:e=>v(t=>({...t,sound:e.target.checked}))}),` Sound effects`]}),$.jsxs(`label`,{className:`v4-toggle`,children:[$.jsx(`input`,{type:`checkbox`,checked:_.haptics,onChange:e=>v(t=>({...t,haptics:e.target.checked}))}),` Vibration`]}),$.jsxs(`p`,{className:`v4-muted v6-build-stamp`,children:[`Dungeon Architect `,Ip(),$.jsx(`br`,{}),$.jsx(`small`,{children:`Compare this with the latest release Claude announces to know you are up to date.`})]}),$.jsx(`button`,{type:`button`,className:`v4-secondary danger`,onClick:function(){if(window.confirm(`Start a brand-new company? Your current progress on this device will be replaced.`)){try{let e=window.localStorage.getItem(Ev);e&&window.localStorage.setItem(`${Ev}:backup`,e)}catch{}y.current=!1,n({company:Em(Wp()),error:null}),g(!1),i(`home`)}},children:`Start a new company`}),$.jsx(`button`,{type:`button`,className:`v4-primary`,onClick:()=>g(!1),children:`Done`})]})})]})},{})})}));