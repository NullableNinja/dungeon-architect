var e=(e,t)=>()=>(t||(e((t={exports:{}}).exports,t,t.exports),e=null),t.exports);(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var t=e((e=>{var t=Symbol.for(`react.transitional.element`),n=Symbol.for(`react.portal`),r=Symbol.for(`react.fragment`),i=Symbol.for(`react.strict_mode`),a=Symbol.for(`react.profiler`),o=Symbol.for(`react.consumer`),s=Symbol.for(`react.context`),c=Symbol.for(`react.forward_ref`),l=Symbol.for(`react.suspense`),u=Symbol.for(`react.memo`),d=Symbol.for(`react.lazy`),f=Symbol.for(`react.activity`),p=Symbol.for(`react.view_transition`),m=Symbol.iterator,h={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},g=Object.assign,_={};function v(e,t,n){this.props=e,this.context=t,this.refs=_,this.updater=n||h}v.prototype.isReactComponent={},v.prototype.setState=function(e,t){if(typeof e!=`object`&&typeof e!=`function`&&e!=null)throw Error(`takes an object of state variables to update or a function which returns an object of state variables.`);this.updater.enqueueSetState(this,e,t,`setState`)},v.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,`forceUpdate`)};function y(){}y.prototype=v.prototype;function b(e,t,n){this.props=e,this.context=t,this.refs=_,this.updater=n||h}var x=b.prototype=new y;x.constructor=b,g(x,v.prototype),x.isPureReactComponent=!0;var S=Array.isArray;function C(){}var w={H:null,A:null,T:null,S:null},T=Object.prototype.hasOwnProperty;function E(e,n,r){var i=r.ref;return{$$typeof:t,type:e,key:n,ref:i===void 0?null:i,props:r}}function ee(e){return typeof e==`object`&&!!e&&e.$$typeof===t}var D=/\/+/g;function te(e,t){return typeof e==`object`&&e&&e.key!=null?function(e){var t={"=":`=0`,":":`=2`};return`$`+e.replace(/[=:]/g,function(e){return t[e]})}(``+e.key):t.toString(36)}function O(e){switch(e.status){case`fulfilled`:return e.value;case`rejected`:throw e.reason;default:switch(typeof e.status==`string`?e.then(C,C):(e.status=`pending`,e.then(function(t){e.status===`pending`&&(e.status=`fulfilled`,e.value=t)},function(t){e.status===`pending`&&(e.status=`rejected`,e.reason=t)})),e.status){case`fulfilled`:return e.value;case`rejected`:throw e.reason}}throw e}function ne(e,r,i,a,o){var s=typeof e;(s===`undefined`||s===`boolean`)&&(e=null);var c=!1;if(e===null)c=!0;else switch(s){case`bigint`:case`string`:case`number`:c=!0;break;case`object`:switch(e.$$typeof){case t:case n:c=!0;break;case d:return c=e._init,ne(c(e._payload),r,i,a,o)}}if(c)return o=o(e),c=a===``?`.`+te(e,0):a,S(o)?(i=``,c!=null&&(i=c.replace(D,`$&/`)+`/`),ne(o,r,i,``,function(e){return e})):o!=null&&(ee(o)&&(o=function(e,t){return E(e.type,t,e.props)}(o,i+(o.key==null||e&&e.key===o.key?``:(``+o.key).replace(D,`$&/`)+`/`)+c)),r.push(o)),1;c=0;var l=a===``?`.`:a+`:`;if(S(e))for(var u=0;u<e.length;u++)a=e[u],s=l+te(a,u),c+=ne(a,r,i,s,o);else if(typeof(u=function(e){return typeof e!=`object`||!e?null:typeof(e=m&&e[m]||e[`@@iterator`])==`function`?e:null}(e))==`function`)for(e=u.call(e),u=0;!(a=e.next()).done;)a=a.value,s=l+te(a,u++),c+=ne(a,r,i,s,o);else if(s===`object`){if(typeof e.then==`function`)return ne(O(e),r,i,a,o);throw r=String(e),Error(`Objects are not valid as a React child (found: `+(r===`[object Object]`?`object with keys {`+Object.keys(e).join(`, `)+`}`:r)+`). If you meant to render a collection of children, use an array instead.`)}return c}function re(e,t,n){if(e==null)return e;var r=[],i=0;return ne(e,r,``,``,function(e){return t.call(n,e,i++)}),r}function ie(e){if(e._status===-1){var t=(0,e._result)();t.then(function(n){(e._status===0||e._status===-1)&&(e._status=1,e._result=n,t.status===void 0&&(t.status=`fulfilled`,t.value=n))},function(n){(e._status===0||e._status===-1)&&(e._status=2,e._result=n,t.status===void 0&&(t.status=`rejected`,t.reason=n))}),e._status===-1&&(e._status=0,e._result=t)}if(e._status===1)return e._result.default;throw e._result}var ae=typeof reportError==`function`?reportError:function(e){if(typeof window==`object`&&typeof window.ErrorEvent==`function`){var t=new window.ErrorEvent(`error`,{bubbles:!0,cancelable:!0,message:typeof e==`object`&&e&&typeof e.message==`string`?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process==`object`&&typeof process.emit==`function`){process.emit(`uncaughtException`,e);return}console.error(e)};function oe(e){var t=w.T,n={};n.types=t===null?null:t.types,w.T=n;try{var r=e(),i=w.S;i!==null&&i(n,r),typeof r==`object`&&r&&typeof r.then==`function`&&r.then(C,ae)}catch(e){ae(e)}finally{t!==null&&n.types!==null&&(t.types=n.types),w.T=t}}function se(e){var t=w.T;if(t!==null){var n=t.types;n===null?t.types=[e]:n.indexOf(e)===-1&&n.push(e)}else oe(se.bind(null,e))}var ce={map:re,forEach:function(e,t,n){re(e,function(){t.apply(this,arguments)},n)},count:function(e){var t=0;return re(e,function(){t++}),t},toArray:function(e){return re(e,function(e){return e})||[]},only:function(e){if(!ee(e))throw Error(`React.Children.only expected to receive a single React element child.`);return e}};e.Activity=f,e.Children=ce,e.Component=v,e.Fragment=r,e.Profiler=a,e.PureComponent=b,e.StrictMode=i,e.Suspense=l,e.ViewTransition=p,e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=w,e.__COMPILER_RUNTIME={__proto__:null,c:function(e){return w.H.useMemoCache(e)}},e.addTransitionType=se,e.cache=function(e){return function(){return e.apply(null,arguments)}},e.cacheSignal=function(){return null},e.cloneElement=function(e,t,n){if(e==null)throw Error(`The argument must be a React element, but you passed `+e+`.`);var r=g({},e.props),i=e.key;if(t!=null)for(a in t.key!==void 0&&(i=``+t.key),t)!T.call(t,a)||a===`key`||a===`__self`||a===`__source`||a===`ref`&&t.ref===void 0||(r[a]=t[a]);var a=arguments.length-2;if(a===1)r.children=n;else if(1<a){for(var o=Array(a),s=0;s<a;s++)o[s]=arguments[s+2];r.children=o}return E(e.type,i,r)},e.createContext=function(e){return e={$$typeof:s,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null},e.Provider=e,e.Consumer={$$typeof:o,_context:e},e},e.createElement=function(e,t,n){var r,i={},a=null;if(t!=null)for(r in t.key!==void 0&&(a=``+t.key),t)T.call(t,r)&&r!==`key`&&r!==`__self`&&r!==`__source`&&(i[r]=t[r]);var o=arguments.length-2;if(o===1)i.children=n;else if(1<o){for(var s=Array(o),c=0;c<o;c++)s[c]=arguments[c+2];i.children=s}if(e&&e.defaultProps)for(r in o=e.defaultProps)i[r]===void 0&&(i[r]=o[r]);return E(e,a,i)},e.createRef=function(){return{current:null}},e.forwardRef=function(e){return{$$typeof:c,render:e}},e.isValidElement=ee,e.lazy=function(e){return{$$typeof:d,_payload:{_status:-1,_result:e},_init:ie}},e.memo=function(e,t){return{$$typeof:u,type:e,compare:t===void 0?null:t}},e.startTransition=oe,e.unstable_useCacheRefresh=function(){return w.H.useCacheRefresh()},e.use=function(e){return w.H.use(e)},e.useActionState=function(e,t,n){return w.H.useActionState(e,t,n)},e.useCallback=function(e,t){return w.H.useCallback(e,t)},e.useContext=function(e){return w.H.useContext(e)},e.useDebugValue=function(){},e.useDeferredValue=function(e,t){return w.H.useDeferredValue(e,t)},e.useEffect=function(e,t){return w.H.useEffect(e,t)},e.useEffectEvent=function(e){return w.H.useEffectEvent(e)},e.useId=function(){return w.H.useId()},e.useImperativeHandle=function(e,t,n){return w.H.useImperativeHandle(e,t,n)},e.useInsertionEffect=function(e,t){return w.H.useInsertionEffect(e,t)},e.useLayoutEffect=function(e,t){return w.H.useLayoutEffect(e,t)},e.useMemo=function(e,t){return w.H.useMemo(e,t)},e.useOptimistic=function(e,t){return w.H.useOptimistic(e,t)},e.useReducer=function(e,t,n){return w.H.useReducer(e,t,n)},e.useRef=function(e){return w.H.useRef(e)},e.useState=function(e){return w.H.useState(e)},e.useSyncExternalStore=function(e,t,n){return w.H.useSyncExternalStore(e,t,n)},e.useTransition=function(){return w.H.useTransition()},e.version=`19.3.1`})),n=e(((e,n)=>{n.exports=t()})),r=e((e=>{function t(e,t){var n=e.length;for(e.push(t);0<n;){var r=n-1>>>1,a=e[r];if(0<i(a,t))e[r]=t,e[n]=a,n=r;else break}}function n(e){return e.length===0?null:e[0]}function r(e){if(e.length===0)return null;var t=e[0],n=e.pop();if(n!==t){e[0]=n;for(var r=0,a=e.length,o=a>>>1;r<o;){var s=2*(r+1)-1,c=e[s],l=s+1,u=e[l];if(0>i(c,n))l<a&&0>i(u,c)?(e[r]=u,e[l]=n,r=l):(e[r]=c,e[s]=n,r=s);else if(l<a&&0>i(u,n))e[r]=u,e[l]=n,r=l;else break}}return t}function i(e,t){var n=e.sortIndex-t.sortIndex;return n===0?e.id-t.id:n}if(e.unstable_now=void 0,typeof performance==`object`&&typeof performance.now==`function`){var a=performance;e.unstable_now=function(){return a.now()}}else{var o=Date,s=o.now();e.unstable_now=function(){return o.now()-s}}var c=[],l=[],u=1,d=null,f=3,p=!1,m=!1,h=!1,g=!1,_=typeof setTimeout==`function`?setTimeout:null,v=typeof clearTimeout==`function`?clearTimeout:null,y=typeof setImmediate<`u`?setImmediate:null;function b(e){for(var i=n(l);i!==null;){if(i.callback===null)r(l);else if(i.startTime<=e)r(l),i.sortIndex=i.expirationTime,t(c,i);else break;i=n(l)}}function x(e){if(h=!1,b(e),!m){if(n(c)!==null)m=!0,S||(S=!0,D());else{var t=n(l);t!==null&&ne(x,t.startTime-e)}}}var S=!1,C=-1,w=5,T=-1;function E(){return g?!0:!(e.unstable_now()-T<w)}function ee(){if(g=!1,S){var t=e.unstable_now();T=t;var i=!0;try{e:{m=!1,h&&(h=!1,v(C),C=-1),p=!0;var a=f;try{t:{for(b(t),d=n(c);d!==null&&!(d.expirationTime>t&&E());){var o=d.callback;if(typeof o==`function`){d.callback=null,f=d.priorityLevel;var s=o(d.expirationTime<=t);if(t=e.unstable_now(),typeof s==`function`){d.callback=s,b(t),i=!0;break t}d===n(c)&&r(c),b(t)}else r(c);d=n(c)}if(d!==null)i=!0;else{var u=n(l);u!==null&&ne(x,u.startTime-t),i=!1}}break e}finally{d=null,f=a,p=!1}i=void 0}}finally{i?D():S=!1}}}var D;if(typeof y==`function`)D=function(){y(ee)};else if(typeof MessageChannel<`u`){var te=new MessageChannel,O=te.port2;te.port1.onmessage=ee,D=function(){O.postMessage(null)}}else D=function(){_(ee,0)};function ne(t,n){C=_(function(){t(e.unstable_now())},n)}e.unstable_IdlePriority=5,e.unstable_ImmediatePriority=1,e.unstable_LowPriority=4,e.unstable_NormalPriority=3,e.unstable_Profiling=null,e.unstable_UserBlockingPriority=2,e.unstable_cancelCallback=function(e){e.callback=null},e.unstable_forceFrameRate=function(e){0>e||125<e?console.error(`forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported`):w=0<e?Math.floor(1e3/e):5},e.unstable_getCurrentPriorityLevel=function(){return f},e.unstable_next=function(e){switch(f){case 1:case 2:case 3:var t=3;break;default:t=f}var n=f;f=t;try{return e()}finally{f=n}},e.unstable_requestPaint=function(){g=!0},e.unstable_runWithPriority=function(e,t){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var n=f;f=e;try{return t()}finally{f=n}},e.unstable_scheduleCallback=function(r,i,a){var o=e.unstable_now();switch(typeof a==`object`&&a?(a=a.delay,a=typeof a==`number`&&0<a?o+a:o):a=o,r){case 1:var s=-1;break;case 2:s=250;break;case 5:s=0x3fffffff;break;case 4:s=1e4;break;default:s=5e3}return s=a+s,r={id:u++,callback:i,priorityLevel:r,startTime:a,expirationTime:s,sortIndex:-1},a>o?(r.sortIndex=a,t(l,r),n(c)===null&&r===n(l)&&(h?(v(C),C=-1):h=!0,ne(x,a-o))):(r.sortIndex=s,t(c,r),m||p||(m=!0,S||(S=!0,D()))),r},e.unstable_shouldYield=E,e.unstable_wrapCallback=function(e){var t=f;return function(){var n=f;f=t;try{return e.apply(this,arguments)}finally{f=n}}}})),i=e(((e,t)=>{t.exports=r()})),a=e((e=>{var t=n();function r(e){var t=`https://react.dev/errors/`+e;if(1<arguments.length){t+=`?args[]=`+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+=`&args[]=`+encodeURIComponent(arguments[n])}return`Minified React error #`+e+`; visit `+t+` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`}function i(){}var a={d:{f:i,r:function(){throw Error(r(522))},D:i,C:i,L:i,m:i,X:i,S:i,M:i},p:0,findDOMNode:null},o=Symbol.for(`react.portal`),s=Symbol.for(`react.recoverable`),c=Symbol.for(`react.optimistic_key`),l=t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function u(e,t){if(e===`font`)return``;if(typeof t==`string`)return t===`use-credentials`?t:``}e.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=a,e.browser=function(e){return{$$typeof:s,_reason:e}},e.createPortal=function(e,t){var n=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)throw Error(r(299));return function(e,t,n){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:o,key:r==null?null:r===c?c:``+r,children:e,containerInfo:t,implementation:n}}(e,t,null,n)},e.flushSync=function(e){var t=l.T,n=a.p;try{if(l.T=null,a.p=2,e)return e()}finally{l.T=t,a.p=n,a.d.f()}},e.preconnect=function(e,t){typeof e==`string`&&(t?(t=t.crossOrigin,t=typeof t==`string`?t===`use-credentials`?t:``:void 0):t=null,a.d.C(e,t))},e.prefetchDNS=function(e){typeof e==`string`&&a.d.D(e)},e.preinit=function(e,t){if(typeof e==`string`&&t&&typeof t.as==`string`){var n=t.as,r=u(n,t.crossOrigin),i=typeof t.integrity==`string`?t.integrity:void 0,o=typeof t.fetchPriority==`string`?t.fetchPriority:void 0;n===`style`?a.d.S(e,typeof t.precedence==`string`?t.precedence:void 0,{crossOrigin:r,integrity:i,fetchPriority:o}):n===`script`&&a.d.X(e,{crossOrigin:r,integrity:i,fetchPriority:o,nonce:typeof t.nonce==`string`?t.nonce:void 0})}},e.preinitModule=function(e,t){if(typeof e==`string`){if(typeof t==`object`&&t){if(t.as==null||t.as===`script`){var n=u(t.as,t.crossOrigin);a.d.M(e,{crossOrigin:n,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0,fetchPriority:typeof t.fetchPriority==`string`?t.fetchPriority:void 0})}}else t??a.d.M(e)}},e.preload=function(e,t){if(typeof e==`string`&&typeof t==`object`&&t&&typeof t.as==`string`){var n=t.as,r=u(n,t.crossOrigin);a.d.L(e,n,{crossOrigin:r,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0,type:typeof t.type==`string`?t.type:void 0,fetchPriority:typeof t.fetchPriority==`string`?t.fetchPriority:void 0,referrerPolicy:typeof t.referrerPolicy==`string`?t.referrerPolicy:void 0,imageSrcSet:typeof t.imageSrcSet==`string`?t.imageSrcSet:void 0,imageSizes:typeof t.imageSizes==`string`?t.imageSizes:void 0,media:typeof t.media==`string`?t.media:void 0})}},e.preloadModule=function(e,t){if(typeof e==`string`){if(t){var n=u(t.as,t.crossOrigin);a.d.m(e,{as:typeof t.as==`string`&&t.as!==`script`?t.as:void 0,crossOrigin:n,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0,fetchPriority:typeof t.fetchPriority==`string`?t.fetchPriority:void 0})}else a.d.m(e)}},e.requestFormReset=function(e){a.d.r(e)},e.unstable_batchedUpdates=function(e,t){return e(t)},e.useFormState=function(e,t,n){return l.H.useFormState(e,t,n)},e.useFormStatus=function(){return l.H.useHostTransitionStatus()},e.version=`19.3.1`})),o=e(((e,t)=>{function n(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE==`function`)try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n)}catch(e){console.error(e)}}n(),t.exports=a()})),s=e((e=>{var t=i(),r=n(),a=o();function s(e){var t=`https://react.dev/errors/`+e;if(1<arguments.length){t+=`?args[]=`+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+=`&args[]=`+encodeURIComponent(arguments[n])}return`Minified React error #`+e+`; visit `+t+` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`}function c(e){for(var t=e,n=t;n&&!n.alternate;)(t=n).flags&4098&&(e=t.return),n=t.return;for(;t.return;)t=t.return;return t.tag===3?e:null}function l(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate)!==null&&(t=e.memoizedState),t!==null)return t.dehydrated}return null}function u(e){if(e.tag===31){var t=e.memoizedState;if(t===null&&(e=e.alternate)!==null&&(t=e.memoizedState),t!==null)return t.dehydrated}return null}function d(e){if(c(e)!==e)throw Error(s(188))}function f(e){var t=e.alternate;if(!t){if((t=c(e))===null)throw Error(s(188));return t===e?e:null}for(var n=e,r=t;;){var i=n.return;if(i===null)break;var a=i.alternate;if(a===null){if((r=i.return)!==null){n=r;continue}break}if(i.child===a.child){for(a=i.child;a;){if(a===n)return d(i),e;if(a===r)return d(i),t;a=a.sibling}throw Error(s(188))}if(n.return!==r.return)n=i,r=a;else{for(var o=!1,l=i.child;l;){if(l===n){o=!0,n=i,r=a;break}if(l===r){o=!0,r=i,n=a;break}l=l.sibling}if(!o){for(l=a.child;l;){if(l===n){o=!0,n=a,r=i;break}if(l===r){o=!0,r=a,n=i;break}l=l.sibling}if(!o)throw Error(s(189))}}if(n.alternate!==r)throw Error(s(190))}if(n.tag!==3)throw Error(s(188));return n.stateNode.current===n?e:t}function p(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e;for(e=e.child;e!==null;){if((t=p(e))!==null)return t;e=e.sibling}return null}function m(e,t,n,r,i,a){for(;e!==null;){if((e.tag===5||e.tag===27||e.tag===6)&&n(e,r,i,a)||(e.tag!==22||e.memoizedState===null)&&(t||e.tag!==5&&e.tag!==27)&&m(e.child,t,n,r,i,a))return!0;e=e.sibling}return!1}function h(e){for(e=e.return;e!==null;){if(e.tag===3||e.tag===5||e.tag===27)return e;e=e.return}return null}function g(e){var t=!1;for(e=e.return;e!==null&&(e.tag===4&&(t=!0),e.tag!==3&&e.tag!==5&&e.tag!==27);)e=e.return;return t}function _(e){var t=[null,null],n=h(e);return n===null||v(t,e,n.child,{foundSelf:!1}),t}function v(e,t,n,r){for(;n!==null;){if(n===t)r.foundSelf=!0;else if(n.tag===5||n.tag===27||n.tag===6){if(r.foundSelf)return e[1]=n,!0;e[0]=n}else if((n.tag!==22||n.memoizedState===null)&&v(e,t,n.child,r))return!0;n=n.sibling}return!1}function y(e){switch(e.tag){case 5:case 27:case 6:return e.stateNode;case 3:return e.stateNode.containerInfo;default:throw Error(s(559))}}var b=null,x=null;function S(e,t,n){return e===n||e===t&&(b=e,!0)}function C(e,t,n){return e===n?(x=e,!1):e===t&&(x!==null&&(b=e),!0)}function w(e){if(e===null)return null;do e=e===null?null:e.return;while(e&&e.tag!==5&&e.tag!==27&&e.tag!==3);return e||null}function T(e,t,n){for(var r=0,i=e;i;i=n(i))r++;i=0;for(var a=t;a;a=n(a))i++;for(;0<r-i;)e=n(e),r--;for(;0<i-r;)t=n(t),i--;for(;r--;){if(e===t||t!==null&&e===t.alternate)return e;e=n(e),t=n(t)}return null}var E=Object.assign,ee=Symbol.for(`react.element`),D=Symbol.for(`react.transitional.element`),te=Symbol.for(`react.portal`),O=Symbol.for(`react.fragment`),ne=Symbol.for(`react.strict_mode`),re=Symbol.for(`react.profiler`),ie=Symbol.for(`react.consumer`),ae=Symbol.for(`react.context`),oe=Symbol.for(`react.forward_ref`),se=Symbol.for(`react.suspense`),ce=Symbol.for(`react.suspense_list`),le=Symbol.for(`react.memo`),ue=Symbol.for(`react.lazy`),de=Symbol.for(`react.activity`),fe=Symbol.for(`react.legacy_hidden`),pe=Symbol.for(`react.memo_cache_sentinel`),me=Symbol.for(`react.view_transition`),he=Symbol.for(`react.recoverable`),k=Symbol.iterator;function ge(e){return typeof e!=`object`||!e?null:typeof(e=k&&e[k]||e[`@@iterator`])==`function`?e:null}var A=Symbol.for(`react.client.reference`);function j(e){if(e==null)return null;if(typeof e==`function`)return e.$$typeof===A?null:e.displayName||e.name||null;if(typeof e==`string`)return e;switch(e){case O:return`Fragment`;case re:return`Profiler`;case ne:return`StrictMode`;case se:return`Suspense`;case ce:return`SuspenseList`;case de:return`Activity`;case me:return`ViewTransition`}if(typeof e==`object`)switch(e.$$typeof){case te:return`Portal`;case ae:return e.displayName||`Context`;case ie:return(e._context.displayName||`Context`)+`.Consumer`;case oe:var t=e.render;return e=e.displayName,e||=(e=t.displayName||t.name||``)===``?`ForwardRef`:`ForwardRef(`+e+`)`;case le:return(t=e.displayName||null)===null?j(e.type)||`Memo`:t;case ue:t=e._payload,e=e._init;try{return j(e(t))}catch{}}return null}var _e=Array.isArray,M=r.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,N=a.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,ve={pending:!1,data:null,method:null,action:null},ye=[],be=-1;function xe(e){return{current:e}}function Se(e){0>be||(e.current=ye[be],ye[be]=null,be--)}function P(e,t){be++,ye[be]=e.current,e.current=t}var Ce=xe(null),we=xe(null),Te=xe(null),Ee=xe(null);function et(e,t){switch(P(Te,t),P(we,e),P(Ce,null),t.nodeType){case 9:case 11:e=(e=t.documentElement)&&(e=e.namespaceURI)?ib(e):0;break;default:if(e=t.tagName,t=t.namespaceURI)t=ib(t),e=ab(t,e);else switch(e){case`svg`:e=1;break;case`math`:e=2;break;default:e=0}}Se(Ce),P(Ce,e)}function tt(){Se(Ce),Se(we),Se(Te)}function nt(e){var t=e.memoizedState;t!==null&&(_5._currentValue=t.memoizedState,P(Ee,e)),t=Ce.current;var n=ab(t,e.type);t!==n&&(P(we,e),P(Ce,n))}function rt(e){we.current===e&&(Se(Ce),Se(we)),Ee.current===e&&(Se(Ee),_5._currentValue=ve)}var it,at;function ot(e){if(it===void 0)try{throw Error()}catch(e){var t=e.stack.trim().match(/\n( *(at )?)/);it=t&&t[1]||``,at=-1<e.stack.indexOf(`
    at`)?` (<anonymous>)`:-1<e.stack.indexOf(`@`)?`@unknown:0:0`:``}return`
`+it+e+at}var st=!1;function ct(e,t){if(!e||st)return``;st=!0;var n=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var r={DetermineComponentFrameRoot:function(){try{if(t){var n=function(){throw Error()};if(Object.defineProperty(n.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==`object`&&Reflect.construct){try{Reflect.construct(n,[])}catch(e){var r=e}Reflect.construct(e,[],n)}else{try{n.call()}catch(e){r=e}n=!1;try{var i=Object.getOwnPropertyDescriptor(e.prototype,`props`);Object.defineProperty(e.prototype,"props",{configurable:!0,set:function(){throw Error()}}),n=!0,new e}finally{n&&(i===void 0?delete e.prototype.props:Object.defineProperty(e.prototype,"props",i))}}}else{try{throw Error()}catch(e){r=e}(n=e())&&typeof n.catch==`function`&&n.catch(function(){})}}catch(e){if(e&&r&&typeof e.stack==`string`)return[e.stack,r.stack]}return[null,null]}};r.DetermineComponentFrameRoot.displayName=`DetermineComponentFrameRoot`;var i=Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot,`name`);i&&i.configurable&&Object.defineProperty(r.DetermineComponentFrameRoot,"name",{value:`DetermineComponentFrameRoot`});var a=r.DetermineComponentFrameRoot(),o=a[0],s=a[1];if(o&&s){var c=o.split(`
`),l=s.split(`
`);for(i=r=0;r<c.length&&!c[r].includes(`DetermineComponentFrameRoot`);)r++;for(;i<l.length&&!l[i].includes(`DetermineComponentFrameRoot`);)i++;if(r===c.length||i===l.length)for(r=c.length-1,i=l.length-1;1<=r&&0<=i&&c[r]!==l[i];)i--;for(;1<=r&&0<=i;r--,i--)if(c[r]!==l[i]){if(r!==1||i!==1)do if(r--,i--,0>i||c[r]!==l[i]){var u=`
`+c[r].replace(` at new `,` at `);return e.displayName&&u.includes(`<anonymous>`)&&(u=u.replace(`<anonymous>`,e.displayName)),u}while(1<=r&&0<=i);break}}}finally{st=!1,Error.prepareStackTrace=n}return(n=e?e.displayName||e.name:``)?ot(n):``}function lt(e,t){switch(e.tag){case 26:case 27:case 5:return ot(e.type);case 16:return ot(`Lazy`);case 13:return e.child!==t&&t!==null?ot(`Suspense Fallback`):ot(`Suspense`);case 19:return ot(`SuspenseList`);case 0:case 15:return ct(e.type,!1);case 11:return ct(e.type.render,!1);case 1:return ct(e.type,!0);case 31:return ot(`Activity`);case 30:return ot(`ViewTransition`);default:return``}}function ut(e){try{var t=``,n=null;do t+=lt(e,n),n=e,e=e.return;while(e);return t}catch(e){return`
Error generating stack: `+e.message+`
`+e.stack}}var dt=Object.prototype.hasOwnProperty,ft=t.unstable_scheduleCallback,pt=t.unstable_cancelCallback,mt=t.unstable_shouldYield,ht=t.unstable_requestPaint,gt=t.unstable_now,_t=t.unstable_getCurrentPriorityLevel,vt=t.unstable_ImmediatePriority,yt=t.unstable_UserBlockingPriority,bt=t.unstable_NormalPriority,xt=t.unstable_LowPriority,St=t.unstable_IdlePriority,Ct=t.log,wt=t.unstable_setDisableYieldValue,Tt=null,Et=null;function en(e){if(typeof Ct==`function`&&wt(e),Et&&typeof Et.setStrictMode==`function`)try{Et.setStrictMode(Tt,e)}catch{}}var F=Math.clz32?Math.clz32:function(e){return(e>>>=0)==0?32:31-(tn(e)/nn|0)|0},tn=Math.log,nn=Math.LN2,rn=256,an=262144,on=4194304;function sn(e){var t=e&42;if(t!==0)return t;switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return e&-e;case 262144:case 524288:case 1048576:case 2097152:return e&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return e&62914560;case 67108864:return 67108864;case 0x8000000:return 0x8000000;case 268435456:return 268435456;case 536870912:return 536870912;case 0x40000000:return 0;default:return e}}function cn(e,t,n){var r=e.pendingLanes;if(r===0)return 0;var i=0,a=e.suspendedLanes,o=e.pingedLanes;e=e.warmLanes;var s=r&0x7ffffff;return s===0?(s=r&~a)===0?o===0?n||(n=r&~e)!==0&&(i=sn(n)):i=sn(o):i=sn(s):(r=s&~a)===0?(o&=s)===0?n||(n=s&~e)!==0&&(i=sn(n)):i=sn(o):i=sn(r),i===0?0:t!==0&&t!==i&&(t&a)===0&&(a=i&-i,n=t&-t,a>=n||a===32&&n&4194048)?t:i}function ln(e,t){return(e.pendingLanes&~(e.suspendedLanes&~e.pingedLanes)&t)===0}function un(e,t){t&8&&(t|=t&32);var n=e.entangledLanes;if(n!==0)for(e=e.entanglements,n&=t;0<n;){var r=31-F(n),i=1<<r;t|=e[r],n&=~i}return t}function dn(e,t){switch(e){case 1:case 2:case 4:case 8:case 64:return t+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5e3;default:return-1}}function fn(){var e=on;return!((on<<=1)&62914560)&&(on=4194304),e}function pn(e){for(var t=[],n=0;31>n;n++)t.push(e);return t}function mn(e,t){e.pendingLanes|=t,t!==268435456&&(e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0)}function hn(e,t,n,r,i,a){var o=e.pendingLanes;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0,e.expiredLanes&=n,e.entangledLanes&=n,e.errorRecoveryDisabledLanes&=n,e.shellSuspendCounter=0;var s=e.entanglements,c=e.expirationTimes,l=e.hiddenUpdates;for(n=o&~n;0<n;){var u=31-F(n),d=1<<u;s[u]=0,c[u]=-1;var f=l[u];if(f!==null)for(l[u]=null,u=0;u<f.length;u++){var p=f[u];p!==null&&(p.lane&=-536870913)}n&=~d}r!==0&&gn(e,r,0),a!==0&&i===0&&e.tag!==0&&(e.suspendedLanes|=a&~(o&~t))}function gn(e,t,n){e.pendingLanes|=t,e.suspendedLanes&=~t;var r=31-F(t);e.entangledLanes|=t,e.entanglements[r]=e.entanglements[r]|0x40000000|n&261930}function _n(e,t){var n=e.entangledLanes|=t;for(e=e.entanglements;n;){var r=31-F(n),i=1<<r;i&t|e[r]&t&&(e[r]|=t),n&=~i}}function vn(e,t){var n=t&-t;return((n=n&42?1:yn(n))&(e.suspendedLanes|t))===0?n:0}function yn(e){switch(e){case 2:e=1;break;case 8:e=4;break;case 32:e=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:e=128;break;case 268435456:e=0x8000000;break;default:e=0}return e}function bn(e){return e&=-e,2<e?8<e?e&0x7ffffff?32:268435456:8:2}function xn(){var e=N.p;return e===0?(e=window.event)===void 0?32:a7(e.type):e}function Sn(e,t){var n=N.p;try{return N.p=e,t()}finally{N.p=n}}var Cn=Math.random().toString(36).slice(2),wn=`__reactFiber$`+Cn,Tn=`__reactProps$`+Cn,En=`__reactContainer$`+Cn,er=`__reactEvents$`+Cn,tr=`__reactListeners$`+Cn,nr=`__reactHandles$`+Cn,rr=`__reactResources$`+Cn,ir=`__reactMarker$`+Cn,ar=`__reactLoad$`+Cn;function or(e){delete e[wn],delete e[Tn],delete e[tr],delete e[nr]}function sr(e){var t;if(t=e[wn])return t;for(var n=e.parentNode;n;){if(t=n[En]||n[wn]){if(n=t.alternate,t.child!==null||n!==null&&n.child!==null)for(e=ax(e);e!==null;){if(n=e[wn])return n;e=ax(e)}return t}e=n,n=e.parentNode}return null}function cr(e){if(e=e[wn]||e[En]){var t=e.tag;if(t===5||t===6||t===13||t===31||t===26||t===27||t===3)return e}return null}function lr(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e.stateNode;throw Error(s(33))}function ur(e){var t=e[rr];return t||=e[rr]={hoistableStyles:new Map,hoistableScripts:new Map}}function dr(e){e[ir]=!0}function fr(e){e[ar]=void 0}var pr=new Set,mr={};function hr(e,t){gr(e,t),gr(e+`Capture`,t)}function gr(e,t){for(mr[e]=t,e=0;e<t.length;e++)pr.add(t[e])}var _r=RegExp(`^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$`),vr={},yr={};function br(e){return dt.call(yr,e)?!0:dt.call(vr,e)?!1:_r.test(e)?yr[e]=!0:(vr[e]=!0,!1)}var I=!1;function xr(){var e=I;return I=!1,e}function Sr(e,t,n){if(br(t)){if(n===null)e.removeAttribute(t);else{switch(typeof n){case`undefined`:case`function`:case`symbol`:e.removeAttribute(t);return;case`boolean`:var r=t.toLowerCase().slice(0,5);if(r!==`data-`&&r!==`aria-`){e.removeAttribute(t);return}}e.setAttribute(t,n)}}}function Cr(e,t,n){if(n===null)e.removeAttribute(t);else{switch(typeof n){case`undefined`:case`function`:case`symbol`:case`boolean`:e.removeAttribute(t);return}e.setAttribute(t,n)}}function wr(e,t,n,r){if(r===null)e.removeAttribute(n);else{switch(typeof r){case`undefined`:case`function`:case`symbol`:case`boolean`:e.removeAttribute(n);return}e.setAttributeNS(t,n,r)}}function Tr(e){switch(typeof e){case`bigint`:case`boolean`:case`number`:case`string`:case`undefined`:case`object`:return e;default:return``}}function Er(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()===`input`&&(t===`checkbox`||t===`radio`)}function ei(e,t,n){var r=Object.getOwnPropertyDescriptor(e.constructor.prototype,t);if(!e.hasOwnProperty(t)&&r!==void 0&&typeof r.get==`function`&&typeof r.set==`function`){var i=r.get,a=r.set;return Object.defineProperty(e,t,{configurable:!0,get:function(){return i.call(this)},set:function(e){n=``+e,a.call(this,e)}}),Object.defineProperty(e,t,{enumerable:r.enumerable}),{getValue:function(){return n},setValue:function(e){n=``+e},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function ti(e){if(!e._valueTracker){var t=Er(e)?`checked`:`value`;e._valueTracker=ei(e,t,``+e[t])}}function ni(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var n=t.getValue(),r=``;return e&&(r=Er(e)?e.checked?`true`:`false`:e.value),(e=r)!==n&&(t.setValue(e),!0)}var ri=/[\n"\\]/g;function ii(e){return e.replace(ri,function(e){return`\\`+e.charCodeAt(0).toString(16)+` `})}function ai(e,t,n,r,i,a,o,s){e.name=``,o!=null&&typeof o!=`function`&&typeof o!=`symbol`&&typeof o!=`boolean`?e.type=o:e.removeAttribute(`type`),t==null?o!==`submit`&&o!==`reset`||e.removeAttribute(`value`):o===`number`?(t===0&&e.value===``||e.value!=t)&&(e.value=``+Tr(t)):e.value!==``+Tr(t)&&(e.value=``+Tr(t)),t==null?n==null?r!=null&&e.removeAttribute(`value`):si(e,Tr(n)):o===`number`&&e.value==t?si(e,Tr(e.value)):si(e,Tr(t)),i==null&&a!=null&&(e.defaultChecked=!!a),i!=null&&(e.checked=i&&typeof i!=`function`&&typeof i!=`symbol`),s!=null&&typeof s!=`function`&&typeof s!=`symbol`&&typeof s!=`boolean`?e.name=``+Tr(s):e.removeAttribute(`name`)}function oi(e,t,n,r,i,a,o,s){if(a!=null&&typeof a!=`function`&&typeof a!=`symbol`&&typeof a!=`boolean`&&(e.type=a),t!=null||n!=null){if(!(a!==`submit`&&a!==`reset`||t!=null)){ti(e);return}n=n==null?``:``+Tr(n),t=t==null?n:``+Tr(t),s||t===e.value||(e.value=t),e.defaultValue=t}r??=i,r=typeof r!=`function`&&typeof r!=`symbol`&&!!r,e.checked=s?e.checked:!!r,e.defaultChecked=!!r,o!=null&&typeof o!=`function`&&typeof o!=`symbol`&&typeof o!=`boolean`&&(e.name=o),ti(e)}function si(e,t){e.defaultValue!==``+t&&(e.defaultValue=``+t)}function ci(e,t,n,r){if(e=e.options,t){t={};for(var i=0;i<n.length;i++)t[`$`+n[i]]=!0;for(n=0;n<e.length;n++)i=t.hasOwnProperty(`$`+e[n].value),e[n].selected!==i&&(e[n].selected=i),i&&r&&(e[n].defaultSelected=!0)}else{for(n=``+Tr(n),t=null,i=0;i<e.length;i++){if(e[i].value===n){e[i].selected=!0,r&&(e[i].defaultSelected=!0);return}t!==null||e[i].disabled||(t=e[i])}t!==null&&(t.selected=!0)}}function li(e,t,n){t!=null&&((t=``+Tr(t))!==e.value&&(e.value=t),n==null)?e.defaultValue!==t&&(e.defaultValue=t):e.defaultValue=n==null?``:``+Tr(n)}function ui(e,t,n,r){if(t==null){if(r!=null){if(n!=null)throw Error(s(92));if(_e(r)){if(1<r.length)throw Error(s(93));r=r[0]}n=r}t=n??=``}n=Tr(t),e.defaultValue=n,(r=e.textContent)===n&&r!==``&&r!==null&&(e.value=r),ti(e)}function di(e,t){if(t){var n=e.firstChild;if(n&&n===e.lastChild&&n.nodeType===3){n.nodeValue=t;return}}e.textContent=t}var fi=new Set(`animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp`.split(` `));function pi(e,t,n){var r=t.indexOf(`--`)===0;n==null||typeof n==`boolean`||n===``?r?e.setProperty(t,``):t===`float`?e.cssFloat=``:e[t]=``:r?e.setProperty(t,n):typeof n!=`number`||n===0||fi.has(t)?t===`float`?e.cssFloat=n:e[t]=(``+n).trim():e[t]=n+`px`}function mi(e,t,n){if(t!=null&&typeof t!=`object`)throw Error(s(62));if(e=e.style,n!=null){for(var r in n)!n.hasOwnProperty(r)||t!=null&&t.hasOwnProperty(r)||(r.indexOf(`--`)===0?e.setProperty(r,``):r===`float`?e.cssFloat=``:e[r]=``,I=!0);for(var i in t)r=t[i],t.hasOwnProperty(i)&&n[i]!==r&&(pi(e,i,r),I=!0)}else for(var a in t)t.hasOwnProperty(a)&&pi(e,a,t[a])}function hi(e){if(e.indexOf(`-`)===-1)return!1;switch(e){case`annotation-xml`:case`color-profile`:case`font-face`:case`font-face-src`:case`font-face-uri`:case`font-face-format`:case`font-face-name`:case`missing-glyph`:return!1;default:return!0}}var gi=new Map([[`acceptCharset`,`accept-charset`],[`htmlFor`,`for`],[`httpEquiv`,`http-equiv`],[`crossOrigin`,`crossorigin`],[`accentHeight`,`accent-height`],[`alignmentBaseline`,`alignment-baseline`],[`arabicForm`,`arabic-form`],[`baselineShift`,`baseline-shift`],[`capHeight`,`cap-height`],[`clipPath`,`clip-path`],[`clipRule`,`clip-rule`],[`colorInterpolation`,`color-interpolation`],[`colorInterpolationFilters`,`color-interpolation-filters`],[`colorProfile`,`color-profile`],[`colorRendering`,`color-rendering`],[`dominantBaseline`,`dominant-baseline`],[`enableBackground`,`enable-background`],[`fillOpacity`,`fill-opacity`],[`fillRule`,`fill-rule`],[`floodColor`,`flood-color`],[`floodOpacity`,`flood-opacity`],[`fontFamily`,`font-family`],[`fontSize`,`font-size`],[`fontSizeAdjust`,`font-size-adjust`],[`fontStretch`,`font-stretch`],[`fontStyle`,`font-style`],[`fontVariant`,`font-variant`],[`fontWeight`,`font-weight`],[`glyphName`,`glyph-name`],[`glyphOrientationHorizontal`,`glyph-orientation-horizontal`],[`glyphOrientationVertical`,`glyph-orientation-vertical`],[`horizAdvX`,`horiz-adv-x`],[`horizOriginX`,`horiz-origin-x`],[`imageRendering`,`image-rendering`],[`letterSpacing`,`letter-spacing`],[`lightingColor`,`lighting-color`],[`markerEnd`,`marker-end`],[`markerMid`,`marker-mid`],[`markerStart`,`marker-start`],[`maskType`,`mask-type`],[`overlinePosition`,`overline-position`],[`overlineThickness`,`overline-thickness`],[`paintOrder`,`paint-order`],[`panose-1`,`panose-1`],[`pointerEvents`,`pointer-events`],[`renderingIntent`,`rendering-intent`],[`shapeRendering`,`shape-rendering`],[`stopColor`,`stop-color`],[`stopOpacity`,`stop-opacity`],[`strikethroughPosition`,`strikethrough-position`],[`strikethroughThickness`,`strikethrough-thickness`],[`strokeDasharray`,`stroke-dasharray`],[`strokeDashoffset`,`stroke-dashoffset`],[`strokeLinecap`,`stroke-linecap`],[`strokeLinejoin`,`stroke-linejoin`],[`strokeMiterlimit`,`stroke-miterlimit`],[`strokeOpacity`,`stroke-opacity`],[`strokeWidth`,`stroke-width`],[`textAnchor`,`text-anchor`],[`textDecoration`,`text-decoration`],[`textRendering`,`text-rendering`],[`transformOrigin`,`transform-origin`],[`underlinePosition`,`underline-position`],[`underlineThickness`,`underline-thickness`],[`unicodeBidi`,`unicode-bidi`],[`unicodeRange`,`unicode-range`],[`unitsPerEm`,`units-per-em`],[`vAlphabetic`,`v-alphabetic`],[`vHanging`,`v-hanging`],[`vIdeographic`,`v-ideographic`],[`vMathematical`,`v-mathematical`],[`vectorEffect`,`vector-effect`],[`vertAdvY`,`vert-adv-y`],[`vertOriginX`,`vert-origin-x`],[`vertOriginY`,`vert-origin-y`],[`wordSpacing`,`word-spacing`],[`writingMode`,`writing-mode`],[`xmlnsXlink`,`xmlns:xlink`],[`xHeight`,`x-height`]]),_i=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function vi(e){return _i.test(``+e)?`javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')`:e}function yi(){}var bi=null;function xi(e){return(e=e.target||e.srcElement||window).correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var Si=null,Ci=null;function wi(e){var t=cr(e);if(t&&(e=t.stateNode)){var n=e[Tn]||null;switch(e=t.stateNode,t.type){case`input`:if(ai(e,n.value,n.defaultValue,n.defaultValue,n.checked,n.defaultChecked,n.type,n.name),t=n.name,n.type===`radio`&&t!=null){for(n=e;n.parentNode;)n=n.parentNode;for(n=n.querySelectorAll(`input[name="`+ii(``+t)+`"][type="radio"]`),t=0;t<n.length;t++){var r=n[t];if(r!==e&&r.form===e.form){var i=r[Tn]||null;if(!i)throw Error(s(90));ai(r,i.value,i.defaultValue,i.defaultValue,i.checked,i.defaultChecked,i.type,i.name)}}for(t=0;t<n.length;t++)(r=n[t]).form===e.form&&ni(r)}break;case`textarea`:li(e,n.value,n.defaultValue);break;case`select`:(t=n.value)!=null&&ci(e,!!n.multiple,t,!1)}}}var Ti=!1;function Ei(e,t,n){if(Ti)return e(t,n);Ti=!0;try{return e(t)}finally{if(Ti=!1,(Si!==null||Ci!==null)&&(l4(),Si&&(t=Si,e=Ci,Ci=Si=null,wi(t),e)))for(t=0;t<e.length;t++)wi(e[t])}}function ea(e,t){var n=e.stateNode;if(n===null)return null;var r=n[Tn]||null;if(r===null)return null;switch(n=r[t],t){case`onClick`:case`onClickCapture`:case`onDoubleClick`:case`onDoubleClickCapture`:case`onMouseDown`:case`onMouseDownCapture`:case`onMouseMove`:case`onMouseMoveCapture`:case`onMouseUp`:case`onMouseUpCapture`:case`onMouseEnter`:(r=!r.disabled)||(e=e.type,r=e!==`button`&&e!==`input`&&e!==`select`&&e!==`textarea`),e=!r;break;default:e=!1}if(e)return null;if(n&&typeof n!=`function`)throw Error(s(231,t,typeof n));return n}var ta=typeof window<`u`&&window.document!==void 0&&window.document.createElement!==void 0,na=!1;if(ta)try{var ra={};Object.defineProperty(ra,"passive",{get:function(){na=!0}}),window.addEventListener(`test`,ra,ra),window.removeEventListener(`test`,ra,ra)}catch{na=!1}var ia=null,aa=null,oa=null;function sa(){if(oa)return oa;var e,t=aa,n=t.length,r,i=`value`in ia?ia.value:ia.textContent,a=i.length;for(e=0;e<n&&t[e]===i[e];e++);var o=n-e;for(r=1;r<=o&&t[n-r]===i[a-r];r++);return oa=i.slice(e,1<r?1-r:void 0)}function ca(e){var t=e.keyCode;return`charCode`in e?(e=e.charCode)===0&&t===13&&(e=13):e=t,e===10&&(e=13),32<=e||e===13?e:0}function la(){return!0}function ua(){return!1}function da(e){function t(t,n,r,i,a){for(var o in this._reactName=t,this._targetInst=r,this.type=n,this.nativeEvent=i,this.target=a,this.currentTarget=null,e)e.hasOwnProperty(o)&&(t=e[o],this[o]=t?t(i):i[o]);return this.isDefaultPrevented=(i.defaultPrevented==null?!1===i.returnValue:i.defaultPrevented)?la:ua,this.isPropagationStopped=ua,this}return E(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var e=this.nativeEvent;e&&(e.preventDefault?e.preventDefault():typeof e.returnValue!=`unknown`&&(e.returnValue=!1),this.isDefaultPrevented=la)},stopPropagation:function(){var e=this.nativeEvent;e&&(e.stopPropagation?e.stopPropagation():typeof e.cancelBubble!=`unknown`&&(e.cancelBubble=!0),this.isPropagationStopped=la)},persist:function(){},isPersistent:la}),t}var fa={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},pa=da(fa),ma=E({},fa,{view:0,detail:0}),ha=da(ma),ga,_a,va,ya=E({},ma,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:ro,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return`movementX`in e?e.movementX:(e!==va&&(va&&e.type===`mousemove`?(ga=e.screenX-va.screenX,_a=e.screenY-va.screenY):_a=ga=0,va=e),ga)},movementY:function(e){return`movementY`in e?e.movementY:_a}}),ba=da(ya),xa=da(E({},ya,{dataTransfer:0})),Sa=da(E({},ma,{relatedTarget:0})),Ca=da(E({},fa,{animationName:0,elapsedTime:0,pseudoElement:0})),wa=da(E({},fa,{clipboardData:function(e){return`clipboardData`in e?e.clipboardData:window.clipboardData}})),Ta=da(E({},fa,{data:0})),Ea={Esc:`Escape`,Spacebar:` `,Left:`ArrowLeft`,Up:`ArrowUp`,Right:`ArrowRight`,Down:`ArrowDown`,Del:`Delete`,Win:`OS`,Menu:`ContextMenu`,Apps:`ContextMenu`,Scroll:`ScrollLock`,MozPrintableKey:`Unidentified`},eo={8:`Backspace`,9:`Tab`,12:`Clear`,13:`Enter`,16:`Shift`,17:`Control`,18:`Alt`,19:`Pause`,20:`CapsLock`,27:`Escape`,32:` `,33:`PageUp`,34:`PageDown`,35:`End`,36:`Home`,37:`ArrowLeft`,38:`ArrowUp`,39:`ArrowRight`,40:`ArrowDown`,45:`Insert`,46:`Delete`,112:`F1`,113:`F2`,114:`F3`,115:`F4`,116:`F5`,117:`F6`,118:`F7`,119:`F8`,120:`F9`,121:`F10`,122:`F11`,123:`F12`,144:`NumLock`,145:`ScrollLock`,224:`Meta`},to={Alt:`altKey`,Control:`ctrlKey`,Meta:`metaKey`,Shift:`shiftKey`};function no(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=to[e])?!!t[e]:!1}function ro(){return no}var io=da(E({},ma,{key:function(e){if(e.key){var t=Ea[e.key]||e.key;if(t!==`Unidentified`)return t}return e.type===`keypress`?(e=ca(e))===13?`Enter`:String.fromCharCode(e):e.type===`keydown`||e.type===`keyup`?eo[e.keyCode]||`Unidentified`:``},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:ro,charCode:function(e){return e.type===`keypress`?ca(e):0},keyCode:function(e){return e.type===`keydown`||e.type===`keyup`?e.keyCode:0},which:function(e){return e.type===`keypress`?ca(e):e.type===`keydown`||e.type===`keyup`?e.keyCode:0}})),ao=da(E({},ya,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0})),oo=da(E({},fa,{submitter:0})),so=da(E({},ma,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:ro})),co=da(E({},fa,{propertyName:0,elapsedTime:0,pseudoElement:0})),lo=da(E({},ya,{deltaX:function(e){return`deltaX`in e?e.deltaX:`wheelDeltaX`in e?-e.wheelDeltaX:0},deltaY:function(e){return`deltaY`in e?e.deltaY:`wheelDeltaY`in e?-e.wheelDeltaY:`wheelDelta`in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0})),uo=da(E({},fa,{newState:0,oldState:0,source:0})),fo=[9,13,27,32],po=ta&&`CompositionEvent`in window,mo=null;ta&&`documentMode`in document&&(mo=document.documentMode);var ho=ta&&`TextEvent`in window&&!mo,go=ta&&(!po||mo&&8<mo&&11>=mo),_o=` `,vo=!1;function yo(e,t){switch(e){case`keyup`:return fo.indexOf(t.keyCode)!==-1;case`keydown`:return t.keyCode!==229;case`keypress`:case`mousedown`:case`focusout`:return!0;default:return!1}}function bo(e){return typeof(e=e.detail)==`object`&&`data`in e?e.data:null}var xo=!1;function So(e,t){switch(e){case`compositionend`:return bo(t);case`keypress`:return t.which===32?(vo=!0,_o):null;case`textInput`:return(e=t.data)===_o&&vo?null:e;default:return null}}function Co(e,t){if(xo)return e===`compositionend`||!po&&yo(e,t)?(e=sa(),oa=aa=ia=null,xo=!1,e):null;switch(e){case`paste`:return null;case`keypress`:if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case`compositionend`:return go&&t.locale!==`ko`?null:t.data;default:return null}}var wo={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function To(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t===`input`?!!wo[e.type]:t===`textarea`}function Eo(e,t,n,r){Si?Ci?Ci.push(r):Ci=[r]:Si=r,t=h6(t,`onChange`),0<t.length&&(n=new pa(`onChange`,`change`,null,n,r),e.push({event:n,listeners:t}))}var es=null,ts=null;function ns(e){c6(e,0)}function rs(e){if(ni(lr(e)))return e}function is(e,t){if(e===`change`)return t}var as=!1;if(ta){var os;if(ta){var ss=`oninput`in document;if(!ss){var cs=document.createElement(`div`);cs.setAttribute(`oninput`,`return;`),ss=typeof cs.oninput==`function`}os=ss}else os=!1;as=os&&(!document.documentMode||9<document.documentMode)}function ls(){es&&(es.detachEvent(`onpropertychange`,us),ts=es=null)}function us(e){if(e.propertyName===`value`&&rs(ts)){var t=[];Eo(t,ts,e,xi(e)),Ei(ns,t)}}function ds(e,t,n){e===`focusin`?(ls(),es=t,ts=n,es.attachEvent(`onpropertychange`,us)):e===`focusout`&&ls()}function fs(e){if(e===`selectionchange`||e===`keyup`||e===`keydown`)return rs(ts)}function ps(e,t){if(e===`click`)return rs(t)}function ms(e,t){if(e===`input`||e===`change`)return rs(t)}var hs=typeof Object.is==`function`?Object.is:function(e,t){return e===t&&(e!==0||1/e==1/t)||e!==e&&t!==t};function gs(e,t){if(hs(e,t))return!0;if(typeof e!=`object`||!e||typeof t!=`object`||!t)return!1;var n=Object.keys(e),r=Object.keys(t);if(n.length!==r.length)return!1;for(r=0;r<n.length;r++){var i=n[r];if(!dt.call(t,i)||!hs(e[i],t[i]))return!1}return!0}function _s(e){if((e||=typeof document<`u`?document:void 0)===void 0)return null;try{return e.activeElement||e.body}catch{return e.body}}function L(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function R(e,t){var n=L(e);e=0;for(var r;n;){if(n.nodeType===3){if(r=e+n.textContent.length,e<=t&&r>=t)return{node:n,offset:t-e};e=r}e:{for(;n;){if(n.nextSibling){n=n.nextSibling;break e}n=n.parentNode}n=void 0}n=L(n)}}function vs(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?vs(e,t.parentNode):`contains`in e?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function ys(e){e=e!=null&&e.ownerDocument!=null&&e.ownerDocument.defaultView!=null?e.ownerDocument.defaultView:window;for(var t=_s(e.document);t instanceof e.HTMLIFrameElement;){try{var n=typeof t.contentWindow.location.href==`string`}catch{n=!1}if(n)e=t.contentWindow;else break;t=_s(e.document)}return t}function bs(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t===`input`&&(e.type===`text`||e.type===`search`||e.type===`tel`||e.type===`url`||e.type===`password`)||t===`textarea`||e.contentEditable===`true`)}var xs=ta&&`documentMode`in document&&11>=document.documentMode,Ss=null,Cs=null,ws=null,Ts=!1;function Es(e,t,n){var r=n.window===n?n.document:n.nodeType===9?n:n.ownerDocument;Ts||Ss==null||Ss!==_s(r)||(r=Ss,`selectionStart`in r&&bs(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),ws&&gs(ws,r)||(ws=r,r=h6(Cs,`onSelect`),0<r.length&&(t=new pa(`onSelect`,`select`,null,t,n),e.push({event:t,listeners:r}),t.target=Ss)))}function ec(e,t){var n={};return n[e.toLowerCase()]=t.toLowerCase(),n[`Webkit`+e]=`webkit`+t,n[`Moz`+e]=`moz`+t,n}var tc={animationend:ec(`Animation`,`AnimationEnd`),animationiteration:ec(`Animation`,`AnimationIteration`),animationstart:ec(`Animation`,`AnimationStart`),transitionrun:ec(`Transition`,`TransitionRun`),transitionstart:ec(`Transition`,`TransitionStart`),transitioncancel:ec(`Transition`,`TransitionCancel`),transitionend:ec(`Transition`,`TransitionEnd`)},nc={},rc={};ta&&(rc=document.createElement(`div`).style,`AnimationEvent`in window||(delete tc.animationend.animation,delete tc.animationiteration.animation,delete tc.animationstart.animation),`TransitionEvent`in window||delete tc.transitionend.transition);function ic(e){if(nc[e])return nc[e];if(!tc[e])return e;var t=tc[e],n;for(n in t)if(t.hasOwnProperty(n)&&n in rc)return nc[e]=t[n];return e}var ac=ic(`animationend`),oc=ic(`animationiteration`),sc=ic(`animationstart`),cc=ic(`transitionrun`),lc=ic(`transitionstart`),uc=ic(`transitioncancel`),dc=ic(`transitionend`),fc=new Map,pc=`abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel`.split(` `);pc.push(`scrollEnd`);function mc(e,t){fc.set(e,t),hr(t,[e])}var hc=0;function gc(e,t){if(e.name!=null&&e.name!==`auto`)return e.name;if(t.autoName!==null)return t.autoName;e=_2.identifierPrefix;var n=hc++;return e=`_`+e+`t_`+n.toString(32)+`_`,t.autoName=e}function _c(e){if(e==null||typeof e==`string`)return e;var t=null,n=T2;if(n!==null)for(var r=0;r<n.length;r++){var i=e[n[r]];if(i!=null){if(i===`none`)return`none`;t=t==null?i:t+(` `+i)}}return t??e.default}function vc(e,t){return e=_c(e),(t=_c(t))==null?e===`auto`?null:e:t===`auto`?null:t}var yc=typeof reportError==`function`?reportError:function(e){if(typeof window==`object`&&typeof window.ErrorEvent==`function`){var t=new window.ErrorEvent(`error`,{bubbles:!0,cancelable:!0,message:typeof e==`object`&&e&&typeof e.message==`string`?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process==`object`&&typeof process.emit==`function`){process.emit(`uncaughtException`,e);return}console.error(e)},bc=[],xc=0,Sc=0;function Cc(){for(var e=xc,t=Sc=xc=0;t<e;){var n=bc[t];bc[t++]=null;var r=bc[t];bc[t++]=null;var i=bc[t];bc[t++]=null;var a=bc[t];if(bc[t++]=null,r!==null&&i!==null){var o=r.pending;o===null?i.next=i:(i.next=o.next,o.next=i),r.pending=i}a!==0&&el(n,i,a)}}function wc(e,t,n,r){bc[xc++]=e,bc[xc++]=t,bc[xc++]=n,bc[xc++]=r,Sc|=r,e.lanes|=r,(e=e.alternate)!==null&&(e.lanes|=r)}function Tc(e,t,n,r){return wc(e,t,n,r),tl(e)}function Ec(e,t){return wc(e,null,null,t),tl(e)}function el(e,t,n){e.lanes|=n;var r=e.alternate;r!==null&&(r.lanes|=n);for(var i=!1,a=e.return;a!==null;)a.childLanes|=n,(r=a.alternate)!==null&&(r.childLanes|=n),a.tag===22&&((e=a.stateNode)===null||e._visibility&1||(i=!0)),e=a,a=a.return;return e.tag===3?(a=e.stateNode,i&&t!==null&&(i=31-F(n),e=a.hiddenUpdates,(r=e[i])===null?e[i]=[t]:r.push(t),t.lane=n|536870912),a):null}function tl(e){if(50<E2)throw E2=0,e4=null,Error(s(185));for(var t=e.return;t!==null;)e=t,t=e.return;return e.tag===3?e.stateNode:null}var nl={};function rl(e,t,n,r){this.tag=e,this.key=n,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function il(e,t,n,r){return new rl(e,t,n,r)}function al(e){return!(!(e=e.prototype)||!e.isReactComponent)}function ol(e,t){var n=e.alternate;return n===null?(n=il(e.tag,t,e.key,e.mode),n.elementType=e.elementType,n.type=e.type,n.stateNode=e.stateNode,n.alternate=e,e.alternate=n):(n.pendingProps=t,n.type=e.type,n.flags=0,n.subtreeFlags=0,n.deletions=null),n.flags=e.flags&0x47f00000,n.childLanes=e.childLanes,n.lanes=e.lanes,n.child=e.child,n.memoizedProps=e.memoizedProps,n.memoizedState=e.memoizedState,n.updateQueue=e.updateQueue,t=e.dependencies,n.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},n.sibling=e.sibling,n.index=e.index,n.ref=e.ref,n.refCleanup=e.refCleanup,n}function sl(e,t){e.flags&=0x47f00002;var n=e.alternate;return n===null?(e.childLanes=0,e.lanes=t,e.child=null,e.subtreeFlags=0,e.memoizedProps=null,e.memoizedState=null,e.updateQueue=null,e.dependencies=null,e.stateNode=null):(e.childLanes=n.childLanes,e.lanes=n.lanes,e.child=n.child,e.subtreeFlags=0,e.deletions=null,e.memoizedProps=n.memoizedProps,e.memoizedState=n.memoizedState,e.updateQueue=n.updateQueue,e.type=n.type,t=n.dependencies,e.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext}),e}function cl(e,t,n,r,i,a){var o=0;if(typeof(r=e)==`function`)al(r)&&(o=1);else if(typeof r==`string`)o=r5(e,n,Ce.current)?26:e===`html`||e===`head`||e===`body`?27:5;else e:switch(r){case de:return e=il(31,n,t,i),e.elementType=de,e.lanes=a,e;case O:return ll(n.children,i,a,t);case ne:o=8,i|=24;break;case re:return e=il(12,n,t,i|2),e.elementType=re,e.lanes=a,e;case se:return e=il(13,n,t,i),e.elementType=se,e.lanes=a,e;case ce:return e=il(19,n,t,i),e.elementType=ce,e.lanes=a,e;case fe:case me:return e=i|32,e=il(30,n,t,e),e.elementType=me,e.lanes=a,e.stateNode={autoName:null,paired:null,clones:null,ref:null},e;default:if(typeof r==`object`&&r)switch(r.$$typeof){case ae:o=10;break e;case ie:o=9;break e;case oe:o=11;break e;case le:o=14;break e;case ue:o=16,r=null;break e}o=29,n=Error(s(130,e===null?`null`:typeof e,``)),r=null}return t=il(o,n,t,i),t.elementType=e,t.type=r,t.lanes=a,t}function ll(e,t,n,r){return e=il(7,e,r,t),e.lanes=n,e}function ul(e,t,n){return e=il(6,e,null,t),e.lanes=n,e}function dl(e){var t=il(18,null,null,0);return t.stateNode=e,t}function fl(e,t,n){return t=il(4,e.children===null?[]:e.children,e.key,t),t.lanes=n,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}var pl=new WeakMap;function ml(e,t){if(typeof e==`object`&&e){var n=pl.get(e);return n===void 0?(t={value:e,source:t,stack:ut(t)},pl.set(e,t),t):n}return{value:e,source:t,stack:ut(t)}}var hl=[],gl=0,_l=null,vl=0,yl=[],bl=0,xl=null,Sl=1,Cl=``;function wl(e,t){hl[gl++]=vl,hl[gl++]=_l,_l=e,vl=t}function Tl(e,t,n){yl[bl++]=Sl,yl[bl++]=Cl,yl[bl++]=xl,xl=e;var r=Sl;e=Cl;var i=32-F(r)-1;r&=~(1<<i),n+=1;var a=32-F(t)+i;if(30<a){var o=i-i%5;a=(r&(1<<o)-1).toString(32),r>>=o,i-=o,Sl=1<<32-F(t)+i|n<<i|r,Cl=a+e}else Sl=1<<a|n<<i|r,Cl=e}function El(e){e.return!==null&&(wl(e,1),Tl(e,1,0))}function eu(e){for(;e===_l;)_l=hl[--gl],hl[gl]=null,vl=hl[--gl],hl[gl]=null;for(;e===xl;)xl=yl[--bl],yl[bl]=null,Cl=yl[--bl],yl[bl]=null,Sl=yl[--bl],yl[bl]=null}function tu(e,t){yl[bl++]=Sl,yl[bl++]=Cl,yl[bl++]=xl,Sl=t.id,Cl=t.overflow,xl=e}var nu=null,z=null,B=!1,ru=null,iu=!1,au=Error(s(519));function ou(e){throw fu(ml(Error(s(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?`text`:`HTML`,``)),e)),au}function su(e){var t=e.stateNode,n=e.type,r=e.memoizedProps;switch(t[wn]=e,t[Tn]=r,n){case`dialog`:Q(`cancel`,t),Q(`close`,t);break;case`iframe`:case`object`:case`embed`:Q(`load`,t);break;case`video`:case`audio`:for(n=0;n<o6.length;n++)Q(o6[n],t);break;case`source`:Q(`error`,t);break;case`img`:case`image`:case`link`:Q(`error`,t),Q(`load`,t);break;case`details`:Q(`toggle`,t);break;case`input`:Q(`invalid`,t),oi(t,r.value,r.defaultValue,r.checked,r.defaultChecked,r.type,r.name,!0);break;case`select`:Q(`invalid`,t);break;case`textarea`:Q(`invalid`,t),ui(t,r.value,r.defaultValue,r.children)}typeof(n=r.children)!=`string`&&typeof n!=`number`&&typeof n!=`bigint`||t.textContent===``+n||!0===r.suppressHydrationWarning||x6(t.textContent,n)?(r.popover!=null&&(Q(`beforetoggle`,t),Q(`toggle`,t)),r.onScroll!=null&&Q(`scroll`,t),r.onScrollEnd!=null&&Q(`scrollend`,t),r.onClick!=null&&(t.onclick=yi),t=!0):t=!1,t||ou(e,!0)}function cu(e){for(nu=e.return;nu;)switch(nu.tag){case 5:case 31:case 13:iu=!1;return;case 27:case 3:iu=!0;return;default:nu=nu.return}}function lu(e){if(e!==nu)return!1;if(!B)return cu(e),B=!0,!1;var t=e.tag,n;if((n=t!==3&&t!==27)&&((n=t===5)&&(n=e.type,n=n===`form`||n===`button`||sb(e.type,e.memoizedProps)),n=!n),n&&z&&ou(e),cu(e),t===13){if(e=e.memoizedState,!(e=e===null?null:e.dehydrated))throw Error(s(317));z=ix(e)}else if(t===31){if(e=e.memoizedState,!(e=e===null?null:e.dehydrated))throw Error(s(317));z=ix(e)}else t===27?(t=z,hb(e.type)?(e=rx,rx=null,z=e):z=t):z=nu?nx(e.stateNode.nextSibling):null;return!0}function uu(){z=nu=null,B=!1}function du(){var e=ru;return e!==null&&(l2===null?l2=e:l2.push.apply(l2,e),ru=null),e}function fu(e){ru===null?ru=[e]:ru.push(e)}var pu=xe(null),mu=null,hu=null;function gu(e,t,n){P(pu,t._currentValue),t._currentValue=n}function _u(e){e._currentValue=pu.current,Se(pu)}function vu(e,t,n){for(;e!==null;){var r=e.alternate;if((e.childLanes&t)===t?r!==null&&(r.childLanes&t)!==t&&(r.childLanes|=t):(e.childLanes|=t,r!==null&&(r.childLanes|=t)),e===n)break;e=e.return}}function yu(e,t,n,r){var i=e.child;for(i!==null&&(i.return=e);i!==null;){var a=i.dependencies;if(a!==null){var o=i.child;a=a.firstContext;e:for(;a!==null;){var c=a;a=i;for(var l=0;l<t.length;l++)if(c.context===t[l]){a.lanes|=n,(c=a.alternate)!==null&&(c.lanes|=n),vu(a.return,n,e),r||(o=null);break e}a=c.next}}else if(i.tag===18){if((o=i.return)===null)throw Error(s(341));o.lanes|=n,(a=o.alternate)!==null&&(a.lanes|=n),vu(o,n,e),o=null}else i.tag===13&&i.memoizedState!==null&&i.memoizedState.dehydrated===null?(i.lanes|=n,(o=i.alternate)!==null&&(o.lanes|=n),vu(i.return,n,e),o=i.child,o=o===null?null:o.sibling):o=i.child;if(o!==null)o.return=i;else for(o=i;o!==null;){if(o===e){o=null;break}if((i=o.sibling)!==null){i.return=o.return,o=i;break}o=o.return}i=o}}function bu(e,t,n,r){e=null;for(var i=t,a=!1;i!==null;){if(!a){if(i.flags&524288)a=!0;else if(i.flags&262144)break}if(i.tag===10){var o=i.alternate;if(o===null)throw Error(s(387));if((o=o.memoizedProps)!==null){var c=i.type;hs(i.pendingProps.value,o.value)||(e===null?e=[c]:e.push(c))}}else if(i===Ee.current){if((o=i.alternate)===null)throw Error(s(387));o.memoizedState.memoizedState!==i.memoizedState.memoizedState&&(e===null?e=[_5]:e.push(_5))}i=i.return}return e!==null&&yu(t,e,n,r),t.flags|=262144,e!==null}function xu(e){for(e=e.firstContext;e!==null;){if(!hs(e.context._currentValue,e.memoizedValue))return!0;e=e.next}return!1}function Su(e){mu=e,hu=null,(e=e.dependencies)!==null&&(e.firstContext=null)}function Cu(e){return Tu(mu,e)}function wu(e,t){return mu===null&&Su(e),Tu(e,t)}function Tu(e,t){var n=t._currentValue;if(t={context:t,memoizedValue:n,next:null},hu===null){if(e===null)throw Error(s(308));hu=t,e.dependencies={lanes:0,firstContext:t},e.flags|=524288}else hu=hu.next=t;return n}var Eu=typeof AbortController<`u`?AbortController:function(){var e=[],t=this.signal={aborted:!1,addEventListener:function(t,n){e.push(n)}};this.abort=function(){t.aborted=!0,e.forEach(function(e){return e()})}},ed=t.unstable_scheduleCallback,td=t.unstable_NormalPriority,nd={$$typeof:ae,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function rd(){return{controller:new Eu,data:new Map,refCount:0}}function id(e){e.refCount--,e.refCount===0&&ed(td,function(){e.controller.abort()})}function ad(e,t){if(e.pendingLanes&4194048){var n=e.transitionTypes;for(n===null&&(n=e.transitionTypes=[]),e=0;e<t.length;e++){var r=t[e];n.indexOf(r)===-1&&n.push(r)}}}var od=null,sd=null,cd=0,ld=0,ud=null;function dd(e,t){if(sd===null){var n=sd=[];cd=0,ld=t6(),ud={status:`pending`,value:void 0,then:function(e){n.push(e)}}}return cd++,t.then(fd,fd),t}function fd(){if(--cd===0&&(od=null,sd!==null)){ud!==null&&(ud.status=`fulfilled`);var e=sd;sd=null,ld=0,ud=null;for(var t=0;t<e.length;t++)(0,e[t])()}}function pd(e,t){var n=[],r={status:`pending`,value:null,reason:null,then:function(e){n.push(e)}};return e.then(function(){r.status=`fulfilled`,r.value=t;for(var e=0;e<n.length;e++)(0,n[e])(t)},function(e){for(r.status=`rejected`,r.reason=e,e=0;e<n.length;e++)(0,n[e])(void 0)}),r}var md=M.S;M.S=function(e,t){if(f2=gt(),typeof t==`object`&&t&&typeof t.then==`function`&&dd(e,t),od!==null)for(var n=h3;n!==null;)ad(n,od),n=n.next;if((n=e.types)!==null){for(var r=h3;r!==null;)ad(r,n),r=r.next;if(ld!==0){(r=od)===null&&(r=od=[]);for(var i=0;i<n.length;i++){var a=n[i];r.indexOf(a)===-1&&r.push(a)}}}md!==null&&md(e,t)};var hd=xe(null);function gd(){var e=hd.current;return e===null?q.pooledCache:e}function _d(e,t){t===null?P(hd,hd.current):P(hd,t.pool)}function vd(){var e=gd();return e===null?null:{parent:nd._currentValue,pool:e}}var yd=Error(s(460)),bd=Error(s(474)),xd=Error(s(542)),Sd={then:function(){}};function Cd(e){return(e=e.status)===`fulfilled`||e===`rejected`}function wd(e,t,n){switch((n=e[n])===void 0?e.push(t):n!==t&&(t.then(yi,yi),t=n),t.status){case`fulfilled`:return t.value;case`rejected`:throw e=t.reason,tf(e),e===void 0&&!(`reason`in t)?Error(s(600)):e;default:if(typeof t.status==`string`)t.then(yi,yi);else{if((e=q)!==null&&100<e.shellSuspendCounter)throw Error(s(482));e=t,e.status=`pending`,e.then(function(e){if(t.status===`pending`){var n=t;n.status=`fulfilled`,n.value=e}},function(e){if(t.status===`pending`){var n=t;n.status=`rejected`,n.reason=e}})}switch(t.status){case`fulfilled`:return t.value;case`rejected`:throw e=t.reason,tf(e),e}throw Ed=t,yd}}function Td(e){try{return(0,e._init)(e._payload)}catch(e){throw typeof e==`object`&&e&&typeof e.then==`function`?(Ed=e,yd):e}}var Ed=null;function ef(){if(Ed===null)throw Error(s(459));var e=Ed;return Ed=null,e}function tf(e){if(e===yd||e===xd)throw Error(s(483))}var nf=null,rf=0;function af(e){var t=rf;return rf+=1,nf===null&&(nf=[]),wd(nf,e,t)}function of(e,t){t=t.props.ref,e.ref=t===void 0?null:t}function sf(e,t){throw t.$$typeof===ee?Error(s(525)):(e=Object.prototype.toString.call(t),Error(s(31,e===`[object Object]`?`object with keys {`+Object.keys(t).join(`, `)+`}`:e)))}function cf(e){function t(t,n){if(e){var r=t.deletions;r===null?(t.deletions=[n],t.flags|=16):r.push(n)}}function n(n,r){if(!e)return null;for(;r!==null;)t(n,r),r=r.sibling;return null}function r(e){for(var t=new Map;e!==null;)e.key===null?t.set(e.index,e):t.set(e.key,e),e=e.sibling;return t}function i(e,t){return e=ol(e,t),e.index=0,e.sibling=null,e}function a(t,n,r){return t.index=r,e?(r=t.alternate)===null?(t.flags|=0x8000002,n):(r=r.index)<n?(t.flags|=2,n):r:(t.flags|=1048576,n)}function o(t){return e&&t.alternate===null&&(t.flags|=0x8000002),t}function c(e,t,n,r){return t===null||t.tag!==6?(t=ul(n,e.mode,r),t.return=e,t):(t=i(t,n),t.return=e,t)}function l(e,t,n,r){var a=n.type;return a===O?(e=d(e,t,n.props.children,r,n.key),of(e,n),e):t!==null&&(t.elementType===a||typeof a==`object`&&a&&a.$$typeof===ue&&Td(a)===t.type)?(t=i(t,n.props),of(t,n),t.return=e,t):(t=cl(n.type,n.key,n.props,null,e.mode,r),of(t,n),t.return=e,t)}function u(e,t,n,r){return t===null||t.tag!==4||t.stateNode.containerInfo!==n.containerInfo||t.stateNode.implementation!==n.implementation?(t=fl(n,e.mode,r),t.return=e,t):(t=i(t,n.children||[]),t.return=e,t)}function d(e,t,n,r,a){return t===null||t.tag!==7?(t=ll(n,e.mode,r,a),t.return=e,t):(t=i(t,n),t.return=e,t)}function f(e,t,n){if(typeof t==`string`&&t!==``||typeof t==`number`||typeof t==`bigint`)return t=ul(``+t,e.mode,n),t.return=e,t;if(typeof t==`object`&&t){switch(t.$$typeof){case D:return n=cl(t.type,t.key,t.props,null,e.mode,n),of(n,t),n.return=e,n;case te:return t=fl(t,e.mode,n),t.return=e,t;case ue:return t=Td(t),f(e,t,n)}if(_e(t)||ge(t))return t=ll(t,e.mode,n,null),t.return=e,t;if(typeof t.then==`function`)return f(e,af(t),n);if(t.$$typeof===ae)return f(e,wu(e,t),n);sf(e,t)}return null}function p(e,t,n,r){var i=t===null?null:t.key;if(typeof n==`string`&&n!==``||typeof n==`number`||typeof n==`bigint`)return i===null?c(e,t,``+n,r):null;if(typeof n==`object`&&n){switch(n.$$typeof){case D:return n.key===i?l(e,t,n,r):null;case te:return n.key===i?u(e,t,n,r):null;case ue:return n=Td(n),p(e,t,n,r)}if(_e(n)||ge(n))return i===null?d(e,t,n,r,null):null;if(typeof n.then==`function`)return p(e,t,af(n),r);if(n.$$typeof===ae)return p(e,t,wu(e,n),r);sf(e,n)}return null}function m(e,t,n,r,i){if(typeof r==`string`&&r!==``||typeof r==`number`||typeof r==`bigint`)return e=e.get(n)||null,c(t,e,``+r,i);if(typeof r==`object`&&r){switch(r.$$typeof){case D:return e=e.get(r.key===null?n:r.key)||null,l(t,e,r,i);case te:return e=e.get(r.key===null?n:r.key)||null,u(t,e,r,i);case ue:return r=Td(r),m(e,t,n,r,i)}if(_e(r)||ge(r))return e=e.get(n)||null,d(t,e,r,i,null);if(typeof r.then==`function`)return m(e,t,n,af(r),i);if(r.$$typeof===ae)return m(e,t,n,wu(t,r),i);sf(t,r)}return null}function h(i,o,s,c){for(var l=null,u=null,d=o,h=o=0,g=null;d!==null&&h<s.length;h++){d.index>h?(g=d,d=null):g=d.sibling;var _=p(i,d,s[h],c);if(_===null){d===null&&(d=g);break}e&&d&&_.alternate===null&&t(i,d),o=a(_,o,h),u===null?l=_:u.sibling=_,u=_,d=g}if(h===s.length)return n(i,d),B&&wl(i,h),l;if(d===null){for(;h<s.length;h++)(d=f(i,s[h],c))!==null&&(o=a(d,o,h),u===null?l=d:u.sibling=d,u=d);return B&&wl(i,h),l}for(d=r(d);h<s.length;h++)(g=m(d,i,h,s[h],c))!==null&&(e&&(_=g.alternate)!==null&&d.delete(_.key===null?h:_.key),o=a(g,o,h),u===null?l=g:u.sibling=g,u=g);return e&&d.forEach(function(e){return t(i,e)}),B&&wl(i,h),l}function g(i,o,c,l){if(c==null)throw Error(s(151));for(var u=null,d=null,h=o,g=o=0,_=null,v=c.next();h!==null&&!v.done;g++,v=c.next()){h.index>g?(_=h,h=null):_=h.sibling;var y=p(i,h,v.value,l);if(y===null){h===null&&(h=_);break}e&&h&&y.alternate===null&&t(i,h),o=a(y,o,g),d===null?u=y:d.sibling=y,d=y,h=_}if(v.done)return n(i,h),B&&wl(i,g),u;if(h===null){for(;!v.done;g++,v=c.next())(v=f(i,v.value,l))!==null&&(o=a(v,o,g),d===null?u=v:d.sibling=v,d=v);return B&&wl(i,g),u}for(h=r(h);!v.done;g++,v=c.next())(v=m(h,i,g,v.value,l))!==null&&(e&&(_=v.alternate)!==null&&h.delete(_.key===null?g:_.key),o=a(v,o,g),d===null?u=v:d.sibling=v,d=v);return e&&h.forEach(function(e){return t(i,e)}),B&&wl(i,g),u}function _(e,r,a,c){if(typeof a==`object`&&a&&a.type===O&&a.key===null&&a.props.ref===void 0&&(a=a.props.children),typeof a==`object`&&a){switch(a.$$typeof){case D:e:{for(var l=a.key;r!==null;){if(r.key===l){if((l=a.type)===O){if(r.tag===7){n(e,r.sibling),c=i(r,a.props.children),of(c,a),c.return=e,e=c;break e}}else if(r.elementType===l||typeof l==`object`&&l&&l.$$typeof===ue&&Td(l)===r.type){n(e,r.sibling),c=i(r,a.props),of(c,a),c.return=e,e=c;break e}n(e,r);break}t(e,r),r=r.sibling}a.type===O?(c=ll(a.props.children,e.mode,c,a.key),of(c,a),c.return=e,e=c):(c=cl(a.type,a.key,a.props,null,e.mode,c),of(c,a),c.return=e,e=c)}return o(e);case te:e:{for(l=a.key;r!==null;){if(r.key===l){if(r.tag===4&&r.stateNode.containerInfo===a.containerInfo&&r.stateNode.implementation===a.implementation){n(e,r.sibling),c=i(r,a.children||[]),c.return=e,e=c;break e}n(e,r);break}t(e,r),r=r.sibling}c=fl(a,e.mode,c),c.return=e,e=c}return o(e);case ue:return a=Td(a),_(e,r,a,c)}if(_e(a))return h(e,r,a,c);if(ge(a)){if(typeof(l=ge(a))!=`function`)throw Error(s(150));return a=l.call(a),g(e,r,a,c)}if(typeof a.then==`function`)return _(e,r,af(a),c);if(a.$$typeof===ae)return _(e,r,wu(e,a),c);sf(e,a)}return typeof a==`string`&&a!==``||typeof a==`number`||typeof a==`bigint`?(a=``+a,r!==null&&r.tag===6?(n(e,r.sibling),c=i(r,a),c.return=e,e=c):(n(e,r),c=ul(a,e.mode,c),c.return=e,e=c),o(e)):n(e,r)}return function(e,t,n,r){try{rf=0;var i=_(e,t,n,r);return nf=null,i}catch(t){if(t===yd||t===xd)throw t;var a=il(29,t,null,e.mode);return a.lanes=r,a.return=e,a}}}var lf=cf(!0),uf=cf(!1),df=!1;function ff(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function pf(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,callbacks:null})}function mf(e){return{lane:e,tag:0,payload:null,callback:null,next:null}}function hf(e,t,n){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,K&2){var i=r.pending;return i===null?t.next=t:(t.next=i.next,i.next=t),r.pending=t,t=tl(e),el(e,null,n),t}return wc(e,r,t,n),tl(e)}function gf(e,t,n){if((t=t.updateQueue)!==null&&(t=t.shared,n&4194048)){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,_n(e,n)}}function _f(e,t){var n=e.updateQueue,r=e.alternate;if(r!==null&&(r=r.updateQueue,n===r)){var i=null,a=null;if((n=n.firstBaseUpdate)!==null){do{var o={lane:n.lane,tag:n.tag,payload:n.payload,callback:null,next:null};a===null?i=a=o:a=a.next=o,n=n.next}while(n!==null);a===null?i=a=t:a=a.next=t}else i=a=t;n={baseState:r.baseState,firstBaseUpdate:i,lastBaseUpdate:a,shared:r.shared,callbacks:r.callbacks},e.updateQueue=n}else(e=n.lastBaseUpdate)===null?n.firstBaseUpdate=t:e.next=t,n.lastBaseUpdate=t}var vf=!1;function yf(){if(vf){var e=ud;if(e!==null)throw e}}function bf(e,t,n,r){vf=!1;var i=e.updateQueue;df=!1;var a=i.firstBaseUpdate,o=i.lastBaseUpdate,s=i.shared.pending;if(s!==null){i.shared.pending=null;var c=s,l=c.next;c.next=null,o===null?a=l:o.next=l,o=c;var u=e.alternate;u!==null&&(u=u.updateQueue,(s=u.lastBaseUpdate)!==o&&(s===null?u.firstBaseUpdate=l:s.next=l,u.lastBaseUpdate=c))}if(a!==null){var d=i.baseState;o=0,u=l=c=null,s=a;do{var f=s.lane&-536870913,p=f!==s.lane;if(p?(Y&f)===f:(r&f)===f){f!==0&&f===ld&&(vf=!0),u!==null&&(u=u.next={lane:0,tag:s.tag,payload:s.payload,callback:null,next:null});e:{var m=e,h=s;f=t;var g=n;switch(h.tag){case 1:if(typeof(m=h.payload)==`function`){d=m.call(g,d,f);break e}d=m;break e;case 3:m.flags=m.flags&-65537|128;case 0:if(m=h.payload,(f=typeof m==`function`?m.call(g,d,f):m)==null)break e;d=E({},d,f);break e;case 2:df=!0}}(f=s.callback)!==null&&(e.flags|=64,p&&(e.flags|=8192),(p=i.callbacks)===null?i.callbacks=[f]:p.push(f))}else p={lane:f,tag:s.tag,payload:s.payload,callback:s.callback,next:null},u===null?(l=u=p,c=d):u=u.next=p,o|=f;if((s=s.next)===null){if((s=i.shared.pending)===null)break;p=s,s=p.next,p.next=null,i.lastBaseUpdate=p,i.shared.pending=null}}while(1);u===null&&(c=d),i.baseState=c,i.firstBaseUpdate=l,i.lastBaseUpdate=u,a===null&&(i.shared.lanes=0),r2|=o,e.lanes=o,e.memoizedState=d}}function xf(e,t){if(typeof e!=`function`)throw Error(s(191,e));e.call(t)}function Sf(e,t){var n=e.callbacks;if(n!==null)for(e.callbacks=null,e=0;e<n.length;e++)xf(n[e],t)}var Cf=xe(null),wf=xe(0);function Tf(e,t){e=t2,P(wf,e),P(Cf,t),t2=e|t.baseLanes}function Ef(){P(wf,t2),P(Cf,Cf.current)}function V(){t2=wf.current,Se(Cf),Se(wf)}var ep=xe(null),tp=null;function np(e){var t=e.alternate;P(sp,sp.current&1),P(ep,e),tp===null&&(t===null||Cf.current!==null||t.memoizedState!==null)&&(tp=e)}function rp(e){P(sp,sp.current),P(ep,e),tp===null&&(tp=e)}function ip(e){e.tag===22?(P(sp,sp.current),P(ep,e),tp===null&&(tp=e)):ap()}function ap(){P(sp,sp.current),P(ep,ep.current)}function op(e){Se(ep),tp===e&&(tp=null),Se(sp)}var sp=xe(0);function cp(e,t){P(ep,ep.current),P(sp,t)}function lp(e){Se(sp),Se(ep),tp===e&&(tp=null)}function up(e){for(var t=e;t!==null;){if(t.tag===13){var n=t.memoizedState;if(n!==null&&((n=n.dehydrated)===null||E8(n)||ex(n)))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!==`independent`){if(t.flags&128)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var dp=0,H=null,U=null,fp=null,pp=!1,mp=!1,hp=!1,gp=0,_p=0,vp=null,yp=0;function bp(){throw Error(s(321))}function xp(e,t){if(t===null)return!1;for(var n=0;n<t.length&&n<e.length;n++)if(!hs(e[n],t[n]))return!1;return!0}function Sp(e,t,n,r,i,a){return dp=a,H=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,M.H=e===null||e.memoizedState===null?fg:pg,hp=!1,a=n(r,i),hp=!1,mp&&(a=wp(t,n,r,i)),Cp(e),a}function Cp(e){M.H=dg;var t=U!==null&&U.next!==null;if(dp=0,fp=U=H=null,pp=!1,_p=0,vp=null,t)throw Error(s(300));e===null||r_||(e=e.dependencies)!==null&&xu(e)&&(r_=!0)}function wp(e,t,n,r){H=e;var i=0;do{if(mp&&(vp=null),_p=0,mp=!1,25<=i)throw Error(s(301));if(i+=1,fp=U=null,e.updateQueue!=null){var a=e.updateQueue;a.lastEffect=null,a.events=null,a.stores=null,a.memoCache!=null&&(a.memoCache.index=0)}M.H=mg,a=t(n,r)}while(mp);return a}function Tp(){var e=M.H,t=e.useState()[0];return t=typeof t.then==`function`?am(t):t,e=e.useState()[0],(U===null?null:U.memoizedState)!==e&&(H.flags|=1024),t}function Ep(){var e=gp!==0;return gp=0,e}function em(e,t,n){t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~n}function tm(e){if(pp){for(e=e.memoizedState;e!==null;){var t=e.queue;t!==null&&(t.pending=null),e=e.next}pp=!1}dp=0,fp=U=H=null,mp=!1,_p=gp=0,vp=null}function nm(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return fp===null?H.memoizedState=fp=e:fp=fp.next=e,fp}function rm(){if(U===null){var e=H.alternate;e=e===null?null:e.memoizedState}else e=U.next;var t=fp===null?H.memoizedState:fp.next;if(t!==null)fp=t,U=e;else{if(e===null)throw H.alternate===null?Error(s(467)):Error(s(310));U=e,e={memoizedState:U.memoizedState,baseState:U.baseState,baseQueue:U.baseQueue,queue:U.queue,next:null},fp===null?H.memoizedState=fp=e:fp=fp.next=e}return fp}function im(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function am(e){var t=_p;return _p+=1,vp===null&&(vp=[]),e=wd(vp,e,t),t=H,(fp===null?t.memoizedState:fp.next)===null&&(t=t.alternate,M.H=t===null||t.memoizedState===null?fg:pg),e}function om(e){if(typeof e==`object`&&e){if(typeof e.then==`function`)return am(e);if(e.$$typeof===he)return;if(e.$$typeof===ae)return Cu(e)}throw Error(s(438,String(e)))}function sm(e){var t=null,n=H.updateQueue;if(n!==null&&(t=n.memoCache),t==null){var r=H.alternate;r!==null&&(r=r.updateQueue)!==null&&(r=r.memoCache)!=null&&(t={data:r.data.map(function(e){return e.slice()}),index:0})}if(t??={data:[],index:0},n===null&&(n=im(),H.updateQueue=n),n.memoCache=t,(n=t.data[t.index])===void 0)for(n=t.data[t.index]=Array(e),r=0;r<e;r++)n[r]=pe;return t.index++,n}function cm(e,t){return typeof t==`function`?t(e):t}function lm(e){return um(rm(),U,e)}function um(e,t,n){var r=e.queue;if(r===null)throw Error(s(311));r.lastRenderedReducer=n;var i=e.baseQueue,a=r.pending;if(a!==null){if(i!==null){var o=i.next;i.next=a.next,a.next=o}t.baseQueue=i=a,r.pending=null}if(a=e.baseState,i===null)e.memoizedState=a;else{t=i.next;var c=o=null,l=null,u=t,d=!1;do{var f=u.lane&-536870913;if(f===u.lane?(dp&f)===f:(Y&f)===f){var p=u.revertLane;if(p===0)l!==null&&(l=l.next={lane:0,revertLane:0,gesture:null,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null}),f===ld&&(d=!0);else if((dp&p)===p){u=u.next,p===ld&&(d=!0);continue}else f={lane:0,revertLane:u.revertLane,gesture:null,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null},l===null?(c=l=f,o=a):l=l.next=f,H.lanes|=p,r2|=p;f=u.action,hp&&n(a,f),a=u.hasEagerState?u.eagerState:n(a,f)}else p={lane:f,revertLane:u.revertLane,gesture:u.gesture,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null},l===null?(c=l=p,o=a):l=l.next=p,H.lanes|=f,r2|=f;u=u.next}while(u!==null&&u!==t);if(l===null?o=a:l.next=c,!hs(a,e.memoizedState)&&(r_=!0,d&&(n=ud)!==null))throw n;e.memoizedState=a,e.baseState=o,e.baseQueue=l,r.lastRenderedState=a}return i===null&&(r.lanes=0),[e.memoizedState,r.dispatch]}function dm(e){var t=rm(),n=t.queue;if(n===null)throw Error(s(311));n.lastRenderedReducer=e;var r=n.dispatch,i=n.pending,a=t.memoizedState;if(i!==null){n.pending=null;var o=i=i.next;do a=e(a,o.action),o=o.next;while(o!==i);hs(a,t.memoizedState)||(r_=!0),t.memoizedState=a,t.baseQueue===null&&(t.baseState=a),n.lastRenderedState=a}return[a,r]}function fm(e,t,n){var r=H,i=rm(),a=B;if(a){if(n===void 0)throw Error(s(407));n=n()}else n=t();var o=!hs((U||i).memoizedState,n);if(o&&(i.memoizedState=n,r_=!0),i=i.queue,uh(hm.bind(null,r,i,e),[e]),e=i.getSnapshot!==t||o||fp!==null&&!!(fp.memoizedState.tag&1),ah(e?9:8,{destroy:void 0},mm.bind(null,r,i,n,t),null),e){if(r.flags|=2048,q===null)throw Error(s(349));a||dp&127||pm(r,t,n)}return n}function pm(e,t,n){e.flags|=16384,e={getSnapshot:t,value:n},(t=H.updateQueue)===null?(t=im(),H.updateQueue=t,t.stores=[e]):(n=t.stores)===null?t.stores=[e]:n.push(e)}function mm(e,t,n,r){t.value=n,t.getSnapshot=r,gm(t)&&_m(e)}function hm(e,t,n){return n(function(){gm(t)&&_m(e)})}function gm(e){var t=e.getSnapshot;e=e.value;try{var n=t();return!hs(e,n)}catch{return!0}}function _m(e){var t=Ec(e,2);t!==null&&i4(t,e,2)}function vm(e){var t=nm();if(typeof e==`function`){var n=e;if(e=n(),hp){en(!0);try{n()}finally{en(!1)}}}return t.memoizedState=t.baseState=e,t.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:cm,lastRenderedState:e},t}function ym(e,t,n,r){return e.baseState=n,um(e,U,typeof r==`function`?r:cm)}function bm(e,t,n,r,i){if(cg(e))throw Error(s(485));if((e=t.action)!==null){var a={payload:i,action:e,next:null,isTransition:!0,status:`pending`,value:null,reason:null,listeners:[],then:function(e){a.listeners.push(e)}};M.T===null?a.isTransition=!1:n(!0),r(a),(n=t.pending)===null?(a.next=t.pending=a,xm(t,a)):(a.next=n.next,t.pending=n.next=a)}}function xm(e,t){var n=t.action,r=t.payload,i=e.state;if(t.isTransition){var a=M.T,o={};o.types=a===null?null:a.types,M.T=o;try{var s=n(i,r),c=M.S;c!==null&&c(o,s),Sm(e,t,s)}catch(n){wm(e,t,n)}finally{a!==null&&o.types!==null&&(a.types=o.types),M.T=a}}else try{a=n(i,r),Sm(e,t,a)}catch(n){wm(e,t,n)}}function Sm(e,t,n){typeof n==`object`&&n&&typeof n.then==`function`?n.then(function(n){Cm(e,t,n)},function(n){return wm(e,t,n)}):Cm(e,t,n)}function Cm(e,t,n){t.status=`fulfilled`,t.value=n,Tm(t),e.state=n,(t=e.pending)!==null&&((n=t.next)===t?e.pending=null:(n=n.next,t.next=n,xm(e,n)))}function wm(e,t,n){var r=e.pending;if(e.pending=null,r!==null){r=r.next;do t.status=`rejected`,t.reason=n,Tm(t),t=t.next;while(t!==r)}e.action=null}function Tm(e){e=e.listeners;for(var t=0;t<e.length;t++)(0,e[t])()}function Em(e,t){return t}function eh(e,t){if(B){var n=q.formState;if(n!==null){e:{var r=H;if(B){if(z){t:{for(var i=z,a=iu;i.nodeType!==8;)if(!a||(i=nx(i.nextSibling))===null){i=null;break t}a=i.data,i=a===`F!`||a===`F`?i:null}if(i){z=nx(i.nextSibling),r=i.data===`F!`;break e}}ou(r)}r=!1}r&&(t=n[0])}}return n=nm(),n.memoizedState=n.baseState=t,r={pending:null,lanes:0,dispatch:null,lastRenderedReducer:Em,lastRenderedState:t},n.queue=r,n=ag.bind(null,H,r),r.dispatch=n,r=vm(!1),a=sg.bind(null,H,!1,r.queue),r=nm(),i={state:t,dispatch:null,action:e,pending:null},r.queue=i,n=bm.bind(null,H,i,a,n),i.dispatch=n,r.memoizedState=e,[t,n,!1]}function th(e){return nh(rm(),U,e)}function nh(e,t,n){if(t=um(e,t,Em)[0],e=lm(cm)[0],typeof t==`object`&&t&&typeof t.then==`function`)try{var r=am(t)}catch(e){throw e===yd?xd:e}else r=t;t=rm();var i=t.queue,a=i.dispatch;return n!==t.memoizedState&&(H.flags|=2048,ah(9,{destroy:void 0},rh.bind(null,i,n),null)),[r,a,e]}function rh(e,t){e.action=t}function ih(e){var t=rm(),n=U;if(n!==null)return nh(t,n,e);rm(),t=t.memoizedState,n=rm();var r=n.queue.dispatch;return n.memoizedState=e,[t,r,!1]}function ah(e,t,n,r){return e={tag:e,create:n,deps:r,inst:t,next:null},(t=H.updateQueue)===null&&(t=im(),H.updateQueue=t),(n=t.lastEffect)===null?t.lastEffect=e.next=e:(r=n.next,n.next=e,e.next=r,t.lastEffect=e),e}function oh(){return rm().memoizedState}function sh(e,t,n,r){var i=nm();H.flags|=e,i.memoizedState=ah(1|t,{destroy:void 0},n,r===void 0?null:r)}function ch(e,t,n,r){var i=rm();r=r===void 0?null:r;var a=i.memoizedState.inst;U!==null&&r!==null&&xp(r,U.memoizedState.deps)?i.memoizedState=ah(t,a,n,r):(H.flags|=e,i.memoizedState=ah(1|t,a,n,r))}function lh(e,t){sh(8390656,8,e,t)}function uh(e,t){ch(2048,8,e,t)}function dh(e){H.flags|=4;var t=H.updateQueue;if(t===null)t=im(),H.updateQueue=t,t.events=[e];else{var n=t.events;n===null?t.events=[e]:n.push(e)}}function fh(e){var t=rm().memoizedState;return dh({ref:t,nextImpl:e}),function(){if(K&2)throw Error(s(440));return t.impl.apply(void 0,arguments)}}function ph(e,t){return ch(4,2,e,t)}function mh(e,t){return ch(4,4,e,t)}function hh(e,t){if(typeof t==`function`){e=e();var n=t(e);return function(){typeof n==`function`?n():t(null)}}if(t!=null)return e=e(),t.current=e,function(){t.current=null}}function gh(e,t,n){n=n==null?null:n.concat([e]),ch(4,4,hh.bind(null,t,e),n)}function _h(){}function vh(e,t){var n=rm();t=t===void 0?null:t;var r=n.memoizedState;return t!==null&&xp(t,r[1])?r[0]:(n.memoizedState=[e,t],e)}function yh(e,t){var n=rm();t=t===void 0?null:t;var r=n.memoizedState;if(t!==null&&xp(t,r[1]))return r[0];if(r=e(),hp){en(!0);try{e()}finally{en(!1)}}return n.memoizedState=[r,t],r}function bh(e,t,n){return n===void 0||dp&0x40000000&&!(Y&261930)?e.memoizedState=t:(e.memoizedState=n,e=n4(),H.lanes|=e,r2|=e,n)}function xh(e,t,n,r){return hs(n,t)?n:Cf.current===null?!(dp&106)||dp&0x40000000&&!(Y&261930)?(r_=!0,e.memoizedState=n):(e=n4(),H.lanes|=e,r2|=e,t):(e=bh(e,n,r),hs(e,t)||(r_=!0),e)}function Sh(e,t,n,r,i){var a=N.p;N.p=a!==0&&8>a?a:8;var o=M.T,s={};s.types=o===null?null:o.types,M.T=s,sg(e,!1,t,n);try{var c=i(),l=M.S;l!==null&&l(s,c),typeof c==`object`&&c&&typeof c.then==`function`?og(e,t,pd(c,r),t4(e)):og(e,t,r,t4(e))}catch(n){og(e,t,{then:function(){},status:`rejected`,reason:n},t4())}finally{N.p=a,o!==null&&s.types!==null&&(o.types=s.types),M.T=o}}function Ch(){}function wh(e,t,n,r){if(e.tag!==5)throw Error(s(476));Sh(e,Th(e).queue,t,ve,n===null?Ch:function(){return Eh(e),n(r)})}function Th(e){var t=e.memoizedState;if(t!==null)return t;t={memoizedState:ve,baseState:ve,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:cm,lastRenderedState:ve},next:null};var n={};return t.next={memoizedState:n,baseState:n,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:cm,lastRenderedState:n},next:null},e.memoizedState=t,(e=e.alternate)!==null&&(e.memoizedState=t),t}function Eh(e){var t=Th(e);t.next===null&&(t=e.alternate.memoizedState),og(e,t.next.queue,{},t4())}function eg(){return Cu(_5)}function tg(){return rm().memoizedState}function ng(){return rm().memoizedState}function rg(e){for(var t=e.return;t!==null;){switch(t.tag){case 24:case 3:var n=t4();e=mf(n);var r=hf(t,e,n);r!==null&&(i4(r,t,n),gf(r,t,n)),t={cache:rd()},e.payload=t;return}t=t.return}}function ig(e,t,n){var r=t4();n={lane:r,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null},cg(e)?lg(t,n):(n=Tc(e,t,n,r))!==null&&(i4(n,e,r),ug(n,t,r))}function ag(e,t,n){og(e,t,n,t4())}function og(e,t,n,r){var i={lane:r,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null};if(cg(e))lg(t,i);else{var a=e.alternate;if(e.lanes===0&&(a===null||a.lanes===0)&&(a=t.lastRenderedReducer)!==null)try{var o=t.lastRenderedState,s=a(o,n);if(i.hasEagerState=!0,i.eagerState=s,hs(s,o))return wc(e,t,i,0),q===null&&Cc(),!1}catch{}if((n=Tc(e,t,i,r))!==null)return i4(n,e,r),ug(n,t,r),!0}return!1}function sg(e,t,n,r){if(r={lane:2,revertLane:t6(),gesture:null,action:r,hasEagerState:!1,eagerState:null,next:null},cg(e)){if(t)throw Error(s(479))}else(t=Tc(e,n,r,2))!==null&&i4(t,e,2)}function cg(e){var t=e.alternate;return e===H||t!==null&&t===H}function lg(e,t){mp=pp=!0;var n=e.pending;n===null?t.next=t:(t.next=n.next,n.next=t),e.pending=t}function ug(e,t,n){if(n&4194048){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,_n(e,n)}}var dg={readContext:Cu,use:om,useCallback:bp,useContext:bp,useEffect:bp,useImperativeHandle:bp,useLayoutEffect:bp,useInsertionEffect:bp,useMemo:bp,useReducer:bp,useRef:bp,useState:bp,useDebugValue:bp,useDeferredValue:bp,useTransition:bp,useSyncExternalStore:bp,useId:bp,useHostTransitionStatus:bp,useFormState:bp,useActionState:bp,useOptimistic:bp,useMemoCache:bp,useCacheRefresh:bp,useEffectEvent:bp},fg={readContext:Cu,use:om,useCallback:function(e,t){return nm().memoizedState=[e,t===void 0?null:t],e},useContext:Cu,useEffect:lh,useImperativeHandle:function(e,t,n){n=n==null?null:n.concat([e]),sh(4194308,4,hh.bind(null,t,e),n)},useLayoutEffect:function(e,t){return sh(4194308,4,e,t)},useInsertionEffect:function(e,t){sh(4,2,e,t)},useMemo:function(e,t){var n=nm();t=t===void 0?null:t;var r=e();if(hp){en(!0);try{e()}finally{en(!1)}}return n.memoizedState=[r,t],r},useReducer:function(e,t,n){var r=nm();if(n!==void 0){var i=n(t);if(hp){en(!0);try{n(t)}finally{en(!1)}}}else i=t;return r.memoizedState=r.baseState=i,e={pending:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:i},r.queue=e,e=e.dispatch=ig.bind(null,H,e),[r.memoizedState,e]},useRef:function(e){var t=nm();return e={current:e},t.memoizedState=e},useState:function(e){e=vm(e);var t=e.queue,n=ag.bind(null,H,t);return t.dispatch=n,[e.memoizedState,n]},useDebugValue:_h,useDeferredValue:function(e,t){return bh(nm(),e,t)},useTransition:function(){var e=vm(!1);return e=Sh.bind(null,H,e.queue,!0,!1),nm().memoizedState=e,[!1,e]},useSyncExternalStore:function(e,t,n){var r=H,i=nm();if(B){if(n===void 0)throw Error(s(407));n=n()}else{if(n=t(),q===null)throw Error(s(349));Y&127||pm(r,t,n)}i.memoizedState=n;var a={value:n,getSnapshot:t};return i.queue=a,lh(hm.bind(null,r,a,e),[e]),r.flags|=2048,ah(9,{destroy:void 0},mm.bind(null,r,a,n,t),null),n},useId:function(){var e=nm(),t=q.identifierPrefix;if(B){var n=Cl,r=Sl;n=(r&~(1<<32-F(r)-1)).toString(32)+n,t=`_`+t+`R_`+n,n=gp++,0<n&&(t+=`H`+n.toString(32)),t+=`_`}else n=yp++,t=`_`+t+`r_`+n.toString(32)+`_`;return e.memoizedState=t},useHostTransitionStatus:eg,useFormState:eh,useActionState:eh,useOptimistic:function(e){var t=nm();t.memoizedState=t.baseState=e;var n={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return t.queue=n,t=sg.bind(null,H,!0,n),n.dispatch=t,[e,t]},useMemoCache:sm,useCacheRefresh:function(){return nm().memoizedState=rg.bind(null,H)},useEffectEvent:function(e){var t=nm(),n={impl:e};return t.memoizedState=n,function(){if(K&2)throw Error(s(440));return n.impl.apply(void 0,arguments)}}},pg={readContext:Cu,use:om,useCallback:vh,useContext:Cu,useEffect:uh,useImperativeHandle:gh,useInsertionEffect:ph,useLayoutEffect:mh,useMemo:yh,useReducer:lm,useRef:oh,useState:function(){return lm(cm)},useDebugValue:_h,useDeferredValue:function(e,t){return xh(rm(),U.memoizedState,e,t)},useTransition:function(){var e=lm(cm)[0],t=rm().memoizedState;return[typeof e==`boolean`?e:am(e),t]},useSyncExternalStore:fm,useId:tg,useHostTransitionStatus:eg,useFormState:th,useActionState:th,useOptimistic:function(e,t){return ym(rm(),U,e,t)},useMemoCache:sm,useCacheRefresh:ng,useEffectEvent:fh},mg={readContext:Cu,use:om,useCallback:vh,useContext:Cu,useEffect:uh,useImperativeHandle:gh,useInsertionEffect:ph,useLayoutEffect:mh,useMemo:yh,useReducer:dm,useRef:oh,useState:function(){return dm(cm)},useDebugValue:_h,useDeferredValue:function(e,t){var n=rm();return U===null?bh(n,e,t):xh(n,U.memoizedState,e,t)},useTransition:function(){var e=dm(cm)[0],t=rm().memoizedState;return[typeof e==`boolean`?e:am(e),t]},useSyncExternalStore:fm,useId:tg,useHostTransitionStatus:eg,useFormState:ih,useActionState:ih,useOptimistic:function(e,t){var n=rm();return U===null?(n.baseState=e,[e,n.queue.dispatch]):ym(n,U,e,t)},useMemoCache:sm,useCacheRefresh:ng,useEffectEvent:fh};function hg(e,t,n,r){t=e.memoizedState,n=n(r,t),n=n==null?t:E({},t,n),e.memoizedState=n,e.lanes===0&&(e.updateQueue.baseState=n)}var gg={enqueueSetState:function(e,t,n){e=e._reactInternals;var r=t4(),i=mf(r);i.payload=t,n!=null&&(i.callback=n),(t=hf(e,i,r))!==null&&(i4(t,e,r),gf(t,e,r))},enqueueReplaceState:function(e,t,n){e=e._reactInternals;var r=t4(),i=mf(r);i.tag=1,i.payload=t,n!=null&&(i.callback=n),(t=hf(e,i,r))!==null&&(i4(t,e,r),gf(t,e,r))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var n=t4(),r=mf(n);r.tag=2,t!=null&&(r.callback=t),(t=hf(e,r,n))!==null&&(i4(t,e,n),gf(t,e,n))}};function _g(e,t,n,r,i,a,o){return typeof(e=e.stateNode).shouldComponentUpdate==`function`?e.shouldComponentUpdate(r,a,o):t.prototype&&t.prototype.isPureReactComponent?!gs(n,r)||!gs(i,a):!0}function vg(e,t,n,r){e=t.state,typeof t.componentWillReceiveProps==`function`&&t.componentWillReceiveProps(n,r),typeof t.UNSAFE_componentWillReceiveProps==`function`&&t.UNSAFE_componentWillReceiveProps(n,r),t.state!==e&&gg.enqueueReplaceState(t,t.state,null)}function yg(e,t){var n=t;if(`ref`in t)for(var r in n={},t)r!==`ref`&&(n[r]=t[r]);if(e=e.defaultProps)for(var i in n===t&&(n=E({},n)),e)n[i]===void 0&&(n[i]=e[i]);return n}function bg(e){yc(e)}function xg(e){console.error(e)}function Sg(e){yc(e)}function Cg(e,t){try{(0,e.onUncaughtError)(t.value,{componentStack:t.stack})}catch(e){setTimeout(function(){throw e})}}function wg(e,t,n){try{(0,e.onCaughtError)(n.value,{componentStack:n.stack,errorBoundary:t.tag===1?t.stateNode:null})}catch(e){setTimeout(function(){throw e})}}function Tg(e,t,n){return n=mf(n),n.tag=3,n.payload={element:null},n.callback=function(){Cg(e,t)},n}function Eg(e){return e=mf(e),e.tag=3,e}function e_(e,t,n,r){var i=n.type.getDerivedStateFromError;if(typeof i==`function`){var a=r.value;e.payload=function(){return i(a)},e.callback=function(){wg(t,n,r)}}var o=n.stateNode;o!==null&&typeof o.componentDidCatch==`function`&&(e.callback=function(){wg(t,n,r),typeof i!=`function`&&(h2===null?h2=new Set([this]):h2.add(this));var e=r.stack;this.componentDidCatch(r.value,{componentStack:e===null?``:e})})}function t_(e,t,n,r,i){if(n.flags|=32768,typeof r==`object`&&r&&typeof r.then==`function`){if((t=n.alternate)!==null&&bu(t,n,i,!0),(n=ep.current)!==null){switch(n.tag){case 31:case 13:case 19:return tp===null?g4():n.alternate===null&&n2===0&&(n2=3),n.flags&=-257,n.flags|=65536,n.lanes=i,r===Sd?n.flags|=16384:((t=n.updateQueue)===null?n.updateQueue=new Set([r]):t.add(r),u3(e,r,i)),!1;case 22:return n.flags|=65536,r===Sd?n.flags|=16384:((t=n.updateQueue)===null?(t={transitions:null,markerInstances:null,retryQueue:new Set([r])},n.updateQueue=t):(n=t.retryQueue)===null?t.retryQueue=new Set([r]):n.add(r),u3(e,r,i)),!1}throw Error(s(435,n.tag))}return u3(e,r,i),g4(),!1}if(B)return(t=ep.current)===null?(r!==au&&(t=Error(s(423),{cause:r}),fu(ml(t,n))),e=e.current.alternate,e.flags|=65536,i&=-i,e.lanes|=i,r=ml(r,n),i=Tg(e.stateNode,r,i),_f(e,i),n2!==4&&(n2=2)):(!(t.flags&65536)&&(t.flags|=256),t.flags|=65536,t.lanes=i,r!==au&&(e=Error(s(422),{cause:r}),fu(ml(e,n)))),!1;var a=Error(s(520),{cause:r});if(a=ml(a,n),c2===null?c2=[a]:c2.push(a),n2!==4&&(n2=2),t===null)return!0;r=ml(r,n),n=t;do{switch(n.tag){case 3:return n.flags|=65536,e=i&-i,n.lanes|=e,e=Tg(n.stateNode,r,e),_f(n,e),!1;case 1:if(t=n.type,a=n.stateNode,!(n.flags&128)&&(typeof t.getDerivedStateFromError==`function`||a!==null&&typeof a.componentDidCatch==`function`&&(h2===null||!h2.has(a))))return n.flags|=65536,i&=-i,n.lanes|=i,i=Eg(i),e_(i,e,n,r),_f(n,i),!1;break;case 22:if(n.memoizedState!==null)return n.flags|=65536,!1}n=n.return}while(n!==null);return!1}var n_=Error(s(461)),r_=!1;function i_(e,t,n,r){t.child=e===null?uf(t,null,n,r):lf(t,e.child,n,r)}function a_(e,t,n,r,i){n=n.render;var a=t.ref;if(`ref`in r){var o={};for(var s in r)s!==`ref`&&(o[s]=r[s])}else o=r;return Su(t),r=Sp(e,t,n,o,a,i),s=Ep(),e!==null&&!r_?(em(e,t,i),o1(e,t,i)):(B&&s&&El(t),t.flags|=1,i_(e,t,r,i),t.child)}function o_(e,t,n,r,i){if(e===null){var a=n.type;return typeof a==`function`&&!al(a)&&a.defaultProps===void 0&&n.compare===null?(t.tag=15,t.type=a,s_(e,t,a,r,i)):(e=cl(n.type,null,r,t,t.mode,i),e.ref=t.ref,e.return=t,t.child=e)}if(a=e.child,!s1(e,i)){var o=a.memoizedProps;if(n=n.compare,n=n===null?gs:n,n(o,r)&&e.ref===t.ref)return o1(e,t,i)}return t.flags|=1,e=ol(a,r),e.ref=t.ref,e.return=t,t.child=e}function s_(e,t,n,r,i){if(e!==null){var a=e.memoizedProps;if(gs(a,r)&&e.ref===t.ref){if(r_=!1,t.pendingProps=r=a,s1(e,i))e.flags&131072&&(r_=!0);else return t.lanes=e.lanes,o1(e,t,i)}}return h_(e,t,n,r,i)}function c_(e,t,n,r){var i=r.children,a=e===null?null:e.memoizedState;if(e===null&&t.stateNode===null&&(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),r.mode===`hidden`){if(t.flags&128){if(a=a===null?n:a.baseLanes|n,e!==null){for(r=t.child=e.child,i=0;r!==null;)i=i|r.lanes|r.childLanes,r=r.sibling;r=i&~a}else r=0,t.child=null;return u_(e,t,a,n,r)}if(n&536870912)t.memoizedState={baseLanes:0,cachePool:null},e!==null&&_d(t,a===null?null:a.cachePool),a===null?Ef():Tf(t,a),ip(t);else return r=t.lanes=536870912,u_(e,t,a===null?n:a.baseLanes|n,n,r)}else a===null?(e!==null&&_d(t,null),Ef(),ap()):(_d(t,a.cachePool),Tf(t,a),ap(),t.memoizedState=null);return i_(e,t,i,n),t.child}function l_(e,t){return e!==null&&e.tag===22||t.stateNode!==null||(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),t.sibling}function u_(e,t,n,r,i){var a=gd();return a=a===null?null:{parent:nd._currentValue,pool:a},t.memoizedState={baseLanes:n,cachePool:a},e!==null&&_d(t,null),Ef(),ip(t),e!==null&&bu(e,t,r,!0),t.childLanes=i,null}function d_(e,t){return t=w_({mode:t.mode,children:t.children},e.mode),t.ref=e.ref,e.child=t,t.return=e,t}function f_(e,t,n){return lf(t,e.child,null,n),e=d_(t,t.pendingProps),e.flags|=2,op(t),t.memoizedState=null,e}function p_(e,t,n){var r=t.pendingProps,i=!!(t.flags&128);if(t.flags&=-129,e===null){if(B){if(r.mode===`hidden`)return e=d_(t,r),t.lanes=536870912,e.memoizedState={baseLanes:0,cachePool:null},l_(null,e);if(rp(t),(e=z)?(e=T8(e,iu),(e=e!==null&&e.data===`&`?e:null)!==null&&(t.memoizedState={dehydrated:e,treeContext:xl===null?null:{id:Sl,overflow:Cl},retryLane:536870912,hydrationErrors:null},n=dl(e),n.return=t,t.child=n,nu=t,z=null)):e=null,e===null)throw ou(t);return t.lanes=536870912,null}return d_(t,r)}var a=e.memoizedState;if(a!==null){var o=a.dehydrated;if(rp(t),i){if(t.flags&256)t.flags&=-257,t=f_(e,t,n);else if(t.memoizedState!==null)t.child=e.child,t.flags|=128,t=null;else throw Error(s(558))}else if(r_||bu(e,t,n,!1),i=(n&e.childLanes)!==0,r_||i){if(Cf.current===null){if((r=q)!==null&&(o=vn(r,n))!==0&&o!==a.retryLane)throw a.retryLane=o,Ec(e,o),i4(r,e,o),n_;g4()}t=f_(e,t,n)}else e=a.treeContext,z=nx(o.nextSibling),nu=t,B=!0,ru=null,iu=!1,e!==null&&tu(t,e),t=d_(t,r),t.flags|=0x8001000;return t}return e=ol(e.child,{mode:r.mode,children:r.children}),e.ref=t.ref,t.child=e,e.return=t,e}function m_(e,t){var n=t.ref;if(n===null)e!==null&&e.ref!==null&&(t.flags|=4194816);else{if(typeof n!=`function`&&typeof n!=`object`)throw Error(s(284));(e===null||e.ref!==n)&&(t.flags|=4194816)}}function h_(e,t,n,r,i){return Su(t),n=Sp(e,t,n,r,void 0,i),r=Ep(),e!==null&&!r_?(em(e,t,i),o1(e,t,i)):(B&&r&&El(t),t.flags|=1,i_(e,t,n,i),t.child)}function g_(e,t,n,r,i,a){return Su(t),t.updateQueue=null,n=wp(t,r,n,i),Cp(e),r=Ep(),e!==null&&!r_?(em(e,t,a),o1(e,t,a)):(B&&r&&El(t),t.flags|=1,i_(e,t,n,a),t.child)}function __(e,t,n,r,i){if(Su(t),t.stateNode===null){var a=nl,o=n.contextType;typeof o==`object`&&o&&(a=Cu(o)),a=new n(r,a),t.memoizedState=a.state!==null&&a.state!==void 0?a.state:null,a.updater=gg,t.stateNode=a,a._reactInternals=t,a=t.stateNode,a.props=r,a.state=t.memoizedState,a.refs={},ff(t),o=n.contextType,a.context=typeof o==`object`&&o?Cu(o):nl,a.state=t.memoizedState,typeof(o=n.getDerivedStateFromProps)==`function`&&(hg(t,n,o,r),a.state=t.memoizedState),typeof n.getDerivedStateFromProps==`function`||typeof a.getSnapshotBeforeUpdate==`function`||typeof a.UNSAFE_componentWillMount!=`function`&&typeof a.componentWillMount!=`function`||(o=a.state,typeof a.componentWillMount==`function`&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount==`function`&&a.UNSAFE_componentWillMount(),o!==a.state&&gg.enqueueReplaceState(a,a.state,null),bf(t,r,a,i),yf(),a.state=t.memoizedState),typeof a.componentDidMount==`function`&&(t.flags|=4194308),r=!0}else if(e===null){a=t.stateNode;var s=t.memoizedProps,c=yg(n,s);a.props=c;var l=a.context,u=n.contextType;o=nl,typeof u==`object`&&u&&(o=Cu(u));var d=n.getDerivedStateFromProps;u=typeof d==`function`||typeof a.getSnapshotBeforeUpdate==`function`,s=t.pendingProps!==s,u||typeof a.UNSAFE_componentWillReceiveProps!=`function`&&typeof a.componentWillReceiveProps!=`function`||(s||l!==o)&&vg(t,a,r,o),df=!1;var f=t.memoizedState;a.state=f,bf(t,r,a,i),yf(),l=t.memoizedState,s||f!==l||df?(typeof d==`function`&&(hg(t,n,d,r),l=t.memoizedState),(c=df||_g(t,n,c,r,f,l,o))?(u||typeof a.UNSAFE_componentWillMount!=`function`&&typeof a.componentWillMount!=`function`||(typeof a.componentWillMount==`function`&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount==`function`&&a.UNSAFE_componentWillMount()),typeof a.componentDidMount==`function`&&(t.flags|=4194308)):(typeof a.componentDidMount==`function`&&(t.flags|=4194308),t.memoizedProps=r,t.memoizedState=l),a.props=r,a.state=l,a.context=o,r=c):(typeof a.componentDidMount==`function`&&(t.flags|=4194308),r=!1)}else{a=t.stateNode,pf(e,t),o=t.memoizedProps,u=yg(n,o),a.props=u,d=t.pendingProps,f=a.context,l=n.contextType,c=nl,typeof l==`object`&&l&&(c=Cu(l)),s=n.getDerivedStateFromProps,(l=typeof s==`function`||typeof a.getSnapshotBeforeUpdate==`function`)||typeof a.UNSAFE_componentWillReceiveProps!=`function`&&typeof a.componentWillReceiveProps!=`function`||(o!==d||f!==c)&&vg(t,a,r,c),df=!1,f=t.memoizedState,a.state=f,bf(t,r,a,i),yf();var p=t.memoizedState;o!==d||f!==p||df||e!==null&&e.dependencies!==null&&xu(e.dependencies)?(typeof s==`function`&&(hg(t,n,s,r),p=t.memoizedState),(u=df||_g(t,n,u,r,f,p,c)||e!==null&&e.dependencies!==null&&xu(e.dependencies))?(l||typeof a.UNSAFE_componentWillUpdate!=`function`&&typeof a.componentWillUpdate!=`function`||(typeof a.componentWillUpdate==`function`&&a.componentWillUpdate(r,p,c),typeof a.UNSAFE_componentWillUpdate==`function`&&a.UNSAFE_componentWillUpdate(r,p,c)),typeof a.componentDidUpdate==`function`&&(t.flags|=4),typeof a.getSnapshotBeforeUpdate==`function`&&(t.flags|=1024)):(typeof a.componentDidUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof a.getSnapshotBeforeUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),t.memoizedProps=r,t.memoizedState=p),a.props=r,a.state=p,a.context=c,r=u):(typeof a.componentDidUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof a.getSnapshotBeforeUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),r=!1)}return a=r,m_(e,t),r=!!(t.flags&128),a||r?(a=t.stateNode,n=r&&typeof n.getDerivedStateFromError!=`function`?null:a.render(),t.flags|=1,e!==null&&r?(t.child=lf(t,e.child,null,i),t.child=lf(t,null,n,i)):i_(e,t,n,i),t.memoizedState=a.state,e=t.child):e=o1(e,t,i),e}function v_(e,t,n,r){return uu(),t.flags|=256,i_(e,t,n,r),t.child}var y_={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function b_(e){return{baseLanes:e,cachePool:vd()}}function x_(e,t,n){return e=e===null?0:e.childLanes&~n,t&&(e|=o2),e}function S_(e,t,n){var r=t.pendingProps,i=!1,a=!!(t.flags&128),o;if((o=a)||(o=e!==null&&e.memoizedState===null?!1:!!(sp.current&2)),o&&(i=!0,t.flags&=-129),o=!!(t.flags&32),t.flags&=-33,e===null){if(B){if(i?np(t):ap(),(e=z)?(e=T8(e,iu),(e=e!==null&&e.data!==`&`?e:null)!==null&&(t.memoizedState={dehydrated:e,treeContext:xl===null?null:{id:Sl,overflow:Cl},retryLane:536870912,hydrationErrors:null},n=dl(e),n.return=t,t.child=n,nu=t,z=null)):e=null,e===null)throw ou(t);return t.lanes=ex(e)?32:536870912,null}return a=r.children,r=r.fallback,i?(ap(),i=t.mode,a=w_({mode:`hidden`,children:a},i),r=ll(r,i,n,null),a.return=t,r.return=t,a.sibling=r,t.child=a,r=t.child,r.memoizedState=b_(n),r.childLanes=x_(e,o,n),t.memoizedState=y_,l_(null,r)):(np(t),C_(t,a))}var s=e.memoizedState;if(s!==null){var c=s.dehydrated;if(c!==null)return E_(e,t,a,o,r,c,s,n)}return i?(ap(),i=r.fallback,a=t.mode,s=e.child,c=s.sibling,r=ol(s,{mode:`hidden`,children:r.children}),r.subtreeFlags=s.subtreeFlags&0x47f00000,c===null?(i=ll(i,a,n,null),i.flags|=2):i=ol(c,i),i.return=t,r.return=t,r.sibling=i,t.child=r,l_(null,r),r=t.child,(i=e.child.memoizedState)===null?i=b_(n):((a=i.cachePool)===null?a=vd():(s=nd._currentValue,a=a.parent===s?a:{parent:s,pool:s}),i={baseLanes:i.baseLanes|n,cachePool:a}),r.memoizedState=i,r.childLanes=x_(e,o,n),t.memoizedState=y_,l_(e.child,r)):(np(t),n=e.child,e=n.sibling,n=ol(n,{mode:`visible`,children:r.children}),n.return=t,n.sibling=null,e!==null&&((o=t.deletions)===null?(t.deletions=[e],t.flags|=16):o.push(e)),t.child=n,t.memoizedState=null,n)}function C_(e,t){return t=w_({mode:`visible`,children:t},e.mode),t.return=e,e.child=t}function w_(e,t){return e=il(22,e,null,t),e.lanes=0,e}function T_(e,t,n){return lf(t,e.child,null,n),e=C_(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function E_(e,t,n,r,i,a,o,c){if(n)return t.flags&256?(np(t),t.flags&=-257,T_(e,t,c)):t.memoizedState===null?(ap(),a=i.fallback,o=t.mode,i=w_({mode:`visible`,children:i.children},o),a=ll(a,o,c,null),a.flags|=2,i.return=t,a.return=t,i.sibling=a,t.child=i,lf(t,e.child,null,c),i=t.child,i.memoizedState=b_(c),i.childLanes=x_(e,r,c),t.memoizedState=y_,l_(null,i)):(ap(),t.child=e.child,t.flags|=128,null);if(np(t),ex(a)){if(r=a.nextSibling&&a.nextSibling.dataset)var l=r.dgst;return(r=l)!==``&&(i=Error(s(419)),i.stack=``,i.digest=r,fu({value:i,source:null,stack:null})),T_(e,t,c)}if(r_||bu(e,t,c,!1),r=(c&e.childLanes)!==0,r_||r){if(Cf.current!==null)return T_(e,t,c);if((r=q)!==null&&(i=vn(r,c))!==0&&i!==o.retryLane)throw o.retryLane=i,Ec(e,i),i4(r,e,i),n_;return E8(a)||g4(),T_(e,t,c)}return E8(a)?(t.flags|=192,t.child=e.child,null):(e=o.treeContext,z=nx(a.nextSibling),nu=t,B=!0,ru=null,iu=!1,e!==null&&tu(t,e),t=C_(t,i.children),t.flags|=0x8001000,t)}function e1(e,t,n){e.lanes|=t;var r=e.alternate;r!==null&&(r.lanes|=t),vu(e.return,t,n)}function t1(e){for(var t=null;e!==null;){var n=e.alternate;n!==null&&up(n)===null&&(t=e),e=e.sibling}return t}function n1(e,t,n,r,i,a){var o=e.memoizedState;o===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:r,tail:n,tailMode:i,treeForkCount:a}:(o.isBackwards=t,o.rendering=null,o.renderingStartTime=0,o.last=r,o.tail=n,o.tailMode=i,o.treeForkCount=a)}function r1(e){var t=e.child;for(e.child=null;t!==null;){var n=t.sibling;t.sibling=e.child,e.child=t,t=n}}function i1(e,t,n){var r=t.pendingProps,i=r.revealOrder,a=r.tail;r=r.children;var o=sp.current;if(t.flags&128)return cp(t,o),null;var s=!!(o&2);if(s?(o=o&1|2,t.flags|=128):o&=1,cp(t,o),i===`backwards`&&e!==null?(r1(e),i_(e,t,r,n),r1(e)):i_(e,t,r,n),r=B?vl:0,!s&&e!==null&&e.flags&128)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&e1(e,n,t);else if(e.tag===19)e1(e,n,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}switch(i){case`backwards`:(n=t1(t.child))===null?(i=t.child,t.child=null):(i=n.sibling,n.sibling=null,r1(t)),n1(t,!0,i,null,a,r);break;case`unstable_legacy-backwards`:for(n=null,i=t.child,t.child=null;i!==null;){if((e=i.alternate)!==null&&up(e)===null){t.child=i;break}e=i.sibling,i.sibling=n,n=i,i=e}n1(t,!0,n,null,a,r);break;case`together`:n1(t,!1,null,null,void 0,r);break;case`independent`:t.memoizedState=null;break;default:(n=t1(t.child))===null?(i=t.child,t.child=null):(i=n.sibling,n.sibling=null),n1(t,!1,i,n,a,r)}return t.child}function a1(e,t,n){var r=t.pendingProps;return gu(t,t.type,r.value),i_(e,t,r.children,n),t.child}function o1(e,t,n){if(e!==null&&(t.dependencies=e.dependencies),r2|=t.lanes,(n&t.childLanes)===0){if(e!==null){if(bu(e,t,n,!1),(n&t.childLanes)===0)return null}else return null}if(e!==null&&t.child!==e.child)throw Error(s(153));if(t.child!==null){for(e=t.child,n=ol(e,e.pendingProps),t.child=n,n.return=t;e.sibling!==null;)e=e.sibling,n=n.sibling=ol(e,e.pendingProps),n.return=t;n.sibling=null}return t.child}function s1(e,t){return(e.lanes&t)!==0||!!((e=e.dependencies)!==null&&xu(e))}function c1(e,t,n){switch(t.tag){case 3:et(t,t.stateNode.containerInfo),gu(t,nd,e.memoizedState.cache),uu();break;case 27:case 5:nt(t);break;case 4:et(t,t.stateNode.containerInfo);break;case 10:gu(t,t.type,t.memoizedProps.value);break;case 31:if(t.memoizedState!==null)return t.flags|=128,rp(t),null;break;case 13:var r=t.memoizedState;if(r!==null){if(r.dehydrated!==null)return np(t),t.flags|=128,null;r=bu(e,t,n,!1);var i=t.child.childLanes;return r||(n&i)!==0?S_(e,t,n):(np(t),(e=o1(e,t,n))===null?null:e.sibling)}np(t);break;case 19:if(t.flags&128)return i1(e,t,n);if(i=!!(e.flags&128),r=(n&t.childLanes)!==0,r||=(bu(e,t,n,!1),(n&t.childLanes)!==0),i){if(r)return i1(e,t,n);t.flags|=128}if((i=t.memoizedState)!==null&&(i.rendering=null,i.tail=null,i.lastEffect=null),cp(t,sp.current),r)break;return null;case 22:return t.lanes=0,c_(e,t,n,t.pendingProps);case 24:gu(t,nd,e.memoizedState.cache)}return o1(e,t,n)}function l1(e,t,n){if(e!==null){if(e.memoizedProps!==t.pendingProps)r_=!0;else{if(!s1(e,n)&&!(t.flags&128))return r_=!1,c1(e,t,n);r_=!!(e.flags&131072)}}else r_=!1,B&&t.flags&1048576&&Tl(t,vl,t.index);switch(t.lanes=0,t.tag){case 16:e:{var r=t.pendingProps;if(e=Td(t.elementType),t.type=e,typeof e==`function`)al(e)?(r=yg(e,r),t.tag=1,t=__(null,t,e,r,n)):(t.tag=0,t=h_(null,t,e,r,n));else{if(e!=null){var i=e.$$typeof;if(i===oe){t.tag=11,t=a_(null,t,e,r,n);break e}if(i===le){t.tag=14,t=o_(null,t,e,r,n);break e}if(i===ae){t.tag=10,t.type=e,t=a1(null,t,n);break e}}throw t=j(e)||e,Error(s(306,t,``))}}return t;case 0:return h_(e,t,t.type,t.pendingProps,n);case 1:return r=t.type,i=yg(r,t.pendingProps),__(e,t,r,i,n);case 3:e:{if(et(t,t.stateNode.containerInfo),e===null)throw Error(s(387));r=t.pendingProps;var a=t.memoizedState;i=a.element,pf(e,t),bf(t,r,null,n);var o=t.memoizedState;if(r=o.cache,gu(t,nd,r),r!==a.cache&&yu(t,[nd],n,!0),yf(),r=o.element,a.isDehydrated){if(a={element:r,isDehydrated:!1,cache:o.cache},t.updateQueue.baseState=a,t.memoizedState=a,t.flags&256){t=v_(e,t,r,n);break e}if(r!==i){i=ml(Error(s(424)),t),fu(i),t=v_(e,t,r,n);break e}for(e=(e=t.stateNode.containerInfo).nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e,z=nx(e.firstChild),nu=t,B=!0,ru=null,iu=!0,n=uf(t,null,r,n),t.child=n;n;)n.flags=n.flags&-3|0x8001000,n=n.sibling}else{if(uu(),r===i){t=o1(e,t,n);break e}i_(e,t,r,n)}t=t.child}return t;case 26:return m_(e,t),e===null?(n=gx(t.type,null,t.pendingProps,null))?t.memoizedState=n:B||(t.stateNode=ob(t.type,t.pendingProps,Te.current,t)):t.memoizedState=gx(t.type,e.memoizedProps,t.pendingProps,e.memoizedState),null;case 27:return nt(t),e===null&&B&&(r=t.stateNode=sx(t.type,t.pendingProps,Te.current),nu=t,iu=!0,i=z,hb(t.type)?(rx=i,z=nx(r.firstChild)):z=i),i_(e,t,t.pendingProps.children,n),m_(e,t),e===null&&(t.flags|=4194304),t.child;case 5:return e===null&&B&&((i=r=z)&&((r=C8(r,t.type,t.pendingProps,iu))===null?i=!1:(t.stateNode=r,nu=t,z=nx(r.firstChild),iu=!1,i=!0)),i||ou(t)),nt(t),i=t.type,a=t.pendingProps,o=e===null?null:e.memoizedProps,r=a.children,sb(i,a)?r=null:o!==null&&sb(i,o)&&(t.flags|=32),t.memoizedState!==null&&(i=Sp(e,t,Tp,null,null,n),_5._currentValue=i),m_(e,t),i_(e,t,r,n),t.child;case 6:return e===null&&B&&((e=n=z)&&((n=w8(n,t.pendingProps,iu))===null?e=!1:(t.stateNode=n,nu=t,z=null,e=!0)),e||ou(t)),null;case 13:return S_(e,t,n);case 4:return et(t,t.stateNode.containerInfo),r=t.pendingProps,e===null?t.child=lf(t,null,r,n):i_(e,t,r,n),t.child;case 11:return a_(e,t,t.type,t.pendingProps,n);case 7:return r=t.pendingProps,m_(e,t),i_(e,t,r,n),t.child;case 8:case 12:return i_(e,t,t.pendingProps.children,n),t.child;case 10:return a1(e,t,n);case 9:return i=t.type._context,r=t.pendingProps.children,Su(t),i=Cu(i),r=r(i),t.flags|=1,i_(e,t,r,n),t.child;case 14:return o_(e,t,t.type,t.pendingProps,n);case 15:return s_(e,t,t.type,t.pendingProps,n);case 19:return i1(e,t,n);case 31:return p_(e,t,n);case 22:return c_(e,t,n,t.pendingProps);case 24:return Su(t),r=Cu(nd),e===null?((i=gd())===null&&(i=q,a=rd(),i.pooledCache=a,a.refCount++,a!==null&&(i.pooledCacheLanes|=n),i=a),t.memoizedState={parent:r,cache:i},ff(t),gu(t,nd,i)):((e.lanes&n)!==0&&(pf(e,t),bf(t,null,null,n),yf()),i=e.memoizedState,a=t.memoizedState,i.parent===r?(r=a.cache,gu(t,nd,r),r!==i.cache&&yu(t,[nd],n,!0)):(i={parent:r,cache:r},t.memoizedState=i,t.lanes===0&&(t.memoizedState=t.updateQueue.baseState=i),gu(t,nd,r))),i_(e,t,t.pendingProps.children,n),t.child;case 30:return t.stateNode===null&&(t.stateNode={autoName:null,paired:null,clones:null,ref:null}),(r=t.pendingProps).name!=null&&r.name!==`auto`?t.flags|=e===null?18882560:18874368:B&&El(t),e!==null&&e.memoizedProps.name!==r.name?t.flags|=4194816:m_(e,t),i_(e,t,r.children,n),t.child;case 29:throw t.pendingProps}throw Error(s(156,t.tag))}function u1(e){e.flags|=4}function d1(e,t,n,r,i){var a;if((a=!!(e.mode&32))&&(a=n===null?i5(t,r):i5(t,r)&&(r.src!==n.src||r.srcSet!==n.srcSet)),a){if(e.flags|=16777216,(i&335544128)===i){if(e.stateNode.complete)e.flags|=8192;else if(p4())e.flags|=8192;else throw Ed=Sd,bd}}else e.flags&=-16777217}function f1(e,t){if(t.type!==`stylesheet`||t.state.loading&4)e.flags&=-16777217;else if(e.flags|=16777216,!a5(t)){if(p4())e.flags|=8192;else throw Ed=Sd,bd}}function p1(e,t){t!==null&&(e.flags|=4),e.flags&16384&&(t=e.tag===22?536870912:fn(),e.lanes|=t,s2|=t)}function m1(e,t){if(!B)switch(e.tailMode){case`visible`:break;case`collapsed`:for(var n=e.tail,r=null;n!==null;)n.alternate!==null&&(r=n),n=n.sibling;r===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null;break;default:for(t=e.tail,n=null;t!==null;)t.alternate!==null&&(n=t),t=t.sibling;n===null?e.tail=null:n.sibling=null}}function W(e){var t=e.alternate!==null&&e.alternate.child===e.child,n=0,r=0;if(t)for(var i=e.child;i!==null;)n|=i.lanes|i.childLanes,r|=i.subtreeFlags&0x47f00000,r|=i.flags&0x47f00000,i.return=e,i=i.sibling;else for(i=e.child;i!==null;)n|=i.lanes|i.childLanes,r|=i.subtreeFlags,r|=i.flags,i.return=e,i=i.sibling;return e.subtreeFlags|=r,e.childLanes=n,t}function h1(e,t,n){var r=t.pendingProps;switch(eu(t),t.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:case 1:return W(t),null;case 3:return n=t.stateNode,r=null,e!==null&&(r=e.memoizedState.cache),t.memoizedState.cache!==r&&(t.flags|=2048),_u(nd),tt(),n.pendingContext&&(n.context=n.pendingContext,n.pendingContext=null),(e===null||e.child===null)&&(lu(t)?u1(t):e===null||e.memoizedState.isDehydrated&&!(t.flags&256)||(t.flags|=1024,du())),W(t),null;case 26:var i=t.type,a=t.memoizedState;return e===null?(u1(t),a===null?(W(t),d1(t,i,null,r,n)):(W(t),f1(t,a))):a?a===e.memoizedState?(W(t),t.flags&=-16777217):(u1(t),W(t),f1(t,a)):((e=e.memoizedProps)!==r&&u1(t),W(t),d1(t,i,e,r,n)),null;case 27:if(rt(t),n=Te.current,i=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==r&&u1(t);else{if(!r){if(t.stateNode===null)throw Error(s(166));return W(t),t.subtreeFlags&=-33554433,null}e=Ce.current,lu(t)?su(t,e):(e=sx(i,r,n),t.stateNode=e,u1(t))}return W(t),t.subtreeFlags&=-33554433,null;case 5:if(rt(t),i=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==r&&u1(t);else{if(!r){if(t.stateNode===null)throw Error(s(166));return W(t),t.subtreeFlags&=-33554433,null}if(a=Ce.current,lu(t))su(t,a);else{var o=rb(Te.current);switch(a){case 1:a=o.createElementNS(`http://www.w3.org/2000/svg`,i);break;case 2:a=o.createElementNS(`http://www.w3.org/1998/Math/MathML`,i);break;default:switch(i){case`svg`:a=o.createElementNS(`http://www.w3.org/2000/svg`,i);break;case`math`:a=o.createElementNS(`http://www.w3.org/1998/Math/MathML`,i);break;case`script`:a=o.createElement(`div`),a.innerHTML=`<script><\/script>`,a=a.removeChild(a.firstChild);break;case`select`:a=typeof r.is==`string`?o.createElement(`select`,{is:r.is}):o.createElement(`select`),r.multiple?a.multiple=!0:r.size&&(a.size=r.size);break;default:a=typeof r.is==`string`?o.createElement(i,{is:r.is}):o.createElement(i)}}a[wn]=t,a[Tn]=r;e:for(o=t.child;o!==null;){if(o.tag===5||o.tag===6)a.appendChild(o.stateNode);else if(o.tag!==4&&o.tag!==27&&o.child!==null){o.child.return=o,o=o.child;continue}if(o===t)break;for(;o.sibling===null;){if(o.return===null||o.return===t)break e;o=o.return}o.sibling.return=o.return,o=o.sibling}switch(t.stateNode=a,C6(a,i,r),i){case`button`:case`input`:case`select`:case`textarea`:r=!!r.autoFocus;break;case`img`:r=!0;break;default:r=!1}r&&u1(t)}}return W(t),t.subtreeFlags&=-33554433,d1(t,t.type,e===null?null:e.memoizedProps,t.pendingProps,n),null;case 6:if(e&&t.stateNode!=null)e.memoizedProps!==r&&u1(t);else{if(typeof r!=`string`&&t.stateNode===null)throw Error(s(166));if(e=Te.current,lu(t)){if(e=t.stateNode,n=t.memoizedProps,r=null,(i=nu)!==null)switch(i.tag){case 27:case 5:r=i.memoizedProps}e[wn]=t,(e=!!(e.nodeValue===n||r!==null&&!0===r.suppressHydrationWarning||x6(e.nodeValue,n)))||ou(t,!0)}else e=rb(e).createTextNode(r),e[wn]=t,t.stateNode=e}return W(t),null;case 31:if(n=t.memoizedState,e===null||e.memoizedState!==null){if(r=lu(t),n!==null){if(e===null){if(!r)throw Error(s(318));if(e=t.memoizedState,!(e=e===null?null:e.dehydrated))throw Error(s(557));e[wn]=t}else uu(),!(t.flags&128)&&(t.memoizedState=null),t.flags|=4;W(t),e=!1}else n=du(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=n),e=!0;if(!e)return t.flags&256?(op(t),t):(op(t),null);if(t.flags&128)throw Error(s(558))}return W(t),null;case 13:if(r=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(i=lu(t),r!==null&&r.dehydrated!==null){if(e===null){if(!i)throw Error(s(318));if(i=t.memoizedState,!(i=i===null?null:i.dehydrated))throw Error(s(317));i[wn]=t}else uu(),!(t.flags&128)&&(t.memoizedState=null),t.flags|=4;W(t),i=!1}else i=du(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=i),i=!0;if(!i)return t.flags&256?(op(t),t):(op(t),null)}return op(t),t.flags&128?(t.lanes=n,t):(n=r!==null,e=e!==null&&e.memoizedState!==null,n&&(r=t.child,i=null,r.alternate!==null&&r.alternate.memoizedState!==null&&r.alternate.memoizedState.cachePool!==null&&(i=r.alternate.memoizedState.cachePool.pool),a=null,r.memoizedState!==null&&r.memoizedState.cachePool!==null&&(a=r.memoizedState.cachePool.pool),a!==i&&(r.flags|=2048)),n!==e&&n&&(t.child.flags|=8192),p1(t,t.updateQueue),W(t),null);case 4:return tt(),e===null&&d6(t.stateNode.containerInfo),t.flags|=67108864,W(t),null;case 10:return _u(t.type),W(t),null;case 19:if(lp(t),(r=t.memoizedState)===null)return W(t),null;if(i=!!(t.flags&128),(a=r.rendering)===null){if(i)m1(r,!1);else{if(n2!==0||e!==null&&e.flags&128)for(e=t.child;e!==null;){if((a=up(e))!==null){for(t.flags|=128,m1(r,!1),e=a.updateQueue,t.updateQueue=e,p1(t,e),t.subtreeFlags=0,e=n,n=t.child;n!==null;)sl(n,e),n=n.sibling;return cp(t,sp.current&1|2),B&&wl(t,r.treeForkCount),t.child}e=e.sibling}r.tail!==null&&gt()>p2&&(t.flags|=128,i=!0,m1(r,!1),t.lanes=4194304)}}else{if(!i){if((e=up(a))!==null){if(t.flags|=128,i=!0,e=e.updateQueue,t.updateQueue=e,p1(t,e),m1(r,!0),r.tail===null&&r.tailMode!==`collapsed`&&r.tailMode!==`visible`&&!a.alternate&&!B)return W(t),null}else 2*gt()-r.renderingStartTime>p2&&n!==536870912&&(t.flags|=128,i=!0,m1(r,!1),t.lanes=4194304)}r.isBackwards?(a.sibling=t.child,t.child=a):((e=r.last)===null?t.child=a:e.sibling=a,r.last=a)}if(r.tail!==null){e=r.tail;e:{for(n=e;n!==null;){if(n.alternate!==null){n=!1;break e}n=n.sibling}n=!0}return r.rendering=e,r.tail=e.sibling,r.renderingStartTime=gt(),e.sibling=null,a=sp.current,a=i?a&1|2:a&1,r.tailMode===`visible`||r.tailMode===`collapsed`||!n||B?cp(t,a):(n=a,P(ep,t),P(sp,n),tp===null&&(tp=t)),B&&wl(t,r.treeForkCount),e}return W(t),null;case 22:case 23:return op(t),V(),r=t.memoizedState!==null,e===null?r&&(t.flags|=8192):e.memoizedState!==null!==r&&(t.flags|=8192),r?n&536870912&&!(t.flags&128)&&(W(t),t.subtreeFlags&6&&(t.flags|=8192)):W(t),(n=t.updateQueue)!==null&&p1(t,n.retryQueue),n=null,e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),r=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(r=t.memoizedState.cachePool.pool),r!==n&&(t.flags|=2048),e!==null&&Se(hd),null;case 24:return n=null,e!==null&&(n=e.memoizedState.cache),t.memoizedState.cache!==n&&(t.flags|=2048),_u(nd),W(t),null;case 25:return null;case 30:return t.flags|=33554432,W(t),null}throw Error(s(156,t.tag))}function g1(e,t){switch(eu(t),t.tag){case 1:return(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 3:return _u(nd),tt(),(e=t.flags)&65536&&!(e&128)?(t.flags=e&-65537|128,t):null;case 26:case 27:case 5:return rt(t),null;case 31:if(t.memoizedState!==null){if(op(t),t.alternate===null)throw Error(s(340));uu()}return(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 13:if(op(t),(e=t.memoizedState)!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(s(340));uu()}return(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 19:return lp(t),(e=t.flags)&65536?(t.flags=e&-65537|128,(e=t.memoizedState)!==null&&(e.rendering=null,e.tail=null),t.flags|=4,t):null;case 4:return tt(),null;case 10:return _u(t.type),null;case 22:case 23:return op(t),V(),e!==null&&Se(hd),(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 24:return _u(nd),null;default:return null}}function _1(e,t){switch(eu(t),t.tag){case 3:_u(nd),tt();break;case 26:case 27:case 5:rt(t);break;case 4:tt();break;case 31:t.memoizedState!==null&&op(t);break;case 13:op(t);break;case 19:lp(t);break;case 10:_u(t.type);break;case 22:case 23:op(t),V(),e!==null&&Se(hd);break;case 24:_u(nd)}}function v1(e,t){try{var n=t.updateQueue,r=n===null?null:n.lastEffect;if(r!==null){var i=r.next;n=i;do{if((n.tag&e)===e){r=void 0;var a=n.create,o=n.inst;r=a(),o.destroy=r}n=n.next}while(n!==i)}}catch(e){Z(t,t.return,e)}}function y1(e,t,n){try{var r=t.updateQueue,i=r===null?null:r.lastEffect;if(i!==null){var a=i.next;r=a;do{if((r.tag&e)===e){var o=r.inst,s=o.destroy;if(s!==void 0){o.destroy=void 0,i=t;var c=n,l=s;try{l()}catch(e){Z(i,c,e)}}}r=r.next}while(r!==a)}}catch(e){Z(t,t.return,e)}}function b1(e){var t=e.updateQueue;if(t!==null){var n=e.stateNode;try{Sf(t,n)}catch(t){Z(e,e.return,t)}}}function x1(e,t,n){n.props=yg(e.type,e.memoizedProps),n.state=e.memoizedState;try{n.componentWillUnmount()}catch(n){Z(e,t,n)}}function S1(e,t){try{var n=e.ref;if(n!==null){switch(e.tag){case 26:case 27:case 5:var r=e.stateNode;break;case 30:var i=e.stateNode,a=gc(e.memoizedProps,i);(i.ref===null||i.ref.name!==a)&&(i.ref=e8(a)),r=i.ref;break;case 7:if(e.stateNode===null){var o=new t8(e);m(e.child,!1,v8,o,void 0,void 0),e.stateNode=o}r=e.stateNode;break;default:r=e.stateNode}typeof n==`function`?e.refCleanup=n(r):n.current=r}}catch(n){Z(e,t,n)}}function C1(e,t){var n=e.ref,r=e.refCleanup;if(n!==null){if(typeof r==`function`)try{r()}catch(n){Z(e,t,n)}finally{e.refCleanup=null,(e=e.alternate)!=null&&(e.refCleanup=null)}else if(typeof n==`function`)try{n(null)}catch(n){Z(e,t,n)}else n.current=null}}function w1(e,t){if((e.tag===5||e.tag===27||e.tag===6)&&e.alternate===null&&t!==null)for(var n=0;n<t.length;n++)b8(e.stateNode,t[n])}function T1(e){for(var t=e.return;t!==null&&(t0(t)&&b8(e.stateNode,t.stateNode),!e0(t));)t=t.return}function E1(e){for(var t=e.return;t!==null&&(t0(t)&&x8(e.stateNode,t.stateNode),!e0(t));)t=t.return}function e0(e){return e.tag===5||e.tag===3||e.tag===27}function t0(e){return e&&e.tag===7&&e.stateNode!==null}function n0(e){var t=e.type,n=e.memoizedProps,r=e.stateNode;try{switch(t){case`button`:case`input`:case`select`:case`textarea`:n.autoFocus&&r.focus();break;case`img`:n.src?r.src=n.src:n.srcSet&&(r.srcset=n.srcSet)}}catch(t){Z(e,e.return,t)}}function r0(e,t,n){try{var r=e.stateNode;T6(r,e.type,n,t),r[Tn]=t}catch(t){Z(e,e.return,t)}}function i0(e){return e.tag===5||e.tag===3||e.tag===26||e.tag===27&&hb(e.type)||e.tag===4}function a0(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||i0(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.tag===27&&hb(e.type)||e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function o0(e,t,n,r){var i=e.tag;if(i===5||i===6)i=e.stateNode,t?(n.nodeType===9?n.body:n.nodeName===`HTML`?n.ownerDocument.body:n).insertBefore(i,t):((t=n.nodeType===9?n.body:n.nodeName===`HTML`?n.ownerDocument.body:n).appendChild(i),(n=n._reactRootContainer)!=null||t.onclick!==null||(t.onclick=yi)),w1(e,r),I=!0;else if(i!==4&&(i===27&&(w1(e,r),r=null,hb(e.type)&&(n=e.stateNode,t=null)),(e=e.child)!==null))for(o0(e,t,n,r),e=e.sibling;e!==null;)o0(e,t,n,r),e=e.sibling}function s0(e,t,n,r){var i=e.tag;if(i===5||i===6)i=e.stateNode,t?n.insertBefore(i,t):n.appendChild(i),w1(e,r),I=!0;else if(i!==4&&(i===27&&(w1(e,r),r=null,hb(e.type)&&(n=e.stateNode)),(e=e.child)!==null))for(s0(e,t,n,r),e=e.sibling;e!==null;)s0(e,t,n,r),e=e.sibling}function c0(e){var t=e.stateNode,n=e.memoizedProps;try{for(var r=e.type,i=t.attributes;i.length;)t.removeAttributeNode(i[0]);C6(t,r,n),t[wn]=e,t[Tn]=n}catch(t){Z(e,e.return,t)}}var l0=!1,u0=null;function d0(e){(e.tag===30||e.subtreeFlags&33554432)&&(l0=!0)}var f0=null;function p0(){var e=f0;return f0=null,e}var m0=0;function h0(e,t,n,r,i){return m0=0,g0(e.child,t,n,r,i)}function g0(e,t,n,r,i){for(var a=!1;e!==null;){if(e.tag===5){var o=e.stateNode;if(r!==null){var s=xb(o);r.push(s),s.view&&(a=!0)}else a||xb(o).view&&(a=!0);l0=!0,vb(o,m0===0?t:t+`_`+m0,n),m0++}else e.tag===22&&e.memoizedState!==null||e.tag===30&&i||g0(e.child,t,n,r,i)&&(a=!0);e=e.sibling}return a}function _0(e,t){for(;e!==null;)e.tag===5?yb(e.stateNode,e.memoizedProps):e.tag===22&&e.memoizedState!==null||e.tag===30&&t||_0(e.child,t),e=e.sibling}function v0(e){if(e.subtreeFlags&18874368)for(e=e.child;e!==null;){if((e.tag!==22||e.memoizedState===null)&&(v0(e),e.tag===30&&e.flags&18874368&&e.stateNode.paired)){var t=e.memoizedProps;if(t.name==null||t.name===`auto`)throw Error(s(544));var n=t.name;(t=vc(t.default,t.share))!==`none`&&(h0(e,n,t,null,!1)||_0(e.child,!1))}e=e.sibling}}function y0(e,t){if(e.tag===30){var n=e.stateNode,r=e.memoizedProps,i=gc(r,n),a=vc(r.default,n.paired?r.share:r.enter);a===`none`?v0(e):h0(e,i,a,null,!1)?(v0(e),n.paired||t||r4(e,r.onEnter)):_0(e.child,!1)}else if(e.subtreeFlags&33554432)for(e=e.child;e!==null;)y0(e,t),e=e.sibling;else v0(e)}function b0(e){if(u0!==null&&u0.size!==0){var t=u0;if(e.subtreeFlags&18874368)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&e.flags&18874368){var n=e.memoizedProps,r=n.name;if(r!=null&&r!==`auto`){var i=t.get(r);if(i!==void 0){var a=vc(n.default,n.share);if(a!==`none`&&(h0(e,r,a,null,!1)?(a=e.stateNode,i.paired=a,a.paired=i,r4(e,n.onShare)):_0(e.child,!1)),t.delete(r),t.size===0)break}}}b0(e)}e=e.sibling}}}function x0(e){if(e.tag===30){var t=e.memoizedProps,n=gc(t,e.stateNode),r=u0===null?void 0:u0.get(n),i=vc(t.default,r===void 0?t.exit:t.share);i!==`none`&&(h0(e,n,i,null,!1)?r===void 0?r4(e,t.onExit):(i=e.stateNode,r.paired=i,i.paired=r,u0.delete(n),r4(e,t.onShare)):_0(e.child,!1)),u0!==null&&b0(e)}else if(e.subtreeFlags&33554432)for(e=e.child;e!==null;)x0(e),e=e.sibling;else u0!==null&&b0(e)}function S0(e){for(e=e.child;e!==null;){if(e.tag===30){var t=e.memoizedProps,n=gc(t,e.stateNode);t=vc(t.default,t.update),e.flags&=-5,t!==`none`&&h0(e,n,t,e.memoizedState=[],!1)}else e.subtreeFlags&33554432&&S0(e);e=e.sibling}}function C0(e){if(e.subtreeFlags&18874368)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&e.flags&18874368){var t=e.stateNode;t.paired!==null&&(t.paired=null,_0(e.child,!1))}C0(e)}e=e.sibling}}function w0(e){if(e.tag===30)e.stateNode.paired=null,_0(e.child,!1),C0(e);else if(e.subtreeFlags&33554432)for(e=e.child;e!==null;)w0(e),e=e.sibling;else C0(e)}function T0(e){for(e=e.child;e!==null;)e.tag===30?_0(e.child,!1):e.subtreeFlags&33554432&&T0(e),e=e.sibling}function E0(e,t,n,r,i,a,o){for(var s=!1;t!==null;){if(t.tag===5){var c=t.stateNode;if(a!==null&&m0<a.length){var l=a[m0],u=xb(c);(l.view||u.view)&&(s=!0);var d;if(d=!(e.flags&4)){if(u.clip)d=!0;else{d=l.rect;var f=u.rect;d=d.y!==f.y||d.x!==f.x||d.height!==f.height||d.width!==f.width}}d&&(e.flags|=4),u.abs?u=!l.abs:(l=l.rect,u=u.rect,u=l.height!==u.height||l.width!==u.width),u&&(e.flags|=32)}else e.flags|=32;e.flags&4&&vb(c,m0===0?n:n+`_`+m0,i),s&&e.flags&4||(f0===null&&(f0=[]),f0.push(c,m0===0?r:r+`_`+m0,t.memoizedProps)),m0++}else(t.tag!==22||t.memoizedState===null)&&(t.tag===30&&o?e.flags|=t.flags&32:E0(e,t.child,n,r,i,a,o)&&(s=!0));t=t.sibling}return s}function ev(e,t){for(e=e.child;e!==null;){if(e.tag===30){var n=e.memoizedProps,r=e.stateNode,i=gc(n,r),a=vc(n.default,n.update);if(t){r=r.clones;var o=r===null?null:r.map(Sb)}else o=e.memoizedState,e.memoizedState=null;r=e;var s=e.child;m0=0,i=E0(r,s,i,i,a,o,!1),e.flags&4&&i&&(t||r4(e,n.onUpdate))}else e.subtreeFlags&33554432&&ev(e,t);e=e.sibling}}var tv=!1,G=!1,nv=!1,rv=!1,iv=typeof WeakSet==`function`?WeakSet:Set,av=null,ov=!1,sv=!1,cv=!1,lv=!1;function uv(e,t,n){if(e=e.containerInfo,tb=T5,e=ys(e),bs(e)){if(`selectionStart`in e)var r={start:e.selectionStart,end:e.selectionEnd};else e:{r=(r=e.ownerDocument)&&r.defaultView||window;var i=r.getSelection&&r.getSelection();if(i&&i.rangeCount!==0){r=i.anchorNode;var a=i.anchorOffset,o=i.focusNode;i=i.focusOffset;try{r.nodeType,o.nodeType}catch{r=null;break e}var s=0,c=-1,l=-1,u=0,d=0,f=e,p=null;t:for(;;){for(var m;f!==r||a!==0&&f.nodeType!==3||(c=s+a),f!==o||i!==0&&f.nodeType!==3||(l=s+i),f.nodeType===3&&(s+=f.nodeValue.length),(m=f.firstChild)!==null;)p=f,f=m;for(;;){if(f===e)break t;if(p===r&&++u===a&&(c=s),p===o&&++d===i&&(l=s),(m=f.nextSibling)!==null)break;f=p,p=f.parentNode}f=m}r=c===-1||l===-1?null:{start:c,end:l}}else r=null}r||={start:0,end:0}}else r=null;for(nb={focusedElem:e,selectionRange:r},T5=!1,n=(n&335544064)===n,av=t,t=n?9270:1024;av!==null;){if(e=av,n&&(r=e.deletions)!==null)for(a=0;a<r.length;a++)n&&x0(r[a]);if(e.alternate===null&&e.flags&2)n&&d0(e),dv(n);else{if(e.tag===22){if(r=e.alternate,e.memoizedState!==null){r!==null&&r.memoizedState===null&&n&&x0(r),dv(n);continue}if(r!==null&&r.memoizedState!==null){n&&d0(e),dv(n);continue}}r=e.child,(e.subtreeFlags&t)!==0&&r!==null?(r.return=e,av=r):(n&&S0(e),dv(n))}}u0=null}function dv(e){for(;av!==null;){var t=av,n=e,r=t.alternate,i=t.flags;switch(t.tag){case 0:case 11:case 15:break;case 1:if(i&1024&&r!==null){n=void 0,i=r.memoizedProps,r=r.memoizedState;var a=t.stateNode;try{var o=yg(t.type,i);n=a.getSnapshotBeforeUpdate(o,r),a.__reactInternalSnapshotBeforeUpdate=n}catch(e){Z(t,t.return,e)}}break;case 3:if(i&1024){if(r=t.stateNode.containerInfo,(n=r.nodeType)===9)S8(r);else if(n===1)switch(r.nodeName){case`HEAD`:case`HTML`:case`BODY`:S8(r);break;default:r.textContent=``}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;case 30:n&&r!==null&&(n=gc(r.memoizedProps,r.stateNode),i=t.memoizedProps,(i=vc(i.default,i.update))!==`none`&&h0(r,n,i,r.memoizedState=[],!0));break;default:if(i&1024)throw Error(s(163))}if((r=t.sibling)!==null){r.return=t.return,av=r;break}av=t.return}}function fv(e,t,n){var r=n.flags;switch(n.tag){case 0:case 11:case 15:ay(e,n),r&4&&v1(5,n);break;case 1:if(ay(e,n),r&4){if(e=n.stateNode,t===null)try{e.componentDidMount()}catch(e){Z(n,n.return,e)}else{var i=yg(n.type,t.memoizedProps);t=t.memoizedState;try{e.componentDidUpdate(i,t,e.__reactInternalSnapshotBeforeUpdate)}catch(e){Z(n,n.return,e)}}}r&64&&b1(n),r&512&&S1(n,n.return);break;case 3:if(ay(e,n),r&64&&(e=n.updateQueue)!==null){if(t=null,n.child!==null)switch(n.child.tag){case 27:case 5:case 1:t=n.child.stateNode}try{Sf(e,t)}catch(e){Z(n,n.return,e)}}break;case 27:t===null&&r&4&&c0(n);case 26:case 5:ay(e,n),t===null&&r&4&&n0(n),r&512&&S1(n,n.return);break;case 12:ay(e,n);break;case 31:ay(e,n),r&4&&xv(e,n);break;case 13:ay(e,n),r&4&&Sv(e,n),r&64&&(e=n.memoizedState)!==null&&(e=e.dehydrated)!==null&&(n=p3.bind(null,n),tx(e,n));break;case 22:if(!(r=n.memoizedState!==null||tv)){var a=t!==null&&t.memoizedState!==null||G;t=tv,i=G,tv=r,(G=a)&&!i?(r=2,n.subtreeFlags&8772&&(r|=1),sy(e,n,r)):ay(e,n),tv=t,G=i}break;case 30:ay(e,n),r&512&&S1(n,n.return);break;case 7:r&512&&S1(n,n.return);default:ay(e,n)}}function pv(e,t){for(e=e.child;e!==null;)mv(e,t),e=e.sibling}function mv(e,t){switch(e.tag){case 5:case 26:try{var n=e.stateNode;if(t){var r=n.style;typeof r.setProperty==`function`?r.setProperty(`display`,`none`,`important`):r.display=`none`}else{var i=e.stateNode,a=e.memoizedProps.style,o=a!=null&&a.hasOwnProperty(`display`)?a.display:null;i.style.display=o==null||typeof o==`boolean`?``:(``+o).trim()}}catch(t){Z(e,e.return,t)}hv(e,t);break;case 6:try{e.stateNode.nodeValue=t?``:e.memoizedProps,I=!0}catch(t){Z(e,e.return,t)}break;case 18:try{var s=e.stateNode;t?_b(s,!0):_b(e.stateNode,!1)}catch(t){Z(e,e.return,t)}break;case 22:case 23:e.memoizedState===null&&pv(e,t);break;default:pv(e,t)}}function hv(e,t){if(e.subtreeFlags&67108864)for(e=e.child;e!==null;){e:{var n=e,r=t;switch(n.tag){case 4:mv(n,r);break e;case 22:n.memoizedState===null&&hv(n,r);break e;default:hv(n,r)}}e=e.sibling}}function gv(e){var t=e.alternate;t!==null&&(e.alternate=null,gv(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode)!==null&&or(t),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}var _v=null,vv=!1;function yv(e,t,n){for(n=n.child;n!==null;)bv(e,t,n),n=n.sibling}function bv(e,t,n){if(Et&&typeof Et.onCommitFiberUnmount==`function`)try{Et.onCommitFiberUnmount(Tt,n)}catch{}switch(n.tag){case 26:G||C1(n,t),yv(e,t,n),n.memoizedState?n.memoizedState.count--:n.stateNode&&!G&&(n=n.stateNode).parentNode.removeChild(n);break;case 27:G||C1(n,t),E1(n);var r=_v,i=vv;hb(n.type)&&(_v=n.stateNode,vv=!1),yv(e,t,n),cx(n.stateNode,n.type,n.memoizedProps),_v=r,vv=i;break;case 5:G||C1(n,t),E1(n);case 6:if(n.tag===6&&E1(n),r=_v,i=vv,_v=null,yv(e,t,n),_v=r,vv=i,_v!==null){if(vv)try{(_v.nodeType===9?_v.body:_v.nodeName===`HTML`?_v.ownerDocument.body:_v).removeChild(n.stateNode),I=!0}catch(e){Z(n,t,e)}else try{_v.removeChild(n.stateNode),I=!0}catch(e){Z(n,t,e)}}break;case 18:_v!==null&&(vv?(e=_v,gb(e.nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e,n.stateNode),w7(e)):gb(_v,n.stateNode));break;case 4:r=_v,i=vv,_v=n.stateNode.containerInfo,vv=!0,yv(e,t,n),_v=r,vv=i;break;case 0:case 11:case 14:case 15:y1(2,n,t),G||y1(4,n,t),yv(e,t,n);break;case 1:G||(C1(n,t),typeof(r=n.stateNode).componentWillUnmount==`function`&&x1(n,t,r)),yv(e,t,n);break;case 21:yv(e,t,n);break;case 22:G=(r=G)||n.memoizedState!==null,yv(e,t,n),G=r;break;case 30:C1(n,t),yv(e,t,n);break;case 7:G||C1(n,t),yv(e,t,n);break;default:yv(e,t,n)}}function xv(e,t){if(t.memoizedState===null&&(e=t.alternate)!==null&&(e=e.memoizedState)!==null){e=e.dehydrated;try{w7(e)}catch(e){Z(t,t.return,e)}}}function Sv(e,t){if(t.memoizedState===null&&(e=t.alternate)!==null&&(e=e.memoizedState)!==null&&(e=e.dehydrated)!==null)try{w7(e)}catch(e){Z(t,t.return,e)}}function Cv(e){switch(e.tag){case 31:case 13:case 19:var t=e.stateNode;return t===null&&(t=e.stateNode=new iv),t;case 22:return e=e.stateNode,(t=e._retryCache)===null&&(t=e._retryCache=new iv),t;default:throw Error(s(435,e.tag))}}function wv(e,t){var n=Cv(e);t.forEach(function(t){if(!n.has(t)){n.add(t);var r=m3.bind(null,e,t);t.then(r,r)}})}function Tv(e,t,n){var r=t.deletions;if(r!==null)for(var i=0;i<r.length;i++){var a=r[i],o=e,c=t,l=c;e:for(;l!==null;){switch(l.tag){case 27:if(hb(l.type)){_v=l.stateNode,vv=!1;break e}break;case 5:_v=l.stateNode,vv=!1;break e;case 3:case 4:_v=l.stateNode.containerInfo,vv=!0;break e}l=l.return}if(_v===null)throw Error(s(160));bv(o,c,a),_v=null,vv=!1,(o=a.alternate)!==null&&(o.return=null),a.return=null}if(t.subtreeFlags&13886)for(t=t.child;t!==null;)ey(t,e,n),t=t.sibling}var Ev=null;function ey(e,t,n){var r=e.alternate,i=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:if(i&4&&(r=e.updateQueue,(r=r===null?null:r.events)!==null))for(var a=0;a<r.length;a++){var o=r[a];o.ref.impl=o.nextImpl}Tv(t,e,n),ty(e),i&4&&(y1(3,e,e.return),v1(3,e),y1(5,e,e.return));break;case 1:Tv(t,e,n),ty(e),i&512&&(G||r===null||C1(r,r.return)),i&64&&tv&&(e=e.updateQueue)!==null&&(t=e.callbacks)!==null&&(n=e.shared.hiddenCallbacks,e.shared.hiddenCallbacks=n===null?t:n.concat(t));break;case 26:if(a=Ev,Tv(t,e,n),ty(e),i&512&&(G||r===null||C1(r,r.return)),i&4){if(i=r===null?null:r.memoizedState,n=e.memoizedState,r===null){if(n===null){if(e.stateNode===null){if(tv)e.stateNode=ob(e.type,e.memoizedProps,t.containerInfo,e);else{e:{t=e.type,n=e.memoizedProps,i=a.ownerDocument||a;t:switch(t){case`title`:(!(r=i.getElementsByTagName(`title`)[0])||r[ir]||r[wn]||r.namespaceURI===`http://www.w3.org/2000/svg`||r.hasAttribute(`itemprop`))&&(r=i.createElement(t),i.head.insertBefore(r,i.querySelector(`head > title`))),C6(r,t,n),r[wn]=e,dr(r),t=r;break e;case`link`:if(a=t5(`link`,`href`,i).get(t+(n.href||``))){for(o=0;o<a.length;o++)if((r=a[o]).getAttribute(`href`)===(n.href==null||n.href===``?null:n.href)&&r.getAttribute(`rel`)===(n.rel==null?null:n.rel)&&r.getAttribute(`title`)===(n.title==null?null:n.title)&&r.getAttribute(`crossorigin`)===(n.crossOrigin==null?null:n.crossOrigin)){a.splice(o,1);break t}}r=i.createElement(t),C6(r,t,n),i.head.appendChild(r);break;case`meta`:if(a=t5(`meta`,`content`,i).get(t+(n.content||``))){for(o=0;o<a.length;o++)if((r=a[o]).getAttribute(`content`)===(n.content==null?null:``+n.content)&&r.getAttribute(`name`)===(n.name==null?null:n.name)&&r.getAttribute(`property`)===(n.property==null?null:n.property)&&r.getAttribute(`http-equiv`)===(n.httpEquiv==null?null:n.httpEquiv)&&r.getAttribute(`charset`)===(n.charSet==null?null:n.charSet)){a.splice(o,1);break t}}r=i.createElement(t),C6(r,t,n),i.head.appendChild(r);break;default:throw Error(s(468,t))}r[wn]=e,dr(r),t=r}e.stateNode=t}}else tv||n5(a,e.type,e.stateNode)}else e.stateNode=Cx(a,n,e.memoizedProps)}else i===n?n===null&&e.stateNode!==null&&r0(e,e.memoizedProps,r.memoizedProps):(i===null?(t=r.stateNode)===null||G||t.parentNode.removeChild(t):i.count--,n===null?tv||n5(a,e.type,e.stateNode):Cx(a,n,e.memoizedProps))}break;case 27:Tv(t,e,n),ty(e),i&512&&(G||r===null||C1(r,r.return)),r!==null&&i&4&&r0(e,e.memoizedProps,r.memoizedProps);break;case 5:if(a=nv,nv=!1,Tv(t,e,n),nv=a,ty(e),i&512&&(G||r===null||C1(r,r.return)),e.flags&32){t=e.stateNode;try{di(t,``),I=!0}catch(t){Z(e,e.return,t)}}i&4&&e.stateNode!=null&&(t=e.memoizedProps,r0(e,t,r===null?t:r.memoizedProps)),i&1024&&(rv=!0);break;case 6:if(Tv(t,e,n),ty(e),i&4){if(e.stateNode===null)throw Error(s(162));t=e.memoizedProps,n=e.stateNode;try{n.nodeValue=t,I=!0}catch(t){Z(e,e.return,t)}}break;case 3:if(I=!1,e5=null,a=Ev,Ev=fx(t.containerInfo),Tv(t,e,n),Ev=a,ty(e),i&4&&r!==null&&r.memoizedState.isDehydrated)try{w7(t.containerInfo)}catch(t){Z(e,e.return,t)}rv&&(rv=!1,ny(e)),I=!1;break;case 4:i=nv,nv=tv,r=xr(),a=Ev,Ev=fx(e.stateNode.containerInfo),Tv(t,e,n),ty(e),Ev=a,I&&sv&&(cv=!0),I=r,nv=i;break;case 12:Tv(t,e,n),ty(e);break;case 31:Tv(t,e,n),ty(e),i&4&&(t=e.updateQueue)!==null&&(e.updateQueue=null,wv(e,t));break;case 13:Tv(t,e,n),ty(e),e.child.flags&8192&&e.memoizedState!==null!=(r!==null&&r.memoizedState!==null)&&(d2=gt()),i&4&&(t=e.updateQueue)!==null&&(e.updateQueue=null,wv(e,t));break;case 22:a=e.memoizedState!==null,o=r!==null&&r.memoizedState!==null;var c=tv,l=G,u=nv;tv=c||a,nv=u||a,G=l||o,Tv(t,e,n),G=l,nv=u,tv=c,ty(e),i&8192&&(t=e.stateNode,t._visibility=a?t._visibility&-2:t._visibility|1,!a||r===null||o||tv||G||(t=o||G,n=tv,r=G,tv=a||tv,G=t,oy(e,2),tv=n,G=r),!a&&nv||pv(e,a)),i&4&&(t=e.updateQueue)!==null&&(n=t.retryQueue)!==null&&(t.retryQueue=null,wv(e,n));break;case 19:Tv(t,e,n),ty(e),i&4&&(t=e.updateQueue)!==null&&(e.updateQueue=null,wv(e,t));break;case 30:i&512&&(G||r===null||C1(r,r.return)),i=xr(),a=sv,o=(n&335544064)===n,c=e.memoizedProps,sv=o&&vc(c.default,c.update)!==`none`,Tv(t,e,n),ty(e),o&&r!==null&&I&&(e.flags|=4),sv=a,I=i;break;case 21:break;case 7:i&512&&(G||r===null||C1(r,r.return)),r&&r.stateNode!==null&&(r.stateNode._fragmentFiber=e);default:Tv(t,e,n),ty(e)}}function ty(e){var t=e.flags;if(t&2){try{for(var n,r=e.return;r!==null;){if(i0(r)){n=r;break}r=r.return}r=null;for(var i=e.return;i!==null;){if(t0(i)){var a=i.stateNode;r===null?r=[a]:r.push(a)}if(e0(i))break;i=i.return}var o=r;if(n==null)throw Error(s(160));switch(n.tag){case 27:var c=n.stateNode;s0(e,a0(e),c,o);break;case 5:var l=n.stateNode;n.flags&32&&(di(l,``),n.flags&=-33),s0(e,a0(e),l,o);break;case 3:case 4:var u=n.stateNode.containerInfo;o0(e,a0(e),u,o);break;default:throw Error(s(161))}}catch(t){Z(e,e.return,t)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function ny(e){if(e.subtreeFlags&1024)for(e=e.child;e!==null;){var t=e;ny(t),t.tag===5&&t.flags&1024&&(t=t.stateNode,T5=!0,t.reset(),T5=!1),e=e.sibling}}function ry(e,t){if(t.subtreeFlags&9270)for(t=t.child;t!==null;)iy(t,e),t=t.sibling;else ev(t,!1)}function iy(e,t){var n=e.alternate;if(n===null)y0(e,!1);else switch(e.tag){case 3:if(lv=ov=!1,p0(),ry(t,e),!ov&&!cv){if((e=f0)!==null)for(var r=0;r<e.length;r+=3){n=e[r];var i=e[r+1];yb(n,e[r+2]),(n=n.ownerDocument.documentElement)!==null&&n.animate({opacity:[0,0],pointerEvents:[`none`,`none`]},{duration:0,fill:`forwards`,pseudoElement:`::view-transition-group(`+i+`)`})}e=t.containerInfo,(e=e.nodeType===9?e.documentElement:e.ownerDocument.documentElement)!==null&&e.style.viewTransitionName===``&&(e.style.viewTransitionName=`none`,e.animate({opacity:[0,0],pointerEvents:[`none`,`none`]},{duration:0,fill:`forwards`,pseudoElement:`::view-transition-group(root)`}),e.animate({width:[0,0],height:[0,0]},{duration:0,fill:`forwards`,pseudoElement:`::view-transition`})),lv=!0}f0=null;break;case 5:ry(t,e);break;case 4:r=ov,ov=!1,ry(t,e),ov&&(cv=!0),ov=r;break;case 22:e.memoizedState===null&&(n.memoizedState===null?ry(t,e):y0(e,!1));break;case 30:r=ov,i=p0(),ov=!1,ry(t,e),ov&&(e.flags|=4);var a=e.memoizedProps,o=e.stateNode;t=gc(a,o),o=gc(n.memoizedProps,o);var s=vc(a.default,a.update);s===`none`?t=!1:(a=n.memoizedState,n.memoizedState=null,n=e.child,m0=0,t=E0(e,n,t,o,s,a,!0),m0!==(a===null?0:a.length)&&(e.flags|=32)),e.flags&4&&t?(r4(e,e.memoizedProps.onUpdate),f0=i):i!==null&&(i.push.apply(i,f0),f0=i),ov=e.flags&32?!0:r;break;default:ry(t,e)}}function ay(e,t){if(t.subtreeFlags&8772)for(t=t.child;t!==null;)fv(e,t.alternate,t),t=t.sibling}function oy(e,t){for(e=e.child;e!==null;){var n=e,r=t;switch(n.tag){case 0:case 11:case 14:case 15:y1(4,n,n.return),oy(n,r);break;case 1:C1(n,n.return);var i=n.stateNode;typeof i.componentWillUnmount==`function`&&x1(n,n.return,i),oy(n,r);break;case 27:r&2&&cx(n.stateNode,n.type,n.memoizedProps);case 5:C1(n,n.return),n.tag!==5&&n.tag!==27||E1(n),oy(n,r);break;case 6:E1(n);break;case 26:C1(n,n.return),i=n.stateNode,n.memoizedState!==null||i===null||G||i.parentNode.removeChild(i),oy(n,r);break;case 22:n.memoizedState===null&&oy(n,r);break;case 30:C1(n,n.return),oy(n,r);break;case 7:C1(n,n.return);default:oy(n,r)}e=e.sibling}}function sy(e,t,n){for(n=t.subtreeFlags&8772?n:n&-2,t=t.child;t!==null;){var r=t.alternate,i=e,a=t,o=a.flags,s=!!(n&1);switch(a.tag){case 0:case 11:case 15:sy(i,a,n),v1(4,a);break;case 1:if(sy(i,a,n),r=a,typeof(i=r.stateNode).componentDidMount==`function`)try{i.componentDidMount()}catch(e){Z(r,r.return,e)}if(r=a,(i=r.updateQueue)!==null){var c=r.stateNode;try{var l=i.shared.hiddenCallbacks;if(l!==null)for(i.shared.hiddenCallbacks=null,i=0;i<l.length;i++)xf(l[i],c)}catch(e){Z(r,r.return,e)}}s&&o&64&&b1(a),S1(a,a.return);break;case 27:n&2&&c0(a);case 5:a.tag!==5&&a.tag!==27||T1(a),sy(i,a,n),s&&r===null&&o&4&&n0(a),S1(a,a.return);break;case 6:T1(a);break;case 26:c=a.stateNode,a.memoizedState!==null||c===null||tv||n5(fx(c.ownerDocument),a.type,c),sy(i,a,n),s&&r===null&&o&4&&n0(a),S1(a,a.return);break;case 12:sy(i,a,n);break;case 31:sy(i,a,n),s&&o&4&&xv(i,a);break;case 13:sy(i,a,n),s&&o&4&&Sv(i,a);break;case 22:a.memoizedState===null&&sy(i,a,n),S1(a,a.return);break;case 30:sy(i,a,n),S1(a,a.return);break;case 7:S1(a,a.return);default:sy(i,a,n)}t=t.sibling}}function cy(e,t){var n=null;e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),e=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(e=t.memoizedState.cachePool.pool),e!==n&&(e!=null&&e.refCount++,n!=null&&id(n))}function ly(e,t){e=null,t.alternate!==null&&(e=t.alternate.memoizedState.cache),(t=t.memoizedState.cache)!==e&&(t.refCount++,e!=null&&id(e))}function uy(e,t,n,r){var i=(n&335544064)===n;if(t.subtreeFlags&(i?10262:10256))for(t=t.child;t!==null;)dy(e,t,n,r),t=t.sibling;else i&&T0(t)}function dy(e,t,n,r){var i=(n&335544064)===n;i&&t.alternate===null&&t.return!==null&&t.return.alternate!==null&&w0(t);var a=t.flags;switch(t.tag){case 0:case 11:case 15:uy(e,t,n,r),a&2048&&v1(9,t);break;case 1:uy(e,t,n,r);break;case 3:uy(e,t,n,r),i&&lv&&(e=e.containerInfo,(e=e.nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e).style.viewTransitionName===`root`&&(e.style.viewTransitionName=``),(e=e.ownerDocument.documentElement)!==null&&e.style.viewTransitionName===`none`&&(e.style.viewTransitionName=``)),a&2048&&(a=null,t.alternate!==null&&(a=t.alternate.memoizedState.cache),(t=t.memoizedState.cache)!==a&&(t.refCount++,a!=null&&id(a)));break;case 12:if(a&2048){uy(e,t,n,r),a=t.stateNode;try{var o=t.memoizedProps,s=o.id,c=o.onPostCommit;typeof c==`function`&&c(s,t.alternate===null?`mount`:`update`,a.passiveEffectDuration,-0)}catch(e){Z(t,t.return,e)}}else uy(e,t,n,r);break;case 31:case 13:uy(e,t,n,r);break;case 23:break;case 22:o=t.stateNode,s=t.alternate,t.memoizedState===null?(i&&s!==null&&s.memoizedState!==null&&w0(t),o._visibility&2?uy(e,t,n,r):(o._visibility|=2,fy(e,t,n,r,!!(t.subtreeFlags&10256)||!1))):(i&&s!==null&&s.memoizedState===null&&w0(s),o._visibility&2?uy(e,t,n,r):py(e,t)),a&2048&&cy(s,t);break;case 24:uy(e,t,n,r),a&2048&&ly(t.alternate,t);break;case 30:i&&(a=t.alternate)!==null&&(_0(a.child,!0),_0(t.child,!0)),uy(e,t,n,r);break;default:uy(e,t,n,r)}}function fy(e,t,n,r,i){for(i&&=!!(t.subtreeFlags&10256)||!1,t=t.child;t!==null;){var a=e,o=t,s=n,c=r,l=o.flags;switch(o.tag){case 0:case 11:case 15:fy(a,o,s,c,i),v1(8,o);break;case 23:break;case 22:var u=o.stateNode;o.memoizedState===null?(u._visibility|=2,fy(a,o,s,c,i)):u._visibility&2?fy(a,o,s,c,i):py(a,o),i&&l&2048&&cy(o.alternate,o);break;case 24:fy(a,o,s,c,i),i&&l&2048&&ly(o.alternate,o);break;default:fy(a,o,s,c,i)}t=t.sibling}}function py(e,t){if(t.subtreeFlags&10256)for(t=t.child;t!==null;){var n=e,r=t,i=r.flags;switch(r.tag){case 22:py(n,r),i&2048&&cy(r.alternate,r);break;case 24:py(n,r),i&2048&&ly(r.alternate,r);break;default:py(n,r)}t=t.sibling}}var my=8192;function hy(e,t,n){if(e.subtreeFlags&my)for(e=e.child;e!==null;)gy(e,t,n),e=e.sibling}function gy(e,t,n){switch(e.tag){case 26:hy(e,t,n),e.flags&my&&(e.memoizedState===null?(e=e.stateNode,(t&335544128)===t&&s5(n,e)):c5(n,Ev,e.memoizedState,e.memoizedProps));break;case 5:hy(e,t,n),e.flags&my&&(e=e.stateNode,(t&335544128)===t&&s5(n,e));break;case 3:case 4:var r=Ev;Ev=fx(e.stateNode.containerInfo),hy(e,t,n),Ev=r;break;case 22:e.memoizedState===null&&((r=e.alternate)!==null&&r.memoizedState!==null?(r=my,my=16777216,hy(e,t,n),my=r):hy(e,t,n));break;case 30:if((e.flags&my)!==0&&(r=e.memoizedProps.name)!=null&&r!==`auto`){var i=e.stateNode;i.paired=null,u0===null&&(u0=new Map),u0.set(r,i)}hy(e,t,n);break;default:hy(e,t,n)}}function _y(e){var t=e.alternate;if(t!==null&&(e=t.child)!==null){t.child=null;do t=e.sibling,e.sibling=null,e=t;while(e!==null)}}function vy(e){var t=e.deletions;if(e.flags&16){if(t!==null)for(var n=0;n<t.length;n++){var r=t[n];av=r,xy(r,e)}_y(e)}if(e.subtreeFlags&10256)for(e=e.child;e!==null;)yy(e),e=e.sibling}function yy(e){switch(e.tag){case 0:case 11:case 15:vy(e),e.flags&2048&&y1(9,e,e.return);break;case 3:case 12:vy(e);break;case 22:var t=e.stateNode;e.memoizedState!==null&&t._visibility&2&&(e.return===null||e.return.tag!==13)?(t._visibility&=-3,by(e)):vy(e);break;default:vy(e)}}function by(e){var t=e.deletions;if(e.flags&16){if(t!==null)for(var n=0;n<t.length;n++){var r=t[n];av=r,xy(r,e)}_y(e)}for(e=e.child;e!==null;){switch((t=e).tag){case 0:case 11:case 15:y1(8,t,t.return),by(t);break;case 22:(n=t.stateNode)._visibility&2&&(n._visibility&=-3,by(t));break;default:by(t)}e=e.sibling}}function xy(e,t){for(;av!==null;){var n=av;switch(n.tag){case 0:case 11:case 15:y1(8,n,t);break;case 23:case 22:if(n.memoizedState!==null&&n.memoizedState.cachePool!==null){var r=n.memoizedState.cachePool.pool;r!=null&&r.refCount++}break;case 24:id(n.memoizedState.cache)}if((r=n.child)!==null)r.return=n,av=r;else for(n=e;av!==null;){r=av;var i=r.sibling,a=r.return;if(gv(r),r===n){av=null;break}if(i!==null){i.return=a,av=i;break}av=a}}}var Sy={getCacheForType:function(e){var t=Cu(nd),n=t.data.get(e);return n===void 0&&(n=e(),t.data.set(e,n)),n},cacheSignal:function(){return Cu(nd).controller.signal}},Cy=typeof WeakMap==`function`?WeakMap:Map,K=0,q=null,J=null,Y=0,X=0,wy=null,Ty=!1,Ey=!1,e2=!1,t2=0,n2=0,r2=0,i2=0,a2=0,o2=0,s2=0,c2=null,l2=null,u2=!1,d2=0,f2=0,p2=1/0,m2=null,h2=null,g2=0,_2=null,v2=null,y2=0,b2=0,x2=null,S2=null,C2=null,w2=null,T2=null,E2=0,e4=null;function t4(){return K&2&&Y!==0?Y&-Y:M.T===null?xn():t6()}function n4(){if(o2===0){if(!(Y&536870912)||B){var e=an;!((an<<=1)&3932160)&&(an=262144),o2=e}else o2=536870912}return(e=ep.current)!==null&&(e.flags|=32),o2}function r4(e,t){if(t!=null){var n=e.stateNode,r=n.ref;r===null&&(r=n.ref=e8(gc(e.memoizedProps,n))),w2===null&&(w2=[]),w2.push(t.bind(null,r))}}function i4(e,t,n){(e===q&&(X===2||X===9)||e.cancelPendingCommit!==null)&&(d4(e,0),c4(e,Y,o2,!1)),mn(e,n),K&2&&e===q||(e===q&&(!(K&2)&&(i2|=n),n2===4&&c4(e,Y,o2,!1)),x3(e))}function a4(e,t,n){if(K&6)throw Error(s(327));var r=!n&&!(t&127)&&(t&e.expiredLanes)===0||ln(e,t),i=r?y4(e,t):_4(e,t,!0),a=r;do{if(i===0){Ey&&!r&&c4(e,t,0,!1);break}if(n=e.current.alternate,a&&!s4(n))i=_4(e,t,!1),a=!1;else{if(i===2){if(a=t,e.errorRecoveryDisabledLanes&a)var o=0;else o=e.pendingLanes&-536870913,o=o===0?o&536870912?536870912:0:o;if(o!==0){t=o;e:{var c=e;i=c2;var l=c.current.memoizedState.isDehydrated;if(l&&(d4(c,o).flags|=256),(o=_4(c,o,!1))!==2&&o!==6){if(e2&&!l){c.errorRecoveryDisabledLanes|=a,i2|=a,i=4;break e}a=l2,l2=i,a!==null&&(l2===null?l2=a:l2.push.apply(l2,a))}i=o}if(a=!1,i!==2)continue}}if(i===1){d4(e,0),c4(e,t,0,!0);break}e:{switch(r=e,a=i){case 0:case 1:throw Error(s(345));case 4:if((t&4194048)!==t&&(t&62914560)!==t)break;case 6:c4(r,t,o2,!Ty);break e;case 2:l2=null;break;case 3:case 5:break;default:throw Error(s(329))}if((t&62914560)===t&&(i=d2+300-gt(),10<i)){if(c4(r,t,o2,!Ty),cn(r,0,!0)!==0)break e;y2=t,r.timeoutHandle=lb(o4.bind(null,r,n,l2,m2,u2,t,o2,i2,s2,Ty,a,`Throttled`,-0,0),i);break e}o4(r,n,l2,m2,u2,t,o2,i2,s2,Ty,a,null,-0,0)}break}}while(1);x3(e)}function o4(e,t,n,r,i,a,o,s,c,l,u,d,f,p){e.timeoutHandle=-1;var m=t.subtreeFlags,h=(a&335544064)===a;d=null,(h||m&8192||(m&16785408)==16785408)&&(d={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:yi},u0=null,gy(t,a,d),h&&(m=d,h=e.containerInfo,(h=(h.nodeType===9?h:h.ownerDocument).__reactViewTransition)!=null&&(m.count++,m.waitingForViewTransition=!0,m=f5.bind(m),h.finished.then(m,m))),m=(a&62914560)===a?d2-gt():(a&4194048)===a?f2-gt():0,(m=u5(d,m))!==null)?(y2=a,e.cancelPendingCommit=m(E4.bind(null,e,t,a,n,r,i,o,s,c,l,u,d,null,f,p)),c4(e,a,o,!l)):E4(e,t,a,n,r,i,o,s,c,l,u,d)}function s4(e){for(var t=e;;){var n=t.tag;if((n===0||n===11||n===15)&&t.flags&16384&&(n=t.updateQueue)!==null&&(n=n.stores)!==null)for(var r=0;r<n.length;r++){var i=n[r],a=i.getSnapshot;i=i.value;try{if(!hs(a(),i))return!1}catch{return!1}}if(n=t.child,t.subtreeFlags&16384&&n!==null)n.return=t,t=n;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function c4(e,t,n,r){t=un(e,t),t&=~a2,t&=~i2,e.suspendedLanes|=t,e.pingedLanes&=~t,r&&(e.warmLanes|=t),r=e.expirationTimes;for(var i=t;0<i;){var a=31-F(i),o=1<<a;r[a]=-1,i&=~o}n!==0&&gn(e,n,t)}function l4(){return K&6?!0:(S3(0,!1),!1)}function u4(){if(J!==null){if(X===0)var e=J.return;else e=J,hu=mu=null,tm(e),nf=null,rf=0,e=J;for(;e!==null;)_1(e.alternate,e),e=e.return;J=null}}function d4(e,t){var n=e.timeoutHandle;return n!==-1&&(e.timeoutHandle=-1,ub(n)),(n=e.cancelPendingCommit)!==null&&(e.cancelPendingCommit=null,n()),y2=0,u4(),q=e,J=n=ol(e.current,null),Y=t,X=0,wy=null,Ty=!1,Ey=ln(e,t),e2=!1,s2=o2=a2=i2=r2=n2=0,l2=c2=null,u2=!1,t2=un(e,t),Cc(),n}function f4(e,t){H=null,M.H=dg,t===yd||t===xd?(t=ef(),X=3):t===bd?(t=ef(),X=4):X=t===n_?8:typeof t==`object`&&t&&typeof t.then==`function`?6:1,wy=t,J===null&&(n2=1,Cg(e,ml(t,e.current)))}function p4(){var e=ep.current;return e===null?!0:(Y&4194048)===Y?tp===null:(Y&62914560)===Y||Y&536870912?e===tp:!1}function m4(){var e=M.H;return M.H=dg,e===null?dg:e}function h4(){var e=M.A;return M.A=Sy,e}function g4(){n2=4,Ty||(Y&4194048)!==Y&&ep.current!==null||(Ey=!0),!(r2&0x7ffffff)&&!(i2&0x7ffffff)||q===null||c4(q,Y,o2,!1)}function _4(e,t,n){var r=K;K|=2;var i=m4(),a=h4();(q!==e||Y!==t)&&(m2=null,d4(e,t)),t=!1;var o=n2;e:do try{if(X!==0&&J!==null){var s=J,c=wy;switch(X){case 8:u4(),o=6;break e;case 3:case 2:case 9:case 6:ep.current===null&&(t=!0);var l=X;if(X=0,wy=null,C4(e,s,c,l),n&&Ey){o=0;break e}break;default:l=X,X=0,wy=null,C4(e,s,c,l)}}v4(),o=n2;break}catch(t){f4(e,t)}while(1);return t&&e.shellSuspendCounter++,hu=mu=null,K=r,M.H=i,M.A=a,J===null&&(q=null,Y=0,Cc()),o}function v4(){for(;J!==null;)x4(J)}function y4(e,t){var n=K;K|=2;var r=m4(),i=h4();q!==e||Y!==t?(m2=null,p2=gt()+500,d4(e,t)):Ey=ln(e,t);e:do try{if(X!==0&&J!==null){t=J;var a=wy;t:switch(X){case 1:X=0,wy=null,C4(e,t,a,1);break;case 2:case 9:if(Cd(a)){X=0,wy=null,S4(t);break}t=function(){X!==2&&X!==9||q!==e||(X=7),x3(e)},a.then(t,t);break e;case 3:X=7;break e;case 4:X=5;break e;case 7:Cd(a)?(X=0,wy=null,S4(t)):(X=0,wy=null,C4(e,t,a,7));break;case 5:var o=null;switch(J.tag){case 26:o=J.memoizedState;case 5:case 27:var c=J;if(o?a5(o):c.stateNode.complete){X=0,wy=null;var l=c.sibling;if(l!==null)J=l;else{var u=c.return;u===null?J=null:(J=u,w4(u))}break t}}X=0,wy=null,C4(e,t,a,5);break;case 6:X=0,wy=null,C4(e,t,a,6);break;case 8:u4(),n2=6;break e;default:throw Error(s(462))}}b4();break}catch(t){f4(e,t)}while(1);return hu=mu=null,M.H=r,M.A=i,K=n,J===null?(q=null,Y=0,Cc(),n2):0}function b4(){for(;J!==null&&!mt();)x4(J)}function x4(e){var t=l1(e.alternate,e,t2);e.memoizedProps=e.pendingProps,t===null?w4(e):J=t}function S4(e){var t=e,n=t.alternate;switch(t.tag){case 15:case 0:t=g_(n,t,t.pendingProps,t.type,void 0,Y);break;case 11:t=g_(n,t,t.pendingProps,t.type.render,t.ref,Y);break;case 5:tm(t);var r=t;r===nu&&(B?(cu(r),r.tag===5&&r.stateNode!=null&&(z=r.stateNode)):(cu(r),B=!0));default:_1(n,t),t=J=sl(t,t2),t=l1(n,t,t2)}e.memoizedProps=e.pendingProps,t===null?w4(e):J=t}function C4(e,t,n,r){hu=mu=null,tm(t),nf=null,rf=0;var i=t.return;try{if(t_(e,i,t,n,Y)){n2=1,Cg(e,ml(n,e.current)),J=null;return}}catch(t){if(i!==null)throw J=i,t;n2=1,Cg(e,ml(n,e.current)),J=null;return}t.flags&32768?(B||r===1?e=!0:Ey||Y&536870912?e=!1:(Ty=e=!0,(r===2||r===9||r===3||r===6)&&(r=ep.current)!==null&&r.tag===13&&(r.flags|=16384)),T4(t,e)):w4(t)}function w4(e){var t=e;do{if(t.flags&32768){T4(t,Ty);return}e=t.return;var n=h1(t.alternate,t,t2);if(n!==null){J=n;return}if((t=t.sibling)!==null){J=t;return}J=t=e}while(t!==null);n2===0&&(n2=5)}function T4(e,t){do{var n=g1(e.alternate,e);if(n!==null){n.flags&=32767,J=n;return}if((n=e.return)!==null&&(n.flags|=32768,n.subtreeFlags=0,n.deletions=null),!t&&(e=e.sibling)!==null){J=e;return}J=e=n}while(e!==null);n2=6,J=null}function E4(e,t,n,r,i,a,o,c,l,u,d,f){e.cancelPendingCommit=null;do s3();while(g2!==0);if(K&6)throw Error(s(327));if(t!==null){if(t===e.current)throw Error(s(177));e===q&&(J=q=null,Y=0),v2=t,_2=e,y2=n,x2=i,S2=r,e3(e,t,n,o,c,l,f)}}function e3(e,t,n,r,i,a,o){var s=t.lanes|t.childLanes;if(b2=s,s|=Sc,hn(e,n,s,r,i,a),w2=null,(n&335544064)===n?(T2=function(e){var t=e.transitionTypes;return e.transitionTypes=null,t}(e),r=10262):(T2=null,r=10256),(t.subtreeFlags&r)!==0||(t.flags&r)!==0?(e.callbackNode=null,e.callbackPriority=0,function(e,t){return ft(e,t)}(bt,function(){return c3(),null})):(e.callbackNode=null,e.callbackPriority=0),l0=!1,r=!!(t.flags&13878),t.subtreeFlags&13878||r){r=M.T,M.T=null,i=N.p,N.p=2,a=K,K|=4;try{uv(e,t,n)}finally{K=a,N.p=i,M.T=r}}g2=1,l0?C2=Tb(o,e.containerInfo,T2,r3,i3,n3,a3,c3,t3,null,null):(r3(),i3(),a3())}function t3(e){g2!==0&&(0,_2.onRecoverableError)(e,{componentStack:null})}function n3(){g2===3&&(g2=0,iy(v2,_2),g2=4)}function r3(){if(g2===1){g2=0;var e=_2,t=v2,n=y2,r=!!(t.flags&13878);if(t.subtreeFlags&13878||r){r=M.T,M.T=null;var i=N.p;N.p=2;var a=K;K|=4;try{sv=cv=!1,ey(t,e,n),n=nb;var o=ys(e.containerInfo),s=n.focusedElem,c=n.selectionRange;if(o!==s&&s&&s.ownerDocument&&vs(s.ownerDocument.documentElement,s)){if(c!==null&&bs(s)){var l=c.start,u=c.end;if(u===void 0&&(u=l),`selectionStart`in s)s.selectionStart=l,s.selectionEnd=Math.min(u,s.value.length);else{var d=s.ownerDocument||document,f=d&&d.defaultView||window;if(f.getSelection){var p=f.getSelection(),m=s.textContent.length,h=Math.min(c.start,m),g=c.end===void 0?h:Math.min(c.end,m);!p.extend&&h>g&&(o=g,g=h,h=o);var _=R(s,h),v=R(s,g);if(_&&v&&(p.rangeCount!==1||p.anchorNode!==_.node||p.anchorOffset!==_.offset||p.focusNode!==v.node||p.focusOffset!==v.offset)){var y=d.createRange();y.setStart(_.node,_.offset),p.removeAllRanges(),h>g?(p.addRange(y),p.extend(v.node,v.offset)):(y.setEnd(v.node,v.offset),p.addRange(y))}}}}for(d=[],p=s;p=p.parentNode;)p.nodeType===1&&d.push({element:p,left:p.scrollLeft,top:p.scrollTop});for(typeof s.focus==`function`&&s.focus(),s=0;s<d.length;s++){var b=d[s];b.element.scrollLeft=b.left,b.element.scrollTop=b.top}}T5=!!tb,nb=tb=null}finally{K=a,N.p=i,M.T=r}}e.current=t,g2=2}}function i3(){if(g2===2){g2=0;var e=_2,t=v2,n=!!(t.flags&8772);if(t.subtreeFlags&8772||n){n=M.T,M.T=null;var r=N.p;N.p=2;var i=K;K|=4;try{fv(e,t.alternate,t)}finally{K=i,N.p=r,M.T=n}}g2=3}}function a3(){if(g2===4||g2===3){g2=0;var e=C2;C2=null,ht();var t=_2,n=v2,r=y2,i=S2,a=(r&335544064)===r?10262:10256;if((n.subtreeFlags&a)!==0||(n.flags&a)!==0?g2=5:(g2=0,v2=_2=null,o3(t,t.pendingLanes)),(a=t.pendingLanes)===0&&(h2=null),bn(r),n=n.stateNode,Et&&typeof Et.onCommitFiberRoot==`function`)try{Et.onCommitFiberRoot(Tt,n,void 0,(n.current.flags&128)==128)}catch{}if(i!==null){n=M.T,a=N.p,N.p=2,M.T=null;try{for(var o=t.onRecoverableError,s=0;s<i.length;s++){var c=i[s];o(c.value,{componentStack:c.stack})}}finally{M.T=n,N.p=a}}if(i=w2,o=T2,T2=null,i!==null&&(w2=null,o===null&&(o=[]),e!==null))for(c=0;c<i.length;c++)(n=(0,i[c])(o))!==void 0&&e.finished.finally(n);y2&3&&s3(),x3(t),a=t.pendingLanes,r&261930&&a&42?t===e4?E2++:(E2=0,e4=t):(E2=0,e4=null),S3(0,!1)}}function o3(e,t){(e.pooledCacheLanes&=t)===0&&(t=e.pooledCache)!=null&&(e.pooledCache=null,id(t))}function s3(){return C2!==null&&(C2.skipTransition(),C2=null),r3(),i3(),a3(),c3()}function c3(){if(g2!==5)return!1;var e=_2,t=b2;b2=0;var n=bn(y2),r=M.T,i=N.p;try{N.p=32>n?32:n,M.T=null,n=x2,x2=null;var a=_2,o=y2;if(g2=0,v2=_2=null,y2=0,K&6)throw Error(s(331));var c=K;if(K|=4,yy(a.current),dy(a,a.current,o,n),K=c,S3(0,!1),Et&&typeof Et.onPostCommitFiberRoot==`function`)try{Et.onPostCommitFiberRoot(Tt,a)}catch{}return!0}finally{N.p=i,M.T=r,o3(e,t)}}function l3(e,t,n){t=ml(n,t),t=Tg(e.stateNode,t,2),(e=hf(e,t,2))!==null&&(mn(e,2),x3(e))}function Z(e,t,n){if(e.tag===3)l3(e,e,n);else for(;t!==null;){if(t.tag===3){l3(t,e,n);break}if(t.tag===1){var r=t.stateNode;if(typeof t.type.getDerivedStateFromError==`function`||typeof r.componentDidCatch==`function`&&(h2===null||!h2.has(r))){e=ml(n,e),n=Eg(2),(r=hf(t,n,2))!==null&&(e_(n,r,t,e),mn(r,2),x3(r));break}}t=t.return}}function u3(e,t,n){var r=e.pingCache;if(r===null){r=e.pingCache=new Cy;var i=new Set;r.set(t,i)}else(i=r.get(t))===void 0&&(i=new Set,r.set(t,i));i.has(n)||(e2=!0,i.add(n),e=d3.bind(null,e,t,n),t.then(e,e))}function d3(e,t,n){var r=e.pingCache;r!==null&&r.delete(t),e.pingedLanes|=e.suspendedLanes&n,e.warmLanes&=~n,q===e&&(Y&n)===n&&(n2===4||n2===3&&(Y&62914560)===Y&&300>gt()-d2?K&2?a2|=n:d4(e,0):a2|=n,s2===Y&&(s2=0)),x3(e)}function f3(e,t){t===0&&(t=fn()),(e=Ec(e,t))!==null&&(mn(e,t),x3(e))}function p3(e){var t=e.memoizedState,n=0;t!==null&&(n=t.retryLane),f3(e,n)}function m3(e,t){var n=0;switch(e.tag){case 31:case 13:var r=e.stateNode,i=e.memoizedState;i!==null&&(n=i.retryLane);break;case 19:r=e.stateNode;break;case 22:r=e.stateNode._retryCache;break;default:throw Error(s(314))}r!==null&&r.delete(t),f3(e,n)}var h3=null,g3=null,_3=!1,v3=!1,y3=!1,b3=0;function x3(e){e!==g3&&e.next===null&&(g3===null?h3=g3=e:g3=g3.next=e),v3=!0,_3||(_3=!0,pb(function(){K&6?ft(vt,C3):w3()}))}function S3(e,t){if(!y3&&v3){y3=!0;do for(var n=!1,r=h3;r!==null;){if(!t){if(e!==0){var i=r.pendingLanes;if(i===0)var a=0;else{var o=r.suspendedLanes,s=r.pingedLanes;a=(1<<31-F(42|e)+1)-1,a&=i&~(o&~s),a=a&0xc000095?a&0xc000095|1:a?a|2:0}a!==0&&(n=!0,e6(r,a))}else a=Y,!((a=cn(r,r===q?a:0,r.cancelPendingCommit!==null||r.timeoutHandle!==-1))&3)||ln(r,a)||(n=!0,e6(r,a))}r=r.next}while(n);y3=!1}}function C3(){w3()}function w3(){v3=_3=!1;var e=0;b3!==0&&function(){var e=window.event;return e&&e.type===`popstate`?e!==cb&&(cb=e,!0):(cb=null,!1)}()&&(e=b3);for(var t=gt(),n=null,r=h3;r!==null;){var i=r.next,a=T3(r,t);a===0?(r.next=null,n===null?h3=i:n.next=i,i===null&&(g3=n)):(n=r,(e!==0||a&3)&&(v3=!0)),r=i}g2!==0&&g2!==5||S3(e,!1),b3!==0&&(b3=0)}function T3(e,t){for(var n=e.suspendedLanes,r=e.pingedLanes,i=e.expirationTimes,a=e.pendingLanes&-62914561;0<a;){var o=31-F(a),s=1<<o,c=i[o];c===-1?((s&n)===0||(s&r)!==0)&&(i[o]=dn(s,t)):c<=t&&(e.expiredLanes|=s),a&=~s}if(t=q,n=Y,n=cn(e,e===t?n:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),r=e.callbackNode,n===0||e===t&&(X===2||X===9)||e.cancelPendingCommit!==null)return r!==null&&r!==null&&pt(r),e.callbackNode=null,e.callbackPriority=0;if(!(n&3)||ln(e,n)){if((t=n&-n)===e.callbackPriority)return t;switch(r!==null&&pt(r),bn(n)){case 2:case 8:n=yt;break;case 32:n=bt;break;case 268435456:n=St;break;default:n=bt}return r=E3.bind(null,e),n=ft(n,r),e.callbackPriority=t,e.callbackNode=n,t}return r!==null&&r!==null&&pt(r),e.callbackPriority=2,e.callbackNode=null,2}function E3(e,t){if(g2!==0&&g2!==5)return e.callbackNode=null,e.callbackPriority=0,null;var n=e.callbackNode;if(s3()&&e.callbackNode!==n)return null;var r=Y;return(r=cn(e,e===q?r:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1))===0?null:(a4(e,r,t),T3(e,gt()),e.callbackNode!=null&&e.callbackNode===n?E3.bind(null,e):null)}function e6(e,t){if(s3())return null;a4(e,t,!0)}function t6(){if(b3===0){var e=ld;e===0&&(e=rn,!((rn<<=1)&261888)&&(rn=256)),b3=e}return b3}function n6(e){return e==null||typeof e==`symbol`||typeof e==`boolean`?null:typeof e==`function`?e:vi(e)}function r6(e,t,n,r,i){if(t===`submit`&&n&&n.stateNode===i){var a=n6((i[Tn]||null).action),o=r.submitter;o&&(t=(t=o[Tn]||null)?n6(t.formAction):o.getAttribute(`formAction`))!==null&&(a=t,o=null);var s=new pa(`action`,`action`,null,r,i);e.push({event:s,listeners:[{instance:null,listener:function(){if(r.defaultPrevented){if(b3!==0){var e=new FormData(i,o);wh(n,{pending:!0,data:e,method:i.method,action:a},null,e)}}else typeof a==`function`&&(s.preventDefault(),e=new FormData(i,o),wh(n,{pending:!0,data:e,method:i.method,action:a},a,e))},currentTarget:i}]})}}for(var i6=0;i6<pc.length;i6++){var a6=pc[i6];mc(a6.toLowerCase(),`on`+(a6[0].toUpperCase()+a6.slice(1)))}mc(ac,`onAnimationEnd`),mc(oc,`onAnimationIteration`),mc(sc,`onAnimationStart`),mc(`dblclick`,`onDoubleClick`),mc(`focusin`,`onFocus`),mc(`focusout`,`onBlur`),mc(cc,`onTransitionRun`),mc(lc,`onTransitionStart`),mc(uc,`onTransitionCancel`),mc(dc,`onTransitionEnd`),gr(`onMouseEnter`,[`mouseout`,`mouseover`]),gr(`onMouseLeave`,[`mouseout`,`mouseover`]),gr(`onPointerEnter`,[`pointerout`,`pointerover`]),gr(`onPointerLeave`,[`pointerout`,`pointerover`]),hr(`onChange`,`change click focusin focusout input keydown keyup selectionchange`.split(` `)),hr(`onSelect`,`focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange`.split(` `)),hr(`onBeforeInput`,[`compositionend`,`keypress`,`textInput`,`paste`]),hr(`onCompositionEnd`,`compositionend focusout keydown keypress keyup mousedown`.split(` `)),hr(`onCompositionStart`,`compositionstart focusout keydown keypress keyup mousedown`.split(` `)),hr(`onCompositionUpdate`,`compositionupdate focusout keydown keypress keyup mousedown`.split(` `));var o6=`abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting`.split(` `),s6=new Set(`beforetoggle cancel close invalid load scroll scrollend toggle`.split(` `).concat(o6));function c6(e,t){t=!!(t&4);for(var n=0;n<e.length;n++){var r=e[n],i=r.event;r=r.listeners;e:{var a=void 0;if(t)for(var o=r.length-1;0<=o;o--){var s=r[o],c=s.instance,l=s.currentTarget;if(s=s.listener,c!==a&&i.isPropagationStopped())break e;a=s,i.currentTarget=l;try{a(i)}catch(e){yc(e)}i.currentTarget=null,a=c}else for(o=0;o<r.length;o++){if(s=r[o],c=s.instance,l=s.currentTarget,s=s.listener,c!==a&&i.isPropagationStopped())break e;a=s,i.currentTarget=l;try{a(i)}catch(e){yc(e)}i.currentTarget=null,a=c}}}}function Q(e,t){var n=t[er];n===void 0&&(n=t[er]=new Set);var r=e+`__bubble`;n.has(r)||(f6(t,e,2,!1),n.add(r))}function l6(e,t,n){var r=0;t&&(r|=4),f6(n,e,r,t)}var u6=`_reactListening`+Math.random().toString(36).slice(2);function d6(e){if(!e[u6]){e[u6]=!0,pr.forEach(function(t){t!==`selectionchange`&&(s6.has(t)||l6(t,!1,e),l6(t,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[u6]||(t[u6]=!0,l6(`selectionchange`,!1,t))}}function f6(e,t,n,r){switch(a7(t)){case 2:var i=E5;break;case 8:i=e7;break;default:i=t7}n=i.bind(null,t,n,e),i=void 0,!na||t!==`touchstart`&&t!==`touchmove`&&t!==`wheel`||(i=!0),r?i===void 0?e.addEventListener(t,n,!0):e.addEventListener(t,n,{capture:!0,passive:i}):i===void 0?e.addEventListener(t,n,!1):e.addEventListener(t,n,{passive:i})}function p6(e,t,n,r,i){var a=r;if(!(t&1)&&!(t&2)&&r!==null)e:for(;;){if(r===null)return;var o=r.tag;if(o===3||o===4){var s=r.stateNode.containerInfo;if(s===i)break;if(o===4)for(o=r.return;o!==null;){var l=o.tag;if((l===3||l===4)&&o.stateNode.containerInfo===i)return;o=o.return}for(;s!==null;){if((o=sr(s))===null)return;if((l=o.tag)===5||l===6||l===26||l===27){r=a=o;continue e}s=s.parentNode}}r=r.return}Ei(function(){var r=a,i=xi(n),o=[];e:{var s=fc.get(e);if(s!==void 0){var l=pa,u=e;switch(e){case`keypress`:if(ca(n)===0)break e;case`keydown`:case`keyup`:l=io;break;case`focusin`:u=`focus`,l=Sa;break;case`focusout`:u=`blur`,l=Sa;break;case`beforeblur`:case`afterblur`:l=Sa;break;case`click`:if(n.button===2)break e;case`auxclick`:case`dblclick`:case`mousedown`:case`mousemove`:case`mouseup`:case`mouseout`:case`mouseover`:case`contextmenu`:l=ba;break;case`drag`:case`dragend`:case`dragenter`:case`dragexit`:case`dragleave`:case`dragover`:case`dragstart`:case`drop`:l=xa;break;case`touchcancel`:case`touchend`:case`touchmove`:case`touchstart`:l=so;break;case ac:case oc:case sc:l=Ca;break;case dc:l=co;break;case`scroll`:case`scrollend`:l=ha;break;case`wheel`:l=lo;break;case`copy`:case`cut`:case`paste`:l=wa;break;case`gotpointercapture`:case`lostpointercapture`:case`pointercancel`:case`pointerdown`:case`pointermove`:case`pointerout`:case`pointerover`:case`pointerup`:l=ao;break;case`submit`:l=oo;break;case`toggle`:case`beforetoggle`:l=uo}var d=!!(t&4),f=!d&&(e===`scroll`||e===`scrollend`),p=d?s===null?null:s+`Capture`:s;d=[];for(var m=r,h;m!==null;){var g=m;if(h=g.stateNode,(g=g.tag)!==5&&g!==26&&g!==27||h===null||p===null||(g=ea(m,p))!=null&&d.push(m6(m,g,h)),f)break;m=m.return}0<d.length&&(s=new l(s,u,null,n,i),o.push({event:s,listeners:d}))}}if(!(t&7)){e:{if(l=e===`mouseover`||e===`pointerover`,s=e===`mouseout`||e===`pointerout`,l&&n!==bi&&(u=n.relatedTarget||n.fromElement)&&(sr(u)||u[En]))break e;(s||l)&&(u=i.window===i?i:(l=i.ownerDocument)?l.defaultView||l.parentWindow:window,s?(l=n.relatedTarget||n.toElement,s=r,(l=l?sr(l):null)!==null&&(f=c(l),d=l.tag,l!==f||d!==5&&d!==27&&d!==6)&&(l=null)):(s=null,l=r),s!==l&&(d=ba,g=`onMouseLeave`,p=`onMouseEnter`,m=`mouse`,(e===`pointerout`||e===`pointerover`)&&(d=ao,g=`onPointerLeave`,p=`onPointerEnter`,m=`pointer`),f=s==null?u:lr(s),h=l==null?u:lr(l),u=new d(g,m+`leave`,s,n,i),u.target=f,u.relatedTarget=h,g=null,sr(i)===r&&(d=new d(p,m+`enter`,l,n,i),d.target=h,d.relatedTarget=f,g=d),f=g,d=s&&l?T(s,l,g6):null,s!==null&&_6(o,u,s,d,!1),l!==null&&f!==null&&_6(o,f,l,d,!0)))}e:{if(s=r?lr(r):window,(l=s.nodeName&&s.nodeName.toLowerCase())===`select`||l===`input`&&s.type===`file`)var _=is;else if(To(s)){if(as)_=ms;else{_=fs;var v=ds}}else!(l=s.nodeName)||l.toLowerCase()!==`input`||s.type!==`checkbox`&&s.type!==`radio`?r&&hi(r.elementType)&&(_=is):_=ps;if(_&&=_(e,r)){Eo(o,_,n,i);break e}v&&v(e,s,r)}switch(v=r?lr(r):window,e){case`focusin`:(To(v)||v.contentEditable===`true`)&&(Ss=v,Cs=r,ws=null);break;case`focusout`:ws=Cs=Ss=null;break;case`mousedown`:Ts=!0;break;case`contextmenu`:case`mouseup`:case`dragend`:Ts=!1,Es(o,n,i);break;case`selectionchange`:if(xs)break;case`keydown`:case`keyup`:Es(o,n,i)}var y;if(po)e:{switch(e){case`compositionstart`:var b=`onCompositionStart`;break e;case`compositionend`:b=`onCompositionEnd`;break e;case`compositionupdate`:b=`onCompositionUpdate`;break e}b=void 0}else xo?yo(e,n)&&(b=`onCompositionEnd`):e===`keydown`&&n.keyCode===229&&(b=`onCompositionStart`);b&&(go&&n.locale!==`ko`&&(xo||b!==`onCompositionStart`?b===`onCompositionEnd`&&xo&&(y=sa()):(ia=i,aa=`value`in ia?ia.value:ia.textContent,xo=!0)),v=h6(r,b),0<v.length&&(b=new Ta(b,e,null,n,i),o.push({event:b,listeners:v}),(y||(y=bo(n))!==null)&&(b.data=y))),(y=ho?So(e,n):Co(e,n))&&(b=h6(r,`onBeforeInput`),0<b.length&&(v=new Ta(`onBeforeInput`,`beforeinput`,null,n,i),o.push({event:v,listeners:b}),v.data=y)),r6(o,e,r,n,i)}c6(o,t)})}function m6(e,t,n){return{instance:e,listener:t,currentTarget:n}}function h6(e,t){for(var n=t+`Capture`,r=[];e!==null;){var i=e,a=i.stateNode;if((i=i.tag)!==5&&i!==26&&i!==27||a===null||((i=ea(e,n))!=null&&r.unshift(m6(e,i,a)),(i=ea(e,t))!=null&&r.push(m6(e,i,a))),e.tag===3)return r;e=e.return}return[]}function g6(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5&&e.tag!==27);return e||null}function _6(e,t,n,r,i){for(var a=t._reactName,o=[];n!==null&&n!==r;){var s=n,c=s.alternate,l=s.stateNode;if(s=s.tag,c!==null&&c===r)break;s!==5&&s!==26&&s!==27||l===null||(c=l,i?(l=ea(n,a))!=null&&o.unshift(m6(n,l,c)):i||(l=ea(n,a))!=null&&o.push(m6(n,l,c))),n=n.return}o.length!==0&&e.push({event:t,listeners:o})}var v6=/\r\n?/g,y6=/\u0000|\uFFFD/g;function b6(e){return(typeof e==`string`?e:``+e).replace(v6,`
`).replace(y6,``)}function x6(e,t){return t=b6(t),b6(e)===t}function $(e,t,n,r,i,a){switch(n){case`children`:if(typeof r==`string`)t===`body`||t===`textarea`&&r===``||di(e,r);else if(typeof r==`number`||typeof r==`bigint`)t!==`body`&&di(e,``+r);else return;break;case`className`:Cr(e,`class`,r);break;case`tabIndex`:Cr(e,`tabindex`,r);break;case`dir`:case`role`:case`viewBox`:case`width`:case`height`:Cr(e,n,r);break;case`style`:mi(e,r,a);return;case`data`:if(t!==`object`){Cr(e,`data`,r);break}case`src`:case`href`:if(r===``&&(t!==`a`||n!==`href`)||r==null||typeof r==`function`||typeof r==`symbol`||typeof r==`boolean`){e.removeAttribute(n);break}r=vi(r),e.setAttribute(n,r);break;case`action`:case`formAction`:if(typeof r==`function`){e.setAttribute(n,`javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')`);break}if(typeof a==`function`&&(n===`formAction`?(t!==`input`&&$(e,t,`name`,i.name,i,null),$(e,t,`formEncType`,i.formEncType,i,null),$(e,t,`formMethod`,i.formMethod,i,null),$(e,t,`formTarget`,i.formTarget,i,null)):($(e,t,`encType`,i.encType,i,null),$(e,t,`method`,i.method,i,null),$(e,t,`target`,i.target,i,null))),r==null||typeof r==`symbol`||typeof r==`boolean`){e.removeAttribute(n);break}r=vi(r),e.setAttribute(n,r);break;case`onClick`:r!=null&&(e.onclick=yi);return;case`onScroll`:r!=null&&Q(`scroll`,e);return;case`onScrollEnd`:r!=null&&Q(`scrollend`,e);return;case`dangerouslySetInnerHTML`:if(r!=null){if(typeof r!=`object`||!(`__html`in r))throw Error(s(61));if((n=r.__html)!=null){if(i.children!=null)throw Error(s(60));a?.__html!==n&&(e.innerHTML=n)}}break;case`multiple`:e.multiple=r&&typeof r!=`function`&&typeof r!=`symbol`;break;case`muted`:e.muted=r&&typeof r!=`function`&&typeof r!=`symbol`;break;case`suppressContentEditableWarning`:case`suppressHydrationWarning`:case`defaultValue`:case`defaultChecked`:case`innerHTML`:case`ref`:case`autoFocus`:break;case`xlinkHref`:if(r==null||typeof r==`function`||typeof r==`boolean`||typeof r==`symbol`){e.removeAttribute(`xlink:href`);break}n=vi(r),e.setAttributeNS(`http://www.w3.org/1999/xlink`,`xlink:href`,n);break;case`contentEditable`:case`spellCheck`:case`draggable`:case`value`:case`autoReverse`:case`externalResourcesRequired`:case`focusable`:case`preserveAlpha`:r!=null&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,r):e.removeAttribute(n);break;case`inert`:case`allowFullScreen`:case`async`:case`autoPlay`:case`controls`:case`credentialless`:case`default`:case`defer`:case`disabled`:case`disablePictureInPicture`:case`disableRemotePlayback`:case`formNoValidate`:case`hidden`:case`loop`:case`noModule`:case`noValidate`:case`open`:case`playsInline`:case`readOnly`:case`required`:case`reversed`:case`scoped`:case`seamless`:case`itemScope`:r&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,``):e.removeAttribute(n);break;case`capture`:case`download`:!0===r?e.setAttribute(n,``):!1!==r&&r!=null&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,r):e.removeAttribute(n);break;case`cols`:case`rows`:case`size`:case`span`:r!=null&&typeof r!=`function`&&typeof r!=`symbol`&&!isNaN(r)&&1<=r?e.setAttribute(n,r):e.removeAttribute(n);break;case`rowSpan`:case`start`:r==null||typeof r==`function`||typeof r==`symbol`||isNaN(r)?e.removeAttribute(n):e.setAttribute(n,r);break;case`popover`:Q(`beforetoggle`,e),Q(`toggle`,e),Sr(e,`popover`,r);break;case`xlinkActuate`:wr(e,`http://www.w3.org/1999/xlink`,`xlink:actuate`,r);break;case`xlinkArcrole`:wr(e,`http://www.w3.org/1999/xlink`,`xlink:arcrole`,r);break;case`xlinkRole`:wr(e,`http://www.w3.org/1999/xlink`,`xlink:role`,r);break;case`xlinkShow`:wr(e,`http://www.w3.org/1999/xlink`,`xlink:show`,r);break;case`xlinkTitle`:wr(e,`http://www.w3.org/1999/xlink`,`xlink:title`,r);break;case`xlinkType`:wr(e,`http://www.w3.org/1999/xlink`,`xlink:type`,r);break;case`xmlBase`:wr(e,`http://www.w3.org/XML/1998/namespace`,`xml:base`,r);break;case`xmlLang`:wr(e,`http://www.w3.org/XML/1998/namespace`,`xml:lang`,r);break;case`xmlSpace`:wr(e,`http://www.w3.org/XML/1998/namespace`,`xml:space`,r);break;case`is`:Sr(e,`is`,r);break;case`innerText`:case`textContent`:return;default:if(!(2<n.length)||n[0]!==`o`&&n[0]!==`O`||n[1]!==`n`&&n[1]!==`N`)n=gi.get(n)||n,Sr(e,n,r);else return}I=!0}function S6(e,t,n,r,i,a){switch(n){case`style`:mi(e,r,a);return;case`dangerouslySetInnerHTML`:if(r!=null){if(typeof r!=`object`||!(`__html`in r))throw Error(s(61));if((n=r.__html)!=null){if(i.children!=null)throw Error(s(60));a?.__html!==n&&(e.innerHTML=n)}}break;case`children`:if(typeof r==`string`)di(e,r);else if(typeof r==`number`||typeof r==`bigint`)di(e,``+r);else return;break;case`onScroll`:r!=null&&Q(`scroll`,e);return;case`onScrollEnd`:r!=null&&Q(`scrollend`,e);return;case`onClick`:r!=null&&(e.onclick=yi);return;case`suppressContentEditableWarning`:case`suppressHydrationWarning`:case`innerHTML`:case`ref`:case`innerText`:case`textContent`:return;default:if(!mr.hasOwnProperty(n))e:{if(n[0]===`o`&&n[1]===`n`&&(i=n.endsWith(`Capture`),a=n.slice(2,i?n.length-7:void 0),t=e[Tn]||null,typeof(t=t==null?null:t[n])==`function`&&e.removeEventListener(a,t,i),typeof r==`function`)){typeof t!=`function`&&t!==null&&(n in e?e[n]=null:e.hasAttribute(n)&&e.removeAttribute(n)),e.addEventListener(a,r,i);break e}I=!0,n in e?e[n]=r:!0===r?e.setAttribute(n,``):Sr(e,n,r)}return}I=!0}function C6(e,t,n){switch(t){case`div`:case`span`:case`svg`:case`path`:case`a`:case`g`:case`p`:case`li`:break;case`img`:Q(`error`,e),Q(`load`,e);var r=!1,i=!1,a;for(a in n)if(n.hasOwnProperty(a)){var o=n[a];if(o!=null)switch(a){case`src`:r=!0;break;case`srcSet`:i=!0;break;case`children`:case`dangerouslySetInnerHTML`:throw Error(s(137,t));default:$(e,t,a,o,n,null)}}i&&$(e,t,`srcSet`,n.srcSet,n,null),r&&$(e,t,`src`,n.src,n,null);return;case`input`:Q(`invalid`,e);var c=a=o=i=null,l=null,u=null;for(r in n)if(n.hasOwnProperty(r)){var d=n[r];if(d!=null)switch(r){case`name`:i=d;break;case`type`:o=d;break;case`checked`:l=d;break;case`defaultChecked`:u=d;break;case`value`:a=d;break;case`defaultValue`:c=d;break;case`children`:case`dangerouslySetInnerHTML`:if(d!=null)throw Error(s(137,t));break;default:$(e,t,r,d,n,null)}}oi(e,a,c,l,u,o,i,!1);return;case`select`:for(i in Q(`invalid`,e),r=o=a=null,n)if(n.hasOwnProperty(i)&&(c=n[i])!=null)switch(i){case`value`:a=c;break;case`defaultValue`:o=c;break;case`multiple`:r=c;default:$(e,t,i,c,n,null)}t=a,n=o,e.multiple=!!r,t==null?n!=null&&ci(e,!!r,n,!0):ci(e,!!r,t,!1);return;case`textarea`:for(o in Q(`invalid`,e),a=i=r=null,n)if(n.hasOwnProperty(o)&&(c=n[o])!=null)switch(o){case`value`:r=c;break;case`defaultValue`:i=c;break;case`children`:a=c;break;case`dangerouslySetInnerHTML`:if(c!=null)throw Error(s(91));break;default:$(e,t,o,c,n,null)}ui(e,r,i,a);return;case`option`:for(l in n)n.hasOwnProperty(l)&&(r=n[l])!=null&&(l===`selected`?e.selected=r&&typeof r!=`function`&&typeof r!=`symbol`:$(e,t,l,r,n,null));return;case`dialog`:Q(`beforetoggle`,e),Q(`toggle`,e),Q(`cancel`,e),Q(`close`,e);break;case`iframe`:case`object`:Q(`load`,e);break;case`video`:case`audio`:for(r=0;r<o6.length;r++)Q(o6[r],e);break;case`image`:Q(`error`,e),Q(`load`,e);break;case`details`:Q(`toggle`,e);break;case`embed`:case`source`:case`link`:Q(`error`,e),Q(`load`,e);case`area`:case`base`:case`br`:case`col`:case`hr`:case`keygen`:case`meta`:case`param`:case`track`:case`wbr`:case`menuitem`:for(u in n)if(n.hasOwnProperty(u)&&(r=n[u])!=null)switch(u){case`children`:case`dangerouslySetInnerHTML`:throw Error(s(137,t));default:$(e,t,u,r,n,null)}return;default:if(hi(t)){for(d in n)n.hasOwnProperty(d)&&(r=n[d])!==void 0&&S6(e,t,d,r,n,void 0);return}}for(c in n)n.hasOwnProperty(c)&&(r=n[c])!=null&&$(e,t,c,r,n,null)}var w6={};function T6(e,t,n,r){switch(t){case`div`:case`span`:case`svg`:case`path`:case`a`:case`g`:case`p`:case`li`:break;case`input`:var i=null,a=null,o=null,c=null,l=null,u=null,d=null;for(m in n){var f=n[m];if(n.hasOwnProperty(m)&&f!=null)switch(m){case`checked`:case`value`:break;case`defaultValue`:l=f;default:r.hasOwnProperty(m)||$(e,t,m,null,r,f)}}for(var p in r){var m=r[p];if(f=n[p],r.hasOwnProperty(p)&&(m!=null||f!=null))switch(p){case`type`:m!==f&&(I=!0),a=m;break;case`name`:m!==f&&(I=!0),i=m;break;case`checked`:m!==f&&(I=!0),u=m;break;case`defaultChecked`:m!==f&&(I=!0),d=m;break;case`value`:m!==f&&(I=!0),o=m;break;case`defaultValue`:m!==f&&(I=!0),c=m;break;case`children`:case`dangerouslySetInnerHTML`:if(m!=null)throw Error(s(137,t));break;default:m!==f&&$(e,t,p,m,r,f)}}ai(e,o,c,l,u,d,a,i);return;case`select`:for(a in m=o=c=p=null,n)if(l=n[a],n.hasOwnProperty(a)&&l!=null)switch(a){case`value`:break;case`multiple`:m=l;default:r.hasOwnProperty(a)||$(e,t,a,null,r,l)}for(i in r)if(a=r[i],l=n[i],r.hasOwnProperty(i)&&(a!=null||l!=null))switch(i){case`value`:a!==l&&(I=!0),p=a;break;case`defaultValue`:a!==l&&(I=!0),c=a;break;case`multiple`:a!==l&&(I=!0),o=a;default:a!==l&&$(e,t,i,a,r,l)}t=c,n=o,r=m,p==null?!!r!=!!n&&(t==null?ci(e,!!n,n?[]:``,!1):ci(e,!!n,t,!0)):ci(e,!!n,p,!1);return;case`textarea`:for(c in m=p=null,n)if(i=n[c],n.hasOwnProperty(c)&&i!=null&&!r.hasOwnProperty(c))switch(c){case`value`:case`children`:break;default:$(e,t,c,null,r,i)}for(o in r)if(i=r[o],a=n[o],r.hasOwnProperty(o)&&(i!=null||a!=null))switch(o){case`value`:i!==a&&(I=!0),p=i;break;case`defaultValue`:i!==a&&(I=!0),m=i;break;case`children`:break;case`dangerouslySetInnerHTML`:if(i!=null)throw Error(s(91));break;default:i!==a&&$(e,t,o,i,r,a)}li(e,p,m);return;case`option`:for(var h in n)p=n[h],n.hasOwnProperty(h)&&p!=null&&!r.hasOwnProperty(h)&&(h===`selected`?e.selected=!1:$(e,t,h,null,r,p));for(l in r)p=r[l],m=n[l],r.hasOwnProperty(l)&&p!==m&&(p!=null||m!=null)&&(l===`selected`?(p!==m&&(I=!0),e.selected=p&&typeof p!=`function`&&typeof p!=`symbol`):$(e,t,l,p,r,m));return;case`img`:case`link`:case`area`:case`base`:case`br`:case`col`:case`embed`:case`hr`:case`keygen`:case`meta`:case`param`:case`source`:case`track`:case`wbr`:case`menuitem`:for(var g in n)p=n[g],n.hasOwnProperty(g)&&p!=null&&!r.hasOwnProperty(g)&&$(e,t,g,null,r,p);for(u in r)if(p=r[u],m=n[u],r.hasOwnProperty(u)&&p!==m&&(p!=null||m!=null))switch(u){case`children`:case`dangerouslySetInnerHTML`:if(p!=null)throw Error(s(137,t));break;default:$(e,t,u,p,r,m)}return;default:if(hi(t)){for(var _ in n)p=n[_],n.hasOwnProperty(_)&&p!==void 0&&!r.hasOwnProperty(_)&&S6(e,t,_,void 0,r,p);for(d in r)p=r[d],m=n[d],!r.hasOwnProperty(d)||p===m||p===void 0&&m===void 0||S6(e,t,d,p,r,m);return}}for(var v in n)p=n[v],n.hasOwnProperty(v)&&p!=null&&!r.hasOwnProperty(v)&&$(e,t,v,null,r,p);for(f in r)p=r[f],m=n[f],!r.hasOwnProperty(f)||p===m||p==null&&m==null||$(e,t,f,p,r,m)}function E6(e){switch(e){case`css`:case`script`:case`font`:case`img`:case`image`:case`input`:case`link`:return!0;default:return!1}}function eb(){if(typeof performance.getEntriesByType==`function`){for(var e=0,t=0,n=performance.getEntriesByType(`resource`),r=0;r<n.length;r++){var i=n[r],a=i.transferSize,o=i.initiatorType,s=i.duration;if(a&&s&&E6(o)){for(o=0,s=i.responseEnd,r+=1;r<n.length;r++){var c=n[r],l=c.startTime;if(l>s)break;var u=c.transferSize,d=c.initiatorType;u&&E6(d)&&(c=c.responseEnd,o+=u*(c<s?1:(s-l)/(c-l)))}if(--r,t+=8*(a+o)/(i.duration/1e3),e++,10<e)break}}if(0<e)return t/e/1e6}return navigator.connection&&typeof(e=navigator.connection.downlink)==`number`?e:5}var tb=null,nb=null;function rb(e){return e.nodeType===9?e:e.ownerDocument}function ib(e){switch(e){case`http://www.w3.org/2000/svg`:return 1;case`http://www.w3.org/1998/Math/MathML`:return 2;default:return 0}}function ab(e,t){if(e===0)switch(t){case`svg`:return 1;case`math`:return 2;default:return 0}return e===1&&t===`foreignObject`?0:e}function ob(e,t,n,r){return n=rb(n).createElement(e),n[wn]=r,n[Tn]=t,C6(n,e,t),dr(n),n}function sb(e,t){return e===`textarea`||e===`noscript`||typeof t.children==`string`||typeof t.children==`number`||typeof t.children==`bigint`||typeof t.dangerouslySetInnerHTML==`object`&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var cb=null,lb=typeof setTimeout==`function`?setTimeout:void 0,ub=typeof clearTimeout==`function`?clearTimeout:void 0,db=typeof Promise==`function`?Promise:void 0,fb=typeof requestAnimationFrame==`function`?requestAnimationFrame:lb,pb=typeof queueMicrotask==`function`?queueMicrotask:db===void 0?lb:function(e){return db.resolve(null).then(e).catch(mb)};function mb(e){setTimeout(function(){throw e})}function hb(e){return e===`head`}function gb(e,t){var n=t,r=0;do{var i=n.nextSibling;if(e.removeChild(n),i&&i.nodeType===8){if((n=i.data)===`/$`||n===`/&`){if(r===0){e.removeChild(i),w7(t);return}r--}else if(n===`$`||n===`$?`||n===`$~`||n===`$!`||n===`&`)r++;else if(n===`html`)lx(e.ownerDocument.documentElement);else if(n===`head`){n=e.ownerDocument.head,lx(n);for(var a=n.firstChild;a;){var o=a.nextSibling,s=a.nodeName;a[ir]||s===`SCRIPT`||s===`STYLE`||s===`LINK`&&a.rel.toLowerCase()===`stylesheet`||n.removeChild(a),a=o}}else n===`body`&&lx(e.ownerDocument.body)}n=i}while(n);w7(t)}function _b(e,t){var n=e;e=0;do{var r=n.nextSibling;if(n.nodeType===1?t?(n._stashedDisplay=n.style.display,n.style.display=`none`):(n.style.display=n._stashedDisplay||``,n.getAttribute(`style`)===``&&n.removeAttribute(`style`)):n.nodeType===3&&(t?(n._stashedText=n.nodeValue,n.nodeValue=``):n.nodeValue=n._stashedText||``),r&&r.nodeType===8){if((n=r.data)===`/$`){if(e===0)break;e--}else n!==`$`&&n!==`$?`&&n!==`$~`&&n!==`$!`||e++}n=r}while(n)}function vb(e,t,n){if(t=CSS.escape(t)===t?t:`r-`+btoa(t).replace(/=/g,``),e.style.viewTransitionName=t,n!=null&&(e.style.viewTransitionClass=n),(n=getComputedStyle(e)).display===`inline`){if((t=e.getClientRects()).length===1)var r=1;else for(var i=r=0;i<t.length;i++){var a=t[i];0<a.width&&0<a.height&&r++}r===1&&(e=e.style,e.display=t.length===1?`inline-block`:`block`,e.marginTop=`-`+n.paddingTop,e.marginBottom=`-`+n.paddingBottom)}}function yb(e,t){e=e.style,t=t.style;var n=t==null?null:t.hasOwnProperty(`viewTransitionName`)?t.viewTransitionName:t.hasOwnProperty(`view-transition-name`)?t[`view-transition-name`]:null;e.viewTransitionName=n==null||typeof n==`boolean`?``:(``+n).trim(),n=t==null?null:t.hasOwnProperty(`viewTransitionClass`)?t.viewTransitionClass:t.hasOwnProperty(`view-transition-class`)?t[`view-transition-class`]:null,e.viewTransitionClass=n==null||typeof n==`boolean`?``:(``+n).trim(),e.display===`inline-block`&&(t==null?e.display=e.margin=``:(n=t.display,e.display=n==null||typeof n==`boolean`?``:n,(n=t.margin)==null?(n=t.hasOwnProperty(`marginTop`)?t.marginTop:t[`margin-top`],e.marginTop=n==null||typeof n==`boolean`?``:n,t=t.hasOwnProperty(`marginBottom`)?t.marginBottom:t[`margin-bottom`],e.marginBottom=t==null||typeof t==`boolean`?``:t):e.margin=n))}function bb(e,t,n){return n=n.ownerDocument.defaultView,{rect:e,abs:t.position===`absolute`||t.position===`fixed`,clip:t.clipPath!==`none`||t.overflow!==`visible`||t.filter!==`none`||t.mask!==`none`||t.mask!==`none`||t.borderRadius!==`0px`,view:0<=e.bottom&&0<=e.right&&e.top<=n.innerHeight&&e.left<=n.innerWidth}}function xb(e){return bb(e.getBoundingClientRect(),getComputedStyle(e),e)}function Sb(e){var t=e.getBoundingClientRect();t=new DOMRect(t.x+2e4,t.y+2e4,t.width,t.height);var n=getComputedStyle(e);return bb(t,n,e)}function Cb(e){return e.documentElement.clientHeight}function wb(e){this.addEventListener(`load`,e),this.addEventListener(`error`,e)}function Tb(e,t,n,r,i,a,o,s,c){var l=t.nodeType===9?t:t.ownerDocument;try{var u=l.startViewTransition({update:function(){var t=l.defaultView,n=t.navigation&&t.navigation.transition,o=l.fonts.status;r();var s=[];if(o===`loaded`&&(Cb(l),l.fonts.status===`loading`&&s.push(l.fonts.ready)),o=s.length,e!==null)for(var c=e.suspenseyImages,u=0,d=0;d<c.length;d++){var f=c[d];if(!f.complete){var p=f.getBoundingClientRect();if(0<p.bottom&&0<p.right&&p.top<t.innerHeight&&p.left<t.innerWidth){if((u+=o5(f))>l5){s.length=o;break}f=new Promise(wb.bind(f)),s.push(f)}}}if(0<s.length)return t=Promise.race([Promise.all(s),new Promise(function(e){return setTimeout(e,500)})]).then(i,i),(n?Promise.allSettled([n.finished,t]):t).then(a,a);if(i(),n)return n.finished.then(a,a);a()},types:n});l.__reactViewTransition=u;var d=[];return u.ready.then(function(){for(var e=l.documentElement.getAnimations({subtree:!0}),t=0;t<e.length;t++){var n=e[t],r=n.effect,i=r.pseudoElement;if(i!=null&&i.startsWith(`::view-transition`)){d.push(n),n=r.getKeyframes();for(var a=i=void 0,s=!0,c=0;c<n.length;c++){var u=n[c],f=u.width;if(i===void 0)i=f;else if(i!==f){s=!1;break}if(f=u.height,a===void 0)a=f;else if(a!==f){s=!1;break}delete u.width,delete u.height,u.transform===`none`&&delete u.transform}s&&i!==void 0&&a!==void 0&&(r.setKeyframes(n),(s=getComputedStyle(r.target,r.pseudoElement)).width!==i||s.height!==a)&&(s=n[0],s.width=i,s.height=a,s=n[n.length-1],s.width=i,s.height=a,r.setKeyframes(n))}}o()},function(e){l.__reactViewTransition===u&&(l.__reactViewTransition=null);try{if(typeof e==`object`&&e)switch(e.name){case`InvalidStateError`:(e.message===`View transition was skipped because document visibility state is hidden.`||e.message===`Skipping view transition because document visibility state has become hidden.`||e.message===`Skipping view transition because viewport size changed.`||e.message===`Transition was aborted because of invalid state`)&&(e=null)}e!==null&&c(e)}finally{r(),i(),o()}}),u.finished.finally(function(){for(var e=0;e<d.length;e++)d[e].cancel();l.__reactViewTransition===u&&(l.__reactViewTransition=null),s()}),u}catch{return r(),i(),o(),null}}function Eb(e,t){this._scope=document.documentElement,this._selector=`::view-transition-`+e+`(`+t+`)`}Eb.prototype.animate=function(e,t){return t=typeof t==`number`?{duration:t}:E({},t),t.pseudoElement=this._selector,this._scope.animate(e,t)},Eb.prototype.getAnimations=function(){for(var e=this._scope,t=this._selector,n=e.getAnimations({subtree:!0}),r=[],i=0;i<n.length;i++){var a=n[i].effect;a!==null&&a.target===e&&a.pseudoElement===t&&r.push(n[i])}return r},Eb.prototype.getComputedStyle=function(){return getComputedStyle(this._scope,this._selector)};function e8(e){return{name:e,group:new Eb(`group`,e),imagePair:new Eb(`image-pair`,e),old:new Eb(`old`,e),new:new Eb(`new`,e)}}function t8(e){this._fragmentFiber=e,this._observers=this._eventListeners=null}t8.prototype.addEventListener=function(e,t,n){var r=null,i=null;if(!(n!=null&&typeof n!=`boolean`&&(r=n.signal||null)!==null&&r.aborted)){this._eventListeners===null&&(this._eventListeners=[]);var a=this._eventListeners;if(o8(a,e,t,n)===-1){var o=this,s=t;n!=null&&typeof n!=`boolean`&&!0===n.once&&(s=function(r){o.removeEventListener(e,t,n),typeof t==`function`?t.call(this,r):t.handleEvent(r)}),r!==null&&(i=o.removeEventListener.bind(o,e,t,n),r.addEventListener(`abort`,i,{once:!0}),i=r.removeEventListener.bind(r,`abort`,i)),r=i8(n),a.push({type:e,listener:t,optionsOrUseCapture:n,attachedListener:s,cleanup:i}),m(this._fragmentFiber.child,!1,n8,e,s,r)}this._eventListeners=a}};function n8(e,t,n,r){return y(e).addEventListener(t,n,r),!1}t8.prototype.removeEventListener=function(e,t,n){var r=this._eventListeners;if(r!==null&&(t=o8(r,e,t,n))!==-1){var i=r[t];n=i.attachedListener;var a=i.cleanup;i=i8(i.optionsOrUseCapture),m(this._fragmentFiber.child,!1,r8,e,n,i),r.splice(t,1),a!==null&&a()}};function r8(e,t,n,r){return y(e).removeEventListener(t,n,r),!1}function i8(e){return e!=null&&typeof e!=`boolean`&&(!0===e.once||e.signal instanceof AbortSignal)?{capture:e.capture,passive:e.passive}:e}function a8(e){return e==null?`c=0`:typeof e==`boolean`?`c=`+(e?`1`:`0`):`c=`+(e.capture?`1`:`0`)}function o8(e,t,n,r){if(e.length===0)return-1;r=a8(r);for(var i=0;i<e.length;i++){var a=e[i];if(a.type===t&&a.listener===n&&a8(a.optionsOrUseCapture)===r)return i}return-1}t8.prototype.dispatchEvent=function(e){var t=h(this._fragmentFiber);if(t===null)return!0;t=y(t);var n=this._eventListeners;if(n!==null&&0<n.length||!e.bubbles){var r=t.nodeType===9?t.createComment(``):document.createTextNode(``);if(n)for(var i=0;i<n.length;i++){var a=n[i];r.addEventListener(a.type,a.attachedListener,i8(a.optionsOrUseCapture))}if(t.appendChild(r),e=r.dispatchEvent(e),n)for(i=0;i<n.length;i++)a=n[i],r.removeEventListener(a.type,a.attachedListener,i8(a.optionsOrUseCapture));return t.removeChild(r),e}return t.dispatchEvent(e)},t8.prototype.focus=function(e){m(this._fragmentFiber.child,!0,s8,e,void 0,void 0)};function s8(e,t){return e.tag!==6&&(e=y(e),ox(e,t))}t8.prototype.focusLast=function(e){var t=[];m(this._fragmentFiber.child,!0,c8,t,void 0,void 0);for(var n=t.length-1;0<=n&&!s8(t[n],e);n--);};function c8(e,t){return t.push(e),!1}t8.prototype.blur=function(){var e=h(this._fragmentFiber);e!==null&&(e=y(e),(e=rb(e).activeElement)!==null&&m(this._fragmentFiber.child,!1,l8,e,void 0,void 0))};function l8(e,t){return e.tag===6?!1:(e=y(e))===t||e.contains(t)?(t.blur(),!0):!1}t8.prototype.observeUsing=function(e){this._observers===null&&(this._observers=new Set),this._observers.add(e),m(this._fragmentFiber.child,!1,u8,e,void 0,void 0)};function u8(e,t){return e.tag===6||(e=y(e),t.observe(e)),!1}t8.prototype.unobserveUsing=function(e){var t=this._observers;if(t!==null&&t.has(e)){t.delete(e),m(this._fragmentFiber.child,!1,d8,e,void 0,void 0);for(var n=t=0;n<f8.length;n++){var r=f8[n];r.fragmentInstance===this&&r.observer===e?e.unobserve(r.instance):f8[t++]=r}f8.length=t}};function d8(e,t){return e.tag===6||(e=y(e),t.unobserve(e)),!1}var f8=[],p8=!1;function m8(e,t,n){f8.push({fragmentInstance:e,observer:t,instance:n}),p8||(p8=!0,function(e){fb(function(){fb(function(t){return e(t)})})}(function(){p8=!1;var e=f8;f8=[];for(var t=0;t<e.length;t++){var n=e[t];n.observer.unobserve(n.instance)}}))}t8.prototype.getClientRects=function(){var e=[];return m(this._fragmentFiber.child,!1,h8,e,void 0,void 0),e};function h8(e,t){if(e.tag===6){e=e.stateNode;var n=e.ownerDocument.createRange();n.selectNodeContents(e),t.push.apply(t,n.getClientRects())}else e=y(e),t.push.apply(t,e.getClientRects());return!1}t8.prototype.getRootNode=function(e){var t=h(this._fragmentFiber);return t===null?this:y(t).getRootNode(e)},t8.prototype.compareDocumentPosition=function(e){var t=h(this._fragmentFiber);if(t===null)return Node.DOCUMENT_POSITION_DISCONNECTED;var n=[];m(this._fragmentFiber.child,!1,c8,n,void 0,void 0);var r=y(t);if(n.length===0){if(n=r,g(this._fragmentFiber)){e:{for(t=this._fragmentFiber.return;t!==null;){if(t.tag===4){t=t.stateNode.containerInfo;break e}if(t.tag===3||t.tag===5||t.tag===27)break;t=t.return}t=null}t!=null&&(n=t)}t=this._fragmentFiber;var i=r=n.compareDocumentPosition(e);return n===e?i=Node.DOCUMENT_POSITION_CONTAINS:r&Node.DOCUMENT_POSITION_CONTAINED_BY&&((n=_(t)[1])===null?i=Node.DOCUMENT_POSITION_PRECEDING:(e=y(n).compareDocumentPosition(e),i=e===0||e&Node.DOCUMENT_POSITION_FOLLOWING?Node.DOCUMENT_POSITION_FOLLOWING:Node.DOCUMENT_POSITION_PRECEDING)),i|=Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC}t=y(n[0]),i=y(n[n.length-1]);var a=g(this._fragmentFiber)?t.parentElement:r;if(a==null)return Node.DOCUMENT_POSITION_DISCONNECTED;r=a.compareDocumentPosition(t)&Node.DOCUMENT_POSITION_CONTAINED_BY,a=a.compareDocumentPosition(i)&Node.DOCUMENT_POSITION_CONTAINED_BY;var o=t.compareDocumentPosition(e),s=i.compareDocumentPosition(e),c=o&Node.DOCUMENT_POSITION_CONTAINED_BY||s&Node.DOCUMENT_POSITION_CONTAINED_BY;return s=r&&a&&o&Node.DOCUMENT_POSITION_FOLLOWING&&s&Node.DOCUMENT_POSITION_PRECEDING,(t=r&&t===e||a&&i===e||c||s?Node.DOCUMENT_POSITION_CONTAINED_BY:!r&&t===e||!a&&i===e?Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC:o)&Node.DOCUMENT_POSITION_DISCONNECTED||t&Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC||g8(t,this._fragmentFiber,n[0],n[n.length-1],e)?t:Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC};function g8(e,t,n,r,i){var a=sr(i);if(e&Node.DOCUMENT_POSITION_CONTAINED_BY){if(n=!!a)e:{for(;a!==null;){if(a.tag===7&&(a===t||a.alternate===t)){n=!0;break e}a=a.return}n=!1}return n}if(e&Node.DOCUMENT_POSITION_CONTAINS){if(a===null)return a=i.ownerDocument,i===a||i===a.documentElement||i===a.body;e:{for(a=t,t=h(t);a!==null;){if(!(a.tag!==5&&a.tag!==3&&a.tag!==27||a!==t&&a.alternate!==t)){a=!0;break e}a=a.return}a=!1}return a}return e&Node.DOCUMENT_POSITION_PRECEDING?((t=!!a)&&!(t=a===n)&&((t=T(n,a,w))===null?t=!1:(m(t,!0,S,a,n),a=b,b=null,t=a!==null)),t):e&Node.DOCUMENT_POSITION_FOLLOWING?((t=!!a)&&!(t=a===r)&&((t=T(r,a,w))===null?t=!1:(m(t,!0,C,a,r),a=b,x=b=null,t=a!==null)),t):!1}function _8(e,t){var n=e.ownerDocument.createRange();n.selectNodeContents(e),e=n.getBoundingClientRect(),window.scrollTo(window.scrollX+e.left,t?window.scrollY+e.top:window.scrollY+e.bottom-window.innerHeight)}t8.prototype.scrollIntoView=function(e){if(typeof e==`object`)throw Error(s(566));var t=[];m(this._fragmentFiber.child,!1,c8,t,void 0,void 0);var n=!1!==e;if(t.length===0){var r=_(this._fragmentFiber);if((r=n?r[1]||r[0]||h(this._fragmentFiber):r[0]||r[1])===null)return;if(r.tag===6){e=y(r),_8(e,n);return}if((r=y(r)).nodeType!==9){if(r.nodeType===11){(n=`host`in r?r.host:null)!==null&&n.scrollIntoView(e);return}r.scrollIntoView(e)}}for(r=n?t.length-1:0;r!==(n?-1:t.length);){var i=t[r];i.tag===6?(i=y(i),_8(i,n)):y(i).scrollIntoView(e),r+=n?-1:1}};function v8(e,t){return e=y(e),y8(e,t),!1}function y8(e,t){e.reactFragments??=new Set,e.reactFragments.add(t)}function b8(e,t){var n=t._eventListeners;if(n!==null)for(var r=0;r<n.length;r++){var i=n[r];e.addEventListener(i.type,i.attachedListener,i8(i.optionsOrUseCapture))}e.nodeType!==3&&((n=t._observers)!==null&&n.forEach(function(n){for(var r=0,i=0;i<f8.length;i++){var a=f8[i];(a.fragmentInstance!==t||a.observer!==n||a.instance!==e)&&(f8[r++]=a)}f8.length=r,n.observe(e)}),y8(e,t))}function x8(e,t){var n=t._eventListeners;if(n!==null)for(var r=0;r<n.length;r++){var i=n[r];e.removeEventListener(i.type,i.attachedListener,i8(i.optionsOrUseCapture))}e.nodeType!==3&&((n=t._observers)!==null&&n.forEach(function(n){typeof n.rootMargin==`string`?m8(t,n,e):n.unobserve(e)}),e.reactFragments!=null&&e.reactFragments.delete(t))}function S8(e){var t=e.firstChild;for(t&&t.nodeType===10&&(t=t.nextSibling);t;){var n=t;switch(t=t.nextSibling,n.nodeName){case`HTML`:case`HEAD`:case`BODY`:S8(n),or(n);continue;case`SCRIPT`:case`STYLE`:continue;case`LINK`:if(n.rel.toLowerCase()===`stylesheet`)continue}e.removeChild(n)}}function C8(e,t,n,r){for(;e.nodeType===1;){var i=n;if(e.nodeName.toLowerCase()!==t.toLowerCase()){if(!r&&(e.nodeName!==`INPUT`||e.type!==`hidden`))break}else if(!r){if(t===`input`&&e.type===`hidden`){var a=i.name==null?null:``+i.name;if(i.type===`hidden`&&e.getAttribute(`name`)===a)return e}else return e}else if(!e[ir])switch(t){case`meta`:if(!e.hasAttribute(`itemprop`))break;return e;case`link`:if((a=e.getAttribute(`rel`))===`stylesheet`&&e.hasAttribute(`data-precedence`)||a!==i.rel||e.getAttribute(`href`)!==(i.href==null||i.href===``?null:i.href)||e.getAttribute(`crossorigin`)!==(i.crossOrigin==null?null:i.crossOrigin)||e.getAttribute(`title`)!==(i.title==null?null:i.title))break;return e;case`style`:if(e.hasAttribute(`data-precedence`))break;return e;case`script`:if(((a=e.getAttribute(`src`))!==(i.src==null?null:i.src)||e.getAttribute(`type`)!==(i.type==null?null:i.type)||e.getAttribute(`crossorigin`)!==(i.crossOrigin==null?null:i.crossOrigin))&&a&&e.hasAttribute(`async`)&&!e.hasAttribute(`itemprop`))break;return e;default:return e}if((e=nx(e.nextSibling))===null)break}return null}function w8(e,t,n){if(t===``)return null;for(;e.nodeType!==3;)if((e.nodeType!==1||e.nodeName!==`INPUT`||e.type!==`hidden`)&&!n||(e=nx(e.nextSibling))===null)return null;return e}function T8(e,t){for(;e.nodeType!==8;)if((e.nodeType!==1||e.nodeName!==`INPUT`||e.type!==`hidden`)&&!t||(e=nx(e.nextSibling))===null)return null;return e}function E8(e){return e.data===`$?`||e.data===`$~`}function ex(e){return e.data===`$!`||e.data===`$?`&&e.ownerDocument.readyState!==`loading`}function tx(e,t){var n=e.ownerDocument;if(e.data===`$~`)e._reactRetry=t;else if(e.data!==`$?`||n.readyState!==`loading`)t();else{var r=function(){t(),n.removeEventListener(`DOMContentLoaded`,r)};n.addEventListener(`DOMContentLoaded`,r),e._reactRetry=r}}function nx(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if((t=e.data)===`$`||t===`$!`||t===`$?`||t===`$~`||t===`&`||t===`F!`||t===`F`)break;if(t===`/$`||t===`/&`)return null}}return e}var rx=null;function ix(e){e=e.nextSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n===`/$`||n===`/&`){if(t===0)return nx(e.nextSibling);t--}else n!==`$`&&n!==`$!`&&n!==`$?`&&n!==`$~`&&n!==`&`||t++}e=e.nextSibling}return null}function ax(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n===`$`||n===`$!`||n===`$?`||n===`$~`||n===`&`){if(t===0)return e;t--}else n!==`/$`&&n!==`/&`||t++}e=e.previousSibling}return null}function ox(e,t){function n(){r=!0}if(e.ownerDocument.activeElement===e)return!0;var r=!1;try{e.ownerDocument.addEventListener(`focus`,n,!0),(e.focus||HTMLElement.prototype.focus).call(e,t)}finally{e.ownerDocument.removeEventListener(`focus`,n,!0)}return r}function sx(e,t,n){switch(t=rb(n),e){case`html`:if(!(e=t.documentElement))throw Error(s(452));return e;case`head`:if(!(e=t.head))throw Error(s(453));return e;case`body`:if(!(e=t.body))throw Error(s(454));return e;default:throw Error(s(451))}}function cx(e,t,n){for(var r in n){var i=n[r];n.hasOwnProperty(r)&&i!=null&&$(e,t,r,null,w6,i)}n.dangerouslySetInnerHTML!=null&&(e.textContent=``),e.onclick===yi&&(e.onclick=null),or(e)}function lx(e){for(var t=e.attributes;t.length;)e.removeAttributeNode(t[0]);or(e)}var ux=new Map,dx=new Set;function fx(e){if(typeof e.getRootNode==`function`){var t=e.getRootNode();if(t.nodeType===9||t.nodeType===11)return t}return e.nodeType===9?e:e.ownerDocument}var px=N.d;N.d={f:function(){var e=px.f(),t=l4();return e||t},r:function(e){var t=cr(e);t!==null&&t.tag===5&&t.type===`form`?Eh(t):px.r(e)},D:function(e){px.D(e),hx(`dns-prefetch`,e,null)},C:function(e,t){px.C(e,t),hx(`preconnect`,e,t)},L:function(e,t,n){px.L(e,t,n);var r=mx;if(r&&e&&t){var i=`link[rel="preload"][as="`+ii(t)+`"]`;t===`image`&&n&&n.imageSrcSet?(i+=`[imagesrcset="`+ii(n.imageSrcSet)+`"]`,typeof n.imageSizes==`string`&&(i+=`[imagesizes="`+ii(n.imageSizes)+`"]`)):i+=`[href="`+ii(e)+`"]`;var a=i;switch(t){case`style`:a=_x(e);break;case`script`:a=xx(e)}if(!(ux.has(a)||(e=E({rel:`preload`,href:t===`image`&&n&&n.imageSrcSet?void 0:e,as:t},n),ux.set(a,e),r.querySelector(i)!==null||t===`style`&&r.querySelector(vx(a))||t===`script`&&r.querySelector(Sx(a))))){var o=r.createElement(`link`);C6(o,`link`,e),t===`style`&&(o[ar]=!0,o.onload=o.onerror=function(){fr(o)}),dr(o),r.head.appendChild(o)}}},m:function(e,t){px.m(e,t);var n=mx;if(n&&e){var r=t&&typeof t.as==`string`?t.as:`script`,i=`link[rel="modulepreload"][as="`+ii(r)+`"][href="`+ii(e)+`"]`,a=i;switch(r){case`audioworklet`:case`paintworklet`:case`serviceworker`:case`sharedworker`:case`worker`:case`script`:a=xx(e)}if(!ux.has(a)&&(e=E({rel:`modulepreload`,href:e},t),ux.set(a,e),n.querySelector(i)===null)){switch(r){case`audioworklet`:case`paintworklet`:case`serviceworker`:case`sharedworker`:case`worker`:case`script`:if(n.querySelector(Sx(a)))return}r=n.createElement(`link`),C6(r,`link`,e),dr(r),n.head.appendChild(r)}}},X:function(e,t){px.X(e,t);var n=mx;if(n&&e){var r=ur(n).hoistableScripts,i=xx(e),a=r.get(i);a||((a=n.querySelector(Sx(i)))||(e=E({src:e,async:!0},t),(t=ux.get(i))&&Ex(e,t),a=n.createElement(`script`),dr(a),C6(a,`link`,e),n.head.appendChild(a)),a={type:`script`,instance:a,count:1,state:null},r.set(i,a))}},S:function(e,t,n){px.S(e,t,n);var r=mx;if(r&&e){var i=ur(r).hoistableStyles,a=_x(e);t||=`default`;var o=i.get(a);if(!o){var s={loading:0,preload:null};if(o=r.querySelector(vx(a)))s.loading=5;else{e=E({rel:`stylesheet`,href:e,"data-precedence":t},n),(n=ux.get(a))&&Tx(e,n);var c=o=r.createElement(`link`);dr(c),C6(c,`link`,e),c._p=new Promise(function(e,t){c.onload=e,c.onerror=t}),c.addEventListener(`load`,function(){s.loading|=1}),c.addEventListener(`error`,function(){s.loading|=2}),s.loading|=4,wx(o,t,r)}o={type:`stylesheet`,instance:o,count:1,state:s},i.set(a,o)}}},M:function(e,t){px.M(e,t);var n=mx;if(n&&e){var r=ur(n).hoistableScripts,i=xx(e),a=r.get(i);a||((a=n.querySelector(Sx(i)))||(e=E({src:e,async:!0,type:`module`},t),(t=ux.get(i))&&Ex(e,t),a=n.createElement(`script`),dr(a),C6(a,`link`,e),n.head.appendChild(a)),a={type:`script`,instance:a,count:1,state:null},r.set(i,a))}}};var mx=typeof document>`u`?null:document;function hx(e,t,n){var r=mx;if(r&&typeof t==`string`&&t){var i=ii(t);i=`link[rel="`+e+`"][href="`+i+`"]`,typeof n==`string`&&(i+=`[crossorigin="`+n+`"]`),dx.has(i)||(dx.add(i),e={rel:e,crossOrigin:n,href:t},r.querySelector(i)===null&&(t=r.createElement(`link`),C6(t,`link`,e),dr(t),r.head.appendChild(t)))}}function gx(e,t,n,r){var i=(i=Te.current)?fx(i):null;if(!i)throw Error(s(446));switch(e){case`meta`:case`title`:return null;case`style`:return typeof n.precedence==`string`&&typeof n.href==`string`?(n=_x(n.href),t=ur(i).hoistableStyles,(r=t.get(n))||(r={type:`style`,instance:null,count:0,state:null},t.set(n,r)),r):{type:`void`,instance:null,count:0,state:null};case`link`:if(n.rel===`stylesheet`&&typeof n.href==`string`&&typeof n.precedence==`string`){e=_x(n.href);var a=ur(i).hoistableStyles,o=a.get(e);if(o||(i=i.ownerDocument||i,o={type:`stylesheet`,instance:null,count:0,state:{loading:0,preload:null}},a.set(e,o),(a=i.querySelector(vx(e)))?a._p||(o.instance=a,o.state.loading=5):((a=ux.get(e))||(a={rel:`preload`,as:`style`,href:n.href,crossOrigin:n.crossOrigin,integrity:n.integrity,media:n.media,hrefLang:n.hrefLang,referrerPolicy:n.referrerPolicy},ux.set(e,a)),bx(i,e,a,o.state))),t&&r===null)throw Error(s(528,``));return o}if(t&&r!==null)throw Error(s(529,``));return null;case`script`:return t=n.async,typeof(n=n.src)==`string`&&t&&typeof t!=`function`&&typeof t!=`symbol`?(n=xx(n),t=ur(i).hoistableScripts,(r=t.get(n))||(r={type:`script`,instance:null,count:0,state:null},t.set(n,r)),r):{type:`void`,instance:null,count:0,state:null};default:throw Error(s(444,e))}}function _x(e){return`href="`+ii(e)+`"`}function vx(e){return`link[rel="stylesheet"][`+e+`]`}function yx(e){return E({},e,{"data-precedence":e.precedence,precedence:null})}function bx(e,t,n,r){if(t=e.querySelector(`link[rel="preload"][as="style"][`+t+`]`)){if(!0!==t[ar]){r.loading=1;return}}else t=e.createElement(`link`),t[ar]=!0,t.onload=t.onerror=fr.bind(null,t),C6(t,`link`,n),dr(t),e.head.appendChild(t);r.preload=t,t.addEventListener(`load`,function(){return r.loading|=1}),t.addEventListener(`error`,function(){return r.loading|=2})}function xx(e){return`[src="`+ii(e)+`"]`}function Sx(e){return`script[async]`+e}function Cx(e,t,n){if(t.count++,t.instance===null)switch(t.type){case`style`:var r=e.querySelector(`style[data-href~="`+ii(n.href)+`"]`);if(r)return t.instance=r,dr(r),r;var i=E({},n,{"data-href":n.href,"data-precedence":n.precedence,href:null,precedence:null});return r=(e.ownerDocument||e).createElement(`style`),dr(r),C6(r,`style`,i),wx(r,n.precedence,e),t.instance=r;case`stylesheet`:i=_x(n.href);var a=e.querySelector(vx(i));if(a)return t.state.loading|=4,t.instance=a,dr(a),a;r=yx(n),(i=ux.get(i))&&Tx(r,i),a=(e.ownerDocument||e).createElement(`link`),dr(a);var o=a;return o._p=new Promise(function(e,t){o.onload=e,o.onerror=t}),C6(a,`link`,r),t.state.loading|=4,wx(a,n.precedence,e),t.instance=a;case`script`:return a=xx(n.src),(i=e.querySelector(Sx(a)))?(t.instance=i,dr(i),i):(r=n,(i=ux.get(a))&&(r=E({},n),Ex(r,i)),e=e.ownerDocument||e,i=e.createElement(`script`),dr(i),C6(i,`link`,r),e.head.appendChild(i),t.instance=i);case`void`:return null;default:throw Error(s(443,t.type))}else t.type===`stylesheet`&&!(t.state.loading&4)&&(r=t.instance,t.state.loading|=4,wx(r,n.precedence,e));return t.instance}function wx(e,t,n){for(var r=n.querySelectorAll(`link[rel="stylesheet"][data-precedence],style[data-precedence]`),i=r.length?r[r.length-1]:null,a=i,o=0;o<r.length;o++){var s=r[o];if(s.dataset.precedence===t)a=s;else if(a!==i)break}a?a.parentNode.insertBefore(e,a.nextSibling):(t=n.nodeType===9?n.head:n).insertBefore(e,t.firstChild)}function Tx(e,t){e.crossOrigin??=t.crossOrigin,e.referrerPolicy??=t.referrerPolicy,e.title??=t.title}function Ex(e,t){e.crossOrigin??=t.crossOrigin,e.referrerPolicy??=t.referrerPolicy,e.integrity??=t.integrity}var e5=null;function t5(e,t,n){if(e5===null){var r=new Map,i=e5=new Map;i.set(n,r)}else i=e5,(r=i.get(n))||(r=new Map,i.set(n,r));if(r.has(e))return r;for(r.set(e,null),n=n.getElementsByTagName(e),i=0;i<n.length;i++){var a=n[i];if(!(a[ir]||a[wn]||e===`link`&&a.getAttribute(`rel`)===`stylesheet`)&&a.namespaceURI!==`http://www.w3.org/2000/svg`){var o=a.getAttribute(t)||``;o=e+o;var s=r.get(o);s?s.push(a):r.set(o,[a])}}return r}function n5(e,t,n){(e=e.ownerDocument||e).head.insertBefore(n,t===`title`?e.querySelector(`head > title`):null)}function r5(e,t,n){if(n===1||t.itemProp!=null)return!1;switch(e){case`meta`:case`title`:return!0;case`style`:if(typeof t.precedence!=`string`||typeof t.href!=`string`||t.href===``)break;return!0;case`link`:if(typeof t.rel!=`string`||typeof t.href!=`string`||t.href===``||t.onLoad||t.onError)break;return t.rel!==`stylesheet`||(e=t.disabled,typeof t.precedence==`string`&&e==null);case`script`:if(t.async&&typeof t.async!=`function`&&typeof t.async!=`symbol`&&!t.onLoad&&!t.onError&&t.src&&typeof t.src==`string`)return!0}return!1}function i5(e,t){return e===`img`&&t.src!=null&&t.src!==``&&t.onLoad==null&&t.loading!==`lazy`}function a5(e){return!(e.type===`stylesheet`&&!(e.state.loading&3))}function o5(e){return(e.width||100)*(e.height||100)*(typeof devicePixelRatio==`number`?devicePixelRatio:1)*.25}function s5(e,t){typeof t.decode==`function`&&(e.imgCount++,t.complete||(e.imgBytes+=o5(t),e.suspenseyImages.push(t)),e=p5.bind(e),t.decode().then(e,e))}function c5(e,t,n,r){if(n.type===`stylesheet`&&(typeof r.media!=`string`||!1!==matchMedia(r.media).matches)&&!(n.state.loading&4)){if(n.instance===null){var i=_x(r.href),a=t.querySelector(vx(i));if(a){typeof(t=a._p)==`object`&&t&&typeof t.then==`function`&&(e.count++,e=f5.bind(e),t.then(e,e)),n.state.loading|=4,n.instance=a,dr(a);return}a=t.ownerDocument||t,r=yx(r),(i=ux.get(i))&&Tx(r,i),a=a.createElement(`link`),dr(a);var o=a;o._p=new Promise(function(e,t){o.onload=e,o.onerror=t}),C6(a,`link`,r),n.instance=a}e.stylesheets===null&&(e.stylesheets=new Map),e.stylesheets.set(n,t),(t=n.state.preload)&&!(n.state.loading&3)&&(e.count++,n=f5.bind(e),t.addEventListener(`load`,n),t.addEventListener(`error`,n))}}var l5=0;function u5(e,t){return e.stylesheets&&e.count===0&&h5(e,e.stylesheets),0<e.count||0<e.imgCount?function(n){var r=setTimeout(function(){if(e.stylesheets&&h5(e,e.stylesheets),e.unsuspend){var t=e.unsuspend;e.unsuspend=null,t()}},6e4+t);0<e.imgBytes&&l5===0&&(l5=62500*eb());var i=setTimeout(function(){if(e.waitingForImages=!1,e.count===0&&(e.stylesheets&&h5(e,e.stylesheets),e.unsuspend)){var t=e.unsuspend;e.unsuspend=null,t()}},(e.imgBytes>l5?50:800)+t);return e.unsuspend=n,function(){e.unsuspend=null,clearTimeout(r),clearTimeout(i)}}:null}function d5(e){if(e.count===0&&(e.imgCount===0||!e.waitingForImages)){if(e.stylesheets)h5(e,e.stylesheets);else if(e.unsuspend){var t=e.unsuspend;e.unsuspend=null,t()}}}function f5(){this.count--,d5(this)}function p5(){this.imgCount--,d5(this)}var m5=null;function h5(e,t){e.stylesheets=null,e.unsuspend!==null&&(e.count++,m5=new Map,t.forEach(g5,e),m5=null,f5.call(e))}function g5(e,t){if(!(t.state.loading&4)){var n=m5.get(e);if(n)var r=n.get(null);else{n=new Map,m5.set(e,n);for(var i=e.querySelectorAll(`link[data-precedence],style[data-precedence]`),a=0;a<i.length;a++){var o=i[a];(o.nodeName===`LINK`||o.getAttribute(`media`)!==`not all`)&&(n.set(o.dataset.precedence,o),r=o)}r&&n.set(null,r)}i=t.instance,o=i.getAttribute(`data-precedence`),(a=n.get(o)||r)===r&&n.set(null,i),n.set(o,i),this.count++,r=f5.bind(this),i.addEventListener(`load`,r),i.addEventListener(`error`,r),a?a.parentNode.insertBefore(i,a.nextSibling):(e=e.nodeType===9?e.head:e).insertBefore(i,e.firstChild),t.state.loading|=4}}var _5={$$typeof:ae,Provider:null,Consumer:null,_currentValue:ve,_currentValue2:ve,_threadCount:0};function v5(e,t,n,r,i,a,o,s,c){this.tag=1,this.containerInfo=e,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=pn(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=pn(0),this.hiddenUpdates=pn(null),this.identifierPrefix=r,this.onUncaughtError=i,this.onCaughtError=a,this.onRecoverableError=o,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=c,this.transitionTypes=null,this.incompleteTransitions=new Map}function y5(e,t,n,r,i,a,o,s,c,l,u,d){return e=new v5(e,t,n,o,c,l,u,d,s),t=1,!0===a&&(t|=24),a=il(3,null,null,t),e.current=a,a.stateNode=e,t=rd(),t.refCount++,e.pooledCache=t,t.refCount++,a.memoizedState={element:r,isDehydrated:n,cache:t},ff(a),e}function b5(e,t,n,r,i,a){i=function(e){return e?e=nl:nl}(i),r.context===null?r.context=i:r.pendingContext=i,r=mf(t),r.payload={element:n},(a=a===void 0?null:a)!==null&&(r.callback=a),(n=hf(e,r,t))!==null&&(i4(n,e,t),gf(n,e,t))}function x5(e,t){if((e=e.memoizedState)!==null&&e.dehydrated!==null){var n=e.retryLane;e.retryLane=n!==0&&n<t?n:t}}function S5(e,t){x5(e,t),(e=e.alternate)&&x5(e,t)}function C5(e){if(e.tag===13||e.tag===31){var t=Ec(e,67108864);t!==null&&i4(t,e,67108864),S5(e,67108864)}}function w5(e){if(e.tag===13||e.tag===31){var t=t4();t=yn(t);var n=Ec(e,t);n!==null&&i4(n,e,t),S5(e,t)}}var T5=!0;function E5(e,t,n,r){var i=M.T;M.T=null;var a=N.p;try{N.p=2,t7(e,t,n,r)}finally{N.p=a,M.T=i}}function e7(e,t,n,r){var i=M.T;M.T=null;var a=N.p;try{N.p=8,t7(e,t,n,r)}finally{N.p=a,M.T=i}}function t7(e,t,n,r){if(T5){var i=n7(r);if(i===null)p6(e,t,r,r7,n),m7(e,r);else if(g7(i,e,t,n,r))r.stopPropagation();else if(m7(e,r),t&4&&-1<p7.indexOf(e)){for(;i!==null;){var a=cr(i);if(a!==null)switch(a.tag){case 3:if((a=a.stateNode).current.memoizedState.isDehydrated){var o=sn(a.pendingLanes);if(o!==0){var s=a;for(s.pendingLanes|=2,s.entangledLanes|=2;o;){var c=1<<31-F(o);s.entanglements[1]|=c,o&=~c}x3(a),!(K&6)&&(p2=gt()+500,S3(0,!1))}}break;case 31:case 13:(s=Ec(a,2))!==null&&i4(s,a,2),l4(),S5(a,2)}if((a=n7(r))===null&&p6(e,t,r,r7,n),a===i)break;i=a}i!==null&&r.stopPropagation()}else p6(e,t,r,null,n)}}function n7(e){return e=xi(e),i7(e)}var r7=null;function i7(e){if(r7=null,(e=sr(e))!==null){var t=c(e);if(t===null)e=null;else{var n=t.tag;if(n===13){if((e=l(t))!==null)return e;e=null}else if(n===31){if((e=u(t))!==null)return e;e=null}else if(n===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null)}}return r7=e,null}function a7(e){switch(e){case`beforetoggle`:case`cancel`:case`click`:case`close`:case`contextmenu`:case`copy`:case`cut`:case`auxclick`:case`dblclick`:case`dragend`:case`dragstart`:case`drop`:case`focusin`:case`focusout`:case`input`:case`invalid`:case`keydown`:case`keypress`:case`keyup`:case`mousedown`:case`mouseup`:case`paste`:case`pause`:case`play`:case`pointercancel`:case`pointerdown`:case`pointerup`:case`ratechange`:case`reset`:case`seeked`:case`submit`:case`toggle`:case`touchcancel`:case`touchend`:case`touchstart`:case`volumechange`:case`change`:case`selectionchange`:case`textInput`:case`compositionstart`:case`compositionend`:case`compositionupdate`:case`beforeblur`:case`afterblur`:case`beforeinput`:case`blur`:case`fullscreenchange`:case`fullscreenerror`:case`focus`:case`hashchange`:case`popstate`:case`select`:case`selectstart`:return 2;case`drag`:case`dragenter`:case`dragexit`:case`dragleave`:case`dragover`:case`mousemove`:case`mouseout`:case`mouseover`:case`pointermove`:case`pointerout`:case`pointerover`:case`resize`:case`scroll`:case`touchmove`:case`wheel`:case`mouseenter`:case`mouseleave`:case`pointerenter`:case`pointerleave`:return 8;case`message`:switch(_t()){case vt:return 2;case yt:return 8;case bt:case xt:return 32;case St:return 268435456;default:return 32}default:return 32}}var o7=!1,s7=null,c7=null,l7=null,u7=new Map,d7=new Map,f7=[],p7=`mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset`.split(` `);function m7(e,t){switch(e){case`focusin`:case`focusout`:s7=null;break;case`dragenter`:case`dragleave`:c7=null;break;case`mouseover`:case`mouseout`:l7=null;break;case`pointerover`:case`pointerout`:u7.delete(t.pointerId);break;case`gotpointercapture`:case`lostpointercapture`:d7.delete(t.pointerId)}}function h7(e,t,n,r,i,a){return e===null||e.nativeEvent!==a?(e={blockedOn:t,domEventName:n,eventSystemFlags:r,nativeEvent:a,targetContainers:[i]},t!==null&&(t=cr(t))!==null&&C5(t),e):(e.eventSystemFlags|=r,t=e.targetContainers,i!==null&&t.indexOf(i)===-1&&t.push(i),e)}function g7(e,t,n,r,i){switch(t){case`focusin`:return s7=h7(s7,e,t,n,r,i),!0;case`dragenter`:return c7=h7(c7,e,t,n,r,i),!0;case`mouseover`:return l7=h7(l7,e,t,n,r,i),!0;case`pointerover`:var a=i.pointerId;return u7.set(a,h7(u7.get(a)||null,e,t,n,r,i)),!0;case`gotpointercapture`:return a=i.pointerId,d7.set(a,h7(d7.get(a)||null,e,t,n,r,i)),!0}return!1}function _7(e){var t=sr(e.target);if(t!==null){var n=c(t);if(n!==null){if((t=n.tag)===13){if((t=l(n))!==null){e.blockedOn=t,Sn(e.priority,function(){w5(n)});return}}else if(t===31){if((t=u(n))!==null){e.blockedOn=t,Sn(e.priority,function(){w5(n)});return}}else if(t===3&&n.stateNode.current.memoizedState.isDehydrated){e.blockedOn=n.tag===3?n.stateNode.containerInfo:null;return}}}e.blockedOn=null}function v7(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var n=n7(e.nativeEvent);if(n===null){n=e.nativeEvent;var r=new n.constructor(n.type,n);bi=r,n.target.dispatchEvent(r),bi=null}else return(t=cr(n))!==null&&C5(t),e.blockedOn=n,!1;t.shift()}return!0}function y7(e,t,n){v7(e)&&n.delete(t)}function b7(){o7=!1,s7!==null&&v7(s7)&&(s7=null),c7!==null&&v7(c7)&&(c7=null),l7!==null&&v7(l7)&&(l7=null),u7.forEach(y7),d7.forEach(y7)}function x7(e,n){e.blockedOn===n&&(e.blockedOn=null,o7||(o7=!0,t.unstable_scheduleCallback(t.unstable_NormalPriority,b7)))}var S7=null;function C7(e){S7!==e&&(S7=e,t.unstable_scheduleCallback(t.unstable_NormalPriority,function(){S7===e&&(S7=null);for(var t=0;t<e.length;t+=3){var n=e[t],r=e[t+1],i=e[t+2];if(typeof r!=`function`){if(i7(r||n)===null)continue;break}var a=cr(n);a!==null&&(e.splice(t,3),t-=3,wh(a,{pending:!0,data:i,method:n.method,action:r},r,i))}}))}function w7(e){function t(t){return x7(t,e)}s7!==null&&x7(s7,e),c7!==null&&x7(c7,e),l7!==null&&x7(l7,e),u7.forEach(t),d7.forEach(t);for(var n=0;n<f7.length;n++){var r=f7[n];r.blockedOn===e&&(r.blockedOn=null)}for(;0<f7.length&&(n=f7[0]).blockedOn===null;)_7(n),n.blockedOn===null&&f7.shift();if((n=(e.ownerDocument||e).$$reactFormReplay)!=null)for(r=0;r<n.length;r+=3){var i=n[r],a=n[r+1],o=i[Tn]||null;if(typeof a==`function`)o||C7(n);else if(o){var s=null;if(a&&a.hasAttribute(`formAction`)){if(i=a,o=a[Tn]||null)s=o.formAction;else if(i7(i)!==null)continue}else s=o.action;typeof s==`function`?n[r+1]=s:(n.splice(r,3),r-=3),C7(n)}}}function T7(){function e(e){e.canIntercept&&e.info===`react-transition`&&e.intercept({handler:function(){return new Promise(function(e){return i=e})},focusReset:`manual`,scroll:`manual`})}function t(){i!==null&&(i(),i=null),r||setTimeout(n,20)}function n(){if(!r&&!navigation.transition){var e=navigation.currentEntry;e&&e.url!=null&&navigation.navigate(e.url,{state:e.getState(),info:`react-transition`,history:`replace`})}}if(typeof navigation==`object`){var r=!1,i=null;return navigation.addEventListener(`navigate`,e),navigation.addEventListener(`navigatesuccess`,t),navigation.addEventListener(`navigateerror`,t),setTimeout(n,100),function(){r=!0,navigation.removeEventListener(`navigate`,e),navigation.removeEventListener(`navigatesuccess`,t),navigation.removeEventListener(`navigateerror`,t),i!==null&&(i(),i=null)}}}function E7(e){this._internalRoot=e}e9.prototype.render=E7.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(s(409));b5(t.current,t4(),e,t,null,null)},e9.prototype.unmount=E7.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;b5(e.current,2,null,e,null,null),l4(),t[En]=null}};function e9(e){this._internalRoot=e}e9.prototype.unstable_scheduleHydration=function(e){if(e){var t=xn();e={blockedOn:null,target:e,priority:t};for(var n=0;n<f7.length&&t!==0&&t<f7[n].priority;n++);f7.splice(n,0,e),n===0&&_7(e)}};var t9=r.version;if(t9!==`19.3.1`)throw Error(s(527,t9,`19.3.1`));N.findDOMNode=function(e){var t=e._reactInternals;if(t===void 0)throw typeof e.render==`function`?Error(s(188)):(e=Object.keys(e).join(`,`),Error(s(268,e)));return e=f(t),e=e===null?null:p(e),e=e===null?null:e.stateNode};var n9={bundleType:0,version:`19.3.1`,rendererPackageName:`react-dom`,currentDispatcherRef:M,reconcilerVersion:`19.3.1`};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`){var r9=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!r9.isDisabled&&r9.supportsFiber)try{Tt=r9.inject(n9),Et=r9}catch{}}e.createRoot=function(e,t){if(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)throw Error(s(299));var n=!1,r=``,i=bg,a=xg,o=Sg;return t!=null&&(!0===t.unstable_strictMode&&(n=!0),t.identifierPrefix!==void 0&&(r=t.identifierPrefix),t.onUncaughtError!==void 0&&(i=t.onUncaughtError),t.onCaughtError!==void 0&&(a=t.onCaughtError),t.onRecoverableError!==void 0&&(o=t.onRecoverableError)),t=y5(e,1,!1,null,null,n,r,null,i,a,o,T7),e[En]=t.current,d6(e),new E7(t)}})),c=e(((e,t)=>{function n(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE==`function`)try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n)}catch(e){console.error(e)}}n(),t.exports=s()})),l=n(),u=c(),d={hollows:{id:`hollows`,gate:`G`,laps:5,nodes:[[`G`,`gate`,0,8,`n1`],[`n1`,`treasure`,1,8,`F1`],[`F1`,`path`,2,8,`a1`,`b1`],[`a1`,`path`,3,7,`a2`],[`a2`,`camp`,4,7,`a3`],[`a3`,`sanctuary`,5,7,`a4`],[`a4`,`treasure`,6,7,`J1`],[`b1`,`trap`,3,9,`b2`],[`b2`,`raid`,4,9,`b3`],[`b3`,`mutation`,5,9,`b4`],[`b4`,`raid`,6,9,`J1`],[`J1`,`path`,7,8,`r1`],[`r1`,`treasure`,7,7,`r2`],[`r2`,`raid`,7,6,`r3`],[`r3`,`camp`,7,5,`F2`],[`F2`,`path`,7,4,`c1`,`d1`],[`c1`,`sanctuary`,6,3,`c2`],[`c2`,`treasure`,6,2,`c3`],[`c3`,`path`,6,1,`J2`],[`d1`,`raid`,8,3,`d2`],[`d2`,`mutation`,8,2,`d3`],[`d3`,`raid`,8,1,`J2`],[`J2`,`path`,7,0,`t1`],[`t1`,`treasure`,6,0,`t2`],[`t2`,`raid`,5,0,`t3`],[`t3`,`mutation`,4,0,`t4`],[`t4`,`camp`,3,0,`t5`],[`t5`,`trap`,2,0,`t6`],[`t6`,`raid`,1,0,`t7`],[`t7`,`path`,0,0,`l1`],[`l1`,`treasure`,0,2,`l2`],[`l2`,`raid`,0,4,`l3`],[`l3`,`sanctuary`,0,6,`l4`],[`l4`,`path`,0,7,`G`]].map(([e,t,n,r,...i])=>({id:e,type:t,x:n,y:r,next:i})),lapChanges:[[{id:`a1`,set:`raid`,note:`Spores spread onto the upper path`},{id:`b1`,set:`treasure`,note:`A cache washes up on the lower path`}],[{id:`c3`,set:`mutation`,note:`Strange growth near the tower stair`},{id:`l2`,set:`camp`,note:`Stragglers camp on the west wall`}],[{id:`r1`,set:`raid`,note:`Scouts hold the east corner`},{id:`t5`,set:`sanctuary`,note:`A shrine opens in the north hall`}],[{id:`n1`,set:`raid`,note:`The gate approach is overrun`},{id:`d2`,set:`sanctuary`,note:`A healer hides in the east branch`}]],invasions:[{id:`novices`,enemies:[{kind:`rogue`,level:1},{kind:`ranger`,level:1}]},{id:`organized`,enemies:[{kind:`knight`,level:2},{kind:`rogue`,level:2},{kind:`cleric`,level:2}]},{id:`veterans`,enemies:[{kind:`barbarian`,level:3},{kind:`mage`,level:3},{kind:`cleric`,level:3}]},{id:`elites`,enemies:[{kind:`paladin`,level:4},{kind:`mage`,level:4},{kind:`bard`,level:4}]},{id:`legends`,enemies:[{kind:`knight`,level:5,boss:!0},{kind:`mage`,level:5},{kind:`cleric`,level:5}]}]}};function f(e){return new Map(e.nodes.map(e=>[e.id,e]))}function p(e){let t=e+0x6d2b79f5>>>0,n=t;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),[((t^t>>>14)>>>0)/4294967296,n]}function m(e,t){let[n,r]=p(e);return[Math.floor(n*t),r]}function h(e){let t=0x811c9dc5;for(let n=0;n<e.length;n++)t=Math.imul(t^e.charCodeAt(n),16777619);return t>>>0}var g={gateStops:!0,maxTemps:3,sanctuaryPct:.38,restPct:.26,treasureGold:e=>12+e*6,treasureOre:1,raidGold:e=>18+e*8,xpRaid:1,xpInvasion:e=>3+e,thirdRaiderFromLap:3,thirdRaiderPct:25,clearGold:150,clearOre:3,threatLevels:1,threatRewardPct:20},_=e=>1+g.threatRewardPct/100*Math.max(0,e),v=(e,t)=>Math.round(e*_(t)),y=e=>e.threat??0,b=e=>y(e)*g.threatLevels;function x(e,t){let n=T(e).invasions[Math.min(t,T(e).laps-1)],r=b(e);return r?{...n,enemies:n.enemies.map(e=>({...e,level:e.level+r}))}:n}var S=[`siphon`,`retaliate`,`livewire`,`thickhide`,`frenzy`,`regrow`],C=[`imp_marketing`,`skeleton_clerk`,`slime_intern`,`goblin_shaman`],w=[`rogue`,`ranger`,`barbarian`];function T(e){return d[e.boardId]}function E(e,t){return e.tiles[t]??f(T(e)).get(t).type}function ee(e){let t=d[e.boardId];return{v:1,threat:Math.max(0,Math.floor(e.threat??0)),shiftId:e.shiftId??`shift-${e.seed}`,boardId:t.id,rng:h(e.seed),at:t.gate,lap:0,rolls:0,crew:e.crew.map(e=>({...e,hp:e.maxHp,energy:0})),mutations:[],trapCharges:0,tiles:{},phase:{t:`ready`},earned:{gold:0,ore:0,xp:{}},seq:0,log:[]}}var D=(e,t,n)=>({...e,...t,seq:e.seq+1,log:n?[...e.log,n].slice(-30):e.log});function te(e,t,n,r){let i=f(e),a=[],o=t,s=n,c=r;for(;s>0;){let t=i.get(o),n;if(t.next.length>1){if(c===void 0)return{path:a,at:o,left:s,fork:!0};n=c,c=void 0}else n=t.next[0];if(o=n,a.push(o),s--,g.gateStops&&o===e.gate)return{path:a,at:o,left:0,fork:!1}}return{path:a,at:o,left:0,fork:!1}}function O(e,t){if(e.phase.t!==`ready`)return e;let n=e.rng,r=t??0;if(!t){let[e,t]=m(n,6);r=e+1,n=t}let i=T(e),a=te(i,e.at,r);if(a.fork){let t=f(i).get(a.at).next.map(e=>te(i,a.at,a.left,e));if(t.every(e=>e.at===t[0].at)){let i=t[0];return D(e,{rng:n,at:i.at,rolls:e.rolls+1,phase:{t:`landed`,roll:r,at:i.at,path:[...a.path,...i.path]}},`Rolled ${r}`)}let o={t:`fork`,roll:r,stepsLeft:a.left,at:a.at,landings:t.map(e=>e.at),pathA:[a.path,...t.map(e=>e.path)]};return D(e,{rng:n,at:a.at,rolls:e.rolls+1,phase:o},`Rolled ${r} · fork with ${a.left} left`)}return D(e,{rng:n,at:a.at,rolls:e.rolls+1,phase:{t:`landed`,roll:r,at:a.at,path:a.path}},`Rolled ${r}`)}function ne(e,t){if(e.phase.t!==`fork`)return e;let n=T(e),r=f(n).get(e.phase.at).next[t];if(r===void 0)return e;let i=te(n,e.phase.at,e.phase.stepsLeft,r);return D(e,{at:i.at,phase:{t:`landed`,roll:e.phase.roll,at:i.at,path:i.path}},`Took path ${`AB`[t]}`)}var re=(e,t,n)=>e.map(e=>e.down?n?{...e,down:!1,hp:Math.max(1,Math.round(e.maxHp*t))}:e:{...e,hp:Math.min(e.maxHp,e.hp+Math.round(e.maxHp*t))}),ie=e=>Math.max(1,e.crew[0]?.level??1),ae=e=>60+Math.max(1,e)*12;function oe(e,t={}){if(e.phase.t!==`landed`)return e;let n=e.phase.at,r=E(e,n),i=e.rng,a={t:`ready`};switch(r){case`gate`:{let t=x(e,e.lap);return D(e,{phase:{t:`battle`,at:n,kind:`invasion`,enemies:t.enemies,seed:`${e.shiftId}:inv:${e.lap}:${e.seq}`}},`Invasion: ${t.id}`)}case`treasure`:{let t=v(g.treasureGold(e.lap),y(e));return D(e,{phase:a,earned:{...e.earned,gold:e.earned.gold+t,ore:e.earned.ore+g.treasureOre}},`Treasure · +${t} Gold · +${g.treasureOre} ore`)}case`raid`:{let[t,r]=m(i,w.length),[a,o]=m(r,2);i=o;let s=!1;if(e.lap>=g.thirdRaiderFromLap-1){let[e,t]=m(i,100);s=e<g.thirdRaiderPct,i=t}let c=e.lap+1+b(e),l=[{kind:w[t],level:c},...a||s?[{kind:w[(t+1)%w.length],level:c}]:[],...s?[{kind:w[(t+2)%w.length],level:c}]:[]];return D(e,{rng:i,phase:{t:`battle`,at:n,kind:`raid`,enemies:l,seed:`${e.shiftId}:raid:${e.seq}`}},`Raid!`)}case`sanctuary`:return D(e,{phase:a,crew:re(e.crew,g.sanctuaryPct,!0)},`Sanctuary · revive · +${Math.round(g.sanctuaryPct*100)}% HP`);case`trap`:return D(e,{phase:a,trapCharges:e.trapCharges+1},`Trap armed for the next fight`);case`mutation`:{let t=S.filter(t=>!e.mutations.includes(t));if(t.length<1)return D(e,{phase:a},`No new mutations`);let[r,o]=m(i,t.length),s=t[r],c=t.filter(e=>e!==s),l=[s];if(i=o,c.length){let[e,t]=m(i,c.length);l=[s,c[e]],i=t}return D(e,{rng:i,phase:{t:`offer`,at:n,offer:{kind:`mutation`,options:l}}},`Mutation offered`)}case`camp`:{let[r,a]=m(i,C.length);i=a;let o=e.crew.filter(e=>e.temp).length,s=C[r],c=ie(e),l={kind:`camp`,options:o<g.maxTemps?[`recruit`,`rest`]:[`rest`],recruit:s,recruitLevel:c,recruitMaxHp:t.maxHpOf?t.maxHpOf(s,c):ae(c)};return D(e,{rng:i,phase:{t:`offer`,at:n,offer:l}},`Camp`)}default:return D(e,{phase:a})}}function se(e,t){if(e.phase.t!==`offer`)return e;let n=e.phase.offer,r={t:`ready`};if(n.kind===`mutation`){let i=n.options[t];return i?D(e,{phase:r,mutations:[...e.mutations,i]},`Mutation: ${i}`):e}let i=n.options[t];if(!i)return e;if(i===`rest`)return D(e,{phase:r,crew:re(e.crew,g.restPct,!0)},`Rested`);let a=n.recruitLevel??ie(e),o=n.recruitMaxHp??ae(a);return D(e,{phase:r,crew:[...e.crew,{id:`temp-${e.seq}`,kind:n.recruit,level:a,maxHp:o,hp:o,energy:0,temp:!0}]},`Recruited ${n.recruit} for this shift`)}function ce(e,t){if(e.phase.t!==`battle`)return e;let n=e.phase,r=e.crew.filter(e=>!e.down),i=t.fight(r,n.enemies,n.seed,e.mutations,e.trapCharges),a=new Map(i.crew.map(e=>[e.id,e])),o=e.crew.map(e=>{let t=a.get(e.id);return t?{...e,hp:Math.max(0,t.hp),energy:t.energy,down:t.hp<=0}:e}),s=n.kind===`raid`?g.xpRaid:g.xpInvasion(e.lap),c={...e.earned.xp};if(i.won)for(let e of o)e.temp||(c[e.kind]=(c[e.kind]??0)+s);let l={crew:o,trapCharges:0,log:[...e.log,...i.log.slice(-6)].slice(-30)},u=o.every(e=>e.down);if(n.kind===`raid`){if(u)return D(e,{...l,phase:{t:`report`,won:!1}},`The crew fell in a raid`);let t=i.won?g.raidGold(e.lap):0;return D(e,{...l,phase:{t:`ready`},earned:{...e.earned,gold:e.earned.gold+t,xp:c}},i.won?`Raid repelled · +${t} Gold`:`The raiders got away`)}if(!i.won)return D(e,{...l,phase:{t:`report`,won:!1},earned:{...e.earned,xp:c}},`The gate fell`);let d=e.lap+1,f=T(e);if(d>=f.laps)return D(e,{...l,lap:d,phase:{t:`report`,won:!0},earned:{gold:e.earned.gold+v(g.clearGold,y(e)),ore:e.earned.ore+v(g.clearOre,y(e)),xp:c}},`The gate held · stage cleared`);let p={...e.tiles};for(let t of f.lapChanges[e.lap]??[])p[t.id]=t.set;return D(e,{...l,lap:d,tiles:p,phase:{t:`ready`},earned:{...e.earned,xp:c}},`Invasion repelled · lap ${d+1}`)}function le(e){return T(e).lapChanges[e.lap]??[]}function ue(e){return x(e,e.lap)}function de(e){let t=T(e),n=f(t),r=e.at,i=0;do r=n.get(r).next[0],i++;while(r!==t.gate&&i<200);return i}var fe={siphon:{id:`siphon`,name:`Siphon`,mod:`lifesteal`,value:22,text:`Each hit heals the attacker for 22% of the damage dealt.`},retaliate:{id:`retaliate`,name:`Retaliate`,mod:`thorns`,value:30,text:`Attackers take 30% of the damage they deal back.`},livewire:{id:`livewire`,name:`Live wire`,mod:`startEnergy`,value:40,text:`Begin every fight with 40 extra energy (ultimates come sooner).`},thickhide:{id:`thickhide`,name:`Thick hide`,mod:`shieldStart`,value:20,text:`Begin every fight with a shield worth 20% of max HP.`},frenzy:{id:`frenzy`,name:`Frenzy`,mod:`doubleStrike`,value:25,text:`25% chance to strike twice.`},regrow:{id:`regrow`,name:`Regrow`,mod:`regenPct`,value:6,text:`Heal 6% of max HP at the end of every round.`}},pe=`da:shift:1`,me=`da:shift:profile:1`,he=()=>({v:1,gold:0,ore:0,xp:{},settled:[],clears:0,threat:0}),k={},ge=[`gate`,`path`,`treasure`,`raid`,`sanctuary`,`mutation`,`camp`,`trap`],A=e=>!!e&&typeof e==`object`&&!Array.isArray(e),j=e=>typeof e==`number`&&Number.isFinite(e),_e=(e,t=0)=>j(e)&&Number.isInteger(e)&&e>=t,M=e=>typeof e==`string`&&e.length>0,N=e=>Array.isArray(e)&&e.every(M);function ve(e){if(!e)return{state:null,failure:`empty`};let t;try{t=JSON.parse(e)}catch{return{state:null,failure:`corrupt`}}if(!A(t))return{state:null,failure:`corrupt`};let n=t;if(!_e(n.v,0))return{state:null,failure:`version`};try{for(;n.v<1;){let e=k[n.v];if(!e)return{state:null,failure:`version`};n=e(n)}}catch{return{state:null,failure:`version`}}if(n.v!==1)return{state:null,failure:`version`};let r=typeof n.boardId==`string`?d[n.boardId]:void 0;if(!r)return{state:null,failure:`board`};n.threat===void 0&&(n={...n,threat:0});try{return ye(n,r)?{state:n}:{state:null,failure:`shape`}}catch{return{state:null,failure:`shape`}}}function ye(e,t){let n=f(t),r=e=>M(e)&&n.has(e);if(!M(e.shiftId)||!j(e.rng)||!r(e.at)||!_e(e.lap)||e.lap>t.laps||!_e(e.rolls)||!_e(e.seq)||!_e(e.trapCharges)||!_e(e.threat)||!Array.isArray(e.crew)||e.crew.length===0||!e.crew.every(e=>A(e)&&M(e.id)&&M(e.kind)&&_e(e.level,1)&&j(e.maxHp)&&e.maxHp>0&&j(e.hp)&&e.hp>=0&&e.hp<=e.maxHp&&j(e.energy)&&e.energy>=0&&e.energy<=100)||!N(e.mutations)||!e.mutations.every(e=>e in fe)||!N(e.log)||!A(e.tiles)||!Object.entries(e.tiles).every(([e,t])=>n.has(e)&&ge.includes(t)))return!1;let i=e.earned;if(!A(i)||!j(i.gold)||!j(i.ore)||!A(i.xp)||!Object.values(i.xp).every(j))return!1;let a=e.phase;if(!A(a))return!1;switch(a.t){case`ready`:return!0;case`fork`:return _e(a.roll,1)&&_e(a.stepsLeft,1)&&r(a.at)&&Array.isArray(a.landings)&&a.landings.length>=2&&a.landings.every(r)&&Array.isArray(a.pathA);case`landed`:return _e(a.roll,1)&&r(a.at)&&Array.isArray(a.path)&&a.path.every(r);case`offer`:{let e=a.offer;return!r(a.at)||!A(e)||!N(e.options)||e.options.length===0?!1:e.kind===`mutation`?e.options.every(e=>e in fe):e.kind===`camp`&&M(e.recruit)&&e.options.every(e=>e===`recruit`||e===`rest`)}case`battle`:return r(a.at)&&(a.kind===`raid`||a.kind===`invasion`)&&M(a.seed)&&Array.isArray(a.enemies)&&a.enemies.length>0&&a.enemies.every(e=>A(e)&&M(e.kind)&&_e(e.level,1));case`report`:return typeof a.won==`boolean`;default:return!1}}function be(e){if(!e)return he();try{let t=JSON.parse(e);if(!A(t)||t.v!==1||!j(t.gold)||!j(t.ore)||!A(t.xp)||!N(t.settled)||!_e(t.clears))return he();let n=Object.fromEntries(Object.entries(t.xp).filter(([,e])=>j(e)&&e>=0));return{v:1,gold:Math.max(0,t.gold),ore:Math.max(0,t.ore),xp:n,settled:t.settled.slice(-200),clears:t.clears,threat:_e(t.threat)?t.threat:0}}catch{return he()}}function xe(e,t){if(t.phase.t!==`report`||e.settled.includes(t.shiftId))return e;let n={...e.xp};for(let[e,r]of Object.entries(t.earned.xp))n[e]=(n[e]??0)+r;return{...e,gold:e.gold+t.earned.gold,ore:e.ore+t.earned.ore,xp:n,settled:[...e.settled,t.shiftId].slice(-200),clears:e.clears+ +!!t.phase.won,threat:t.phase.won?Math.max(e.threat??0,(t.threat??0)+1):e.threat??0}}function Se(e){let t=1;for(;10*(t*(t+1))/2<=e;)t++;return t}function P(e,t){let n=`${e.length}:${e}${t.length}:${t}`,r=0x811c9dc5;for(let e=0;e<n.length;e+=1)r^=n.charCodeAt(e),r=Math.imul(r,16777619);return r>>>0}function Ce(e,t=`default`){let n=P(e,t),r=()=>{n=n+0x6d2b79f5>>>0;let e=n;return e=Math.imul(e^e>>>15,e|1),((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0};return{nextUint32:r,nextFloat:()=>r()/4294967296}}var we=[`hp`,`atk`,`def`,`mag`,`res`,`spd`,`crit`,`critdmg`,`dodge`],Te=[`might`,`grit`,`hustle`,`luck`,`sorcery`],Ee=[`common`,`uncommon`,`rare`,`epic`,`legendary`,`mythic`,`absurd`],et=[`weapon`,`armor`,`trinket`],tt=[`ATK`,`DEF`,`HP`,`MAG`,`RES`,`SPD`,`CRIT`,`CRITDMG`,`DODGE`,`ATK_SPD`,`HP_DEF`,`MAG_RES`,`GOLDFIND`],nt=[`goblin_grunt`,`slime_intern`,`goblin_shaman`,`skeleton_clerk`,`mimic_accountant`,`imp_marketing`,`ogre_bouncer`,`spider_hr`],rt=[`hellhound_courier`,`gargoyle_night_guard`,`kobold_trap_technician`,`orc_union_rep`,`mummy_records_clerk`,`gremlin_it`,`cultist_compliance_officer`,`wisp_consultant`,`succubus_sales_rep`,`lich_accountant`,`minotaur_middle_manager`,`werewolf_night_lead`,`banshee_receptionist`,`plague_doctor`,`brimstone_golem_doorman`,`wraith_auditor`,`fallen_angel_chaplain`,`beholder_auditor`,`djinn_concierge`,`chimera_liaison`,`hydra_board_member`,`dragon_cfo`,`kraken_logistics_chief`,`archdemon_vp`],it=[...nt,...rt],at=[`common`,`uncommon`,`rare`,`epic`,`legendary`,`mythic`],ot=[`knight`,`mage`,`cleric`,`rogue`,`ranger`,`barbarian`,`bard`,`paladin`],st=[`champion_paladin`,`champion_archmage`,`champion_bard`],ct=[`stat_pct`,`heal_after_wave`,`revive_once`,`lifesteal`,`thorns`,`gold_pct`,`souls_pct`,`double_strike_chance`,`shield_start`,`execute_below`],lt=[`start`,`minion_room`,`trap`,`vault`,`campfire`,`shrine`,`build`,`card_shrine`,`memo`,`corridor`],ut=[`sorting`,`dead_letter`,`walk_in`,`grill`],dt=[`break_room`,`records`,`furnace`],ft=[`spikes`,`fire_jet`,`ice_floor`,`lightning_rod`,`poison_gas`,`net`],pt=[`throwing_stars`,`fireball`,`chain_lightning`,`ice_shard`,`poison_cloud`,`meteor`,`paper_cut`,`arcane_memo`],mt=[`burn`,`freeze`,`shock`,`poison`,`bleed`],ht=[`basement`,`crypt`,`vault`,`sewer`,`foundry`,`tower`],gt=[...ht,`parking`,`callcentre`,`servers`,`hr`,`marketing`,`legal`,`executive`],_t=[`gold_gain`,`gold_loss`,`party_heal`,`party_damage`,`party_buff`,`monster_heal`,`trap_upgrade`,`card_draw`,`soul_gain`,`nothing`,`red_tape`],vt={liteR6:!0},yt={backOfficePotPct:3,mergerVouchers:1,exitChance:.3,exitCap:6,soulsPerHero:1.5,staffBonusCap:6},bt={exitChance:.25,exitCap:3,soulsPerHero:1},xt=(e,t,n,r,i,a,o,s)=>({hp:e,atk:t,def:n,mag:r,res:i,spd:a,crit:o,critdmg:0,dodge:s}),St={hellhound_courier:{role:`bruiser`,attack:`physical`,base:xt(115,22,9,0,8,130,10,8),special:`drain`,unlockRank:2,rarity:`uncommon`},gargoyle_night_guard:{role:`tank`,attack:`physical`,base:xt(230,16,24,0,12,70,3,0),special:`counter`,unlockRank:2,rarity:`uncommon`,taunt:!0},kobold_trap_technician:{role:`caster`,attack:`physical`,base:xt(90,19,7,0,9,105,8,8),special:`trapcraft`,unlockRank:2,rarity:`uncommon`,targetsBack:!0},orc_union_rep:{role:`bruiser`,attack:`physical`,base:xt(150,24,12,0,8,90,7,2),special:`howl`,unlockRank:2,rarity:`uncommon`},mummy_records_clerk:{role:`tank`,attack:`physical`,base:xt(210,14,16,0,16,72,3,1),special:`regrow`,unlockRank:2,rarity:`uncommon`,taunt:!0},gremlin_it:{role:`caster`,attack:`magic`,base:xt(80,6,5,21,12,120,6,9),special:`multi`,unlockRank:2,rarity:`uncommon`},cultist_compliance_officer:{role:`support`,attack:`magic`,base:xt(100,8,8,18,16,92,3,3),special:`cleanse`,unlockRank:2,rarity:`uncommon`},wisp_consultant:{role:`caster`,attack:`magic`,base:xt(75,5,5,22,14,115,6,14),special:`charm`,unlockRank:2,rarity:`uncommon`},succubus_sales_rep:{role:`caster`,attack:`magic`,base:xt(90,7,6,24,14,110,8,9),special:`charm`,unlockRank:4,rarity:`rare`},lich_accountant:{role:`support`,attack:`magic`,base:xt(95,6,7,22,18,88,3,3),special:`raise`,unlockRank:4,rarity:`rare`},minotaur_middle_manager:{role:`bruiser`,attack:`physical`,base:xt(170,27,14,0,8,85,8,1),special:`rage`,unlockRank:4,rarity:`rare`},werewolf_night_lead:{role:`bruiser`,attack:`physical`,base:xt(140,24,10,0,8,112,10,6),special:`howl`,unlockRank:4,rarity:`rare`},banshee_receptionist:{role:`caster`,attack:`magic`,base:xt(85,6,6,22,16,105,5,10),special:`scream`,unlockRank:4,rarity:`rare`},plague_doctor:{role:`support`,attack:`magic`,base:xt(105,8,9,20,16,90,3,3),special:`cleanse`,unlockRank:4,rarity:`rare`},brimstone_golem_doorman:{role:`tank`,attack:`physical`,base:xt(270,18,24,0,14,62,3,0),special:`counter`,unlockRank:4,rarity:`rare`,taunt:!0},wraith_auditor:{role:`caster`,attack:`magic`,base:xt(85,6,5,23,15,108,6,12),special:`drain`,unlockRank:4,rarity:`rare`},fallen_angel_chaplain:{role:`support`,attack:`magic`,base:xt(115,10,10,22,18,95,4,4),special:`raise`,unlockRank:6,rarity:`epic`},beholder_auditor:{role:`caster`,attack:`magic`,base:xt(100,6,8,25,16,92,6,3),special:`gaze`,unlockRank:6,rarity:`epic`},djinn_concierge:{role:`caster`,attack:`magic`,base:xt(95,6,7,24,15,105,6,7),special:`hoard`,unlockRank:6,rarity:`epic`},chimera_liaison:{role:`bruiser`,attack:`physical`,base:xt(160,26,12,0,10,100,9,3),special:`scream`,unlockRank:6,rarity:`epic`},hydra_board_member:{role:`tank`,attack:`physical`,base:xt(260,20,22,0,16,78,4,1),special:`regrow`,unlockRank:1,rarity:`legendary`,taunt:!0},dragon_cfo:{role:`bruiser`,attack:`magic`,base:xt(160,8,14,26,14,95,8,2),special:`hoard`,unlockRank:1,rarity:`legendary`},kraken_logistics_chief:{role:`bruiser`,attack:`physical`,base:xt(180,24,16,0,12,90,7,2),special:`multi`,unlockRank:1,rarity:`legendary`},archdemon_vp:{role:`caster`,attack:`magic`,base:xt(110,8,9,26,18,100,7,5),special:`howl`,unlockRank:1,rarity:`legendary`}},Ct={common:1,uncommon:1.15,rare:1.32,epic:1.52,legendary:1.75,mythic:2.05},wt=e=>e>=6?8:e>=4?5:e>=2?3:0,Tt={rank:8,share:.25};vt.liteR6?(yt.exitChance,yt.exitCap):(bt.exitChance,bt.exitCap);var Et={unlockDungeon:5,sharePct:2,base:3,power:1.8},en={common:1,uncommon:1.5,rare:2.2,epic:3.2,legendary:4.6,mythic:6.6,absurd:9.5},F={attributeBase:36,attributeGrowth:1.1,rankCostStep:1.6,soulBase:3,soulGrowth:1.15,gearBase:6,gearGrowth:1.07,hireBase:50,hireGrowth:1.07,freeHires:5,monsterLevelGrowth:.03,rankStatMult:1.15,crewStatMult:1.3,gearLevelGrowth:.1,gearPointGrowth:.02,enemyFloorGrowth:1.07,enemyWaveGrowth:.03,eliteMult:1.5,championMult:2.4,goldPerWave:10,goldFloorGrowth:1.065,soulsPerKill:1,xpPerWave:12,xpFloorGrowth:1.08,dropChance:.35,eliteDropChance:.7,waveHealPct:25,reviveHpPct:25,maxActions:120,specialEvery:3,overtimeAt:60,overtimeDamage:1.5,overtimeHeal:.5,suddenDeathAt:24,suddenDeathSpeed:6,suddenDeathTickExp:.5,suddenDeathHealExp:.75,suddenDeathFromDungeon:5},tn={might:{atk:4,critdmg:1},grit:{hp:4,def:3},hustle:{spd:1,dodge:.25},luck:{crit:.25,goldfind:3},sorcery:{mag:4,res:3}},nn={atk:2,hp:2,def:2,mag:2,res:2,spd:1,goldfind:2,crit:.5,critdmg:1,dodge:.3},rn=new Set([`crit`,`critdmg`,`dodge`]),an={crit:100,dodge:60},on=(e,t,n,r,i,a,o,s)=>({hp:e,atk:t,def:n,mag:r,res:i,spd:a,crit:o,critdmg:0,dodge:s}),sn={goblin_grunt:{role:`bruiser`,attack:`physical`,base:on(120,22,10,0,8,100,8,4),special:`double_strike`,unlockRank:1},slime_intern:{role:`tank`,attack:`physical`,base:on(200,12,18,0,14,80,3,2),special:`shield_self`,unlockRank:1,taunt:!0},goblin_shaman:{role:`caster`,attack:`magic`,base:on(90,6,6,24,14,95,5,4),special:`aoe_magic`,unlockRank:1},skeleton_clerk:{role:`support`,attack:`magic`,base:on(100,8,8,18,16,90,3,3),special:`heal_ally`,unlockRank:1},mimic_accountant:{role:`bruiser`,attack:`physical`,base:on(140,26,14,0,8,85,10,2),special:`opening_crit`,unlockRank:2},imp_marketing:{role:`caster`,attack:`magic`,base:on(85,8,6,22,12,115,6,10),special:`weaken`,unlockRank:3},ogre_bouncer:{role:`tank`,attack:`physical`,base:on(260,20,22,0,10,70,4,0),special:`stun_attacker`,unlockRank:4,taunt:!0},spider_hr:{role:`caster`,attack:`physical`,base:on(95,20,8,0,10,110,8,8),special:`poison`,unlockRank:5},...St},cn=e=>sn[e]?.rarity??`common`,ln=[`goblin_grunt`,`slime_intern`,`goblin_shaman`],un={knight:{role:`tank`,attack:`physical`,base:on(150,14,18,0,10,80,4,2),special:`shield_self`,taunt:!0},mage:{role:`caster`,attack:`magic`,base:on(80,4,5,22,14,95,5,3),special:`aoe_magic`},cleric:{role:`support`,attack:`magic`,base:on(90,8,8,14,14,90,3,3),special:`heal_ally`},rogue:{role:`bruiser`,attack:`physical`,base:on(85,18,6,0,8,125,20,10),special:`double_strike`},ranger:{role:`bruiser`,attack:`physical`,base:on(90,17,7,0,8,105,10,6),special:`pierce`,targetsBack:!0},barbarian:{role:`bruiser`,attack:`physical`,base:on(140,26,4,0,4,85,8,2),special:`rage`},bard:{role:`support`,attack:`magic`,base:on(85,10,6,10,10,100,5,5),special:`haste_party`},paladin:{role:`tank`,attack:`physical`,base:on(150,14,16,0,14,85,4,2),special:`self_heal`,taunt:!0}},dn={ATK:{atk:8},DEF:{def:6},HP:{hp:40},MAG:{mag:8},RES:{res:6},SPD:{spd:4},CRIT:{crit:2},CRITDMG:{critdmg:6},DODGE:{dodge:1.5},ATK_SPD:{atk:5,spd:2.5},HP_DEF:{hp:25,def:4},MAG_RES:{mag:5,res:4},GOLDFIND:{goldfind:6}},fn={soulTuning:2,blacksmith:3,overtime:4,businesses:6,board:7,prestige:8,absurdMerge:9,forgeUpgrade:1},pn={throwing_stars:{element:`physical`,every:2,scale:.35},fireball:{element:`fire`,every:3,scale:1.1,status:`burn`},chain_lightning:{element:`shock`,every:3,scale:.6,status:`shock`},ice_shard:{element:`ice`,every:3,scale:.8,status:`freeze`},poison_cloud:{element:`poison`,every:4,scale:.25,status:`poison`,aoe:!0},meteor:{element:`fire`,every:6,scale:1.2,aoe:!0},paper_cut:{element:`physical`,every:2,scale:.15,status:`bleed`},arcane_memo:{element:`magic`,every:3,scale:1},shredder:{element:`physical`,every:4,scale:.12,status:`bleed`},coffee_spill:{element:`fire`,every:3,scale:.7,status:`burn`},hold_music:{element:`magic`,every:4,scale:.3},audit_trail:{element:`magic`,every:3,scale:.5}},mn={damageTakenPct:25,actions:3},hn={gauge:300,weaken:2},gn=e=>e>=5,_n=e=>1+.25*(Math.min(e,5)-1),vn={knight:{physical:15},mage:{fire:30,magic:15},cleric:{poison:30},rogue:{poison:15},ranger:{ice:20},barbarian:{ice:30},bard:{magic:20},paladin:{shock:30,magic:10}},yn={burn:{ticks:3,pctMaxHp:4},poison:{ticks:4,pctMaxHp:3},bleed:{ticks:3,pctMaxHp:3},shock:{ticks:2,damageTakenPct:25},freeze:{skips:1}},bn={balanced:{atkPct:0,defPct:0},hold:{atkPct:-5,defPct:35},allout:{atkPct:15,defPct:-35},protect:{atkPct:-5,defPct:0,guardPct:50,bossOnly:!0},focus_healer:{atkPct:-20,defPct:0,focusHealer:!0}},xn=[`heal_ally`,`cleanse`,`raise`],Sn=[`fire_drill`,`coffee_break`,`team_building`,`hr_complaint`,`double_shift`,`walkout`,`audit`,`performance_review`,`power_cut`,`mandatory_fun`],Cn={fire_drill:{weight:2,side:`none`},coffee_break:{weight:2,side:`crew`},team_building:{weight:1,side:`heroes`},hr_complaint:{weight:2,side:`crew`},double_shift:{weight:2,side:`crew`},walkout:{weight:1,side:`heroes`},audit:{weight:2,side:`crew`},performance_review:{weight:2,side:`heroes`},power_cut:{weight:2,side:`none`},mandatory_fun:{weight:2,side:`none`}},wn={healPct:10,heroHealPct:5,funAtkPct:-10,durationTurns:2},Tn={fire_drill:{name:`Fire drill`,warn:`Memo from Facilities: fire drill next turn.`,fire:`Fire drill! Everyone files out to the car park and loses a turn.`,why:`Everyone skips their next turn.`},coffee_break:{name:`Coffee break`,warn:`Somebody has put the kettle on. Coffee break next turn.`,fire:`Coffee break! Your crew tops up on something hot and bitter.`,why:`Your monsters heal 10% of their HP.`},team_building:{name:`Team-building`,warn:`The adventurers are planning a trust exercise. Team-building next turn.`,fire:`Team-building! The adventurers catch each other and feel much better about it.`,why:`The heroes heal 5% of their HP.`},hr_complaint:{name:`HR complaint`,warn:`HR has received a complaint about the heroes. A ruling next turn.`,fire:`HR complaint upheld! Hero shields are confiscated and their momentum is minuted.`,why:`Hero shields end and their turn meters reset.`},double_shift:{name:`Double shift`,warn:`Payroll has approved a double shift. Next turn.`,fire:`Double shift! Every monster clocks in for an extra turn.`,why:`Each monster acts again right away.`},walkout:{name:`Walkout`,warn:`The crew is muttering about break times. Walkout next turn.`,fire:`Walkout! Your crew downs tools and has to start the next task from scratch.`,why:`Your monsters' turn meters reset.`},audit:{name:`Audit`,warn:`An auditor is on the way up. Audit next turn.`,fire:`Audit! The party's heaviest hitter is stuck explaining their receipts.`,why:`The strongest hero is stunned for 1 turn.`},performance_review:{name:`Performance review`,warn:`Your best monster has a meeting invite. Performance review next turn.`,fire:`Performance review! Your star employee is in a meeting about synergy.`,why:`Your strongest monster is stunned for 1 turn.`},power_cut:{name:`Power cut`,warn:`The lights are flickering. Power cut next turn.`,fire:`Power cut! Nobody can see well enough to land a critical hit.`,why:`No critical hits for everyone's next 2 turns.`},mandatory_fun:{name:`Mandatory fun`,warn:`A party hat has been spotted. Mandatory fun next turn.`,fire:`Mandatory fun! Everyone is wearing a paper hat and nobody can concentrate.`,why:`Everyone deals 10% less for their next 2 turns.`}};function En(e){let t=e.nextFloat()*Sn.reduce((e,t)=>e+Cn[t].weight,0);for(let e of Sn)if((t-=Cn[e].weight)<0)return e;return Sn.at(-1)}var er=`v10-incidents`,tr={zeroTolerancePct:50,holdGauge:300,holdGaugeMax:1e3,typeAttackPct:20,trainingDefPct:30,bindingHealPct:30,bindingHealMax:60,synergySharePct:15,synergyShareMax:50,clampTurns:1,suspendTurns:3},nr={firewall:[`gremlin_it`,`kobold_trap_technician`],mandatory_training:[`spider_hr`,`cultist_compliance_officer`],brand_awareness:[`imp_marketing`,`succubus_sales_rep`],synergy:[`archdemon_vp`,`dragon_cfo`,`hydra_board_member`]},rr={raiseHpPct:30,regrowPct:6,howlPct:20,howlActions:2,screamChance:40,cleanseHealMag:1.6,hoardCapPct:50,counterPct:50,drainPct:50,multiHits:3,multiScale:.5,enemyPctCap:30};function ir({crew:e,enemies:t,seed:n,mods:r,director:i}){let a=Ce(n,`v04-battle`),o=e=>e>0&&a.nextFloat()*100<e,s=[...e,...t].map(e=>({...e,stats:{...e.stats},gauge:0,actions:0,shield:0,stunned:0,poison:null,weakened:0,openedCrit:!1,maxHp:Math.max(1,Math.round(e.stats.hp)),hp:Math.max(0,Math.round(e.hp)),burn:null,bleed:null,shock:0,frozen:0,glacier:!1})),c=[],l=r.reviveCharges,u=0,d=0,f=0,p=(e,t,n={})=>c.push({i:c.length,kind:e,text:t,...n,hp:s.map(e=>e.hp)}),m=0,h=e=>{let t=s.filter(t=>t.side===e&&t.hp>0);return m?t.sort((e,t)=>(e.line??0)-(t.line??0)):t},g=e=>h(e.side===`crew`?`enemy`:`crew`),_=Math.max(0,r.overtimeFrom??F.overtimeAt),v=r.suddenDeath?F.suddenDeathAt:0,y=v>0?Math.max(1,F.suddenDeathSpeed):1,b=e=>v>0&&e>v?v+(e-v)*y:e,x=()=>v>0&&ut>=v?y:1,S=()=>b(ut)>=_,C=()=>(S()?F.overtimeHeal:1)*x()**F.suddenDeathHealExp;if(r.ambush)for(let e of s)e.side===`crew`&&(e.gauge=1e3);if(r.shieldStart>0)for(let e of s)e.side===`crew`&&e.hp>0&&(e.shield=Math.round(e.maxHp*r.shieldStart/100));for(let e of s)e.hp>0&&e.career?.shieldStartPct&&(e.shield+=Math.round(e.maxHp*e.career.shieldStartPct/100));for(let e of[`crew`,`enemy`]){let t={};for(let n of s)if(n.side===e&&n.hp>0)for(let[e,r]of Object.entries(n.career?.enemyPct??{}))t[e]=(t[e]??0)+r;for(let[n,r]of Object.entries(t))for(let t of s)t.side!==e&&(t.stats[n]*=1+Math.max(-rr.enemyPctCap,r)/100)}let w=bn[r.stance??`balanced`]??bn.balanced;if(w.atkPct)for(let e of s)e.side===`crew`&&(e.stats.atk*=1+w.atkPct/100,e.stats.mag*=1+w.atkPct/100);let T=1/(1+w.defPct/100),E=s.filter(e=>e.side===`crew`),ee=w.guardPct?E.find(e=>e.boss)??E[0]:void 0;for(let e of r.stunAtStart??[]){let t=s.find(t=>t.id===e&&t.side===`enemy`&&t.hp>0);t&&(t.stunned=Math.max(t.stunned,1))}let D=i?.aura===`zero_tolerance`?1+tr.zeroTolerancePct/100*(i.power??1):1;for(let e of s)for(let t of e.statuses??[])if(e.hp>0){let n=(e.statusPower??1)*(e.side===`enemy`?D:1);A(e,e,t,Math.round(e.maxHp*(yn[t]?.pctMaxHp??0)/100*n),!0),n>1&&t===`freeze`&&(e.frozen=Math.round(e.frozen*n)),n>1&&t===`shock`&&(e.shock=Math.round(e.shock*n))}let te=!1,O=!1,ne=0,re=new Map,ie=i?.power??1,ae=i?.aura===`freeze_chance`?15*ie:0,oe=e=>i?.aura===`dot_boost`&&e.side===`enemy`?1+.5*ie:1;if(i?.aura===`goblin_attack`)for(let e of s)e.side===`crew`&&String(e.kind).includes(`goblin`)&&(e.stats.atk*=1+.2*ie,e.stats.mag*=1+.2*ie);if(i?.aura===`start_poison`)for(let e of s)e.side===`enemy`&&e.hp>0&&A(e,e,`poison`,Math.round(e.maxHp*yn.poison.pctMaxHp/100*ie),!0);if(D>1)for(let e of s)e.side===`enemy`&&e.hp>0&&e.statuses?.length&&p(`status`,`${e.name} is ticketed. The trap's ${e.statuses.join(` and `)} hits harder.`,{target:e.id,special:`fined`});if(i?.aura===`please_hold`)for(let e of s)e.side===`enemy`&&e.hp>0&&(e.gauge-=Math.min(tr.holdGaugeMax,Math.round(tr.holdGauge*ie)),p(`status`,`${e.name} is on hold.`,{target:e.id,special:`on_hold`}));let se=i?.aura===`firewall`||i?.aura===`brand_awareness`?nr[i.aura]:null;if(se)for(let e of s)e.side===`crew`&&se.includes(e.kind)&&(e.stats.atk*=1+tr.typeAttackPct/100*ie,e.stats.mag*=1+tr.typeAttackPct/100*ie);if(i?.aura===`mandatory_training`)for(let e of s)e.side===`crew`&&nr.mandatory_training.includes(e.kind)&&(e.stats.def*=1+tr.trainingDefPct/100*ie,e.stats.res*=1+tr.trainingDefPct/100*ie);if(i?.aura===`synergy`){let e=s.filter(e=>e.side===`crew`&&e.hp>0&&nr.synergy.includes(e.kind)),t=Math.min(tr.synergyShareMax,tr.synergySharePct*ie)/100,n=e.reduce((e,t)=>e+t.stats.atk,0),r=e.reduce((e,t)=>e+t.stats.mag,0);if(e.length>=2)for(let i of e){let e={atk:i.stats.atk,mag:i.stats.mag};i.stats.atk+=t*(n-e.atk),i.stats.mag+=t*(r-e.mag)}}let ce=e=>i?.aura===`binding_terms`&&e.side===`enemy`?1-Math.min(tr.bindingHealMax,tr.bindingHealPct*ie)/100:1,le=!1,ue=null,de=e=>e.reduce((e,t)=>!e||Math.max(t.stats.atk,t.stats.mag)>Math.max(e.stats.atk,e.stats.mag)?t:e,void 0);function fe(e,t){if(!i||e.id!==i.unit)return!1;let n=g(e);switch(i.ability){case`mob_rule`:for(let t of h(e.side))re.has(t)||(t.stats.spd*=1.3),re.set(t,2);return p(`status`,`${e.name} declares Mob Rule! The crew speeds up.`,{actor:e.id,special:`mob_rule`}),!0;case`late_fees`:{let t=0;for(let r of n){let n=Math.max(1,Math.round(r.maxHp*.08));t+=n,he(r,n,e,{special:`late_fees`})}return ye(e,e,t,`late_fees`),!0}case`compound_interest`:return k(e,t,1.2*1.2**ne,`compound_interest`),ne+=1,!0;case`backflow`:{let t=Math.max(1,Math.round(e.stats.atk*.25));for(let r of n)A(e,r,`poison`,r.poison?t*2:t);return!0}case`overtime`:return!te&&(te=!0,p(`status`,`${e.name} calls Overtime early! The crew hits harder for the rest of the fight.`,{actor:e.id,special:`overtime`}),!0);case`bureaucracy`:if(O)return!1;O=!0;for(let t of n)A(e,t,`freeze`,0);return!0;case`clamped`:{let t=de(n);return t?(k(e,t,1,`clamped`),t.hp>0&&(t.stunned=Math.max(t.stunned,tr.clampTurns),p(`status`,`${t.name} is clamped and can't move.`,{actor:e.id,target:t.id,special:`clamped`})),!0):!1}case`disciplinary`:{let t=de(n);return le||!t?!1:(le=!0,t.stunned=Math.max(t.stunned,tr.suspendTurns),p(`status`,`${t.name} is suspended pending a hearing.`,{actor:e.id,target:t.id,special:`suspended`}),!0)}case`transfer`:{let t=n.reduce((e,t)=>!e||t.gauge>e.gauge?t:e,void 0);return t?(t.line=++m,t.gauge=Math.min(t.gauge,0),p(`status`,`${t.name} is transferred to the back of the line.`,{actor:e.id,target:t.id,special:`transferred`}),!0):!1}case`reboot`:for(let t of n)t.shield=0,t.gauge=Math.min(t.gauge,0),p(`status`,`${t.name} is switched off and on again.`,{actor:e.id,target:t.id,special:`rebooted`});return!0;case`rebrand`:for(let t of n)t.shield>0?(t.shield=0,A(e,t,`shock`,0)):(t.weakened=Math.max(t.weakened,3),p(`status`,`${t.name} has been rebranded (attack down).`,{actor:e.id,target:t.id,special:`weaken`}));return!0;case`fine_print`:for(let t of n)t.finePrint=!0,p(`status`,`${t.name} signs the Fine Print. Their next heal will hurt.`,{actor:e.id,target:t.id,special:`fine_print`});return!0;case`delegation`:{if(!ue)return!1;let n=e.special;e.special=ue,p(`status`,`${e.name} delegates the last move to himself.`,{actor:e.id,special:`delegation`});try{P(e,t,!0)}finally{e.special=n}return!0}}return!1}p(`start`,`${t.length>1?`A party of adventurers`:`An adventurer`} barges in!`);for(let e of r.stunAtStart??[]){let t=s.find(t=>t.id===e&&t.stunned>0);t&&p(`status`,`Red Tape! ${t.name} is served a complaint and must respond in writing.`,{target:t.id,special:`stun`})}_===0&&p(`status`,`OVERTIME from the first swing! Everyone hits harder and heals less.`,{special:`overtime`});function pe(e){let t=g(e);return t.length?w.focusHealer&&e.side===`crew`?t.find(e=>xn.includes(e.special))??t.reduce((e,t)=>t.hp<e.hp?t:e):t.find(e=>e.taunt)||(e.targetsBack?t[t.length-1]:e.role===`caster`?t.reduce((e,t)=>t.hp<e.hp?t:e):t[0]):void 0}function me(e,t){e.side===`crew`&&l>0?(--l,u+=1,e.hp=Math.max(1,Math.round(e.maxHp*r.reviveHpPct/100)),p(`heal`,`${e.name} refuses to be fired and gets back up!`,{actor:e.id,target:e.id,amount:e.hp,special:`revive`})):(p(`ko`,`${e.name} is knocked out!`,{actor:t.id,target:e.id}),e.marked&&M&&N(t,e.side),e.side===`enemy`&&(d+=1,t.special===`opening_crit`&&(f+=1)))}function he(e,t,n,i){if(ee&&e===ee&&n.side===`enemy`&&i.special!==`protect`){let r=h(`crew`).filter(e=>e!==ee).reduce((e,t)=>!e||t.hp>e.hp?t:e,void 0),i=r?Math.round(t*w.guardPct/100):0;if(r&&i>0&&(t-=i,he(r,i,n,{special:`protect`}),e.hp<=0))return}T!==1&&e.side===`crew`&&(t=Math.max(1,Math.round(t*T))),r.frozenTakenPct&&e.side===`enemy`&&e.frozen>0&&n.side===`crew`&&(t=Math.max(1,Math.round(t*(1+r.frozenTakenPct/100))));let a=e.shock>0?Math.round(t*(1+yn.shock.damageTakenPct/100)):t,o=e.marked?Math.round(a*(1+mn.damageTakenPct/100)):a,s=Math.round((S()||te&&n.side===`crew`?o*F.overtimeDamage:o)*x()),c=s;if(e.shield>0){let t=Math.min(e.shield,c);e.shield-=t,c-=t}e.hp=Math.max(0,e.hp-c),p(`damage`,i.special===`protect`?`${e.name} steps in and takes ${s} for the boss.`:`${n.name} hits ${e.name} for ${s}${i.crit?` — CRITICAL!`:``}`,{actor:n.id,target:e.id,amount:s,...i}),e.hp===0?me(e,n):e.side===`enemy`&&n.side===`crew`&&r.executeBelow>0&&e.hp/e.maxHp*100<r.executeBelow&&(e.hp=0,p(`status`,`${e.name} is let go (Layoffs).`,{actor:n.id,target:e.id,special:`execute`}),me(e,n))}function k(e,t,n=1,i,a=!1,s=0){var c;if(e.hp<=0||t.hp<=0)return;if(o(t.stats.dodge)){p(`miss`,`${t.name} dodges!`,{actor:e.id,target:t.id,special:i});return}let l=e.attack===`magic`,u=(l?e.stats.mag:e.stats.atk)*n;e.weakened>0&&(u*=.8),e.fun&&(u*=1+wn.funAtkPct/100),u*=(c=1,e.howl&&(c*=1+rr.howlPct/100),e.special===`hoard`&&e.hoardPct&&(c*=1+Math.min(rr.hoardCapPct,e.hoardPct)/100),c);let d=(l?t.stats.res:t.stats.def)*(1-Math.min(100,s+(e.career?.ignoreDefPct??0))/100),f=ge(t,l?`magic`:`physical`,Math.max(1,Math.round(u*100/(100+Math.max(0,d))))),m=a||!e.noCrit&&o(e.stats.crit);if(m&&(f=Math.round(f*(1.5+e.stats.critdmg/100))),he(t,f,e,{crit:m,special:i}),m&&_e(e,t),e.side===`crew`&&r.lifesteal>0&&e.hp>0&&ye(e,e,Math.round(f*r.lifesteal/100),`lifesteal`,!0),t.side===`crew`&&r.thorns>0&&t.hp>0&&e.hp>0){let n=Math.max(1,Math.round(f*r.thorns/100));e.hp=Math.max(0,e.hp-n),p(`damage`,`${e.name} takes ${n} in office-politics blowback.`,{actor:t.id,target:e.id,amount:n,special:`thorns`}),e.hp===0?me(e,t):r.thornsShock&&A(t,e,`shock`,0)}t.special===`stun_attacker`&&t.hp>0&&e.hp>0&&o(25)&&(e.stunned=1,p(`status`,`${t.name} stuns ${e.name}!`,{actor:t.id,target:e.id,special:`stun`})),we(e,t,f)}function ge(e,t,n){let r=e.resist?.[t]??0;return r?Math.max(1,Math.round(n*(1-r/100))):n}function A(e,t,n,r,i=!1,a=!1){if(t.hp<=0)return;let o=(n,i,a=!1)=>{let o=Math.max(1,r),s=t[n];t[n]=a&&s?{ticks:Math.max(s.ticks,i),damage:s.damage+o,from:e.id}:{ticks:i,damage:Math.max(o,s?.damage??0),from:e.id}};n===`burn`&&o(`burn`,yn.burn.ticks),n===`poison`&&o(`poison`,yn.poison.ticks,a),n===`bleed`&&o(`bleed`,yn.bleed.ticks,a),n===`shock`&&(t.shock=yn.shock.ticks),n===`freeze`&&(t.frozen=Math.max(t.frozen,yn.freeze.skips)),i?p(`status`,`${t.name} arrives with ${n}.`,{target:t.id,special:n}):p(`status`,`${t.name} is afflicted: ${n}!`,{actor:e.id,target:t.id,special:n})}function j(e,t,n,i,a,s={}){if(t.hp<=0||e.hp<=0)return 0;let c=Math.max(e.stats.atk,e.stats.mag)*n*(e.weakened>0?.8:1)*(r.skillPower??1)*(e.fun?1+wn.funAtkPct/100:1),l=(i===`physical`?t.stats.def:t.stats.res)*(1-(s.ignoreDefPct??0)/100),u=Math.max(1,Math.round(c*100/(100+Math.max(0,l))));s.ignoreResist||(u=ge(t,i,u));let d=s.crit||!e.noCrit&&o(e.stats.crit);return d&&(u=Math.round(u*(1.5+e.stats.critdmg/100)),t.bleed&&(t.bleed.damage*=2)),he(t,u,e,{crit:d,special:a}),d&&_e(e,t),u}function _e(e,t){!r.critBleedPct||e.side!==`crew`||e.hp<=0||t.hp<=0||A(e,t,`bleed`,Math.round(Math.max(e.stats.atk,e.stats.mag)*(r.skillPower??1)*r.critBleedPct/100),!1,!0)}let M=!1;function N(e,t){let n=h(t).reduce((e,t)=>!e||Math.max(t.stats.atk,t.stats.mag)>Math.max(e.stats.atk,e.stats.mag)?t:e,void 0);n&&(n.marked=mn.actions,p(`status`,`${n.name} is marked for audit (takes more damage).`,{actor:e.id,target:n.id,special:`marked`}))}function ve(e,t,n,i={}){e.career?.skillLevel&&(n+=e.career.skillLevel);let s=pn[t],c=_n(n),l=r.evolveAt?n>=r.evolveAt:gn(n),u=Math.max(e.stats.atk,e.stats.mag)*(r.skillPower??1),d=()=>g(e),f=()=>pe(e),m=()=>{let e=d();return e[Math.floor(a.nextFloat()*e.length)]};if(d().length)switch(t){case`throwing_stars`:for(let r=0;r<2+(Math.min(n,5)-1);r++){let n=m();if(!n)break;j(e,n,s.scale*(l?1.2:1),s.element,t),l&&A(e,n,`bleed`,Math.round(u*.1))}break;case`fireball`:{let n=f();if(!n)break;j(e,n,s.scale*c,s.element,t);let r=Math.round(u*.2*c);if(i.burnStacks&&n.hp>0&&n.burn?(n.burn={ticks:yn.burn.ticks,damage:Math.min(n.burn.damage+Math.max(1,r),Math.max(1,r)*i.burnStacks),from:e.id},p(`status`,`${n.name}'s burn stacks!`,{actor:e.id,target:n.id,special:`burn`})):A(e,n,`burn`,r),l)for(let r of d())r!==n&&j(e,r,s.scale*c*.4,s.element,t);break}case`chain_lightning`:{let r=f();if(!r)break;let i=2+(Math.min(n,5)-1)+(r.poison||r.frozen?1:0),a=d(),o=Math.max(0,a.indexOf(r));for(let n=0;n<i;n++){let r=d();if(!r.length)break;let i=r[(o+n)%r.length];j(e,i,s.scale*c,s.element,t,{ignoreDefPct:l?100:0}),A(e,i,`shock`,0)}break}case`ice_shard`:{if(l&&!e.glacier){e.glacier=!0;for(let t of d())A(e,t,`freeze`,0);p(`status`,`${e.name} unleashes a Glacier!`,{actor:e.id,special:`glacier`})}let r=f();if(!r)break;let i=!!r.burn,a=j(e,r,s.scale*c,s.element,t);i&&r.hp>0&&(r.burn=null,p(`status`,`Shatter! Fire and ice collide on ${r.name}.`,{actor:e.id,target:r.id,special:`shatter`}),he(r,Math.max(1,Math.round(a*.5)),e,{special:`shatter`})),r.hp>0&&o(25+8*(Math.min(n,5)-1)+ae)&&A(e,r,`freeze`,0);break}case`poison_cloud`:for(let t of d())A(e,t,`poison`,Math.round(u*s.scale*c),!1,l);break;case`meteor`:for(let n of d())j(e,n,s.scale*c,s.element,t,{crit:i.crit}),l&&A(e,n,`freeze`,0);break;case`paper_cut`:for(let n=0;n<4+(l?3:0);n++){let n=m();if(!n)break;j(e,n,s.scale*c,s.element,t),A(e,n,`bleed`,Math.round(u*.08*c))}break;case`arcane_memo`:{let n=f();if(!n)break;for(let r of i.all?[n,...d().filter(e=>e!==n)]:[n])j(e,r,s.scale*c,s.element,t,{ignoreDefPct:30,ignoreResist:!0}),l&&r.hp>0&&(r.weakened=3,p(`status`,`${r.name} must read the memo (attack down).`,{actor:e.id,target:r.id,special:`weaken`}));break}case`shredder`:for(let n=0;n<6;n++){let n=l?d():[m()].filter(e=>!!e);if(!n.length)break;for(let r of n)j(e,r,s.scale*c,s.element,t),r.hp>0&&o(20)&&A(e,r,`bleed`,Math.round(u*.08*c))}break;case`coffee_spill`:{let n=f();if(!n)break;let r=n.frozen>0,i=j(e,n,s.scale*c,s.element,t);if(r&&n.hp>0&&(n.frozen=0,p(`status`,`Shatter! Hot coffee meets ice on ${n.name}.`,{actor:e.id,target:n.id,special:`shatter`}),he(n,Math.max(1,Math.round(i*.5)),e,{special:`shatter`})),n.hp>0){let t=Math.max(1,Math.round(u*.2*c));l&&n.burn?(n.burn={ticks:Math.max(n.burn.ticks,yn.burn.ticks),damage:n.burn.damage+t,from:e.id},p(`status`,`${n.name}'s burn gets worse!`,{actor:e.id,target:n.id,special:`burn`})):A(e,n,`burn`,t)}break}case`hold_music`:for(let n of d())j(e,n,s.scale*c,s.element,t),n.hp<=0||(n.gauge-=hn.gauge,l&&(n.weakened=Math.max(n.weakened,hn.weaken)));p(`status`,l?`On hold forever. The rival's staff wait, and lose heart.`:`Please hold. The rival's staff wait their turn.`,{actor:e.id,special:`hold_music`});break;case`audit_trail`:{let n=f();if(!n)break;l&&(M=!0),N(e,n.side),j(e,n,s.scale*c,s.element,t)}}}function ye(e,t,n,r,a=!1){if(e.career?.healPct&&(n*=1+e.career.healPct/100),i&&be(t,n*ce(t)))return;i&&(n*=ce(t));let o=t.hp;t.hp=Math.min(t.maxHp,t.hp+Math.max(0,Math.round(n*C()))),(!a||t.hp>o)&&p(`heal`,`${t.name} recovers ${t.hp-o} HP.`,{actor:e.id,target:t.id,amount:t.hp-o,special:r})}function be(e,t){if(!e.finePrint||e.hp<=0)return!1;let n=Math.max(0,Math.round(t*C()));if(n<=0)return!1;e.finePrint=!1;let r=s.find(e=>e.id===i?.unit)??e;return e.hp=Math.max(0,e.hp-n),p(`damage`,`The Fine Print! ${e.name}'s heal hurts for ${n}.`,{actor:r.id,target:e.id,amount:n,special:`fine_print`}),e.hp===0&&me(e,r),!0}function xe(e,t,n){let i=e[t];if(!i)return!1;let a=Math.round(i.damage*oe(e)*x()**F.suddenDeathTickExp);if(r.fatigueFloorPct&&e.side===`enemy`&&i.from===e.id){let t=Math.max(1,Math.ceil(e.maxHp*r.fatigueFloorPct/100));a=e.hp<=t?0:Math.min(a,e.hp-t)}if(e.hp=Math.max(0,e.hp-a),--i.ticks,p(`damage`,`${e.name} suffers ${a} ${n} damage.`,{actor:i.from,target:e.id,amount:a,special:t}),r.poisonLeechPct&&t===`poison`&&e.side===`enemy`){let e=s.find(e=>e.id===i.from);e&&e.side===`crew`&&e.hp>0&&ye(e,e,e.maxHp*r.poisonLeechPct/100,`toxic_positivity`,!0)}return i.ticks<=0&&(e[t]=null),e.hp===0&&(me(e,s.find(e=>e.id===i.from)??e),!0)}function Se(e){if(ot=!1,e.actions+=1,function(e){let t=re.get(e);t!==void 0&&(t<=1?(re.delete(e),e.stats.spd/=1.3):re.set(e,t-1))}(e),xe(e,`poison`,`poison`)||xe(e,`burn`,`burn`)||xe(e,`bleed`,`bleed`))return;if(e.shock>0&&--e.shock,e.marked&&--e.marked,e.special===`regrow`&&e.hp>0&&ye(e,e,e.maxHp*rr.regrowPct/100*(e.hp<e.maxHp/2?2:1),`regrow`,!0),e.frozen>0){--e.frozen,p(`status`,`${e.name} is frozen solid and loses a turn.`,{actor:e.id,target:e.id,special:`frozen`});return}if(e.stunned>0){--e.stunned,p(`status`,`${e.name} is stunned and loses a turn.`,{actor:e.id,target:e.id,special:`stunned`});return}if(e.drill){--e.drill,p(`status`,`${e.name} is standing in the car park.`,{actor:e.id,target:e.id,special:`drill`}),ot=!0;return}if(e.weakened>0&&--e.weakened,tt(e))return;let t=e.actions%F.specialEvery===0,n=pe(e);if(n){p(`action`,t?`${e.name} uses a special!`:`${e.name} attacks.`,{actor:e.id,target:n.id,special:t?e.special:void 0}),t&&i?.ability===`delegation`&&e.side===`crew`&&e.id!==i.unit&&(ue=e.special);try{t&&fe(e,n)||P(e,n,t)}finally{if(e.side===`crew`&&e.hp>0&&!e.noSkills)for(let t of r.skills??[])(e.actions+(t.offset??0))%(t.every??pn[t.id].every)===0&&ve(e,t.id,t.level,t)}if(t&&e.career?.splashPct&&e.hp>0)for(let t of g(e))t!==n&&k(e,t,e.career.splashPct/100,`splash`);e.howl&&--e.howl}}function P(e,t,n){if(e.special===`opening_crit`&&!e.openedCrit)e.openedCrit=!0,k(e,t,1,`opening_crit`,!0);else if(!(n&&nt(e,t))){if(!n)k(e,t),e.side===`crew`&&o(r.doubleStrike)&&k(e,pe(e)??t,1,`double_strike_card`);else switch(e.special){case`double_strike`:k(e,t,1,`double_strike`),k(e,pe(e)??t,1,`double_strike`);break;case`shield_self`:e.shield+=Math.round(e.maxHp*.2),p(`shield`,`${e.name} braces behind a shield.`,{actor:e.id,target:e.id,amount:Math.round(e.maxHp*.2),special:`shield_self`}),k(e,t);break;case`aoe_magic`:for(let t of g(e))k(e,t,.6,`aoe_magic`);break;case`heal_ally`:{let n=h(e.side).reduce((e,t)=>t.hp/t.maxHp<e.hp/e.maxHp?t:e);n.hp<n.maxHp?ye(e,n,e.stats.mag*2.2,`heal_ally`):k(e,t);break}case`weaken`:k(e,t,1,`weaken`),t.hp>0&&(t.weakened=3,p(`status`,`${t.name} feels less motivated (attack down).`,{actor:e.id,target:t.id,special:`weaken`}));break;case`poison`:k(e,t,1,`poison`),t.hp>0&&(t.poison={ticks:3,damage:Math.max(1,Math.round(e.stats.atk*.25)),from:e.id});break;case`pierce`:k(e,t,1,`pierce`,!1,50);break;case`rage`:k(e,t,1.8,`rage`);break;case`haste_party`:{let t=Math.max(1,h(e.side).filter(e=>e.special===`haste_party`).length);for(let n of h(e.side))n!==e&&(n.gauge+=Math.round(300/t))}p(`status`,`${e.name} plays a power ballad. The party speeds up!`,{actor:e.id,special:`haste_party`});break;case`self_heal`:ye(e,e,e.maxHp*.2,`self_heal`),k(e,t);break;default:k(e,t)}}}function we(e,t,n){e.special===`drain`&&e.hp>0&&ye(e,e,n*rr.drainPct/100,`drain`,!0),e.career?.lifesteal&&e.hp>0&&ye(e,e,n*e.career.lifesteal/100,`lifesteal`,!0),t.special===`counter`&&t.hp>0&&e.hp>0&&he(e,Math.max(1,Math.round(n*rr.counterPct/100)),t,{special:`counter`}),e.career?.weakenOnHit&&t.hp>0&&e.hp>0&&o(e.career.weakenOnHit)&&(t.weakened=3,p(`status`,`${t.name} is put on a performance plan (attack down).`,{actor:e.id,target:t.id,special:`weaken`}))}let Te=e=>!!(e.poison||e.burn||e.bleed||e.shock>0||e.frozen>0||e.stunned>0||e.weakened>0||e.charmed);function Ee(e){e.poison=null,e.burn=null,e.bleed=null,e.shock=0,e.frozen=0,e.stunned=0,e.weakened=0,e.charmed=0}let et=e=>e.reduce((e,t)=>t.hp/t.maxHp<e.hp/e.maxHp?t:e);function tt(e){if(e.career?.cleanseOnce&&!e.cleanseUsed){let t=h(e.side).filter(Te);if(t.length){let n=et(t);e.cleanseUsed=!0,Ee(n),p(`status`,`${e.name} files the paperwork: ${n.name} is cured.`,{actor:e.id,target:n.id,special:`cleanse`})}}if(!e.charmed)return!1;e.charmed=0;let t=h(e.side).filter(t=>t!==e);if(!t.length)return p(`status`,`${e.name} is charmed and forgets what they were doing.`,{actor:e.id,target:e.id,special:`charmed`}),!0;let n=t[0];return p(`action`,`${e.name} is charmed and turns on ${n.name}!`,{actor:e.id,target:n.id,special:`charmed`}),k(e,n,1,`charmed`),!0}function nt(e,t){switch(e.special){case`charm`:return k(e,t,1,`charm`),t.hp>0&&(t.charmed=1,p(`status`,`${t.name} is charmed!`,{actor:e.id,target:t.id,special:`charm`})),!0;case`raise`:{let t=s.filter(t=>t.side===e.side&&t!==e&&t.hp<=0);if(!e.raiseUsed&&t.length){let n=t[0];return e.raiseUsed=!0,Ee(n),n.gauge=0,n.hp=Math.max(1,Math.round(n.maxHp*rr.raiseHpPct/100)),p(`heal`,`${e.name} raises ${n.name} back onto the payroll!`,{actor:e.id,target:n.id,amount:n.hp,special:`raise`}),!0}let n=et(h(e.side));return n.hp<n.maxHp&&(ye(e,n,e.stats.mag*2.2,`heal_ally`),!0)}case`gaze`:return A(e,g(e).reduce((e,t)=>Math.max(t.stats.atk,t.stats.mag)>Math.max(e.stats.atk,e.stats.mag)?t:e),`freeze`,0),k(e,t,1,`gaze`),!0;case`howl`:for(let t of h(e.side))t.howl=rr.howlActions;return p(`status`,`${e.name} howls. The whole crew hits harder!`,{actor:e.id,special:`howl`}),k(e,t,1,`howl`),!0;case`scream`:{let t=0;for(let n of g(e))o(rr.screamChance)&&(n.stunned=Math.max(n.stunned,1),t+=1,p(`status`,`${n.name} is stunned by the scream!`,{actor:e.id,target:n.id,special:`scream`}));return t||p(`status`,`${e.name} screams. Nobody flinches.`,{actor:e.id,special:`scream`}),!0}case`cleanse`:{let t=h(e.side),n=t.filter(Te),r=n.length?et(n):et(t);return!n.length&&r.hp>=r.maxHp?!1:(n.length&&(Ee(r),p(`status`,`${e.name} cleanses ${r.name}.`,{actor:e.id,target:r.id,special:`cleanse`})),ye(e,r,e.stats.mag*rr.cleanseHealMag,`cleanse`),!0)}case`multi`:for(let t=0;t<rr.multiHits;t++){let t=g(e);if(!t.length)break;k(e,t[Math.floor(a.nextFloat()*t.length)],rr.multiScale,`multi`)}return!0;case`poison`:if(!e.career?.poisonStack)return!1;if(k(e,t,1,`poison`),t.hp>0){let n=Math.max(1,Math.round(e.stats.atk*.25));t.poison={ticks:3,damage:(t.poison?.damage??0)+n,from:e.id}}return!0;default:return!1}}let rt=r.incidents?Ce(n,er):null,it=[],at=null,ot=!1,st=e=>e.reduce((e,t)=>!e||Math.max(t.stats.atk,t.stats.mag)>Math.max(e.stats.atk,e.stats.mag)?t:e,void 0);function ct(e,t,n){for(let r of e){let e=r.hp;i&&be(r,r.maxHp*n/100*ce(r))||(r.hp=Math.min(r.maxHp,r.hp+Math.round(r.maxHp*n/100*C()*(i?ce(r):1))),r.hp>e&&p(`heal`,`${r.name} recovers ${r.hp-e} HP.`,{target:r.id,amount:r.hp-e,special:t}))}}function lt(e){p(`incident`,Tn[e].fire,{special:e,incident:e,phase:`fire`}),it.push({at:ut,id:e});let t=h(`crew`),n=h(`enemy`),r=[...t,...n];switch(e){case`fire_drill`:for(let e of r)e.drill=1;break;case`coffee_break`:ct(t,e,wn.healPct);break;case`team_building`:ct(n,e,wn.heroHealPct);break;case`hr_complaint`:for(let e of n)e.shield=0,e.gauge=Math.min(e.gauge,0);break;case`double_shift`:for(let e of t)e.gauge+=1e3;break;case`walkout`:for(let e of t)e.gauge=Math.min(e.gauge,0);break;case`audit`:case`performance_review`:{let r=st(e===`audit`?n:t);r&&(r.stunned=Math.max(r.stunned,1),p(`status`,`${r.name} is stunned (${Tn[e].name}).`,{target:r.id,special:`stun`}));break}case`power_cut`:for(let e of r)e.noCrit=wn.durationTurns;break;case`mandatory_fun`:for(let e of r)e.fun=wn.durationTurns}}let ut=0;for(;h(`crew`).length&&h(`enemy`).length&&b(ut)<F.maxActions;){let e=s.filter(e=>e.hp>0),t=e[0],n=1/0;for(let r of e){let e=Math.max(0,1e3-r.gauge)/Math.max(1,r.stats.spd);e<n-1e-9&&(n=e,t=r)}for(let t of e)t.gauge+=n*Math.max(1,t.stats.spd);t.gauge-=1e3;let r={noCrit:t.noCrit??0,fun:t.fun??0};if(Se(t),r.noCrit&&t.noCrit&&--t.noCrit,r.fun&&t.fun&&--t.fun,ot)--t.actions;else{if(ut+=1,rt&&it.length<3&&h(`crew`).length&&h(`enemy`).length&&b(ut)<F.maxActions){if(ut%5==4)at=En(rt),p(`incident`,Tn[at].warn,{special:at,incident:at,phase:`warn`});else if(ut%5==0&&at){let e=at;at=null,lt(e)}}_>0&&b(ut)>=_&&b(ut-1)<_&&h(`crew`).length&&h(`enemy`).length&&p(`status`,`OVERTIME! Everyone hits harder and heals less.`,{special:`overtime`}),ut===v&&v>0&&h(`crew`).length&&h(`enemy`).length&&p(`status`,`SUDDEN DEATH! Every hit counts ${y}× and heals ${+(y**F.suddenDeathHealExp).toFixed(1)}× until the shift ends.`,{special:`sudden_death`})}}let dt=h(`crew`).length>0,ft=h(`enemy`).length>0,pt=dt&&ft,mt=dt&&!ft?`crew`:`enemy`;return p(`end`,pt?`Overtime! Your exhausted crew clocks out and the adventurers push through.`:mt===`crew`?`Shift saved! The adventurers are out.`:`Your crew has been cleared out.`),{units:s.map(e=>({id:e.id,side:e.side,name:e.name,kind:e.kind,maxHp:e.maxHp,boss:e.boss,slot:e.slot,...e.look?{look:e.look}:{}})),events:c,winner:mt,retreat:pt,actions:ut,...r.stance&&r.stance!==`balanced`?{stance:r.stance}:{},...rt?{incidents:it}:{},crewHp:Object.fromEntries(s.filter(e=>e.side===`crew`).map(e=>[e.id,e.hp])),kills:d,revivesUsed:u,bonusGold:f,finalHp:Object.fromEntries(s.map(e=>[e.id,e.hp]))}}var ar={BASE_URL:`./`,DEV:!1,MODE:`production`,PROD:!0,SSR:!1},or=ar?.VITE_PREVIEW===`1`,sr=or||ar?.MODE===`test`,cr={endless:or,liveEvents:or,bestiary:or,store:or,intro:!0,caps:or,econV2:or,currencyMerge:or,rivalLadder:!0,recruitTiers:!0,trueScale:!0,names2:!0,leapfrog:!0,buildingLevels:or,acts:!0,townCompact:!0,raidCalm:or,flatHires:or};({...cr});var lr={},ur=function(){if(!sr)return{};try{let e=new URLSearchParams(globalThis.location?.search??``).get(`features`);return Object.fromEntries((e??``).split(`,`).filter(e=>e in cr).map(e=>[e,!0]))}catch{return{}}}(),dr=e=>lr[e]??ur[e]??cr[e]===!0,fr=null,pr=1,mr=()=>dr(`econV2`),hr=()=>mr()?{econ:2}:{},gr={get enabled(){return fr??(dr(`econV2`)&&pr===2)},set enabled(e){fr=e},lateFrom:4,potLateGrowth:1.42,branchLateGrowth:1.42,curve:{decades:[Math.log10(150),Math.log10(150)+2,Math.log10(150)+4],cycleStep:3,cycleEnd:13,taperStep:1,taperEnd:200,tailStep:.05,maxDecades:280,rankLateFrom:7,levelGrowth:1.13,wallGrowth:1,raidsPerHour:10,wallHours:1/3,earlyWallHours:1/12,earlyWallUntil:5,par:40,nearAt:.8,weight:{rank:1,trap:1,crew:1.5,gear:1.2,branch:2,remodel:3},readyRead:.6,goldTimes:10,sinksOnLadder:!0},hero:{early:[1,1.35,1.3,1.15],lateDungeonPower:1.53,lateHpPower:1.56},partners:{base:3,power:2.2,sharePct:3,unlockDungeon:5}};function _r(e){let t=gr.curve,n=Math.max(1,Number.isFinite(e)?Math.floor(e):1),r=t.decades,i=r.length;if(n<=i)return r[n-1];let a=(e,t)=>Math.max(0,Math.min(n,t)-e);return Math.min(t.maxDecades,r[i-1]+t.cycleStep*a(i,t.cycleEnd)+t.taperStep*a(Math.max(i,t.cycleEnd),t.taperEnd)+t.tailStep*Math.max(0,n-Math.max(i,t.cycleEnd,t.taperEnd)))}var vr=e=>{let t=Math.max(1,Number.isFinite(e)?e:1),n=Math.floor(t),r=t-n;return 10**(_r(n)+r*(_r(n+1)-_r(n))-_r(1))},yr={branches:!1,trayHours:.5,takingsScale:1},br=`{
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
      ],
      "dialogue": {
        "intro": [
          "I’m here for the inspection. Please keep your swords visible.",
          "This is a site visit. The shield is standard issue.",
          "I’ll lead. I’m the only one licensed to open doors.",
          "I’m here to check whether your warnings are clearly marked.",
          "My guild sent me to observe. It also lent me a sword.",
          "Would the person responsible for this stairwell step forward?",
          "I’m inspecting the premises. I’ll start with the perimeter.",
          "Please confirm that your drawbridge has an emergency release.",
          "I’m going to need a clear path and the name of your supervisor.",
          "This route was signed off yesterday. I brought the signature.",
          "We’ve come to check your exits. Stay by the one you know.",
          "The guild requires a report. I prefer to inspect in person."
        ],
        "midLine": [
          "That was an unmarked hazard. I’m adding it to the report.",
          "I checked the door. Nobody said to check the ceiling.",
          "Hold formation. We can argue about the signage later.",
          "The handrail was decorative. I’ll be describing that in detail.",
          "I’d call for a recess if there were somewhere safe to stand.",
          "My shield has documented more hazards than my assistant.",
          "Your staff followed procedure. I’m concerned about the procedure.",
          "I found the emergency exit. It appears to be a theory.",
          "These conditions warrant a second page.",
          "I can see where someone signed this off with their eyes closed.",
          "The risk assessment is getting heavier. So is my shield.",
          "I was told to expect a routine inspection. I brought a spare pen."
        ],
        "heroesWin": [
          "I’ll sign for the haul. I’m still writing up the stairwell.",
          "Inspection complete. I’ve taken the loose assets into custody.",
          "I’ll return this key when the door meets code.",
          "We’ve secured the valuables. Please keep the exit clear.",
          "The premises are secure. I would like a chair.",
          "I collected evidence. The sack required a second strap.",
          "Record the gold under recovered property.",
          "We passed the checks that mattered. The floor did poorly."
        ],
        "heroesLose": [
          "I’m closing this inspection. We need a clear exit.",
          "Mark the route we took. A second team may need it.",
          "We’ve gathered enough evidence. Nobody take another step forward.",
          "I’ve called a withdrawal. Take the shortest marked exit.",
          "My shield needs work. That goes in the report too.",
          "We’ll submit what we found. Start with the hazards we can prove.",
          "I’ll need a fresh crew and a more accurate diagram.",
          "I underestimated the site. Put my name beside that finding."
        ]
      }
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
      ],
      "dialogue": {
        "intro": [
          "I have prepared a demonstration. Where is the least flammable table?",
          "I’m conducting fieldwork. Please keep the exits unblocked.",
          "I’d like a volunteer with a clear opinion on lightning.",
          "My research grant covers reagents and one unforeseen door.",
          "I was sent to verify a result. Your ceiling may have to participate.",
          "I have a theory about your wards. I brought practical equipment.",
          "I’ll begin with a small spell. Please tell me what small means here.",
          "The lecture hall was booked. We’ll be using your corridor.",
          "I need an empty bench, a steady flame and a change of socks.",
          "I’m investigating the edge cases. That is why I wore gloves.",
          "The guild approved field research. Nobody specified a field.",
          "I have a question about your wards. It may be quicker to show you."
        ],
        "midLine": [
          "The preliminary results suggest I need a longer wand.",
          "I am revising my opinion of the floor.",
          "That is interference. I can identify it much more easily from here.",
          "Please hold that position. I’m measuring the distance.",
          "The temperatures are higher than my estimate. Note the estimate.",
          "This is the practical portion of the examination.",
          "I need a clear line of sight. Your sentry seems to know that.",
          "My spell has an appendix. I hoped not to read it aloud.",
          "Your wards are doing excellent work. Who calibrated them?",
          "Nobody touch the chalk marks. They are the organized part.",
          "I’m increasing the distance between me and the experiment.",
          "Is that a second ward? We should have brought graph paper."
        ],
        "heroesWin": [
          "The experiment paid for itself. I’ll tell the bursar.",
          "I got the result I needed. The gold is a separate result.",
          "We’ll carry these samples out before we write the conclusion.",
          "The wards stopped responding. I have enough to reproduce this.",
          "Put the findings in the stiff folder. Put the coins in the other one.",
          "I’m pleased with the outcome. My shoes are another matter.",
          "The funding committee will find the evidence unusually heavy.",
          "I’ll publish the findings once I’ve checked the numbers."
        ],
        "heroesLose": [
          "The theory needs work. So do I.",
          "Save the notes. We can replace the flasks.",
          "Let’s leave the apparatus until we can move it safely.",
          "The wards held. I have enough for a second proposal.",
          "We’ll get better observations from farther away.",
          "Close the notebook. We’re taking this experiment back indoors.",
          "Please remind me which assumption I called obvious.",
          "I have enough data to cancel the demonstration."
        ]
      }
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
      ],
      "dialogue": {
        "intro": [
          "I’ve brought bandages and a grievance for the gods.",
          "Let’s go in together. I have one hand free for healing.",
          "I’m here on temple business. May I see the donations register?",
          "I’ll hear confessions when we’re past the front door.",
          "I’ve prayed for safe passage. I’ve also packed a splint.",
          "Please show me to the least crowded place to set a stretcher.",
          "I’m the chaplain. I’ll need your names for the prayer list.",
          "The gods ask that we begin in peace. I’ll give them a moment.",
          "I’m carrying a letter of introduction and an unusually sturdy mace.",
          "I’m checking reports of suffering. I’ll start with the stairwell.",
          "The temple sent first aid. I’m the part that walks.",
          "I’ll be taking prayer requests once we’ve found a quiet corner."
        ],
        "midLine": [
          "I’ve filed a grievance with the gods about that door.",
          "Come closer. I can’t reach you with a blessing from here.",
          "I can treat the bruise. The door remains a pastoral concern.",
          "The gods heard that. Their attention is a separate matter.",
          "I’m keeping a list of things we will forgive later.",
          "Please stay near the light. I need to see where it hurts.",
          "That prayer got through. I recognized the sigh on the other end.",
          "I’ve asked for divine assistance. We should carry on meanwhile.",
          "If you can walk, help someone who can’t.",
          "I’m willing to hear a confession. Keep it to the relevant events.",
          "I asked for a sign. Next time I’ll specify one with words.",
          "Hold still. I’m doing the kind of miracle that needs a bandage."
        ],
        "heroesWin": [
          "I’ll thank the gods in person. There’s a loose stair I’d like to mention.",
          "That concludes the visit. Let’s see who needs a clean bandage.",
          "We’ve recovered the offering. I’ll ask the temple to check the receipt.",
          "First we get everyone out. Then we count the blessings.",
          "We’ve made it through. I’d like to say a short prayer.",
          "I’ll give the temple the good news after I’ve dressed these wounds.",
          "Put the charity box down gently. I’m still using both hands.",
          "The temple can file this under answered petitions."
        ],
        "heroesLose": [
          "I can carry the kit. Who needs an arm?",
          "We’re leaving together. Tell me if you need to stop.",
          "I’ll hear the rest of your account somewhere safe.",
          "The temple can wait. We’re getting everyone out.",
          "I’ve asked for help. Until it arrives, stick with me.",
          "We can offer thanks from the other side of this door.",
          "Tell the gods I’ll resubmit once I’ve changed the dressing.",
          "No more petitions today. I’m taking you to the infirmary."
        ]
      }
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
      ],
      "dialogue": {
        "intro": [
          "I was told the door had no key. I brought a second opinion.",
          "We’re here about the petty cash. I’d prefer to speak to it directly.",
          "You can save the tour. I already noticed the back stairs.",
          "I’m conducting an inventory in a personal capacity.",
          "I’ll need a minute alone with the lock.",
          "I’m here on behalf of an unnamed claimant. The claimant is me.",
          "I won’t keep you long. I know which drawer I need.",
          "I have a permit for this. Turning it over will spoil it.",
          "My name is on the visitor list in pencil. It’s a precaution.",
          "Is this the service entrance? Then my directions were excellent.",
          "Let’s discuss access. I’m flexible about how we get it.",
          "The guild calls this field acquisition. I just call it work."
        ],
        "midLine": [
          "I found the hidden latch. It has a very loud opinion.",
          "The lock was fine. It was the rug that betrayed me.",
          "There’s a spare key around here. Nobody label it for me.",
          "I can take that guard from behind. Keep them talking.",
          "I’ve learned enough about the alarm to avoid meeting it twice.",
          "Pass me the small tool. The convincing one.",
          "Someone counted that coin twice. I respect their ambition.",
          "There’s a faster way in. I’m working on the quieter part.",
          "I’d like a minute with whoever hid the hinge.",
          "I stepped exactly where the instructions said. Those were your instructions.",
          "That catch is spring-loaded. I have the spring now.",
          "Hold the lantern a little lower. I need to see the teeth."
        ],
        "heroesWin": [
          "I’ll send you a receipt once I’ve picked a name.",
          "The lock has agreed to a quiet settlement.",
          "I can make out a tidy inventory when we’re gone.",
          "Everything fits in the bag. I planned one thing correctly.",
          "Tell the guild the route was straightforward. I’ll handle questions.",
          "We should leave before anyone reconciles the ledger.",
          "I got the drawer open. I think that qualifies as disclosure.",
          "I’ll find a discreet place to count our takings."
        ],
        "heroesLose": [
          "I know the exit. I checked before I touched anything.",
          "I’m done with that lock. Take the open door.",
          "We’ve learned how the alarm works. That’s plenty for today.",
          "Leave the drawer. There’s a clear route back.",
          "I’ll be more careful where I stand next time.",
          "I can get us out. Keep your hands away from the latch.",
          "We got farther than the lock expected. We can stop there.",
          "I can explain the noise somewhere with fewer witnesses."
        ]
      }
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
      ],
      "dialogue": {
        "intro": [
          "I’ll take point. If I stop, look where I’m looking.",
          "That arch would make a good place to watch us from.",
          "I’ve brought a route sketch. Leave space for corrections.",
          "Please show me the exit before you show me the treasure.",
          "I’ll check the sightlines. Save the introductions for cover.",
          "I count doors on the way in. You can ask me why later.",
          "I’m here to survey the route. The arrows are for close calls.",
          "I’ll follow the marks above the waterline.",
          "I can tell where your last visitors stopped to think.",
          "We’ll move when I’ve checked the angles from here.",
          "This looks different from the map. Keep the map anyway.",
          "I’ll find out what that second set of footprints belongs to."
        ],
        "midLine": [
          "The left wall is clear. Stay close to it.",
          "I can see the hinge from here. Give me a little room.",
          "That sentry has moved. I can see the new footprints.",
          "One of those lights is moving against the draft.",
          "I have a clean line from here. Keep your heads down.",
          "There’s a draft behind that shelving. Remember the spot.",
          "I’ve marked the way back. Don’t lean on the chalk.",
          "Something crossed here since we came through.",
          "I can still see the exit from here. Let’s keep it that way.",
          "Wait for the guard to finish looking at the other door.",
          "I can hear them above us. Take your next step softly.",
          "That was the last straight stretch. Save a breath for the turn."
        ],
        "heroesWin": [
          "The way out is clear. I checked while you counted.",
          "We’ll take the same route back. I know where it narrows.",
          "I’ve marked the loose steps for whoever comes after us.",
          "I recovered some arrows. The guild can carry the rest.",
          "We can count the haul in daylight.",
          "Take the lighter bag uphill. I’ll bring up the rear.",
          "The map is good now. Mark where we actually turned.",
          "I’ll file the route while I can still remember every corner."
        ],
        "heroesLose": [
          "I see a way out. Follow my steps.",
          "Leave the heavy bag if it slows you. I have the route.",
          "We can still reach the last landing together.",
          "We’ll remember the signs we missed. First, out the door.",
          "I need someone watching behind me while I find the exit.",
          "Keep to the wall. We’ll be clear once we round the bend.",
          "I’ve marked where we turned back. We can study it later.",
          "That route is closed to us today. I know another way out."
        ]
      }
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
      ],
      "dialogue": {
        "intro": [
          "I’m here about the door. I’ll start with the hinges.",
          "The guild sent me with a small tool kit. This is it.",
          "I’ve come to collect a debt. Please point at something breakable.",
          "I read the instructions. I’m ready for the part with the axe.",
          "I represent the practical side of negotiations.",
          "I took the job because the door looked stubborn.",
          "Where do I sign? I’ve only brought the axe.",
          "Someone said a firm hand was needed. I brought both.",
          "I’ll carry the heavy bags. Show me where they are first.",
          "I’ve been briefed. The building is that way.",
          "I promised to be polite. That is why I knocked once.",
          "I’ve been sent to open a few doors. I charge by the hinge."
        ],
        "midLine": [
          "I was going to ask politely. The door started it.",
          "I’m making the doorway wider so we can all leave.",
          "That bolt was stronger than it looked. I respect that.",
          "I can hold this up for a while. Make it a short while.",
          "Give me a minute. This is a complicated bit of wood.",
          "I found the handle. It used to be part of the door.",
          "I can move the cabinet. Say where you want it.",
          "I’m trying a smaller swing. Everyone take a step back.",
          "Let the clerk write this down first.",
          "I’ve got a grip. Someone else find a way through.",
          "I’m ready to hear about the plan now.",
          "That hurt. I can tell you exactly which part."
        ],
        "heroesWin": [
          "I’ll carry the gold. Someone with clean hands take the receipt.",
          "I think we’re finished. The door certainly is.",
          "I’d like to get paid while my arms still work.",
          "Put the small bags in the big bag. I’ll take the big bag.",
          "The guild can use my axe mark as a signature.",
          "I’ll tell them the work was heavy for a good reason.",
          "I’ve finished the job. Now I’d like to sit down.",
          "We all made it. Put that above the amount we found."
        ],
        "heroesLose": [
          "I can’t open that one. Show me the other way out.",
          "I’m carrying whoever can’t walk. Someone grab my axe.",
          "That was enough swings. Let’s find fresh air.",
          "I’m keeping my hands free for the stairs.",
          "I came in first. I’ll be the last one out.",
          "Let’s stop. I can listen to the rest of the plan on the way.",
          "I thought I could hold it. Help me set it down.",
          "We’ll talk about the door when everyone is back."
        ]
      }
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
      ],
      "dialogue": {
        "intro": [
          "I’ve come for material. I brought my own accompanist.",
          "Would anyone object if I noted their last words in advance?",
          "I’m collecting local ballads. You may hear your own name.",
          "I’ll start quietly. Most audiences take a moment to settle.",
          "I’m looking for the person who wrote this dungeon’s opening number.",
          "I have a performance permit. I may have filled in the venue myself.",
          "Welcome to the rehearsal. Please keep the passage clear.",
          "I’m here to improve the acoustics. Let’s try a short verse.",
          "I only need one good story. I’ve left room for three.",
          "I’ll introduce us after I’ve learned how this room echoes.",
          "The guild paid for a song about this place. I came to check the rhymes.",
          "I’ve got the opening lines. Please feel free to make them inaccurate."
        ],
        "midLine": [
          "I have a rhyme for that. I’m struggling with the meter.",
          "If we make it out, I’ll shorten this verse.",
          "The echo is superb. I wish it would stop telling them where we are.",
          "I’m taking a breath here. Anyone else may join in.",
          "That’s a good final note. We have several rooms left.",
          "I need a quieter chord for sneaking. I’ll learn one later.",
          "We’ve reached the part where the audience gets nervous.",
          "I’d like to take that entrance again with fewer arrows.",
          "That sounded like percussion. Are we still attached to it?",
          "I can work that into the bridge. Find me somewhere to stand.",
          "We can skip to the chorus if the ceiling holds.",
          "Please don’t cue the finale until I’ve found the exit."
        ],
        "heroesWin": [
          "I have the last verse. Someone else carry the sack.",
          "I’ll tell the truth. It’s better than the ending I wrote.",
          "Leave the door open. I’d like to hear the final echo.",
          "The acoustics were good and the payment unusually direct.",
          "I’m crediting everyone who carried something.",
          "I’ll add a verse for the person who found the exit.",
          "We’ll divide the gold before we discuss performance royalties.",
          "That should fill a tavern. Let’s check who can still walk to one."
        ],
        "heroesLose": [
          "We’ll end the song here. Everyone can come back for the next verse.",
          "Make sure nobody gets left behind for dramatic effect.",
          "I’d rather have the band back than the instrument.",
          "I’ll tell them how we got out. Show me the route.",
          "There’s no shame in ending before the chorus.",
          "I’ve lost my place in the song. Can you point me to the door?",
          "Let’s step outside. We can decide how to end this later.",
          "That’s enough material. I’m taking the shortest way offstage."
        ]
      }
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
      ],
      "dialogue": {
        "intro": [
          "I’ve sworn to uphold the light. The guild gave me a checklist.",
          "I’m here to inspect your conduct. I’ll start with this entrance.",
          "The order sent a written warning. I brought a copy you can read at night.",
          "I’ve come to settle a matter of principle. Who keeps those here?",
          "My oath requires a fair hearing. I can make time for one.",
          "I’ll identify myself first. That’s how we do this in the order.",
          "I’m here on behalf of the light. The light asks for a well-lit stair.",
          "If you have any objections, please raise them before I raise the shield.",
          "I came to find out who signed this as a place of safe passage.",
          "I’m carrying two things of importance. My oath and the inspection form.",
          "I’ve vowed to protect my party. You can help by clearing the entrance.",
          "I’ll perform the oath here if the passage is wide enough."
        ],
        "midLine": [
          "I can uphold the oath and still object to that stair.",
          "Stay behind my shield. We’ll discuss motives when we’re safe.",
          "I’m noting which of your warnings were made in good faith.",
          "I’ve offered you fair notice. My arm is getting tired.",
          "A vow is easier to keep if the floor stays still.",
          "The order will ask what I saw. I’m looking very closely.",
          "There is still a peaceful way through this. Let me find it.",
          "I’ll keep the light here while you go around.",
          "I’ve seen enough to take a statement. I haven’t found a dry page.",
          "The shield is holding. The sermon can wait.",
          "I’ll answer for my own decision to open that door.",
          "I asked you to stand clear. I’m asking one more time."
        ],
        "heroesWin": [
          "Please record that we left the premises peacefully.",
          "I’ll take the evidence to the order. Take the gold to the scale.",
          "I’ve fulfilled the oath. Check on the people who helped me keep it.",
          "There’s a receipt for what we took. I signed it myself.",
          "I’ll file my findings once we’re all outside.",
          "I’m pleased we got through. I’ll give thanks before the report.",
          "The order will ask what we recovered. Get the ledger ready.",
          "I’ve signed the inspection. My shield can rest now."
        ],
        "heroesLose": [
          "My oath is to the party. We’re going out together.",
          "I can hold this door. Help each other across.",
          "We can try again once I’ve understood what I got wrong.",
          "We have enough room to withdraw. Please use it.",
          "We can finish the council’s report later. I’m checking on the crew.",
          "Leave the oath book if you need both hands.",
          "I’ll tell the order I called the retreat. I did.",
          "Keep moving toward the light at the entrance. I’m right behind you."
        ]
      }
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
          "We can skip the briefing.",
          "Doors are just walls that gave up.",
          "Warning signs are a suggestion."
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
          "Wait, is this insured?",
          "Has anyone read the terms and conditions?",
          "I brought a spare helmet. For the spare helmet."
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
          "Plenty of room for trouble.",
          "I could do this all day. Possibly twice.",
          "Hit me. No, really, I can take it."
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
          "Are we done yet?",
          "Already done! What did we do?",
          "Faster! Before the dungeon notices!"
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
          "You are welcome in advance.",
          "I have read the reviews. This place is average.",
          "Try to keep up, monsters."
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
          "I cannot feel my elbows.",
          "Is that floor tile looking at me?",
          "I will stand here. No, here. No, here."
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
          "Please do not crease the tome.",
          "I have annotated this dungeon in advance.",
          "The footnotes warned us about this."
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
          "I have done this for years.",
          "I was here first. Before the dungeon.",
          "Nobody tells me where to walk."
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
          "Let me finish my break.",
          "Wake me when there is treasure.",
          "Is there a lift?"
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
          "Please form an orderly queue.",
          "Step one: enter. Step two: see step one.",
          "I have a checklist for this."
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
          "Cue the ominous music!",
          "This is my moment. Please hold your applause.",
          "Tremble, for I have arrived! Eventually!"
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
          "I call dibs on the furniture.",
          "I smell gold. And possibly danger. Mainly gold.",
          "Everything not nailed down is a souvenir."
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
`,I=`{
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
`,xr=`{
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
`,Sr=`{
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
`,Cr=`[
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
`,wr=`{
  "schemaVersion": 1,
  "grades": [
    {
      "index": 0,
      "title": "Intern",
      "line": "Temporary badge issued. The coffee pot will show you around."
    },
    {
      "index": 1,
      "title": "Associate",
      "line": "Associate badge issued. Open Crew to choose a career path."
    },
    {
      "index": 2,
      "title": "Specialist",
      "line": "Specialist badge issued. The desk drawer is now specialist equipment."
    },
    {
      "index": 3,
      "title": "Senior Specialist",
      "line": "Senior Specialist. Colleagues may now ask if you have a minute."
    },
    {
      "index": 4,
      "title": "Lead",
      "line": "Lead badge issued. The late-shift sheet has a new name at the top."
    },
    {
      "index": 5,
      "title": "Principal",
      "line": "Principal. You can sign the form that requests more forms."
    },
    {
      "index": 6,
      "title": "Distinguished",
      "line": "Distinguished. The clerk had to widen the nameplate."
    },
    {
      "index": 7,
      "title": "Legend",
      "line": "Legend. The old nameplate has gone into the archive."
    },
    {
      "index": 8,
      "title": "Legendary Distinction",
      "line": "Distinction recorded. The binder gets a new tab."
    }
  ],
  "paths": {
    "goblin_grunt": {
      "enforcer": {
        "name": "Enforcer",
        "flavor": "Looks for a weak spot. Calls it a performance review."
      },
      "safety_inspector": {
        "name": "Safety Inspector",
        "flavor": "Calibrates every trap before declaring the corridor open."
      },
      "foreman": {
        "name": "Foreman",
        "flavor": "Gets a new hinge through Procurement by filing it with the old invoice."
      }
    },
    "slime_intern": {
      "absorption": {
        "name": "Absorption Specialist",
        "flavor": "Clocks in behind a cushion of overtime jelly."
      },
      "recycling": {
        "name": "Recycling Specialist",
        "flavor": "Filters spare bones from the cleanup slurry and sorts them by size."
      },
      "sanitation": {
        "name": "Sanitation Lead",
        "flavor": "Lifts a coworker's lingering curses and leaves the floor squeaky."
      }
    },
    "goblin_shaman": {
      "arcane_auditor": {
        "name": "Arcane Auditor",
        "flavor": "Finds the gap in every ward the way an auditor finds a missing receipt."
      },
      "elemental_tech": {
        "name": "Elemental Technician",
        "flavor": "Tunes the crew's raid spells to the setting marked Do Not Touch."
      },
      "ritual_coordinator": {
        "name": "Ritual Coordinator",
        "flavor": "Leaves a recovery circle on the floor for the crew after each fight."
      }
    },
    "skeleton_clerk": {
      "claims_medic": {
        "name": "Claims Medic",
        "flavor": "Patches coworkers with a roll of bandages and an approved expense code."
      },
      "records_archivist": {
        "name": "Records Archivist",
        "flavor": "Turns each raid into a training file the crew can learn from."
      },
      "compliance": {
        "name": "Compliance Officer",
        "flavor": "Serves an injunction that takes the force out of weapons and spells."
      }
    },
    "mimic_accountant": {
      "revenue_collector": {
        "name": "Revenue Collector",
        "flavor": "Counts the coins with its teeth. The till balances every time."
      },
      "vault_custodian": {
        "name": "Vault Custodian",
        "flavor": "Puts a lock on the vault and a less friendly lock inside it."
      },
      "procurement": {
        "name": "Procurement Lead",
        "flavor": "Inspects the haul and occasionally finds a better item in the packing."
      }
    },
    "imp_marketing": {
      "campaign_blaster": {
        "name": "Campaign Blaster",
        "flavor": "Targets a single hero and calls the splash campaign reach."
      },
      "brand_hexer": {
        "name": "Brand Hexer",
        "flavor": "A well-placed review takes the confidence out of a hero's swing."
      },
      "pr_director": {
        "name": "PR Director",
        "flavor": "Turns a routine memo into an invoice the dungeon can collect."
      }
    },
    "ogre_bouncer": {
      "enforcer": {
        "name": "Enforcer",
        "flavor": "Steps into the line of fire and asks the front of the line for ID."
      },
      "security": {
        "name": "Security Specialist",
        "flavor": "Pads the uniform against sharp objects and sharper spells."
      },
      "shift_marshal": {
        "name": "Shift Marshal",
        "flavor": "Keeps the crew moving with the urgency of a closing announcement."
      }
    },
    "spider_hr": {
      "toxic_relations": {
        "name": "Toxic Relations",
        "flavor": "Each complaint adds another dose to the case file."
      },
      "benefits": {
        "name": "Benefits Specialist",
        "flavor": "A better benefits package puts some spring in every leg on the shift."
      },
      "recruitment": {
        "name": "Recruitment Lead",
        "flavor": "Hires within budget by posting the same vacancy on every strand."
      }
    },
    "hellhound_courier": {
      "express": {
        "name": "Express Delivery",
        "flavor": "Takes the shortest route even when the floor plan says Laundry."
      },
      "pack_leader": {
        "name": "Pack Leader",
        "flavor": "The crew hits harder when the courier sets the pace."
      },
      "bloodhound": {
        "name": "Bloodhound",
        "flavor": "Claims a little health back with each signed bite receipt."
      }
    },
    "gargoyle_night_guard": {
      "stone_wall": {
        "name": "Stone Wall",
        "flavor": "Fortifies the stonework on its own time. The uniform still fits."
      },
      "watchman": {
        "name": "Watchman",
        "flavor": "Clocks in under a protective stone visor before the doors open."
      },
      "rooftop_patrol": {
        "name": "Rooftop Patrol",
        "flavor": "Watches the vault from the cornice nobody thought to check."
      }
    },
    "kobold_trap_technician": {
      "rigging": {
        "name": "Rigging Engineer",
        "flavor": "Tensions the springs to give every dungeon trap a firmer handshake."
      },
      "maintenance": {
        "name": "Maintenance Lead",
        "flavor": "Keeps upgrade costs down with a drawer of salvaged spare parts."
      },
      "demolitions": {
        "name": "Demolitions Expert",
        "flavor": "Finds the weak seam in plate or enchantment without lifting the hood."
      }
    },
    "orc_union_rep": {
      "shop_steward": {
        "name": "Shop Steward",
        "flavor": "Negotiates a sturdier shift for everyone on the crew."
      },
      "strike_organiser": {
        "name": "Strike Organiser",
        "flavor": "Puts extra force behind each strike after the vote is counted."
      },
      "bargaining": {
        "name": "Collective Bargaining",
        "flavor": "Brings home more raid gold under a narrowly worded contract."
      }
    },
    "mummy_records_clerk": {
      "archive_keeper": {
        "name": "Archive Keeper",
        "flavor": "Files each raid where the staff can learn from it."
      },
      "preservation": {
        "name": "Preservation Expert",
        "flavor": "Adds durable wrap and a note asking colleagues to keep dry."
      },
      "curse_dept": {
        "name": "Curse Department",
        "flavor": "Sometimes slips a weakening curse in with the returned forms."
      }
    },
    "gremlin_it": {
      "network_admin": {
        "name": "Network Admin",
        "flavor": "Gets more out of every raid spell after routing it through the good cable."
      },
      "patch_tuesday": {
        "name": "Patch Tuesday",
        "flavor": "Runs a recovery patch on the crew after every fight."
      },
      "hacker": {
        "name": "Penetration Tester",
        "flavor": "Finds the unpatched seam in armour and magical wards."
      }
    },
    "cultist_compliance_officer": {
      "ritual_auditor": {
        "name": "Ritual Auditor",
        "flavor": "Checks every healing rite against the current edition of the manual."
      },
      "policy_enforcer": {
        "name": "Policy Enforcer",
        "flavor": "An obscure clause makes armour and wards less effective on this shift."
      },
      "tithe_collector": {
        "name": "Tithe Collector",
        "flavor": "Adds a small ritual fee to the gold collected after a raid."
      }
    },
    "wisp_consultant": {
      "strategy": {
        "name": "Strategy Consultant",
        "flavor": "Points the crew toward the soft spots, then submits a travel claim."
      },
      "lead_generation": {
        "name": "Lead Generation",
        "flavor": "Occasionally talks a haul item into a more promising market segment."
      },
      "smoke_mirrors": {
        "name": "Smoke and Mirrors",
        "flavor": "Leaves attacks swinging through the slide the wisp was just on."
      }
    },
    "succubus_sales_rep": {
      "closer": {
        "name": "Closer",
        "flavor": "Knows the moment a hero's guard drops and the deal can be signed."
      },
      "upsell": {
        "name": "Upsell Specialist",
        "flavor": "Sells the raid a premium package and pockets the difference."
      },
      "retention": {
        "name": "Retention Specialist",
        "flavor": "Renews some of her health with every hit that lands."
      }
    },
    "lich_accountant": {
      "ledger_keeper": {
        "name": "Ledger Keeper",
        "flavor": "Closes each fight with extra bones sitting neatly in the asset column."
      },
      "undying_assets": {
        "name": "Undying Assets",
        "flavor": "Starts behind a shield backed by long-term skeletal reserves."
      },
      "deferred_comp": {
        "name": "Deferred Compensation",
        "flavor": "Issues a health payment to the crew after they clock out of a fight."
      }
    },
    "minotaur_middle_manager": {
      "performance": {
        "name": "Performance Manager",
        "flavor": "Gets the whole crew hitting harder with a brisk hallway check-in."
      },
      "escalation": {
        "name": "Escalation Path",
        "flavor": "Puts heavier blows through the fast lane in the org chart."
      },
      "maze_planner": {
        "name": "Maze Planner",
        "flavor": "Cuts the budget for room and trap upgrades by reusing sound walls."
      }
    },
    "werewolf_night_lead": {
      "pack_mentality": {
        "name": "Pack Mentality",
        "flavor": "The pack strikes harder when the shift lead keeps it together."
      },
      "full_moon": {
        "name": "Full Moon Overtime",
        "flavor": "Makes critical hits count when the late shift runs into overtime."
      },
      "night_watch": {
        "name": "Night Watch",
        "flavor": "Moves out of the way before the attack clocks in."
      }
    },
    "banshee_receptionist": {
      "front_desk": {
        "name": "Front Desk",
        "flavor": "Slows heroes down by asking them to check in again."
      },
      "hold_music": {
        "name": "Hold Music",
        "flavor": "Put through to a stronger raid spell by the power of the hold queue."
      },
      "call_screening": {
        "name": "Call Screening",
        "flavor": "Starts each fight protected behind a very firm Please Hold sign."
      }
    },
    "plague_doctor": {
      "occupational_health": {
        "name": "Occupational Health",
        "flavor": "Makes the healing go further with a properly measured dose."
      },
      "quarantine": {
        "name": "Quarantine Officer",
        "flavor": "Clears a coworker's symptoms before the first incident report reaches HR."
      },
      "field_medic": {
        "name": "Field Medic",
        "flavor": "Checks the crew after each fight and patches them up in the corridor."
      }
    },
    "brimstone_golem_doorman": {
      "bouncer_protocol": {
        "name": "Bouncer Protocol",
        "flavor": "Takes extra punishment in a coat rated for difficult guests."
      },
      "heat_shield": {
        "name": "Heat Shield",
        "flavor": "Keeps hostile magic out with insulation tucked under the collar."
      },
      "furnace_duty": {
        "name": "Furnace Duty",
        "flavor": "Runs the dungeon's traps hot enough to leave an impression."
      }
    },
    "wraith_auditor": {
      "forensic": {
        "name": "Forensic Auditor",
        "flavor": "Looks through defensive layers for the discrepancy that matters."
      },
      "hostile_review": {
        "name": "Hostile Review",
        "flavor": "Sometimes leaves a target too rattled to swing as hard."
      },
      "ghost_writer": {
        "name": "Ghost Writer",
        "flavor": "Drafts memos with better payouts and no finger marks on the envelopes."
      }
    },
    "fallen_angel_chaplain": {
      "last_rites": {
        "name": "Last Rites",
        "flavor": "A stronger recovery prayer is now part of the benefits package."
      },
      "guardian": {
        "name": "Guardian Angel",
        "flavor": "Watches the crew's backs with a very practical blessing."
      },
      "benediction": {
        "name": "Benediction",
        "flavor": "Leaves a blessing on the shift report to speed recovery after a fight."
      }
    },
    "beholder_auditor": {
      "eye_for_detail": {
        "name": "Eye for Detail",
        "flavor": "Finds exposed seams even while filing the previous finding."
      },
      "oversight": {
        "name": "Oversight Committee",
        "flavor": "Subjects heroes to an inquiry that saps both muscle and spellwork."
      },
      "many_eyed": {
        "name": "Many-Eyed Review",
        "flavor": "Copies every other hero in on the findings whenever the special lands."
      }
    },
    "djinn_concierge": {
      "wish_fulfilment": {
        "name": "Wish Fulfilment",
        "flavor": "A modest service fee adds to the raid's gold."
      },
      "room_service": {
        "name": "Room Service",
        "flavor": "Sends a restorative tray to the crew after a fight."
      },
      "lamp_upgrade": {
        "name": "Lamp Upgrade",
        "flavor": "Sometimes brings back a better grade of loot with the same claim ticket."
      }
    },
    "chimera_liaison": {
      "cross_functional": {
        "name": "Cross-Functional Lead",
        "flavor": "Brings the whole crew up to standard after the heads agree on one."
      },
      "three_heads": {
        "name": "Three Heads Better",
        "flavor": "The department heads put a little more weight behind every swing."
      },
      "synergy": {
        "name": "Synergy Officer",
        "flavor": "Turns a joint planning session into stronger raid spells."
      }
    },
    "hydra_board_member": {
      "hostile_takeover": {
        "name": "Hostile Takeover",
        "flavor": "The board can absorb more damage between emergency votes."
      },
      "portfolio": {
        "name": "Diversified Portfolio",
        "flavor": "Shares the board's reserves so the rest of the crew can stay standing."
      },
      "golden_parachute": {
        "name": "Golden Parachute",
        "flavor": "Starts every fight behind a protection clause with a gold seal."
      }
    },
    "dragon_cfo": {
      "treasure_hoarder": {
        "name": "Treasure Hoarder",
        "flavor": "Converts a good raid into an even better gold statement."
      },
      "fire_sale": {
        "name": "Fire Sale",
        "flavor": "A special starts the sale, and the heat reaches every aisle."
      },
      "audit_committee": {
        "name": "Audit Committee",
        "flavor": "Pierces armour and wards when the dragon finds a gap in the paperwork."
      }
    },
    "kraken_logistics_chief": {
      "supply_chain": {
        "name": "Supply Chain",
        "flavor": "Keeps spare bones moving from every fight to the stockroom."
      },
      "deep_logistics": {
        "name": "Deep Logistics",
        "flavor": "Sets a brisker pace for every coworker on the loading crew."
      },
      "freight": {
        "name": "Freight Handler",
        "flavor": "Reinforces the chief's harness with straps rated for heavy cargo."
      }
    },
    "archdemon_vp": {
      "executive_presence": {
        "name": "Executive Presence",
        "flavor": "The whole crew works better when the VP stops by the floor."
      },
      "restructuring": {
        "name": "Hostile Restructuring",
        "flavor": "Strips layers of armour and resistance from the visiting department."
      },
      "stock_options": {
        "name": "Stock Options",
        "flavor": "Pays out a better share of the dungeon's raid gold."
      }
    }
  },
  "choose": [
    "Choose a career path for this employee. Their post stays the same.",
    "Pick a specialty for this Associate. The first choice is free.",
    "Choose the duties to add to the personnel file.",
    "File a career path now, or leave it open. Switching paths costs gems."
  ],
  "promotion": [
    "Merger filed. The keeper moves up one rarity.",
    "Merger complete. Issue the higher-rarity badge to the keeper.",
    "Merger approved. Keep one personnel file and stamp it at the new rarity.",
    "Merger filed under Combined Operations."
  ],
  "renewal": {
    "offer": [
      "This employee is at the cap. Spend souls to restart at level 1 with a star, or keep the level.",
      "Renewal is available. The employee restarts at level 1 with a star and keeps their career path.",
      "Renewal is optional. The employee restarts at level 1 with a star and keeps their gear.",
      "Keep this employee’s level, or spend souls on Renewal for a star and a higher cap."
    ],
    "ceremony": [
      "Renewal filed. Level 1 and a new star. The name and gear stay in the file.",
      "The star is on the badge. The old uniform still fits.",
      "The employee restarts at level 1, keeps their path and earns a star.",
      "Renewal complete. Issue a second line on the badge for the new star."
    ]
  }
}
`,Tr=`{
  "schemaVersion": 1,
  "pages": [
    { "id": "knight", "title": "Knights on Record", "subtitle": "Index every shield dent under the door that caused it." },
    { "id": "mage", "title": "Arcane Correspondence", "subtitle": "File the spell apart from the scorch mark." },
    { "id": "cleric", "title": "Divine Receipts", "subtitle": "Attach the donation receipt before the prayer is countersigned." },
    { "id": "rogue", "title": "Recovered Statements", "subtitle": "Several signatures were returned without their pockets." },
    { "id": "ranger", "title": "Trail Reports", "subtitle": "Pin the map flat and circle the way out." },
    { "id": "barbarian", "title": "Structural Incident Files", "subtitle": "The axe is evidence. File it on the bottom shelf." },
    { "id": "bard", "title": "Performance Reviews", "subtitle": "Put the reviews in the folder marked Paid in Applause." },
    { "id": "paladin", "title": "Seals of Office", "subtitle": "Press the official seal flat before turning the page." },
    { "id": "special", "title": "Special Cases", "subtitle": "Story parties and champions get the sleeves with reinforced corners." }
  ],
  "cards": {
    "story:1:the-one-man-committee": { "blurb": "Garran Bonkfirst came for his lunchbox. The minutes record a unanimous vote, an axe and repeated requests for a recess." },
    "story:1:the-unpaid-investigators": { "blurb": "The clerics asked for tea and a donation receipt. They agreed the furniture was an unreliable witness." },
    "story:1:the-pocket-patrol": { "blurb": "Tessa checked the ceiling twice. Finn was ready to calculate interest on the missing insurance deposit." },
    "story:1:the-platinum-inspectors": { "blurb": "Dame Terribly Professional took her inspection team downstairs. Their notes came back in duplicate." },
    "story:2:the-bardic-collective": { "blurb": "The performers booked the crypt for its acoustics. Their tip jar and performance are under review." },
    "story:2:the-office-archaeologists": { "blurb": "Professor Footnote and Warden Fleetwood sought a register that could predict who would miss tomorrow's fieldwork." },
    "story:2:the-rival-interns": { "blurb": "The rival firm called it benchmarking. Its interns had visitor badges and a graph with nothing on the right side." },
    "story:2:the-distinguished-faculty": { "blurb": "Dean Incanterclock led a field seminar in search of the First Memo of the Dead. The syllabus required snacks." },
    "story:3:the-fiscal-fitness-club": { "blurb": "A ranger and a barbarian entered the vault to see if lifting gold counted toward their wellness allowance." },
    "story:3:the-advisory-board": { "blurb": "The pitch asked for an endorsement, the invoice asked for gold, and the bard asked when to change costume." },
    "story:3:the-locked-box-society": { "blurb": "A paladin brought the key-return procedure. Agent Bao brought a heavy key ring and very little patience." },
    "story:3:the-unreasonable-tour": { "blurb": "The vault's golden stage pass drew an all-star tour. Their contract set aside a full act for the withdrawal." },
    "champion:champion_paladin": { "blurb": "Dame Terribly Professional can turn a dungeon inspection into a quarterly review before she has taken off her gauntlets." },
    "champion:champion_archmage": { "blurb": "Dean Incanterclock’s field seminars cover spectacular destruction. Questions go on the sheet marked Surviving." },
    "champion:champion_bard": { "blurb": "The Unreasonable Encore schedules the encore in advance. Refunds require an appointment with a very busy agent." }
  },
  "lines": {
    "pageComplete": [
      "Page complete. Claim the reward in Case Files.",
      "Every sleeve is filled. The reward slip is ready.",
      "The page has passed its final review. Claim the reward."
    ],
    "shred": [
      "Spare copies shredded. The gem proceeds are in the account.",
      "The original stays on file. The duplicates have paid in gems.",
      "Records has added the gems from your spare copies."
    ],
    "filed": [
      "A fresh card goes behind the tab.",
      "Sleeve secured. Card added to the index.",
      "New card filed in the binder."
    ]
  }
}
`,Er=`{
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
`,ei=`{
  "schemaVersion": 1,
  "objectives": {
    "down": [
      "The incident ledger has room for {n} completed entries.",
      "Accounts found room for {n} names in the defeated column.",
      "Please return {n} visitor passes to the desk with the appropriate incident notes.",
      "The downed column has {n} spaces on this report.",
      "Records set out {n} incident slips for the dungeon floor.",
      "Security logs {n} verified knockouts on the shift sheet.",
      "Recovery gets a copy of each of the {n} incident slips.",
      "The afternoon runner can carry {n} reports before the clipboard clip gives out.",
      "Recovery has a form for all {n} downed visitors.",
      "Mark {n} visitors as downed in the incident ledger.",
      "Recovery can read {n} incident slips at once. Check the clip.",
      "Security ruled off {n} lines in the downed column."
    ],
    "down_class": [
      "Case Files has space for {n} defeats tagged {class}.",
      "The incident index needs {n} defeated visitors under {class}.",
      "The {class} tab has room for {n} knockouts.",
      "Risk Management opened a {class} folder for {n} incident slips.",
      "We've reserved {n} reporting sleeves for defeated visitors tagged {class}.",
      "Dispatch requests {n} verified defeats in the {class} category.",
      "Records has opened a {class} folder. Drop in {n} knockouts and sign the cover.",
      "The binder crew left {n} blank slips under the tab marked {class}.",
      "Records has space for {n} downed visitors under {class}.",
      "File {n} completed reports in the {class} drawer.",
      "The {class} drawer is empty. Fill it with {n} incident reports.",
      "Management has labelled {n} sleeves for {class} incident reports."
    ],
    "win": [
      "Management has pre-inked the good stamp for {n} closeout reports.",
      "Today's closeout envelope has room for {n} victory stamps.",
      "The board carved out space for {n} good-news entries.",
      "Treasury has left room for {n} successful raids in the good-news column.",
      "{n} winning reports go under the stamp pad in the out-tray.",
      "Win {n} raids and file the statements upstairs.",
      "{n} wins make a tidy entry in the supervisor’s report.",
      "Treasury set aside {n} folders with the less embarrassed cover sheet.",
      "Repel {n} raids so the quarterly graph can go up and to the right.",
      "{n} winning statements fit under one clip.",
      "{n} winning reports have a home on the noticeboard.",
      "File {n} winning statements in the approved tray."
    ],
    "upgrade": [
      "Facilities has approved {n} improvements and one moderately sharp pencil.",
      "Facilities left {n} work orders beside the drawer of spare fasteners.",
      "Log {n} improvements. Hammer noise counts as a receipt only after installation.",
      "The contractor set aside parts for {n} jobs and wants the crate back.",
      "The workbench log has {n} tabs and an envelope marked Spare Bolts.",
      "Procurement has left {n} upgrade orders open.",
      "{n} upgrades would make the next inspection much less conversational.",
      "Procurement saved {n} trays for parts removed under warranty.",
      "Procurement has {n} purchase orders and a pen that works.",
      "Facilities set out {n} upgrade tickets beside the paint samples.",
      "The renovation board has {n} empty slots and a box of pins.",
      "The inspector left {n} spaces in the improvements log."
    ],
    "hire": [
      "Personnel has cut {n} visitor lanyards into proper employee badges.",
      "Personnel printed {n} contracts on the side of the paper without corrections.",
      "The hiring desk has {n} contracts and a pen it refuses to lend out.",
      "Facilities left {n} welcome hooks by the door. There is room for extra heads.",
      "Payroll left {n} slots before the stapled section of the packet.",
      "{n} new hires could put names on the spare break-room mugs.",
      "There's space for {n} new names on the duty board, above the fire drill.",
      "The tray labelled New Staff has {n} pristine name cards and a blunt pencil.",
      "Personnel has {n} starter packs and a very small orientation video.",
      "{n} new hires go on the register kept beside the duty board.",
      "The onboarding team has prepared {n} lanyards and one speech.",
      "{n} new hires fit on the next page of the staff register."
    ],
    "merge": [
      "{n} merges fit on the consolidation sheet.",
      "Procurement filed {n} merge forms with the current stock.",
      "The clerk set out {n} fresh labels for the results.",
      "Someone marked {n} stacks of gear Eligible for Consolidation.",
      "Inventory would like {n} fewer stacks arguing about which one arrived first.",
      "{n} merge receipts fit in the small pocket of the forge apron.",
      "Accounts left {n} spaces for legible merge receipts.",
      "The courier left {n} sleeves for the paperwork.",
      "Consolidate {n} times. Inventory would like its shelf back.",
      "{n} merges have room on the workbench log.",
      "{n} merges would free up a little room in the cupboard.",
      "Facilities has {n} forms and one cupboard door that sticks."
    ],
    "chest": [
      "Buy and open a chest at Treasury to file this entry.",
      "Treasury keeps the chest inventory beside the lock.",
      "The appraiser set out a tray for your next purchase.",
      "The clerk keeps the chest seal with the purchase slip.",
      "The appraiser left a clear space for a purchased chest.",
      "Treasury files the purchase slip. The contents go into Stockroom.",
      "The counter has a spot marked for a new chest.",
      "The appraiser set out a clean tray and the good magnifying glass.",
      "There’s room in the ledger for one chest purchase.",
      "The chest clerk keeps a spare key under the inventory sheet.",
      "One purchase, one opened chest, one completed report.",
      "The appraiser left a blank entry for a purchased chest."
    ],
    "collect": [
      "A supervisor’s takings go in the collection ledger.",
      "Supervisor proceeds are ready. Treasury prefers them in the safe.",
      "The supervisor keeps the remittance ready until you collect.",
      "Collect from any supervisor. The receipt goes in the same tray.",
      "A supervisor has balanced the till and requested a pickup.",
      "The courier cart is free if the supervisor has been especially productive.",
      "Return with the supervisor's collection and the signature at the bottom.",
      "A clean cash bag is hanging by the supervisor’s time clock.",
      "Your supervisor’s collection has its own line on the report.",
      "The collection envelope is clipped to the supervisor’s timecard.",
      "Treasury left a space for a supervisor’s collection.",
      "The takings tray has a label with your department on it."
    ],
    "traps": [
      "Facilities budgeted for springs after {n} successful activations.",
      "The hazard ledger is open for {n} activations. Mind the edges.",
      "The inspector ruled off {n} rows for trap activations.",
      "The shift report has {n} slots for hazard receipts and a pouch for safety pins.",
      "{n} trap activations make up the audit sample.",
      "Keep the maintenance cart nearby. It takes {n} activations to fill a report.",
      "File {n} trigger reports. Leave descriptions of the noise in the side notes.",
      "The maintenance ledger has {n} spaces for the sound of work being done.",
      "Facilities set aside {n} lines in the trap log.",
      "The hazard counter has a box for {n} trap activations.",
      "{n} activations fit on the inspector’s small clipboard.",
      "Maintenance left room for {n} trap activations beside the oil can."
    ]
  },
  "briefing": {
    "headers": [
      "Shift notes from management",
      "Today's Shift Briefing",
      "Dispatch Copy for the Dungeon Floor",
      "Three entries for the report",
      "Notes Before the First Raid",
      "Fourth-floor dispatch",
      "Items on the clipboard",
      "Open briefing items",
      "The Morning Clipboard",
      "Notes for dungeon staff",
      "Today, According to Management",
      "Before You Open the Doors"
    ],
    "allDone": [
      "All three filed. Your Supply Crate opened with the last claim.",
      "The briefing is complete and your crate gear is in the inventory.",
      "All boxes checked. The last claim opened your Supply Crate.",
      "The Supply Crate is open. The clipboard can go back in the drawer.",
      "Three objectives filed and a Supply Crate opened.",
      "The filing is done. Your crate gear went into the inventory.",
      "Your final claim opened the Supply Crate. Nothing left to pick up.",
      "All three on record. The Supply Crate opened automatically.",
      "Briefing complete. Check your gear for the contents of the crate.",
      "The last filing opened the crate. The seal goes in the records.",
      "The Supply Crate opened when you filed your third objective.",
      "The briefing’s filed and the crate’s contents are yours."
    ],
    "streak": [
      "{days} complete briefings on record.",
      "{days} complete days filed. They needn’t be in a row.",
      "{days} days have a completed briefing in the drawer.",
      "{days} days marked complete on the punch card.",
      "{days} completed briefings are on the company ledger.",
      "{days} complete days on file. Missed days don’t erase a mark.",
      "{days} days with all three objectives filed.",
      "{days} completed days, each with its own stamp.",
      "{days} briefings cleared. The clipboard can rest.",
      "{days} complete days recorded so far.",
      "{days} days in the completed column.",
      "{days} complete days in the archive. The marks stay put."
    ]
  }
}
`,ti=`{
  "schemaVersion": 1,
  "directors": [
    {
      "id": "basement",
      "title": "Director of Boiler Operations",
      "bio": "Grundel kept the boiler running through three evacuations. He joined to give his goblins a voice, then sent the board an invoice for the megaphone.",
      "auraName": "Boiler Pride",
      "auraFlavor": "Goblins hit harder with Grundel on the shift. He knows who tightened every valve.",
      "abilityName": "Mob Rule",
      "abilityFlavor": "A blast from the megaphone speeds up the entire crew. The boiler takes its cue too.",
      "lines": {
        "join": ["You cleared my Basement. Good. I want a board seat and the boiler wants a formal apology.", "I'll join. Somebody upstairs ought to recognize the sound of a correctly tightened valve."],
        "tenure": ["Another Basement cleared. Put a notch in my wrench and another year on my file.", "Two things improve with tenure: my grip and the volume of my objections."],
        "levelUp": ["Souls in the gauge. That needle hasn't moved this far since the evacuation.", "Give the pilot light a minute. It likes to inspect donations."],
        "seated": ["Bolt the chair down. I conduct meetings at operating pressure.", "I claim this seat on behalf of everyone who knows which pipe knocks."],
        "enter": ["Goblins, take your posts. I’ll handle the valves.", "Goblins! Show them what a staffed shift looks like."],
        "ability": ["On my whistle. The whole crew moves.", "Double time! The megaphone says so!"],
        "ko": ["Someone keep an eye on the pressure.", "My wrench goes on the next shift."]
      }
    },
    {
      "id": "crypt",
      "title": "Director of Arrears",
      "bio": "Morta audited the Crypt's overdue notices for longer than anyone has been alive. A board seat finally gives her access to the executive address book.",
      "auraName": "Overdue Balance",
      "auraFlavor": "Morta makes burns, poison and bleeds bite harder. She keeps a separate ledger for each.",
      "abilityName": "Late Fees",
      "abilityFlavor": "Morta debits every hero's vitality and credits the proceeds straight to herself.",
      "lines": {
        "join": ["You cleared the Crypt. I'll take that board seat. I see you've been returning my mail unopened.", "At last, a board seat with room for my ledger. Our next agenda is your outstanding balance."],
        "tenure": ["Another Crypt cleared. I'll increase my tenure and date it in triplicate.", "My tenure has accrued. I have the receipts and several witnesses of disputed mortality."],
        "levelUp": ["Souls received. I'll write you a receipt in ink that outlives the paper.", "Those souls have cleared. Levelling me is the only transaction I do promptly."],
        "seated": ["This chair will do. Fetch a second one for the arrears ledger.", "Have all notices forwarded here. I shall deal with the living first."],
        "enter": ["Enter your names in the arrears ledger, please.", "Names in the ledger, please. I'll take them down myself."],
        "ability": ["I’ll be debiting the whole party.", "Please remit the remainder of your vitality."],
        "ko": ["Kindly mark me as temporarily uncollectable.", "Someone blot the ledger."]
      }
    },
    {
      "id": "vault",
      "title": "Chief Treasury Officer",
      "bio": "Brassmaw can spot an uncounted coin with the lid shut. He joined the board when the Vault cleared and asked if the chair came with a cash drawer.",
      "auraName": "Healthy Reserves",
      "auraFlavor": "Brassmaw raises the raid pot. He can check the figures with the lid shut.",
      "abilityName": "Compound Interest",
      "abilityFlavor": "Each strike hits harder than the last. Brassmaw recalculates it personally.",
      "lines": {
        "join": ["Vault cleared. I'll join the board on condition that its cash drawer opens toward me.", "I counted every coin you brought back. Your request for a treasury director has been approved."],
        "tenure": ["Another Vault clear. Tenure is up. Please call it appreciation so the abacus understands.", "I marked the new tenure with a brass tally. That's the good brass."],
        "levelUp": ["Souls in the treasury. They rattle nicely if you close my lid.", "Level purchased. I checked the sum with both hands and several teeth."],
        "seated": ["This will suit me. Is this chair insured for its contents?", "Place the cash drawer to my right. I prefer an unobstructed bite."],
        "enter": ["The assessment will be handled in person.", "Kindly stand where I can calculate the bite."],
        "ability": ["Interest accrues on every bite.", "That rate compounds. I brought the abacus."],
        "ko": ["Don't count my teeth as liquid assets.", "Close the lid. My balance is showing."]
      }
    },
    {
      "id": "sewer",
      "title": "Director of Wastewater",
      "bio": "Sludgemire ran Sewer Services from the elegant end of the drain. She joined the board to get a vote on which way the pipes should slope.",
      "auraName": "Ambient Discharge",
      "auraFlavor": "The heroes start fights poisoned. Sludgemire keeps the water features running.",
      "abilityName": "Backflow",
      "abilityFlavor": "Backwash poisons every hero and hits already poisoned heroes twice as hard.",
      "lines": {
        "join": ["You cleared my sewers. I'll take a seat upstairs. Tell the board to put something under the chair.", "A board seat at last. I have a motion concerning gravity and the executive washroom."],
        "tenure": ["Another Sewer Services clear. My tenure improves with age, as does the outflow.", "More tenure. Do ask Facilities to move the high-water mark up a notch."],
        "levelUp": ["The souls have dissolved beautifully. I should have used the good strainer.", "Excellent. That's a full level's worth of bubbles."],
        "seated": ["Turn my chair toward the drain. It saves an embarrassing conversation.", "I approve this seat. Have someone test the upholstery against the tide."],
        "enter": ["Welcome. I hope those boots are sealed.", "Perfect timing. The water just came back."],
        "ability": ["Keep your mouth shut when the return valve opens.", "The return valve is taking questions."],
        "ko": ["I appear to be seeking a lower level.", "Save the pearls. The rest will settle."]
      }
    },
    {
      "id": "foundry",
      "title": "Director of Forge Shifts",
      "bio": "Clangrift treats the Foundry punch clock as a sacred instrument. Once the Works cleared, he joined the board to find out who kept resetting it.",
      "auraName": "Harder Tooling",
      "auraFlavor": "Traps hit harder on Clangrift’s shift. He signs off on the tooling himself.",
      "abilityName": "Overtime",
      "abilityFlavor": "Clangrift calls overtime and the crew deals extra damage until the fight ends.",
      "lines": {
        "join": ["Foundry's clear. I'll join the board. Which one of you keeps resetting my punch clock?", "Count me in. I measured the board table and the hammer just fits."],
        "tenure": ["Another clean Foundry shift. Put the tenure on my timecard.", "More tenure. I can finally make the clock take its own lunch break."],
        "levelUp": ["Chuck the souls in the furnace. Level up when the steel goes white.", "That's another level in the apron. Have a glove ready for the heat."],
        "seated": ["Chair's solid. Floor's questionable. I'll fetch my hammer.", "I can work from here. Mount the clock where I can see its face."],
        "enter": ["Goggles down. The clock is running.", "I punch out after the last hero."],
        "ability": ["Overtime. Make the next swing count.", "Stay on the clock. This shift is getting heavy."],
        "ko": ["Clock me out. You're authorized.", "Put the hammer somewhere it can cool."]
      }
    },
    {
      "id": "tower",
      "title": "Director of Arcane Process",
      "bio": "Vellumspark spent years authorizing his own research. He joined the board after the Tower cleared to gain access to a second signature.",
      "auraName": "Cold Processing",
      "auraFlavor": "Ice effects freeze more often once Vellumspark stamps the request.",
      "abilityName": "Bureaucracy",
      "abilityFlavor": "Once per fight, one stroke of the rubber stamp freezes every hero pending review.",
      "lines": {
        "join": ["You cleared the Tower. I'll join the board. Tell me which of you can provide a second signature.", "My appointment form has cleared. Please countersign the icicle at the foot of the page."],
        "tenure": ["The Tower cleared again. My tenure has been approved by the only signature that matters. Mine.", "A later clear and a longer tenure. I have appended a page to accommodate my initials."],
        "levelUp": ["Soul allocation approved. You may defrost the requisition form now.", "I stamped the level request so hard that the copy underneath also got promoted."],
        "seated": ["I accept this chair pending inspection of its supporting documentation.", "Leave the stamp within reach. It dislikes being delegated."],
        "enter": ["Take a number. The lower the temperature, the better.", "I have reviewed your entry. It is excessive."],
        "ability": ["All parties frozen pending review.", "One stamp. Everyone hold still."],
        "ko": ["This hearing will reconvene after the thaw.", "Please stamp the adjournment for me."]
      }
    },
    {
      "id": "parking",
      "title": "Director of Parking Enforcement",
      "bio": "Clampjaw has clamped every vehicle in Hell, including two hearses and a chariot. He signed the Board papers when they showed him his bay.",
      "auraName": "Zero Tolerance",
      "auraFlavor": "Carried trap statuses deal more damage or extend Freeze and Shock.",
      "abilityName": "Clamped",
      "abilityFlavor": "Clampjaw hits the hardest-hitting hero and stuns them for one turn.",
      "lines": {
        "join": ["B13 is cleared. My Board papers say the reserved bay comes with the seat.", "I accept the appointment. I’ll need the other Directors’ registration numbers."],
        "tenure": ["Another shift on B13. The trolley is still parked across two spaces.", "The Board renewed my permit. It goes in the windscreen with the others."],
        "levelUp": ["The new clamp is approved for chariots. Find me a test vehicle.", "Facilities approved new equipment. The old clamp stays on the hearse."],
        "seated": ["This seat will do. Put a cone beside it.", "I’ll take the chair. The bay stays reserved."],
        "enter": ["Even your getaway horse needs a permit.", "Stay behind the barrier. Enforcement is on duty."],
        "ability": ["Your vehicle will remain where it is.", "I’ve marked this bay for enforcement."],
        "ko": ["Get Gristle. The clamp key is under the cone.", "I’ll validate the ticket when I get up."]
      }
    },
    {
      "id": "callcentre",
      "title": "Director of Customer Experience",
      "bio": "Queuella designed the hold queue and the hold music. Her survey asks about the music, where the scores are better.",
      "auraName": "Please Hold",
      "auraFlavor": "Every hero starts the fight on hold. The welcome message is mandatory.",
      "abilityName": "Transferring You Now",
      "abilityFlavor": "The next hero to act returns to the back of the queue and loses their turn progress.",
      "lines": {
        "join": ["Thank you for clearing the Hold Line. I can join the Board without ending this call.", "I accept the seat. Anyone waiting for a decision can keep their place in the queue."],
        "tenure": ["My tenure is confirmed. One caller has been on hold long enough to train the new hires.", "My service review is complete. The caller who asked for a supervisor is still waiting."],
        "levelUp": ["They hired another team. We can now keep twice as many callers on hold.", "New headset. I can hear a caller give up before the line goes quiet."],
        "seated": ["Could the Board keep it down? I have a caller on the line.", "This chair will do. I’ll need a socket and a written record of who unplugged it."],
        "enter": ["Thank you for holding. How can I delay you today?", "I have your complaint here. Shall we start at the beginning?"],
        "ability": ["You’re through to the back of the queue.", "Please stay on the line during the transfer."],
        "ko": ["Barry, take the line. Tell them I’m unavailable.", "Please hold while I find my feet."]
      }
    },
    {
      "id": "servers",
      "title": "Chief Technology Officer",
      "bio": "Rootkit has stayed in the Server Pits since the last outage. Knock on the door and he’ll ask for a ticket number.",
      "auraName": "Firewall",
      "auraFlavor": "IT gremlins and trap technician kobolds gain attack and magic.",
      "abilityName": "Turned Off and On Again",
      "abilityFlavor": "The restart clears every hero’s shield and turn progress.",
      "lines": {
        "join": ["Server Pits cleared. I’ve closed that ticket and opened one for my Board seat.", "I’ll take the seat remotely. Keep the server room lights off."],
        "tenure": ["My tenure cleared review. The replacement fans are still on order.", "I remember when the spare rack was spare. It’s in the inventory somewhere."],
        "levelUp": ["The upgrade went in. Please keep your hands off the fans.", "My new headset lets me hear somebody unplug the wrong cable three aisles away."],
        "seated": ["I can sit here if the chair stays out of the cold aisle.", "I’ll attend the meeting. Please log anything that happens afterwards."],
        "enter": ["I have your ticket here. Who marked it resolved?", "Before we start, who unplugged the orange cable?"],
        "ability": ["Have you tried turning it off?", "Restart complete. Pick up where you didn’t leave off."],
        "ko": ["Gremlin 404, take the desk. The orange cable is still hot.", "Mark me unavailable. Keep the fans running."]
      }
    },
    {
      "id": "hr",
      "title": "Chief People Officer",
      "bio": "Thornquill has a file on every employee, the Board included. The Board hired her so it could keep that folder in sight.",
      "auraName": "Mandatory Training",
      "auraFlavor": "Training improves defence and resistance for HR spiders and Compliance Officers.",
      "abilityName": "Disciplinary Hearing",
      "abilityFlavor": "Once per fight, Thornquill stuns the hardest-hitting hero for three turns.",
      "lines": {
        "join": ["I’ve filed your clearance. I accept the Board seat pending your reference check.", "I’ll join the Board. Kindly have the Board sign for my file."],
        "tenure": ["My tenure is renewed. I’ve filed the decision with the objections to it.", "Initial the record of my review. We’ll file your acknowledgement separately."],
        "levelUp": ["The training budget cleared. Attendance is now part of your review.", "The new level is on my file. The tab took longer to approve."],
        "seated": ["This chair is fine. The previous occupant’s feedback is under the cushion.", "Put the complaints box next to my chair. I’ll know when it needs emptying."],
        "enter": ["You’ve been called in to discuss your equipment.", "Take a seat. We have your name on the file."],
        "ability": ["You’re suspended pending review.", "The suspension takes effect immediately."],
        "ko": ["Doris, file this under Appeals.", "Please put my objection on the record."]
      }
    },
    {
      "id": "marketing",
      "title": "Chief Brand Officer",
      "bio": "Spinwell sold the Lake of Fire as a thermal wellness destination. The focus group received complimentary flip-flops.",
      "auraName": "Brand Awareness",
      "auraFlavor": "Marketing imps and sales succubi gain attack and magic.",
      "abilityName": "Rebrand",
      "abilityFlavor": "A hero’s shield becomes Shock. Heroes without shields are Weakened.",
      "lines": {
        "join": ["The Brand Pit is cleared. Send the Board my appointment photo before the statement.", "I’ll take the seat. The appointment needs a better backdrop."],
        "tenure": ["My tenure is renewed. Reuse the banner from the first announcement.", "The Board kept me on. I’d like the carpet reinstated too."],
        "levelUp": ["The level is approved. I’ll brief the photography team.", "The new megaphone arrived. We can retire the smaller noise complaint."],
        "seated": ["Keep the chair there. I’ll move to the light.", "I brought samples for the Board. Please keep the minutes off the wet ones."],
        "enter": ["Hold that expression. Kip has the camera.", "Keep your eyes on the stage. The carpet is already red."],
        "ability": ["We’re keeping the deadline. Scrap the brief.", "Turn it over. We’re launching the other side."],
        "ko": ["Use the take before I tripped.", "Kip, film the ceiling until I get up."]
      }
    },
    {
      "id": "legal",
      "title": "General Counsel",
      "bio": "Hexwrit drafted the contract every soul signs. The paperwork that explains the first contract needs a clerk of its own.",
      "auraName": "Binding Terms",
      "auraFlavor": "Binding Terms reduce healing received by heroes.",
      "abilityName": "Fine Print",
      "abilityFlavor": "Hexwrit turns each hero’s next heal into damage.",
      "lines": {
        "join": ["I accept the seat under clauses one through four hundred. Your consent is on file.", "I accept. My indemnity agreement is attached to the letter."],
        "tenure": ["My tenure stands. The appeal was dismissed on a point of stationery.", "Mumsby, file the ruling with the contracts it cites."],
        "levelUp": ["The amendment is in force. Kindly initial the red ribbon.", "The amendment has passed. Bring me the supporting papers."],
        "seated": ["This seat is acceptable, subject to the attached conditions.", "Put the chair beside the clerk. I may need the record read back."],
        "enter": ["You’re appearing without a permit for that sword.", "The Hall calls the matter of your unlicensed entry."],
        "ability": ["Kindly read the clause marked Healing.", "Your remedy is subject to the attached terms."],
        "ko": ["Mumsby, lodge the appeal before I hit the floor.", "I request a stay and a chair."]
      }
    },
    {
      "id": "executive",
      "title": "Vice President of Synergy",
      "bio": "The Chairman gave Tarquin the Executive Floor for his birthday. Pennywhistle reads the memos while he works on his golf.",
      "auraName": "Synergy",
      "auraFlavor": "With two or more eligible crew, archdemons, dragons and hydras share attack and magic.",
      "abilityName": "Delegation",
      "abilityFlavor": "Tarquin repeats the crew’s last special. He makes a normal attack if no one has used one.",
      "lines": {
        "join": ["Uncle said I had to join the Board if you cleared my floor. Pennywhistle will file it.", "I can join. Pennywhistle, has the Board sent over an agenda?"],
        "tenure": ["My tenure is renewed. Pennywhistle can explain it after my round.", "Apparently my first year went well. I’ve asked Pennywhistle for particulars."],
        "levelUp": ["Pennywhistle tells me we’ve improved. Do thank whoever arranged it.", "I’ve moved up a level. Do tell the handicap committee."],
        "seated": ["I was told this seat comes with a view. I can see the minutes.", "Please record me as present. Pennywhistle has the rest."],
        "enter": ["Do we have an appointment? I had the putting green booked.", "Pennywhistle, is this the party that has an appointment?"],
        "ability": ["I’ll repeat what the team just did.", "I’ve delegated this to myself. What happens now?"],
        "ko": ["Pennywhistle, block out my afternoon.", "Tell Uncle I was on the back nine. He’ll understand."]
      }
    }
  ]
}
`,ni=`{
  "schemaVersion": 1,
  "divisions": [
    {
      "id": "postal",
      "name": "Purgatory Postal Service",
      "description": "An infernal sorting office where every parcel gets a stamp and the stamp gets a performance review.",
      "rule": "Parties carry parcels. The Dead Letter Office pockets one; parcels pay gems when your crew fights. The Sorting Office costs a turn.",
      "tiles": {
        "sorting": {
          "name": "Sorting Office",
          "description": "Every parcel needs a stamp. The party spends its next turn at the counter."
        },
        "dead_letter": {
          "name": "Dead Letter Office",
          "description": "The crew keeps one parcel if the party has any left. Parcels pay gems when your crew fights (not on Leave)."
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
`,ri=`{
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
    },
    {
      "id": "parking",
      "name": "Level B13",
      "description": "The car park under the car park. The exit ramp has been under review since the Bronze Age.",
      "lordName": "Warden Clampjaw",
      "managerName": "Gristle Ticketwhistle",
      "managerTitle": "Bay Attendant",
      "managerLine": "Pay at the machine. The machine is also a mimic."
    },
    {
      "id": "callcentre",
      "name": "The Hold Line",
      "description": "Cubicle after cubicle. The first caller is still waiting for a supervisor.",
      "lordName": "Duchess Queuella Holdwell",
      "managerName": "Barry Headsett",
      "managerTitle": "Team Leader, Inbound",
      "managerLine": "This call may be used to train my replacement."
    },
    {
      "id": "servers",
      "name": "The Server Pits",
      "description": "A lava loop cools the server racks. The helpdesk closed the ticket about the heat.",
      "lordName": "Lord Rootkit Vexbyte",
      "managerName": "Ticket Gremlin #404",
      "managerTitle": "Helpdesk Lead",
      "managerLine": "It works on my machine. Put that in the ticket."
    },
    {
      "id": "hr",
      "name": "Inhuman Resources",
      "description": "Onboarding and complaints share a rose-carpeted corridor. The complaints queue is faster.",
      "lordName": "Madame Grievance Thornquill",
      "managerName": "Doris Formwell",
      "managerTitle": "Onboarding Coordinator",
      "managerLine": "Welcome aboard. Initial the form before the blood dries."
    },
    {
      "id": "marketing",
      "name": "The Brand Pit",
      "description": "An ad agency in a lava cave. The billboards are blank until the focus group agrees.",
      "lordName": "Vicereine Spinwell Glossmaw",
      "managerName": "Kip Hashtagg",
      "managerTitle": "Social Media Imp",
      "managerLine": "Look into the camera. We’ve already booked the advert."
    },
    {
      "id": "legal",
      "name": "Hall of Litigation",
      "description": "A courtroom in a law library. Follow the red ribbon to the next appeal.",
      "lordName": "Archbarrister Clauseworth Hexwrit",
      "managerName": "Paralegal Mumsby Quillfeather",
      "managerTitle": "Clerk of Appeals",
      "managerLine": "Objection noted, filed and lost."
    },
    {
      "id": "executive",
      "name": "The Executive Floor",
      "description": "The private lift opens on the lava lake, the putting green and a pile of unread memos.",
      "lordName": "Lord Tarquin Gilt-Hornsby",
      "managerName": "Ms Pennywhistle Sharpe",
      "managerTitle": "Executive Assistant",
      "managerLine": "He’s in a meeting. I can decide for him."
    }
  ]
}
`,ii=`{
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
`,ai=`[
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
`,oi=`{
  "campfire": [
    "Nobody speak. I have finally found a warm rock.",
    "Can we charge this fire to travel expenses?",
    "I shall call this a strategic lunch break.",
    "All in favor of a nap? Unanimous.",
    "The dungeon smells much nicer when it is not chasing us.",
    "I rescued the marshmallows. The mission has changed.",
    "Pass the cup. We’re far enough from the door to sit.",
    "Somebody fetch the wizard a blanket. He is shivering.",
    "The cook says the stew is mostly legal.",
    "This is the first meeting today that could not be an email.",
    "A little rest and we are almost as irresponsible as before.",
    "I vote we keep the campfire and return the dungeon.",
    "Put the map away until my hands stop shaking.",
    "If anyone asks, this fire is a team-building exercise.",
    "We have earned a break. We have not earned this much break.",
    "Five more minutes. Then we resume being heroic."
  ],
  "shrines": [
    {
      "id": "attack",
      "name": "Shrine of Boldness",
      "line": "I asked the shrine for a stronger argument. My sword got heavier."
    },
    {
      "id": "defence",
      "name": "Shrine of Denial",
      "line": "The shrine offers protection. I’ll stand closer to the others."
    },
    {
      "id": "speed",
      "name": "Shrine of Hurry",
      "line": "I feel quicker. Someone point me to the right door this time."
    },
    {
      "id": "luck",
      "name": "Shrine of Receipt",
      "line": "The receipt says good fortune. I’ll check the change."
    }
  ],
  "vault": [
    "I am placing this in the shared loot sack. Do not ask about my pockets.",
    "It is not theft if we fill out a form afterward.",
    "This will be excellent for the guild treasury.",
    "Please hold the door while I take the strongbox out.",
    "The treasure has volunteered for a change of employer.",
    "We shall categorize this as a successful field expense.",
    "The coins appear to be in excellent working condition.",
    "The sack is heavier. My conscience remains conveniently light.",
    "That counts as a finding. Someone note the weight.",
    "That vault door has an unexpectedly generous return policy.",
    "Look, a vault! Nobody tell the auditor.",
    "We are simply relocating these assets to a safer pocket.",
    "Finders keepers is legally binding in most taverns.",
    "The chest is empty. Our bag is not.",
    "Gold! The quest is going extremely well, financially.",
    "Count it later. Carry it now."
  ],
  "lap": [
    "We have passed this ticket booth before. Have we not?",
    "Another ticket? I thought this was an all-day pass.",
    "I know that desk now. The clerk has changed pens.",
    "The clerk recognizes us now. That cannot be a good sign.",
    "We have completed a circuit without completing the objective.",
    "The ticket booth has better customer service than our guild.",
    "Does each circuit come with an itemized charge?",
    "I am starting to suspect this route is circular.",
    "Same booth, same clerk, same terrible coffee.",
    "I think the map is a circle. I think we are the joke.",
    "The clerk has started calling us regulars.",
    "Second ticket. I am keeping these for my expenses.",
    "If we pass again, I am asking for a season pass.",
    "Hold on. I recognise that skeleton. He waved.",
    "We are making excellent progress around the building.",
    "At this rate reception will start forwarding our letters here."
  ]
}
`,si=`{
  "schemaVersion": 1,
  "note": "v1.0 W7 line pools (Doc 43 W7, R-020). The game rotates each pool without repeating a draw until the pool is used. v1.0 W7 second pass: \\"incidents\\" holds a Workplace Incident's fire lines (the first of each is the engine's own), and \\"storyRetry\\" holds a story party's lines for a retried slot.",
  "pools": {
    "trapHit": [
      "Another expense report, claimed by the {trap}.",
      "Facilities confirms: {trap}, working as designed.",
      "Another satisfied customer for the {trap}.",
      "Health and Safety would like a word. The {trap} would not.",
      "Quarterly targets exceeded, courtesy of the {trap}.",
      "Facilities marks the hazard as demonstrated.",
      "Incident logged. Liability remains with the visitor.",
      "That one will need a form. Several forms.",
      "Maintenance marks the {trap} as fully operational.",
      "The adventurers file a complaint. The trap receives it.",
      "Workplace hazard: confirmed. Workplace: ours.",
      "The warning sign is on order. It has been on order for years.",
      "Facilities adds this to the {trap} performance review.",
      "Accounts has filed the noise as a site expense.",
      "Nobody signed the waiver. The trap fired anyway.",
      "Our risk assessment said “likely”. Our risk assessment was right.",
      "On behalf of the {trap}: thank you for your business.",
      "Exactly as the blueprint promised. Facilities is thrilled.",
      "The guild can add the {trap} to its route notes.",
      "Somewhere in Facilities, a clipboard gets a tick.",
      "That will leave a mark on their permanent record.",
      "A textbook case. Literally: it is in the training manual.",
      "Hazard pay is for staff. The heroes just get the hazard.",
      "The trap clocks in, does its job and clocks out.",
      "The visitor log has a new entry under “unexpected motion”.",
      "Employee of the Month nominee: the {trap}.",
      "Claims Department: “We do not cover that.”",
      "Quality Control is pleased to report one quality incident.",
      "A reminder from the {trap}: mind your step. Too late.",
      "Return on investment: immediate, and slightly loud.",
      "The {trap} submitted its report without using a pen.",
      "A complaint about the {trap} has reached Facilities.",
      "The {trap} has moved from testing to customer-facing.",
      "The {trap} would like that marked as a completed task.",
      "The {trap} earns a tick under “fired on cue”.",
      "The site visit now requires an incident report.",
      "Facilities has initialled the risk assessment.",
      "The incident form has a box for exactly this.",
      "Maintenance would like its clipboard back before the next test.",
      "That is the sound of a passed inspection."
    ],
    "winQuote": [
      "We demand a refund…",
      "This was not in the brochure.",
      "Please forward our complaint to whoever is in charge of floors.",
      "We will be leaving a one-star review. From the infirmary.",
      "Our guild has been informed. Our guild has stopped answering.",
      "Tell the bard to leave this part out of the song.",
      "We would like to speak to the manager. Not that manager.",
      "In our defence, the map was mostly decorative.",
      "Put it in the minutes: we were very brave for a short while.",
      "We are not defeated. We are reorganising.",
      "Next time we bring the premium health plan.",
      "Our quest has been postponed to a later fiscal year.",
      "Taking the loot was a team decision. So is the retreat.",
      "We regret to inform ourselves that this went badly.",
      "Please record us as “departed”, not “fled”.",
      "Is there a form for this? There must be a form for this.",
      "We came for treasure and leave with lessons. Mostly bruises.",
      "This dungeon is over-managed and under-signposted.",
      "We have decided to pursue other opportunities.",
      "Our insurance covers dragons. Apparently not this.",
      "Can we get this in writing? For the inquiry?",
      "Retreat is a strategy. We read it in a pamphlet.",
      "I’ll call lost and found about the abandoned helmet.",
      "Somebody owes us a very long apology. Probably us.",
      "We need a map with the distances marked.",
      "Leaving now. Please do not send a follow-up survey.",
      "We’ve seen enough of the facilities for one visit.",
      "Put a pin in the quest. Somewhere it can’t hurt us.",
      "Our request for a quieter exit has been noted.",
      "Please check that everyone who came in is leaving.",
      "I’ll file this after I locate the part of the clipboard I dropped.",
      "We can discuss the lesson once we’ve found an unmarked chair.",
      "Don’t close our file until the guild has seen the floor plan.",
      "Put the highlights in the report. Start with the exit.",
      "I’d like to take the stairs we already know.",
      "Please record that we made the decision together.",
      "We have enough notes for a shorter visit next time.",
      "The tour is over. Does anyone remember where we parked the cart?",
      "Let’s reconsider the route before we reconsider the dungeon.",
      "I’ll call the guild when I’ve stopped counting stairs."
    ],
    "lossQuote": [
      "Thanks for the loot! Five stars, would raid again.",
      "We’ll send the guild our route notes with the receipts.",
      "We will take the gold and the scenic route out.",
      "The guild asked for a survey. We’ll weigh the findings outside.",
      "Please direct our invoice to the front desk.",
      "We found the exit. It was labelled “Exit”. Bold choice.",
      "I’ll eat my second sandwich when this bag is off my shoulder.",
      "Is it always this generous, or is it our birthday?",
      "Keep the receipt. We kept everything else.",
      "Tell the guild we’re coming back with the heavier bag.",
      "The guild can file the damage to our equipment under field expenses.",
      "Compliments to the decorator. Condolences to the guards.",
      "We left a review on the door. It says “thanks”.",
      "We have booked again for next quarter. Same room, please.",
      "Do you offer loyalty points? We feel very loyal.",
      "Our bard is already writing the song. It is short.",
      "Sorry about the mess. And the gold. Mostly the gold.",
      "We’ve learned the route. Keep the sketch with the receipts.",
      "Can we sign for this on the way out?",
      "Our guild will want a breakdown. We’ve brought the heavy part.",
      "Two bags should do it. I’ve been wrong before.",
      "We found the valuables. Now, the stairwell.",
      "We’ll send a note when the receipts have dried.",
      "I’ll need a witness for the entry marked “unexpected”.",
      "The contract said recover what we could carry. We did well on both counts.",
      "Please lend us a pencil. We’re still dividing the proceeds.",
      "We’ve recovered enough to pay for the new locks.",
      "I hope the guild has a scale that goes that high.",
      "You can send a claim to our office. Ask for the room with the heavy door.",
      "I’ll include the floor plan with our report. It helped on the way out.",
      "Please leave the light on while we take the second bag.",
      "We counted the haul before the last door. We should count it again.",
      "This will cover the lanterns, at least.",
      "We have our findings. Some of them are in the left-hand bag.",
      "The claim is settled on our end. I’ll leave my signature.",
      "This should pay for the gear we wore through.",
      "Tell the guild we’re on our way with the receipts and the rest.",
      "We’ll set the haul down when we reach a solid landing.",
      "I’ll write up the visit. The purse gets its own appendix.",
      "There’s enough here for a second clerk to check the figures."
    ],
    "midTaunt": [
      "Is it just me, or are these rooms getting meaner?",
      "Halfway there. Nobody mention the way back.",
      "Was that the boss? It looked like middle management.",
      "We passed the mid-boss. I assume there is a certificate.",
      "These monsters are taking their jobs very personally.",
      "If this is the middle, I am afraid of the end.",
      "Somebody here has actually read the dungeon handbook.",
      "I would like to lodge a complaint about the difficulty curve.",
      "I’ll mark that door on the map as a payable risk.",
      "Did anyone else get a memo about this escalation?",
      "Morale is fine. Morale is absolutely fine.",
      "That was management. The executives are further in.",
      "I can hear spreadsheets. Big ones.",
      "That supervisor had excellent posture for a monster.",
      "“We are past the worst of it,” said nobody here.",
      "Stay near the door until we’ve checked the next landing.",
      "I have reviewed our progress. I recommend snacks.",
      "Every door here is a little more hostile than the last.",
      "Mid-boss down. Our guild will want a status update.",
      "Note to self: next time, raid a library.",
      "The dungeon is escalating. So is my blood pressure.",
      "Onwards, into the part of the map labelled “No”.",
      "That boss wore a lanyard. This place is organised.",
      "Remember, team: our permit only covers the public rooms.",
      "The deeper we go, the worse the carpet gets.",
      "We have a route update. Several of the doors were theoretical.",
      "We’ve passed one supervisor. Does that put us on their mailing list?",
      "Please mark that gate on the map while it’s still open.",
      "I’m keeping a list of the doors we won’t open twice.",
      "We made it past management. Keep your visitor badge on.",
      "That corridor did more than the briefing said it would.",
      "Is this the point where we report to the guild?",
      "The map calls this a landing. I had hoped for a chair.",
      "We have a new route estimate. It includes a pause for breath.",
      "Listen at the next door. The hinge on the last one was a clue.",
      "I’d like to report that the floor plan is winning on points.",
      "Somebody keep the guild’s flyer. We can annotate it later.",
      "I’ve revised my expected travel time. Twice since that door.",
      "We’ll take the quiet route if we can agree which one that is.",
      "The next room is marked “staff only”. Let’s see how they enforce it."
    ],
    "cardShrine": [
      "Training budget approved. The crew gathers round the shrine.",
      "Professional development, the old-fashioned way: by shrine.",
      "The shrine deals a hand. HR calls it upskilling.",
      "Your monsters attend a short, mandatory seminar.",
      "Learning and Development has set up a booth.",
      "Pick a technique from the shrine’s course list.",
      "A lunch-and-learn, minus the lunch.",
      "Continuing education credits, available while the heroes wait.",
      "The shrine lays out its course options. The crew is waiting to pick.",
      "Skills workshop in session. Please silence your screams.",
      "The shrine has refreshed the employee handbook.",
      "A cross-training opportunity, right here on aisle three.",
      "The shrine shuffles. Somewhere, a goblin takes notes.",
      "A new technique has made it onto the training schedule.",
      "There’s a lesson on the board. The crew is ready to pick one.",
      "The shrine has opened registration for a short course.",
      "Pick a technique while the ink is still drying.",
      "One staff development slot. No conference room required.",
      "The crew files in. The handout is also the syllabus.",
      "All that training paperwork has finally produced a card."
    ],
    "memoArrival": [
      "Interoffice mail has found the party.",
      "A memo arrives, stamped urgent and slightly singed.",
      "Management requires a decision. Management always does.",
      "The pneumatic tube delivers a dilemma.",
      "A memo, mid-raid. Somebody upstairs has opinions.",
      "The courier presents the memo for a decision.",
      "The memo has been filed under both Business and Lunch.",
      "Head office has attached two options for review.",
      "A decision lands on your desk. It is still warm.",
      "Paperwork, in the middle of a raid. Naturally.",
      "Your signature is required. Your patience is assumed.",
      "Compliance has a question. It is a two-part question.",
      "The heroes wait politely while you read your mail.",
      "The courier has delivered a choice. Check both slips.",
      "The memo has survived a trip through internal mail.",
      "The courier waits for a reply while the heroes look for a chair.",
      "The memo goes on top of the file for this raid.",
      "The board has forwarded two possible replies.",
      "Something for management, delivered by hand.",
      "Two replies will fit in the envelope. Head Office only wants one."
    ],
    "ambush": [
      "Your crew steps out to meet the party.",
      "Your crew bursts out of the break room, still holding mugs.",
      "The welcome committee has brought shields.",
      "The room was not empty. The room was waiting.",
      "Everyone clocks in at the sound of the door.",
      "Your monsters greet the visitors with enthusiasm and clubs.",
      "Customer service, delivered in person.",
      "The door opens. The staff have been expecting them.",
      "Your crew drops the team meeting and picks up weapons.",
      "An ambush, scheduled and minuted in advance.",
      "Out pour your staff, full of purpose and lunch.",
      "Welcome to the department. Please hold still.",
      "The staff meeting breaks up at the sound of visitors.",
      "The crew signs in. The heroes have arrived on the wrong side of the desk.",
      "The department has a fully staffed reception today.",
      "The crew was already assembled behind the door.",
      "The visitors reach the line where the staff take over.",
      "Your crew has heard enough from the corridor.",
      "The next item on the agenda is dealing with visitors.",
      "The inspection party has reached an occupied office."
    ],
    "emptyRoom": [
      "An empty minion room. Nobody was on shift.",
      "The desks are here. The staff are not.",
      "Out of office. Every one of them.",
      "Unstaffed. Even the stapler is off duty.",
      "A vacant room. Recruitment would like a word.",
      "Nobody home but a very nervous pot plant.",
      "This room is between employees.",
      "The heroes find chairs, mugs and no resistance.",
      "An open position, in every sense.",
      "A note on the door: “Back in five centuries.”",
      "Empty desks make for a very easy shift.",
      "The room’s only defender is a motivational poster.",
      "There’s a desk for everyone who isn’t here.",
      "Nobody answers the bell at reception.",
      "All the chairs are tucked in. Nobody is about to object.",
      "The heroes walk past an unsigned attendance sheet.",
      "The hat rack is doing the work of the whole team.",
      "The room has a roster. It’s a blank sheet.",
      "There are three mugs and nobody to claim them.",
      "The last person remembered to turn out the light."
    ],
    "corridor": [
      "An empty corridor. The party walks on, nervously.",
      "A corridor. Facilities ran out of ideas here.",
      "Nothing here but carpet and foreboding.",
      "An unfurnished corridor. Planning permission pending.",
      "The heroes tiptoe past a very blank wall.",
      "A quiet corridor. Too quiet. Also a bit damp.",
      "This space intentionally left unhaunted.",
      "There’s nothing here to stop the party passing.",
      "The corridor has no comment at this time.",
      "A hallway with ambitions of becoming a trap.",
      "The party admires the beige. Nothing else happens.",
      "Under construction. The construction is under budget.",
      "Fixtures and fittings inspected. On to the next door.",
      "The heroes pass a noticeboard with nothing pinned to it.",
      "A clean passage. Someone has been through with a broom.",
      "The draught passes them without filling in a form.",
      "The corridor makes a good place to count doors.",
      "Wallpaper was the only item on this department’s budget.",
      "The heroes get a little farther and a little damper.",
      "The ceiling appears to be getting lower. It holds."
    ],
    "ticketBooth": [
      "The party lands on the ticket booth and pays full price.",
      "Admission paid. Refunds are not a concept here.",
      "The ticket booth smiles. The ticket booth always smiles.",
      "Back at reception. The visitor badges are renewed.",
      "The price has stayed the same since their last circuit.",
      "The till opens. Finance stops pacing.",
      "Ticket stamped. Please keep it on you at all times.",
      "The booth thanks them for choosing our dungeon.",
      "Reception asks if they have an appointment. They pay anyway.",
      "Another lap, another entry fee. Business is good.",
      "The heroes queue politely, then pay impolitely.",
      "Admission collected. Exits sold separately.",
      "The cashier counts the fee before raising the barrier.",
      "Please present one payment per party.",
      "Reception files the payment with the last one.",
      "The ticket stub is the only part the party gets back.",
      "The booth has a cash drawer instead of a guest book.",
      "The heroes pay while the stamp pad gets a refill.",
      "Reception has marked them as returning visitors.",
      "Accounts has already made room for the entry fee."
    ],
    "bossAlarm": [
      "The boss alarm rings. Management will see them now.",
      "An escalation has been scheduled. Attendance is compulsory.",
      "The alarm sounds. Somebody upstairs has cleared their calendar.",
      "Time for a meeting with a supervisor.",
      "Management has opened a file on the visitors. In person.",
      "The alarm announces the party’s meeting with the boss.",
      "Klaxons. The heroes are escorted to the corner office.",
      "The boss cracks their knuckles and opens a file.",
      "Every light turns red. Management takes that as a cue.",
      "The party’s appointment with the boss has been moved up.",
      "An urgent one-to-one has been booked on their behalf.",
      "The party has reached the end of reception’s authority.",
      "A bell summons the person authorized to handle this.",
      "The boss has put down the ledger.",
      "The next meeting will take place on the floor.",
      "Management has heard the report from the front desk.",
      "The alarm has carried all the way to the corner office.",
      "The party’s appointment has become compulsory.",
      "The boss has cleared room for one more agenda item.",
      "Further correspondence will be handled by the boss in person."
    ],
    "buildSite": [
      "The contractors arrive on time, which is suspicious.",
      "A permit came through. Somebody check it is ours.",
      "Facilities has a free afternoon and a box of nails.",
      "A construction break gives you one free upgrade.",
      "The foreman wants to know what we are building. So do we.",
      "Planning approved. Budget: technically zero.",
      "A building permit, signed in triplicate and slightly in blood.",
      "The crew downs mugs and picks up hammers.",
      "One upgrade, on the house. The house is the dungeon.",
      "Renovations, mid-raid. The heroes are asked to mind the paint.",
      "The contractor has a quote. The quote is “free”.",
      "Hard hats on. The adventurers will have to wait.",
      "Facilities has set out the parts. Choose what goes in.",
      "A site upgrade has cleared Procurement during the raid.",
      "The foreman has brought an estimate with nothing due.",
      "The plans are open and the contractors are ready.",
      "The dungeon has cleared space for the builders.",
      "Choose a project and leave the invoice to Facilities.",
      "Supplies have arrived for an approved project.",
      "The foreman cleared the workbench for your next choice."
    ],
    "heroShrine": [
      "The heroes light a candle and ask for a performance bonus.",
      "A shrine. The heroes pray for strength and expense approval.",
      "The party receives a blessing. It is non-transferable.",
      "A blessing has cleared the temple’s approval process.",
      "The shrine approves their application. Ours is still pending.",
      "The heroes have received a blessing. The receipt goes to their temple.",
      "A small miracle, filed under routine assistance.",
      "The shrine has a strict no-monsters policy.",
      "One blessing, gift-wrapped, for the people raiding you.",
      "The heroes’ patron has signed off on more field support.",
      "Somebody up there likes them. Somebody down here does not.",
      "The shrine glows. The heroes glow. Your accountant does not.",
      "Someone stamped the petition and returned it approved.",
      "The party pauses at the shrine to ask for help.",
      "The shrine gives the visitors a little more to work with.",
      "Their request has reached the appropriate deity.",
      "A short visit ends with a blessing.",
      "There was room on the petition for one more signature.",
      "The visitors have come away with divine assistance.",
      "The shrine has processed the party’s application."
    ],
    "ashes": [
      "Cold ashes. Nothing happens.",
      "The fire is out. Facilities refuses to relight it.",
      "Just ashes. The marshmallows have been eaten.",
      "The campfire has clocked off for the day.",
      "No warmth left. The party gets up and carries on.",
      "A pile of ashes and a strongly worded note.",
      "The fire burned out. So did the heroes’ optimism.",
      "Cold embers. No refunds on the coziness.",
      "The campfire is closed for maintenance.",
      "The heroes poke the ashes. The ashes do nothing.",
      "Already used. One heal per fire, per policy.",
      "Nothing but soot and a sad stick.",
      "The fire has already done its work.",
      "The grate is cold enough to inspect.",
      "The visitors check for heat. Nothing comes off the ashes.",
      "Somebody could clear this away when the raid is over.",
      "There’s an empty kindling box beside the grate.",
      "Nobody is getting warm here on this visit.",
      "The party finds an old spot to sit and nothing to stoke.",
      "Facilities has filed the fire under spent supplies."
    ],
    "netted": [
      "The party is still untangling itself from the net.",
      "Somebody is holding the net. Somebody else is holding it wrong.",
      "Networking continues. Nobody has swapped business cards yet.",
      "The knot is winning.",
      "The heroes form a committee to address the net.",
      "The party needs more time to work through the mesh.",
      "A strong net, and a weak grasp of knots.",
      "The net has scheduled a follow-up.",
      "One hero has found a knot and called it a committee.",
      "Progress report: they have found the edge of the net.",
      "The net stays. The turn goes.",
      "They will be with you shortly. They are in a net.",
      "The party is taking this turn to work on the knots.",
      "Their attention is still attached to the net.",
      "The heroes haven’t made it clear of the mesh.",
      "The net has turned their march into a sorting exercise.",
      "The heroes keep looking for the loose end.",
      "They have found most of the knots and freed very few.",
      "Another moment goes to getting feet out of the mesh.",
      "The party stays put while someone tries a different knot."
    ]
  },
  "incidents": {
    "fire_drill": [
      "Fire drill! Everyone files out to the car park and loses a turn.",
      "Fire drill! Both sides line up by the bins and wait to be counted.",
      "Fire drill! The alarm is a test. The queue for the stairs is not.",
      "Fire drill! Facilities is timing the evacuation. Nobody is enjoying it.",
      "Fire drill! Heroes and monsters share a fire exit and avoid eye contact.",
      "Fire drill! The warden has a clipboard and nobody is allowed back in yet."
    ],
    "coffee_break": [
      "Coffee break! Your crew tops up on something hot and bitter.",
      "Coffee break! The kettle has spoken. Your crew feels almost human.",
      "Coffee break. The crew returns in better working order, according to the kettle.",
      "Coffee break! Your crew takes it black, like the dungeon.",
      "Coffee break. The first-aid box is labelled “Biscuits” for accounting purposes.",
      "Coffee break! The good beans, for once. Nobody asks where they came from."
    ],
    "team_building": [
      "Team-building! The adventurers catch each other and feel much better about it.",
      "Team-building! The party shares one strength and one weakness. Mostly weaknesses.",
      "Team-building! The heroes do a trust fall. Everyone is caught. Disappointing.",
      "Team-building! The party builds a raft out of feelings. It floats.",
      "Team-building. The heroes put each other back together for the group photo.",
      "Team-building. The heroes have found a use for the group first-aid kit."
    ],
    "hr_complaint": [
      "HR complaint upheld! Hero shields are confiscated and their momentum is minuted.",
      "HR complaint upheld! The shields were not on the approved equipment list.",
      "HR complaint upheld. Shields go to HR. The heroes go to the back of the queue.",
      "HR complaint upheld! Shields go in a labelled box until further notice.",
      "HR complaint upheld. The heroes restart with a note in their files.",
      "HR complaint upheld. Their turn meters have been sent back for review."
    ],
    "double_shift": [
      "Double shift! Every monster clocks in for an extra turn.",
      "Double shift. Payroll has stamped the crew’s timecards in duplicate.",
      "Double shift! Your crew punches the clock again. The clock objects.",
      "Double shift! Overtime is approved. Overtime is not paid. Overtime happens.",
      "Double shift! Your crew is on the rota twice. Nobody checked the rota.",
      "Double shift! The second shift is the same monsters, slightly angrier."
    ],
    "walkout": [
      "Walkout! Your crew downs tools and has to start the next task from scratch.",
      "Walkout! Your crew stands outside holding a sign that just says BREAKS.",
      "Walkout! The crew has a list of demands. Item one is chairs.",
      "Walkout! Tools are down. Grievances are up. Start again from the top.",
      "Walkout. The crew has filed a grievance and cleared its work queue.",
      "Walkout! Your crew returns, but every task has been reassigned to itself."
    ],
    "audit": [
      "Audit! The party's heaviest hitter is stuck explaining their receipts.",
      "Audit! Their strongest hero must account for one very expensive sword.",
      "Audit! The auditor picks their best fighter. The paperwork is extensive.",
      "Audit! Their heavy hitter is asked why lunch was coded as equipment.",
      "Audit! The big one is in a side room with a calculator and regrets.",
      "Audit. The hero with the biggest hit has the longest receipt to explain."
    ],
    "performance_review": [
      "Performance review! Your star employee is in a meeting about synergy.",
      "Performance review! Your best monster rates itself five stars. Discussion follows.",
      "Performance review! Your top performer is asked where it sees itself in five years.",
      "Performance review! Your strongest monster is filling in a self-assessment.",
      "Performance review! Your star is told it exceeds expectations, at length.",
      "Performance review. The appraisal costs your strongest monster a turn."
    ],
    "power_cut": [
      "Power cut! Nobody can see well enough to land a critical hit.",
      "Power cut. Apparently critical hits need the lights on.",
      "Power cut. Facilities has switched the dungeon to ordinary blows.",
      "Power cut! Facilities is looking for the fuse box. So is everyone else.",
      "Power cut. The emergency lights provide enough visibility for paperwork.",
      "Power cut! Somebody unplugged the dungeon to charge their phone crystal."
    ],
    "mandatory_fun": [
      "Mandatory fun! Everyone is wearing a paper hat and nobody can concentrate.",
      "Mandatory fun. It is harder to swing with one hand on the answer sheet.",
      "Mandatory fun! The office party has begun. Combat continues, half-heartedly.",
      "Mandatory fun! Someone is handing out balloons. Everyone hits a bit softer.",
      "Mandatory fun! A conga line forms. Both sides refuse to make eye contact.",
      "Mandatory fun. The cake is dry enough to take some force out of the fighting."
    ]
  },
  "storyRetry": {
    "The One-Man Committee": {
      "intro": [
        "The committee has reconvened. Same member. Better axe.",
        "Last meeting was adjourned early. I have tabled the matter again.",
        "Point of order: I am back, and the lunchbox is still missing.",
        "I have reopened the lunchbox inquiry. All present are me."
      ],
      "midLine": [
        "The committee remembers this part. The committee is unimpressed.",
        "Minutes of the last meeting: ouch. Moving on.",
        "I move that we take this up with whoever has the lid.",
        "The minutes will show continued resistance to lunch."
      ]
    },
    "The Unpaid Investigators": {
      "intro": [
        "We have returned with more tea and a sterner receipt request.",
        "A follow-up visit, as promised. We still believe in dialogue.",
        "Second inquiry. We brought a witness. The witness is also us.",
        "We are following up on a receipt. Any clean surface will do."
      ],
      "midLine": [
        "The furniture remembers us. The negotiations are going worse.",
        "We are noting a pattern. The pattern has teeth.",
        "We can pause here for tea while someone checks the ledger.",
        "I am putting the bandages where both sides can reach them."
      ]
    },
    "The Pocket Patrol": {
      "intro": [
        "About that deposit. We would like to try collecting it again.",
        "We are back. The insurance company says we have to be.",
        "Round two. This time I read the small print on the door.",
        "The deposit is listed as recoverable. We came back to test that."
      ],
      "midLine": [
        "The guards are larger than last time. So is the deposit, apparently.",
        "We have been here before. The floor has not improved.",
        "Watch the ceiling. I can do the arithmetic from down here.",
        "The receipt says refundable. The guards must have a different copy."
      ]
    },
    "The Platinum Inspectors": {
      "intro": [
        "Re-inspection. Your previous findings were not addressed.",
        "We are back to check the corrective actions. There were none.",
        "Follow-up audit. We have kept your file warm.",
        "We have reopened the inspection. The original findings remain attached."
      ],
      "midLine": [
        "The middle office is still noncompliant. I am adding a page.",
        "Same hazards as last time. I am underlining them.",
        "Hold that position. I need a clear sketch of the hazard.",
        "Please initial the margin where you declined to cooperate."
      ]
    },
    "The Bardic Collective": {
      "intro": [
        "Encore! We are back to finish the set.",
        "Second show. The reviews were mixed, mostly screams.",
        "The tour has returned by popular demand. Ours.",
        "We have booked a return date. The crypt has yet to object in writing."
      ],
      "midLine": [
        "We know this verse. It ends badly for the drummer.",
        "The echo remembers our last chord. So do the guards.",
        "I can play through this. Put the complaint in the programme.",
        "Mind the tip jar. The band has expenses."
      ]
    },
    "The Office Archaeologists": {
      "intro": [
        "Second dig season. The grant was extended out of pity.",
        "We are resuming the survey. Mind the earlier excavation.",
        "Back for the register. Our last trip is now a footnote.",
        "We are resuming the search for the register. The grant still covers brushes."
      ],
      "midLine": [
        "That door is still statistically significant. More so now.",
        "We have reached last season's layer. It is mostly us.",
        "Mark this as disturbed ground. Our earlier notes explain most of it.",
        "If the register predicted this, it should have left a note."
      ]
    },
    "The Rival Interns": {
      "intro": [
        "Our manager says we did not benchmark hard enough.",
        "Benchmarking trip, part two. The graph needs another point.",
        "We are back. Our review depends on it.",
        "Our supervisor requested a repeat visit for a larger sample."
      ],
      "midLine": [
        "The Unexpected Resistance is now Expected Resistance.",
        "We have added an axis for pain. It is going up.",
        "Put that under training. We were told to log our hours.",
        "Keep the visitor badge visible. It says we're here to observe."
      ]
    },
    "The Distinguished Faculty": {
      "intro": [
        "The seminar resumes. Last session ran over.",
        "We are back for the follow-up lecture. Attendance remains mandatory.",
        "Second term. The syllabus has a new chapter about you.",
        "Today's field seminar returns to the subject of the missing memo."
      ],
      "midLine": [
        "We discussed this specimen last time. It has not improved.",
        "A familiar room. Please hold your questions until we leave.",
        "I have annotated the margins. There is very little margin left.",
        "We will count this as fieldwork on the attendance sheet."
      ]
    },
    "The Fiscal Fitness Club": {
      "intro": [
        "Back for another workout. The vault is still the main exercise.",
        "Second session. Our trainer says we gave up too early.",
        "We have returned to complete our step count.",
        "We are resuming the vault workout. Somebody brought a claim form."
      ],
      "midLine": [
        "These stairs again. The bag is heavier this time, somehow.",
        "Rest day is cancelled. Keep climbing.",
        "Keep your back straight when you lift the bag.",
        "If we stop here, the watch will log it as a meeting."
      ]
    },
    "The Advisory Board": {
      "intro": [
        "We are back with a revised pitch and a longer invoice.",
        "Second meeting. We have prepared a slide about the first meeting.",
        "The board has reconvened. The endorsement is still available.",
        "We have returned to revisit our terms. The invoice remains in effect."
      ],
      "midLine": [
        "Their objections are in last quarter's minutes too.",
        "This part of the presentation went poorly before.",
        "This is the slide where we show the cost of taking questions.",
        "Please record that we are still open to offers."
      ]
    },
    "The Locked-Box Society": {
      "intro": [
        "We have returned. The legal reason is now in a different pocket.",
        "Second attempt. I brought more pockets.",
        "The key is still forgotten. We are still very keen to return it.",
        "We are here about the same key. The purpose of our visit remains legal."
      ],
      "midLine": [
        "Same lock, same pins. Fewer of my fingers are cooperating.",
        "Pass me the ring again. The other ring.",
        "Set the keys out in order. I want to know which one we ruled out.",
        "Returning the key would be easier if the lock would cooperate."
      ]
    },
    "The Unreasonable Tour": {
      "intro": [
        "Encore night, treasury! We have added a second withdrawal.",
        "The tour returns. Last show ended early. Refunds are not available.",
        "Back on stage. The golden pass is still on the rider.",
        "Good evening again. The vault pass remains on tonight's rider."
      ],
      "midLine": [
        "Act two again. This time we know where the exits are.",
        "Same stage, new disasters. Keep the lights low.",
        "Put any additional damage on the production invoice.",
        "Keep the vault in the spotlight. The scenery can look after itself."
      ]
    }
  }
}
`,ci=`[
  {
    "id": "union_break",
    "title": "Union Break",
    "text": "The union has put an allowance on the table. Bank it or give the crew a snack break.",
    "choices": [
      {
        "label": "Bank the allowance",
        "effect": "gold_gain",
        "value": 12
      },
      {
        "label": "Heal the crew",
        "effect": "monster_heal",
        "value": 15
      }
    ]
  },
  {
    "id": "vendor_refund",
    "title": "Vendor Refund",
    "text": "The vendor sent faulty spikes. Take the refund or accept better parts for a trap.",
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
    "text": "The concession stand sent an expense claim. Accounts wants it filed or refunded.",
    "choices": [
      {
        "label": "Let heroes recover",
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
    "text": "The floor is slick. Take the maintenance rebate or send the visitors over it.",
    "choices": [
      {
        "label": "Bank the rebate",
        "effect": "gold_gain",
        "value": 14
      },
      {
        "label": "Hurt the heroes",
        "effect": "party_damage",
        "value": 10
      }
    ]
  },
  {
    "id": "training_budget",
    "title": "Training Budget",
    "text": "Training has sent two slips. Use the grant for a card pick or bank the gold.",
    "choices": [
      {
        "label": "Open a training pick",
        "effect": "card_draw",
        "value": 1
      },
      {
        "label": "Take the gold",
        "effect": "gold_gain",
        "value": 20
      }
    ]
  },
  {
    "id": "shrine_inspection",
    "title": "Shrine Inspection",
    "text": "The inspector will accept a blessed party or a fee from your treasury.",
    "choices": [
      {
        "label": "Bless the heroes",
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
    "text": "The clerk found spare souls and a claim for a trap upgrade. Only one slip can go upstairs.",
    "choices": [
      {
        "label": "Bank the souls",
        "effect": "soul_gain",
        "value": 8
      },
      {
        "label": "Upgrade a trap",
        "effect": "trap_upgrade",
        "value": 1
      }
    ]
  },
  {
    "id": "ventilation_survey",
    "title": "Ventilation Survey",
    "text": "The inspector has found a bad vent. Take a rebate or point it at the party.",
    "choices": [
      {
        "label": "Bank the rebate",
        "effect": "gold_gain",
        "value": 10
      },
      {
        "label": "Hurt the heroes",
        "effect": "party_damage",
        "value": 8
      }
    ]
  },
  {
    "id": "lost_lunches",
    "title": "Lost Lunches",
    "text": "The kitchen sent extra lunches. Feed your crew or sell the surplus.",
    "choices": [
      {
        "label": "Heal the crew",
        "effect": "monster_heal",
        "value": 18
      },
      {
        "label": "Sell the lunches",
        "effect": "gold_gain",
        "value": 15
      }
    ]
  },
  {
    "id": "mandatory_fun",
    "title": "Mandatory Fun",
    "text": "Personnel has booked one break. Use it for a card pick or let your staff recover.",
    "choices": [
      {
        "label": "Open a training pick",
        "effect": "card_draw",
        "value": 1
      },
      {
        "label": "Heal the crew",
        "effect": "monster_heal",
        "value": 16
      }
    ]
  },
  {
    "id": "hero_fan_club",
    "title": "Hero Fan Club",
    "text": "The fan club posted a deposit. Spend it on the heroes’ recovery or send it back.",
    "choices": [
      {
        "label": "Heal the heroes",
        "effect": "party_heal",
        "value": 10
      },
      {
        "label": "Refund the deposit",
        "effect": "gold_loss",
        "value": 9
      }
    ]
  },
  {
    "id": "surplus_paperwork",
    "title": "Surplus Paperwork",
    "text": "A filing cabinet won’t close. Sell the surplus paper or use it for a card pick.",
    "choices": [
      {
        "label": "Sell the paper",
        "effect": "gold_gain",
        "value": 14
      },
      {
        "label": "Open a training pick",
        "effect": "card_draw",
        "value": 1
      }
    ]
  },
  {
    "id": "hazard_bonus",
    "title": "Hazard Bonus",
    "text": "Safety will fund a trap upgrade or let the crew recover. One claim per incident.",
    "choices": [
      {
        "label": "Upgrade a trap",
        "effect": "trap_upgrade",
        "value": 1
      },
      {
        "label": "Heal the crew",
        "effect": "monster_heal",
        "value": 14
      }
    ]
  },
  {
    "id": "unclaimed_souls",
    "title": "Unclaimed Souls",
    "text": "Two windows are open for the same voucher. One pays souls and the other pays gold.",
    "choices": [
      {
        "label": "Bank the souls",
        "effect": "soul_gain",
        "value": 12
      },
      {
        "label": "Take the gold",
        "effect": "gold_gain",
        "value": 24
      }
    ]
  },
  {
    "id": "misplaced_keys",
    "title": "Misplaced Keys",
    "text": "The finder wants a fee. Pay it in gold or let the visitors recover on the way through.",
    "choices": [
      {
        "label": "Pay the finder",
        "effect": "gold_loss",
        "value": 11
      },
      {
        "label": "Heal the heroes",
        "effect": "party_heal",
        "value": 14
      }
    ]
  },
  {
    "id": "overtime_invoice",
    "title": "Overtime Invoice",
    "text": "Payroll will pay this claim in souls or file it as a training expense.",
    "choices": [
      {
        "label": "Open a training pick",
        "effect": "card_draw",
        "value": 1
      },
      {
        "label": "Bank the souls",
        "effect": "soul_gain",
        "value": 10
      }
    ]
  },
  {
    "id": "accidental_alarm",
    "title": "Accidental Alarm",
    "text": "Salvage wants the bell. Facilities would rather ring it in the visitors’ corridor.",
    "choices": [
      {
        "label": "Sell the bell",
        "effect": "gold_gain",
        "value": 8
      },
      {
        "label": "Hurt the heroes",
        "effect": "party_damage",
        "value": 9
      }
    ]
  },
  {
    "id": "gold_or_grit",
    "title": "Gold or Grit",
    "text": "The vendor has brought a recovery tonic and a credit slip. Keep one for the company.",
    "choices": [
      {
        "label": "Heal the crew",
        "effect": "monster_heal",
        "value": 20
      },
      {
        "label": "Claim the gold",
        "effect": "gold_gain",
        "value": 18
      }
    ]
  },
  {
    "id": "warranty_claim",
    "title": "Warranty Claim",
    "text": "The warranty office found your file. Pick a trap upgrade or settle the claim in gold.",
    "choices": [
      {
        "label": "Upgrade a trap",
        "effect": "trap_upgrade",
        "value": 1
      },
      {
        "label": "Take the settlement",
        "effect": "gold_gain",
        "value": 28
      }
    ]
  },
  {
    "id": "visitor_liability",
    "title": "Visitor Liability",
    "text": "The guild will accept a blessing for the visitors or a deductible from our treasury.",
    "choices": [
      {
        "label": "Bless the heroes",
        "effect": "party_buff",
        "value": 8
      },
      {
        "label": "Pay the deductible",
        "effect": "gold_loss",
        "value": 16
      }
    ]
  },
  {
    "id": "training_materials",
    "title": "Training Materials",
    "text": "One training crate came with a set of guides and some soul coupons. Sign for one.",
    "choices": [
      {
        "label": "Open a training pick",
        "effect": "card_draw",
        "value": 1
      },
      {
        "label": "Bank the souls",
        "effect": "soul_gain",
        "value": 9
      }
    ]
  },
  {
    "id": "canteen_inventory",
    "title": "Canteen Inventory",
    "text": "The canteen needs replacement rations. Pay for them or let the heroes recover over a snack.",
    "choices": [
      {
        "label": "Pay for rations",
        "effect": "gold_loss",
        "value": 13
      },
      {
        "label": "Heal the heroes",
        "effect": "party_heal",
        "value": 16
      }
    ]
  },
  {
    "id": "emergency_fund",
    "title": "Emergency Fund",
    "text": "The emergency fund covers one expense. Bank the gold or use it to upgrade a trap.",
    "choices": [
      {
        "label": "Bank the gold",
        "effect": "gold_gain",
        "value": 25
      },
      {
        "label": "Upgrade a trap",
        "effect": "trap_upgrade",
        "value": 1
      }
    ]
  },
  {
    "id": "break_room_voucher",
    "title": "Break Room Voucher",
    "text": "This voucher covers a rest for the crew or a training session with cards.",
    "choices": [
      {
        "label": "Heal the crew",
        "effect": "monster_heal",
        "value": 24
      },
      {
        "label": "Open a training pick",
        "effect": "card_draw",
        "value": 1
      }
    ]
  },
  {
    "id": "ghost_consultant",
    "title": "Ghost Consultant",
    "text": "The consultant can stay to run a card session or return the fee in souls.",
    "choices": [
      {
        "label": "Open a training pick",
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
    "text": "Management has approved a bonus. Bank it or spend it on a break for your crew.",
    "choices": [
      {
        "label": "Bank the bonus",
        "effect": "gold_gain",
        "value": 22
      },
      {
        "label": "Heal the crew",
        "effect": "monster_heal",
        "value": 20
      }
    ]
  }
]
`,li=`[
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
    "specialFlavor": "Hits harder the more gold is banked, up to +50%. Tip tray included.",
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
    "specialFlavor": "Hits harder the more gold is banked, up to +50%. Keep the receipt.",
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
`,ui=`{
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
    "Rumble",
    "Adelaide",
    "Afton",
    "Ansel",
    "Araminta",
    "Aubrey",
    "Avis",
    "Baird",
    "Barnet",
    "Berenice",
    "Beryl",
    "Blythe",
    "Boniface",
    "Bram",
    "Bronwen",
    "Caddock",
    "Calista",
    "Celia",
    "Cicely",
    "Cora",
    "Crispin",
    "Cyril",
    "Delphine",
    "Dinah",
    "Duncan",
    "Effie",
    "Elspeth",
    "Enid",
    "Esmond",
    "Fabian",
    "Fenella",
    "Ferdinand",
    "Flavia",
    "Flora",
    "Florin",
    "Frances",
    "Frieda",
    "Gideon",
    "Gladys",
    "Godfrey",
    "Greer",
    "Hedley",
    "Hester",
    "Hollis",
    "Honor",
    "Inez",
    "Ivor",
    "Jago",
    "Jerold",
    "Jocelyn",
    "Kit",
    "Lavinia",
    "Lenora",
    "Linus",
    "Lorraine",
    "Ludo",
    "Maud",
    "Merritt",
    "Minerva",
    "Moira",
    "Moss",
    "Nell",
    "Nessa",
    "Niles",
    "Odessa",
    "Orrin",
    "Orla",
    "Orville",
    "Osric",
    "Otis",
    "Palmer",
    "Penny",
    "Perry",
    "Petra",
    "Primrose",
    "Reuben",
    "Rosamund",
    "Rowena",
    "Selwyn",
    "Sibyl",
    "Silas",
    "Sylvia",
    "Tamar",
    "Temperance",
    "Tilda",
    "Tobias",
    "Una",
    "Viola",
    "Virgil",
    "Wilfred",
    "Willa",
    "Ashling",
    "Blot",
    "Borrick",
    "Brill",
    "Buckle",
    "Chalk",
    "Clatch",
    "Clinker",
    "Cogs",
    "Docket"
  ]
}
`,di=`{
  "story": [
    {
      "dungeon": 1,
      "slot": "first",
      "name": "The One-Man Committee",
      "goal": "Garran is here to recover a lunchbox he insists the dungeon swallowed.",
      "intro": "I am a committee of one. I voted unanimously to kick your door in.",
      "midLine": "The committee has entered its difficult phase.",
      "heroesWin": "I found lunch money and a souvenir. Meeting adjourned.",
      "heroesLose": "The committee has voted to go home. I’m still its only member.",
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
      "heroesLose": "We’re withdrawing our questions until we’ve checked the donation book.",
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
      "midLine": "The deposit is larger than advertised. So are the guards.",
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
      "midLine": "We’ve inspected the middle office. I’ll need a second findings sheet.",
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
      "midLine": "The echo is magnificent. Keep the next verse short enough to leave by.",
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
      "intro": "We’re here to survey the old records. The grant covers one set of brushes.",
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
      "midLine": "The second point on our graph is marked Unexpected Resistance.",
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
      "midLine": "Note that specimen in the margin. We’ll discuss it outside.",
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
      "midLine": "The stairs count toward today’s total. So does carrying the bag.",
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
      "midLine": "Put their objections in the minutes. They can help carry the box later.",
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
      "midLine": "That lock has more pins than I have pockets. Pass me the ring.",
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
      "midLine": "We’ve reached the second act. Someone check which door we exit through.",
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
`,fi=`{
  "schemaVersion": 1,
  "themes": {
    "basement": [
      "The Copy Room", "Lost & Found", "Boiler Annex", "Spare Chair Store",
      "The Coat Cupboard", "Cellar Reception", "The Sample Rack", "Unclaimed Desks",
      "Lamp Repair", "The Folding Desk", "Receipt Intake", "Second-Hand Furniture"
    ],
    "crypt": [
      "Cold Case Storage", "Obituary Desk", "The Wakes Office", "Last Rites Archive",
      "Urn Registry", "Headstone Records", "The Night Chapel", "Next of Kin Desk",
      "Wake Seating", "Extinguished Records", "Coffin Returns", "The Quiet Queue"
    ],
    "vault": [
      "Petty Cash Annex", "Coin Counting Room", "The Safe Deposit", "Bond Registry",
      "Collateral Cage", "Unclaimed Interest", "The Receipt Vault", "Treasury Audit Bay",
      "The Ledger Cage", "Matured Holdings", "Cash Bag Repair", "Assay Desk"
    ],
    "sewer": [
      "The Sump Office", "Backflow Control", "The Lost Glove Rack", "Runoff Records",
      "Valve Inspection", "Sludge Intake", "Condensation Desk", "Spare Gasket Store",
      "Drainage Survey", "The Silt Archive", "Pressure Testing", "Pump Duty Desk"
    ],
    "foundry": [
      "The Punch Clock", "Mold Dispatch", "Refractory Stores", "Quality Casting",
      "The Scrap Counter", "Cooling Bay", "Furnace Inspection", "Shift Tools Office",
      "Kiln Scheduling", "Fastener Returns", "Casting Inquiries", "The Slag Hoist"
    ],
    "tower": [
      "Spell Licensing", "The Quill Cage", "Rune Proofing", "Summons Dispatch",
      "Vellum Testing", "Correspondence Loft", "The Quiet Observatory", "Chalk Procurement",
      "Wand Calibration", "Catalyst Returns", "Ink Drying Loft", "Familiar Registry"
    ],
    "postal": [
      "The Postage Desk", "Parcel Inspection", "Returned Freight", "Stamp Stockroom",
      "The Forwarding Room", "Undelivered Pouches", "Registered Dispatch", "The Sack Repair Shop",
      "The Route Cabinet", "Reply-Paid Counter", "Sack Weighing Bay", "Sorting Inquiries"
    ],
    "kitchen": [
      "The Staff Canteen", "Docket Rail", "Pantry Audit", "Dish Return",
      "The Spice Cage", "Prep Counter", "Copper Pan Store", "The Tasting Hatch",
      "Tray Inventory", "Sauce Testing", "The Warming Shelf", "Apron Repair"
    ],
    "parking": [
      "The Reserved Bay", "The Trolley Graveyard", "The Stairwell Landing", "The Endless Ramp",
      "The Car Wash", "The Clamp Pound", "The Loading Bay", "Lost Ticket Office"
    ],
    "callcentre": [
      "The Cubicle Farm", "The Headset Wall", "Break-Out Booths", "The Endless Aisle",
      "The Training Room", "Hold Music Studio", "The Wallboard Hall", "The Script Library"
    ],
    "servers": [
      "The Rack Aisle", "Cable Tray Crawl", "The Cooling Loop", "The Cold Aisle",
      "The Network Core", "The Lava Chiller", "The Patch Bench", "Backup Tape Cage"
    ],
    "hr": [
      "The Interview Room", "Training Video Lounge", "Complaints Filing", "Onboarding Corridor",
      "Team-Building Hall", "The Policy Library", "The Benefits Counter", "The Wellness Corner"
    ],
    "marketing": [
      "Mood Board Studio", "Mascot Costume Room", "The Print Shop", "Billboard Alley",
      "The Pitch Room", "The Photo Studio", "The Neon Workshop", "The Swag Cupboard"
    ],
    "legal": [
      "The Law Library", "The Contract Stacks", "The Deposition Room", "Corridor of Appeals",
      "The Jury Box", "The Sealing Room", "Archive of Precedent", "The Evidence Locker"
    ],
    "executive": [
      "The Open-Plan Lounge", "The Golf Simulator", "The Wine Cellar", "The Glass Corridor",
      "The Putting Green", "The Helipad Lobby", "The Portrait Gallery", "The Trophy Cabinet"
    ]
  }
}
`,pi=`[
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
`,mi=`{
  "office_staff_a_01": {
    "role": "Maintenance technician",
    "lines": [
      "I’ve asked the leak to fill in its own work order.",
      "That noise is within acceptable limits.",
      "I ordered a wrench. We're renting it."
    ]
  },
  "office_staff_a_02": {
    "role": "Payroll clerk",
    "lines": [
      "Your bones aren't deductible.",
      "Overtime is currently a rounding error.",
      "Please stop paying yourself in teeth.",
      "Bring me the training receipt. Blank where it should say who paid.",
      "I counted the gold twice. It objected on the second pass.",
      "Your pay stub is in the post. The post is on fire.",
      "The deduction has a name and a desk of its own.",
      "I balanced the books. The lower shelf is rated for the weight.",
      "I can file the expense. Approval is a separate department.",
      "Initial the boxes in ink. Blood takes longer to dry.",
      "The budget is ready. I've put the contingency on a separate page.",
      "If you find a loose coin, find me the envelope it came out of."
    ]
  },
  "office_staff_a_03": {
    "role": "Mailroom courier",
    "lines": [
      "Delivery for management. The routing slip is still warm.",
      "I deliver everything except bad news.",
      "One envelope has requested a transfer.",
      "Memo for management. Sign here, please.",
      "This one is marked urgent. They all are.",
      "Hand-delivered, mid-raid, as requested by nobody.",
      "Careful, this envelope bites.",
      "Your mail, plus a small amount of hero.",
      "I took the shortcut through the trap room. Mostly fine.",
      "Signature on line one. Blood is optional.",
      "It came by pneumatic tube. Then by me. Then by accident.",
      "Routing slip says “you”. Good luck.",
      "The stamp cost more than the decision.",
      "I was told to wait for an answer. I brought a chair.",
      "Fresh from head office, still smelling of brimstone.",
      "Please don’t shoot the messenger. Again."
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
      "The door has held. I’ll put that in the report.",
      "Your badge appears to be a cracker.",
      "No unauthorized heroism beyond this point.",
      "In my defence, they had a very convincing clipboard.",
      "I asked for ID. They showed me a sword. Close enough.",
      "I was on my break. My break was on its break.",
      "They said they were from Facilities. They were from outside.",
      "The incident has been logged. The heroes have been logged out.",
      "I followed procedure. The procedure was wrong.",
      "The camera saw everything. The camera is a painting.",
      "I have filed a report. It is mostly apologies.",
      "My lanyard says Security. My results say otherwise.",
      "They tailgated through the gate. Very rude. Very effective.",
      "I challenged them. They accepted the challenge.",
      "Next time I lock the door before they arrive."
    ]
  },
  "office_staff_a_06": {
    "role": "HR recruiter",
    "lines": [
      "Can you work weekends and under bridges?",
      "Our benefits include a chair. Sometimes.",
      "Let's discuss your career in mild menace.",
      "Assignments go on a separate form. I just get them through the door.",
      "The applicants have read the advert. Their questions suggest otherwise.",
      "References checked. The references were also monsters.",
      "Please give any salary questions to someone with a larger desk.",
      "Onboarding is complete once the waiver is in the right tray.",
      "Please give me a trade, a name and the number of teeth you can account for.",
      "I book interviews between the fights when the corridor is quieter.",
      "A signed contract gets a name tag. The pin is included."
    ]
  },
  "office_staff_a_07": {
    "role": "Forge worker",
    "lines": [
      "I temper steel and workplace expectations.",
      "The forge is on a performance plan.",
      "That's not smoke. It's a visual KPI.",
      "Bring three of a kind. I'll need a receipt for the other two.",
      "Spare gear goes into the tray marked for reconsideration.",
      "I've filed the temperature reading under working conditions.",
      "I hammer things until they meet the brief.",
      "Safety goggles are next to the waiver. Take the goggles first.",
      "The anvil has a dent from the last performance review.",
      "That blade is overdue for a promotion.",
      "Please stand behind the line. The sparks have no training.",
      "I keep the merge receipts over here, away from the hot end."
    ]
  },
  "office_staff_a_08": {
    "role": "Janitor",
    "lines": [
      "The mop has a name on the duty board. I’m still waiting.",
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
      "Put the armor on after I’ve wrapped the wound.",
      "Rest is not a disciplinary action.",
      "I prescribe one hour of not being stabbed."
    ]
  },
  "office_staff_a_12": {
    "role": "Parcel courier",
    "lines": [
      "The parcel has disputed its forwarding address.",
      "Please sign here, not on the package.",
      "Delivering to the other basement again.",
      "Parcel for the dungeon. It is ticking politely.",
      "Delivery window was “during the raid”. Here I am.",
      "I left a card. Then I came back with the parcel.",
      "This side up. That side screaming.",
      "Tracking says “lost”. Tracking is often wrong.",
      "Fragile. Like the heroes.",
      "Same-day delivery. Same day, different century.",
      "I need a signature and a head start.",
      "Do not open near adventurers.",
      "One memo, slightly dented by a mid-boss.",
      "No, I won’t carry it back down. Union rules.",
      "Return to sender is not an option down here.",
      "Express post, which here means “mostly on fire”."
    ]
  },
  "office_staff_b_01": {
    "role": "Records archivist",
    "lines": [
      "This receipt predates the building. File under Prior Occupant.",
      "Everything here has a permanent record.",
      "The file cabinet is filing a grievance."
    ]
  },
  "office_staff_b_02": {
    "role": "IT shaman",
    "lines": [
      "I turned the curse off. It applied for reinstatement.",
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
      "Please direct complaints to the void.",
      "The congratulations are in the press release. I left space for your name.",
      "I sent the promotion notice upstairs before they could ask for a revision.",
      "I have scheduled a photo opportunity. Please look menacing.",
      "The focus group approved the title after we unlocked the door.",
      "I've put the full title on the first page. The rest of the statement is brief.",
      "The heroes get the short announcement. The Board gets the long one.",
      "The statement says the Board is pleased. They've signed at the bottom.",
      "I've filed the applause with the rest of the supporting material."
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
      "Two letters. Both say handle with care. I have no elbows.",
      "Return to sender. The sender was a ghost.",
      "The helmet is my secure mailbox."
    ]
  },
  "office_staff_b_12": {
    "role": "Executive assistant",
    "lines": [
      "Your new meeting room is in the crypt. I checked the accessibility route.",
      "I booked a room with fewer teeth.",
      "The agenda is breathing. Shall I cancel?",
      "Your calendar is clear. The old appointments are in the bottom drawer.",
      "The new nameplate fits the old desk. I measured both.",
      "The business cards have been approved for printing and mild heat.",
      "Congratulations. Your inbox now takes unsigned correspondence.",
      "I have found a larger folder for the same responsibilities.",
      "I have moved your meetings to after the ceremony. All of them.",
      "The engraving is final. Please check the title before I have it mounted.",
      "Promotion paperwork filed. I kept the signed copy for the next review."
    ]
  }
}
`,hi=`{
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
`,gi=(e,t,n)=>({enter:[e],crit:[t],hit:[t],ko:[n]}),_i=(e,t,n,r,i,a,o)=>({id:e,name:t,description:n,specialName:r,specialFlavor:i,hireLines:[a],barks:o}),vi=[_i(`hellhound_courier`,`Hellhound Courier`,`Delivers parcels, summons and bite marks. Always on time, never signs for anything.`,`Express Bite`,`Heals for half the damage it bites off.`,`Where do I sniff in?`,gi(`Package for you!`,`Signed, sealed, chewed!`,`Return to sender…`)),_i(`gargoyle_night_guard`,`Gargoyle Night Guard`,`Stands perfectly still for twelve hours. Moves exactly once, at the worst moment for you.`,`Stone Cold Response`,`Draws attacks and strikes back at anyone who hits it.`,`I do nights. Only nights.`,gi(`On patrol.`,`Rock solid!`,`Back to my plinth…`)),_i(`kobold_trap_technician`,`Kobold Trap Technician`,`Certified in pressure plates, tripwires and creative liability waivers.`,`Rigged to Blow`,`Traps in its dungeon deal 15% more damage.`,`I brought my own spanner.`,gi(`Mind the wire!`,`Working as intended!`,`Faulty equipment…`)),_i(`orc_union_rep`,`Orc Union Rep`,`Negotiates fair pay, fair breaks and very unfair beatings.`,`Solidarity Chant`,`Every third action, the whole crew hits 20% harder for two actions.`,`Is this a union shop?`,gi(`Workers, unite!`,`That one was for the dental plan!`,`I am filing a grievance.`)),_i(`mummy_records_clerk`,`Mummy Records Clerk`,`Has kept every receipt since the First Dynasty. Wrapped in red tape, literally.`,`Rewrap`,`Patches itself up every action, twice as fast when badly hurt.`,`I have three thousand years of experience.`,gi(`Records are open.`,`Filed under ouch!`,`Archived…`)),_i(`gremlin_it`,`Gremlin IT`,`Fixes everything by turning it off and on again, including adventurers.`,`Mass Reboot`,`Every third action, zaps three random heroes at half power.`,`Have you tried paying me?`,gi(`Ticket received.`,`Forced restart!`,`Blue screen…`)),_i(`cultist_compliance_officer`,`Cultist Compliance Officer`,`Makes sure every ritual follows procedure, in triplicate and in blood-red ink.`,`Purification Form`,`Every third action, clears an ally of statuses and heals it.`,`Sign here. And here. And in blood here.`,gi(`Procedure begins.`,`Non-compliant!`,`This will be audited…`)),_i(`wisp_consultant`,`Will-o’-Wisp Consultant`,`Glows with confidence. Leads every client somewhere they did not plan to go.`,`Misleading Advice`,`Every third action, a hero is talked into hitting their own ally.`,`My rates are very bright.`,gi(`Follow me!`,`Value added!`,`Flickering out…`)),_i(`succubus_sales_rep`,`Succubus Sales Rep`,`Closes every deal. Adventurers sign before they read a single clause.`,`Irresistible Offer`,`Every third action, charms a hero into hitting their own ally.`,`Let us talk about your future.`,gi(`Deal or no deal?`,`Sold!`,`The offer has expired…`)),_i(`lich_accountant`,`Lich Accountant`,`Balances the books of the living and the dead. Mostly the dead.`,`Reanimated Ledger`,`Once per fight, raises a fallen coworker at 30% health.`,`Death is just a line item.`,gi(`Let us balance this.`,`Written off!`,`I will be back next quarter.`)),_i(`minotaur_middle_manager`,`Minotaur Middle-Manager`,`Runs the maze, the meetings and occasionally straight through a wall.`,`Escalation`,`Every third action, charges in for 1.8× damage.`,`I manage people. With my horns.`,gi(`Let us align.`,`Escalated!`,`Taking this offline…`)),_i(`werewolf_night_lead`,`Werewolf Night-Shift Lead`,`Mild-mannered at 9 a.m. Extremely managerial after moonrise.`,`Shift Howl`,`Every third action, the whole crew hits 20% harder for two actions.`,`I prefer the late shift.`,gi(`Night shift, roll call!`,`Full moon bonus!`,`Clocking off at dawn…`)),_i(`banshee_receptionist`,`Banshee Receptionist`,`Answers every call with a scream. Nobody has ever been put on hold twice.`,`Your Call Is Important`,`Every third action, screams: each hero has a 40% chance to be stunned.`,`Hello, Dungeon, how may I wail?`,gi(`Please hold!`,`AAAAAH!`,`Line disconnected…`)),_i(`plague_doctor`,`Plague Doctor`,`The company nurse. Prescribes leeches, bed rest and a beak-shaped mask.`,`House Call`,`Every third action, clears an ally of statuses and heals it.`,`Say ah. Not that loud.`,gi(`Doctor is in.`,`Prescription: pain!`,`I need a second opinion…`)),_i(`brimstone_golem_doorman`,`Brimstone Golem Doorman`,`A smouldering wall with a clipboard. Nobody gets in without an appointment.`,`Hot Under the Collar`,`Draws attacks and strikes back at anyone who hits it.`,`Appointment?`,gi(`Doors are closed.`,`Denied entry!`,`Cooling down…`)),_i(`wraith_auditor`,`Wraith Auditor`,`Floats through walls, ledgers and your excuses. Collects what it is owed.`,`Life Audit`,`Heals for half the damage it deals.`,`I will need your records. All of them.`,gi(`The audit begins.`,`Deducted!`,`Case closed…`)),_i(`fallen_angel_chaplain`,`Fallen-Angel Chaplain`,`Used to work upstairs. Took a demotion and a better pension plan.`,`Second Coming`,`Once per fight, raises a fallen coworker at 30% health.`,`I have connections upstairs.`,gi(`Let us pray. Briefly.`,`Divine intervention!`,`Ascending to the break room…`)),_i(`beholder_auditor`,`Beholder Auditor`,`Ten eyes on your expenses. The eleventh is for your soul.`,`Petrifying Review`,`Every third action, freezes the hardest-hitting hero.`,`I see everything. Everything.`,gi(`Under review.`,`Seen it!`,`Closing my eyes…`)),_i(`djinn_concierge`,`Djinn Concierge`,`Grants three wishes per guest, all subject to a service charge.`,`Gratuity Included`,`Hits harder the more gold is banked, up to +50%.`,`Your wish is my invoice.`,gi(`At your service.`,`Charged to your room!`,`Back in the lamp…`)),_i(`chimera_liaison`,`Chimera Cross-Department Liaison`,`Three heads from three departments. None of them agree, all of them bite.`,`Inter-Departmental Roar`,`Every third action, roars: each hero has a 40% chance to be stunned.`,`We represent several stakeholders.`,gi(`Let us sync.`,`Synergy!`,`Reorganised…`)),_i(`hydra_board_member`,`Hydra Board Member`,`Cut one head off and two more vote against you.`,`Board Reshuffle`,`Regrows health every action, twice as fast when badly hurt.`,`We have reviewed your proposal. Several times.`,gi(`The board is in session.`,`Motion carried!`,`Adjourned…`)),_i(`dragon_cfo`,`Dragon CFO`,`Sleeps on the company reserves. Breathes fire on anyone who asks for a raise.`,`Treasure Hoard`,`Hits harder the more gold is banked, up to +50%.`,`I will need to see the numbers.`,gi(`Show me the gold.`,`Liquidated!`,`Cash flow problems…`)),_i(`kraken_logistics_chief`,`Kraken Logistics Chief`,`Eight arms, eight shipments, zero missed deadlines.`,`Supply Chain`,`Every third action, grabs three random heroes at half power.`,`I can handle your volume.`,gi(`Shipping now.`,`Delivered!`,`Lost at sea…`)),_i(`archdemon_vp`,`Archdemon Vice President`,`Reports directly to the very top. Expects 110% and takes 50% of it.`,`All-Hands Meeting`,`Every third action, the whole crew hits 20% harder for two actions.`,`I am here to disrupt.`,gi(`Let us circle back.`,`Results!`,`I will be speaking to the board…`))],yi=[`ATK_UP`,`DEF_UP`,`HP_UP`,`SPD_UP`,`CRIT_UP`,`DODGE_UP`,`MAG_UP`,`RES_UP`,`ATK_DOWN_HP_UP`,`SPD_DOWN_DEF_UP`,`GLASS_CANNON`,`LUCKY`],bi=(e,t,n)=>({enter:[e],crit:[t],hit:[t],ko:[n]}),xi={monsters:[{id:`goblin_grunt`,name:`Goblin Grunt`,description:`Entry-level muscle. Paid in snacks, motivated by spite.`,specialName:`Double Shift`,specialFlavor:`Every third swing, swings twice. Overtime not approved.`,hireLines:[`I can start yesterday.`],barks:bi(`Clocking in!`,`Performance review THIS!`,`Calling in sick…`)},{id:`slime_intern`,name:`Slime Intern`,description:`Absorbs blows, coffee orders and blame.`,specialName:`Absorb Responsibility`,specialFlavor:`Draws attacks and wraps itself in a gooey shield.`,hireLines:[`Is this paid? It’s not paid, is it.`],barks:bi(`Reporting for… whatever.`,`Ooze you gonna call?`,`I’ll put it in my exit survey.`)},{id:`goblin_shaman`,name:`Goblin Shaman`,description:`Holds a certificate in Applied Hexing (online).`,specialName:`Team-Wide Memo`,specialFlavor:`Every third cast hits the whole adventuring party.`,hireLines:[`My aura is very professional.`],barks:bi(`Spirits, assemble!`,`Reply-all to the face!`,`The spirits have muted me.`)},{id:`skeleton_clerk`,name:`Skeleton Clerk`,description:`Files paperwork and patches up coworkers. No organs, no excuses.`,specialName:`Workers’ Comp`,specialFlavor:`Every third action, heals the most injured coworker.`,hireLines:[`I have a bone to pick with adventurers.`],barks:bi(`Forms in triplicate, please.`,`Claim denied!`,`I’ll be back… in pieces.`)},{id:`mimic_accountant`,name:`Mimic Accountant`,description:`Looks like a treasure chest. Bills like a lawyer.`,specialName:`Surprise Audit`,specialFlavor:`Its first bite each wave always crits. Kills pay a fee.`,hireLines:[`Let’s discuss my retainer.`],barks:bi(`Open for business.`,`That’ll be extra.`,`Chapter 11…`)},{id:`imp_marketing`,name:`Marketing Imp`,description:`Turns morale into a measurable KPI, then lowers yours.`,specialName:`Negative Campaign`,specialFlavor:`Every third action, lowers an enemy’s attack.`,hireLines:[`Let’s circle back to your weaknesses.`],barks:bi(`Synergy time!`,`Viral!`,`This is fine. Brand-wise.`)},{id:`ogre_bouncer`,name:`Ogre Bouncer`,description:`You’re not on the list.`,specialName:`Strict Door Policy`,specialFlavor:`Draws attacks; sometimes stuns whoever hits it.`,hireLines:[`Name?`],barks:bi(`Not on the list.`,`Out!`,`Taking my break.`)},{id:`spider_hr`,name:`HR Spider`,description:`Eight hands for paperwork, two fangs for disputes.`,specialName:`Toxic Workplace`,specialFlavor:`Every third action, poisons an enemy over time.`,hireLines:[`Let’s schedule a quick chat.`],barks:bi(`Per my last email…`,`This will go on your record.`,`I’m escalating this.`)},...vi],adventurers:{classes:[{id:`knight`,name:`Knight`,description:`Big shield, bigger sense of duty.`,specialName:`Shield Wall`,titles:[`Sir`,`Dame`,`Squire`]},{id:`mage`,name:`Mage`,description:`Fireballs first, questions never.`,specialName:`Fireball`,titles:[`Professor`,`Magister`,`Adept`]},{id:`cleric`,name:`Cleric`,description:`Heals friends, judges everyone.`,specialName:`Prayer`,titles:[`Brother`,`Sister`,`Father`]},{id:`rogue`,name:`Rogue`,description:`Fast hands, faster exits.`,specialName:`Twin Stab`,titles:[`Shadow`,`Fingers`,`Sly`]},{id:`ranger`,name:`Ranger`,description:`Shoots the back row. Rude.`,specialName:`Piercing Arrow`,titles:[`Scout`,`Hawkeye`,`Tracker`]},{id:`barbarian`,name:`Barbarian`,description:`Hits very hard. Thinks very little.`,specialName:`Rage`,titles:[`Big`,`Mighty`,`Unga`]},{id:`bard`,name:`Bard`,description:`Plays the party into a frenzy.`,specialName:`Power Ballad`,titles:[`Maestro`,`Minstrel`,`Diva`]},{id:`paladin`,name:`Paladin`,description:`Righteous, armoured, self-healing, insufferable.`,specialName:`Lay on Hands`,titles:[`Sir`,`Dame`,`Holy`]}],personalities:[{id:`RECKLESS`,name:`Reckless`,description:`Charges first, reads the warning signs later.`,statEffect:`GLASS_CANNON`,surnames:[`Headfirst`,`Breakneck`,`Crash`],barks:bi(`CHARGE!`,`Ha!`,`Worth it.`)},{id:`CAUTIOUS`,name:`Cautious`,description:`Checks every tile twice.`,statEffect:`DEF_UP`,surnames:[`Watchstep`,`Careful`,`Lookout`],barks:bi(`Is it safe?`,`Got one!`,`I knew it.`)},{id:`GREEDY`,name:`Greedy`,description:`Here for the treasure, not the friendship.`,statEffect:`CRIT_UP`,surnames:[`Coinpurse`,`Goldhand`,`Moneybags`],barks:bi(`Smell that loot?`,`Mine!`,`My coins…`)},{id:`LAZY`,name:`Lazy`,description:`Technically present.`,statEffect:`SPD_DOWN_DEF_UP`,surnames:[`Eventually`,`Snooze`,`Later`],barks:bi(`Do we have to?`,`Oh, that worked?`,`Finally, a nap.`)},{id:`ARROGANT`,name:`Arrogant`,description:`Has never lost. Will lose today.`,statEffect:`ATK_UP`,surnames:[`Magnificent`,`Supreme`,`Obviously`],barks:bi(`Behold me.`,`As expected.`,`Impossible!`)},{id:`LUCKY`,name:`Lucky`,description:`Trips into success. Often.`,statEffect:`LUCKY`,surnames:[`Fortune`,`Clover`,`Jackpot`],barks:bi(`Feeling lucky!`,`Whoops, crit!`,`Luck ran out.`)}],firstNames:[`Reginald`,`Gloria`,`Kevin`,`Beatrice`,`Sven`,`Lupe`,`Dorian`,`Taylor`,`Charlie`,`Pierre`,`Kip`,`Ari`,`Mal`,`Dave`,`Agnes`,`Bjorn`,`Priya`,`Tomas`,`Yuki`,`Olu`],champions:[{id:`champion_paladin`,name:`Dame Terribly Professional`,classId:`paladin`,intro:`I have scheduled your defeat for 3 p.m.`,defeat:`I will be filing a complaint.`},{id:`champion_archmage`,name:`Archmage Overdue Invoice`,classId:`mage`,intro:`Your dungeon is overdue for demolition.`,defeat:`Payment… declined…`},{id:`champion_bard`,name:`Lute Legend Encore`,classId:`bard`,intro:`One more song — your funeral march!`,defeat:`No… encore…`}]},gear:[...[`weapon`,`armor`,`trinket`].flatMap((e,t)=>[[`placeholder_wooden_sword`,`Discount Wooden Sword`,`ATK`,`Made from a real tree. Allegedly.`],[`placeholder_spork`,`Spork of Destiny`,`ATK_SPD`,`Prophesied to stab soup.`],[`placeholder_wand`,`Wand of Mild Sparks`,`MAG`,`Static electricity, weaponised.`],[`placeholder_stapler`,`Heavy Stapler`,`CRITDMG`,`Binds documents and kneecaps.`],[`placeholder_helm`,`Helm of Mild Concern`,`DEF`,`Protects the head and the feelings.`],[`placeholder_cardigan`,`Fortified Cardigan`,`HP_DEF`,`Knitted by a very angry grandmother.`],[`placeholder_robe`,`Robe of Fine Print`,`MAG_RES`,`Terms and conditions apply.`],[`placeholder_sneakers`,`Hi-Vis Sneakers`,`SPD`,`Fast, bright, deeply unfashionable.`],[`placeholder_lanyard`,`Lucky Lanyard`,`CRIT`,`Badge photo taken on a good day.`],[`placeholder_mug`,`World’s Okayest Mug`,`HP`,`Coffee-powered resilience.`],[`placeholder_shades`,`Dodgy Sunglasses`,`DODGE`,`Can’t hit what you can’t see judging you.`],[`placeholder_piggybank`,`Piggy Bank of Greed`,`GOLDFIND`,`Oinks when you loot.`]].slice(t*4,t*4+4).map(([t,n,r,i],a)=>({id:t,name:n,slot:e,statProfile:r,description:i,icon:{sheet:`gear-${e===`armor`?`armor`:e+`s`}`,cell:a}})))],cards:[{id:`pizza_friday`,name:`Free Pizza Friday`,flavor:`Morale up, standards down.`,rarity:`common`,effect:{type:`heal_after_wave`,value:15}},{id:`hazard_pay`,name:`Hazard Pay`,flavor:`Danger, but make it billable.`,rarity:`common`,effect:{type:`stat_pct`,stat:`atk`,value:15}},{id:`standing_desks`,name:`Standing Desks`,flavor:`Nobody sits. Nobody rests.`,rarity:`common`,effect:{type:`stat_pct`,stat:`spd`,value:10}},{id:`safety_training`,name:`Safety Training`,flavor:`Mandatory slideshow, 3 hours.`,rarity:`common`,effect:{type:`stat_pct`,stat:`def`,value:15}},{id:`gym_membership`,name:`Gym Membership`,flavor:`Used once. Very effective.`,rarity:`common`,effect:{type:`stat_pct`,stat:`hp`,value:15}},{id:`mana_coffee`,name:`Mana Coffee`,flavor:`Four shots of arcane espresso.`,rarity:`common`,effect:{type:`stat_pct`,stat:`mag`,value:15}},{id:`expense_account`,name:`Expense Account`,flavor:`Everything is a business expense.`,rarity:`common`,effect:{type:`gold_pct`,value:20}},{id:`soul_quota`,name:`Soul Quota`,flavor:`Hit your numbers.`,rarity:`common`,effect:{type:`souls_pct`,value:20}},{id:`lucky_tie`,name:`Lucky Tie`,flavor:`Worn to every promotion.`,rarity:`common`,effect:{type:`stat_pct`,stat:`crit`,value:8}},{id:`bubble_wrap`,name:`Bubble Wrap`,flavor:`Pop pop, no damage.`,rarity:`common`,effect:{type:`shield_start`,value:15}},{id:`office_politics`,name:`Office Politics`,flavor:`Damage reflects on the sender.`,rarity:`common`,effect:{type:`thorns`,value:15}},{id:`expense_fraud`,name:`Creative Accounting`,flavor:`Crits count double, legally.`,rarity:`rare`,effect:{type:`stat_pct`,stat:`critdmg`,value:30}},{id:`vampire_brunch`,name:`Vampire Brunch`,flavor:`Bottomless mimosas, bottomless blood.`,rarity:`rare`,effect:{type:`lifesteal`,value:12}},{id:`double_booking`,name:`Double Booking`,flavor:`Two meetings, two hits.`,rarity:`rare`,effect:{type:`double_strike_chance`,value:15}},{id:`layoffs`,name:`Layoffs`,flavor:`Anyone below 12% is let go.`,rarity:`rare`,effect:{type:`execute_below`,value:12}},{id:`second_chance`,name:`Second Interview`,flavor:`One KO gets a second chance.`,rarity:`epic`,effect:{type:`revive_once`,value:50}}],company:{ranks:[`Intern`,`Associate`,`Manager`,`Senior Manager`,`Director`,`Vice President`,`Senior VP`,`Chief Operating Overlord`,`CEO`,`Chairman of the Board`,`Dark Overlord`,`Dark Overlord Emeritus`].map((e,t)=>({rank:t+1,title:e,description:`Rank ${t+1} of the corporate ladder.`,promotionSpeech:`Congratulations on your promotion to ${e}. Your office is now slightly less damp.`})),attributes:[{id:`might`,name:`Might`,description:`Hit harder. Crit harder. Invoice harder.`},{id:`grit`,name:`Grit`,description:`More health, thicker skin, better union.`},{id:`hustle`,name:`Hustle`,description:`Act sooner, dodge more, nap less.`},{id:`luck`,name:`Luck`,description:`More crits, more coins, more four-leaf clovers.`},{id:`sorcery`,name:`Sorcery`,description:`Stronger spells and sturdier wards.`}],buildings:{tavern:`The Rusty Contract: where monsters look for work.`,blacksmith:`Levels and merges your looted gear.`,company:`Corporate HQ: train the whole company and climb the ladder.`,blacksmithLocked:`Opens when you reach Manager.`}},floors:{themes:[{id:`basement`,name:`The Basement`,description:`Damp, cheap, and full of potential.`},{id:`crypt`,name:`The Crypt Annex`,description:`Coffins repurposed as filing cabinets.`},{id:`vault`,name:`The Vault Level`,description:`Where adventurers come for the gold.`}],tavern:{boardTitle:`Now Hiring`,postings:[`Goblins wanted. No experience necessary.`,`Slimes welcome. Must bring own bucket.`],barkeepLines:[`Looking for help? Everybody is.`,`Hire one, the second one’s also full price.`]},loading:[`Tip: Tanks draw the adventurers’ attention.`,`Tip: The first level of every attribute is free.`]}},Si=Object.assign({"../content/adventurers.json":br,"../content/audit.json":I,"../content/board.json":xr,"../content/buyout.json":Sr,"../content/cards.json":Cr,"../content/careers.json":wr,"../content/caseFiles.json":Tr,"../content/company.json":Er,"../content/daily.json":ei,"../content/directors.json":ti,"../content/divisions.json":ni,"../content/dungeons.json":ri,"../content/floors.json":ii,"../content/gear.json":ai,"../content/heroEvents.json":oi,"../content/lines.json":si,"../content/memos.json":ci,"../content/monsters.json":li,"../content/names.json":ui,"../content/parties.json":di,"../content/roomNames.json":fi,"../content/skills.json":pi,"../content/staff.json":mi,"../content/talents.json":hi});function Ci(e){if(typeof e==`string`)try{return JSON.parse(e)}catch{}}var wi=e=>Ci(Si[`../content/${e}.json`]);function Ti(e,t){let n=[],r=(t,r)=>{t||n.push(`${e}: ${r}`)},i=(e,t,n)=>{if(r(Array.isArray(e),`${n} must be an array`),!Array.isArray(e))return;let i=e.map(e=>e?.id);for(let e of t)r(i.filter(t=>t===e).length===1,`${n} must contain id "${e}" exactly once`)},a=(e,t,n)=>r(typeof e==`string`&&e.length>0&&e.length<=t*1.5,`${n} must be a string up to ~${t} chars`),o=(e,t)=>r(Array.isArray(e)&&e.length>0&&e.every(e=>typeof e==`string`&&e.length>0),`${t} must be a non-empty list of strings`);try{if(e===`monsters`){i(t,nt,`monsters`);let e=Array.isArray(t)?t.map(e=>e?.id).filter(e=>!nt.includes(e)):[];for(let t of new Set(e))r(it.includes(t)&&e.filter(e=>e===t).length===1,`monsters has unknown or repeated id "${t}"`);for(let e of t??[])a(e.name,22,`${e.id}.name`),a(e.description,140,`${e.id}.description`),a(e.specialName,24,`${e.id}.specialName`),a(e.specialFlavor,80,`${e.id}.specialFlavor`),o(e.hireLines,`${e.id}.hireLines`),o(e.barks?.enter,`${e.id}.barks.enter`),o(e.barks?.ko,`${e.id}.barks.ko`)}if(e===`adventurers`){let e=t;i(e?.classes,ot,`classes`),i(e?.champions,st,`champions`);for(let t of e?.classes??[])a(t.name,16,`${t.id}.name`),o(t.titles,`${t.id}.titles`);r(Array.isArray(e?.personalities)&&e.personalities.length>=4,`personalities needs at least 4 entries`);for(let t of e?.personalities??[])r(yi.includes(t.statEffect),`personality ${t.id} needs a valid statEffect`),o(t.surnames,`personality ${t.id}.surnames`);r(Array.isArray(e?.firstNames)&&e.firstNames.length>=10&&e.firstNames.every(e=>typeof e==`string`&&e),`firstNames needs at least 10 names`);for(let t of e?.champions??[])r(ot.includes(t.classId),`champion ${t.id} has unknown classId`),a(t.name,28,`${t.id}.name`)}if(e===`gear`){let e=t;r(Array.isArray(e)&&et.every(t=>e.some(e=>e.slot===t)),`gear needs at least one item for every slot`);let n=new Set;for(let t of Array.isArray(e)?e:[])r(!n.has(t.id),`duplicate gear id ${t.id}`),n.add(t.id),r(et.includes(t.slot),`${t.id} has unknown slot`),r(tt.includes(t.statProfile),`${t.id} has unknown statProfile`),r(!!t.icon&&typeof t.icon.sheet==`string`&&Number.isInteger(t.icon.cell),`${t.id} needs icon.sheet and icon.cell`),a(t.name,28,`${t.id}.name`),a(t.description,110,`${t.id}.description`)}if(e===`cards`){let e=t;r(Array.isArray(e)&&e.length>=3,`cards needs at least 3 cards`),r(Array.isArray(e)&&new Set(e.map(e=>e.id)).size===e.length,`card ids must be unique`);for(let t of Array.isArray(e)?e:[])a(t.name,22,`card ${t.id}.name`),a(t.flavor,80,`card ${t.id}.flavor`),r(ct.includes(t.effect?.type),`card ${t.id} has unknown effect type`),r(t.effect?.type!==`stat_pct`||we.includes(t.effect.stat??``),`card ${t.id} stat_pct needs a valid stat`),r(Number.isInteger(t.effect?.value)&&t.effect.value>0&&t.effect.value<=100,`card ${t.id} needs an integer value 1-100`),r([`common`,`rare`,`epic`].includes(t.rarity),`card ${t.id} has unknown rarity`)}if(e===`company`){let e=t;r(Array.isArray(e?.ranks)&&e.ranks.length===12&&e.ranks.every((e,t)=>e.rank===t+1&&typeof e.title==`string`&&e.title&&typeof e.promotionSpeech==`string`),`ranks must be 12 entries numbered 1-12 with titles and speeches`),i(e?.attributes,Te,`attributes`);for(let t of[`tavern`,`blacksmith`,`company`,`blacksmithLocked`])a(e?.buildings?.[t],120,`buildings.${t}`)}if(e===`floors`){let e=t;i(e?.themes,[`basement`,`crypt`,`vault`],`themes`);for(let t of e?.themes??[])a(t.name,24,`theme ${t.id}.name`),a(t.description,100,`theme ${t.id}.description`);a(e?.tavern?.boardTitle,28,`tavern.boardTitle`),o(e?.tavern?.postings,`tavern.postings`),o(e?.tavern?.barkeepLines,`tavern.barkeepLines`),o(e?.loading,`loading`)}}catch(t){n.push(`${e}: unreadable (${t.message})`)}return n}function Ei(e){if(!Array.isArray(e))return null;let t=e.filter(e=>nt.includes(e?.id));if(Ti(`monsters`,t).length)return null;let n=new Set,r=[],i=[],a=e.filter(e=>!t.includes(e)).filter(e=>{let a=String(e?.id),o=n.has(a)?[`monsters has repeated id "${a}"`]:Ti(`monsters`,[...t,e]);return n.add(a),o.length&&(r.push(a),i.push(...o)),o.length===0});return{monsters:[...t,...a],dropped:r,problems:i}}var ea=function(){let e={},t=t=>{let n=wi(t);if(n!==void 0){if(Ti(t,n).length===0)return e[t]=`chatgpt`,n;let r=t===`monsters`?Ei(n):null;if(r)return e[t]=`chatgpt`,r.monsters}else Si[`../content/${t}.json`];return e[t]=`placeholder`,xi[t]};return{monsters:t(`monsters`),adventurers:t(`adventurers`),gear:t(`gear`),cards:t(`cards`),company:t(`company`),floors:t(`floors`),source:e}}(),ta=new Map(xi.gear.map(e=>[e.id,e])),na=new Map(ea.gear.map(e=>[e.id,e]));function ra(e,t=`weapon`){return na.get(e)??ta.get(e)??ea.gear.find(e=>e.slot===t)??xi.gear[0]}var ia=e=>ea.monsters.find(t=>t.id===e)??xi.monsters.find(t=>t.id===e),aa=e=>ea.adventurers.classes.find(t=>t.id===e)??xi.adventurers.classes.find(t=>t.id===e),oa=[`hq`,`postal`,`kitchen`],sa={hq:{name:`Headquarters`,short:`HQ`,blurb:`The original dungeon track.`},postal:{name:`Purgatory Postal Service`,short:`Postal`,blurb:`Parties carry parcels. Dead letters pay gems when your crew fights; the sorting office wastes their time.`},kitchen:{name:`Hell’s Kitchen`,short:`Kitchen`,blurb:`The heat rises every turn. At full heat every fight starts in Overtime.`}},ca={sorting:{id:`sorting`,name:`Sorting Office`,description:`The party queues to have its parcels stamped and loses its next turn.`},dead_letter:{id:`dead_letter`,name:`Dead Letter Office`,description:`Your crew steals one parcel. Parcels pay gems when your crew fights the party (not on Leave).`},walk_in:{id:`walk_in`,name:`Walk-in Freezer`,description:`The door swings shut. The party is frozen and skips its next turn.`},grill:{id:`grill`,name:`Grill Station`,description:`Scorches every hero a little and sets them burning for the next fight.`}},la=e=>typeof e==`object`&&!!e&&!Array.isArray(e),ua=/\{([a-z]+)\}/g;function da(e,t,n=[]){if(typeof e!=`string`||!e.trim()||e.length>t)return!1;let r=e.replace(ua,(e,t)=>n.includes(t)?``:e);return!/[{}]/.test(r)}function fa(e,t,n=[],r){return!Array.isArray(e)||e.length===0||r!==void 0&&e.length!==r?null:e.every(e=>da(e,t,n))?[...e]:null}function pa(e,t,n,r,i,a=`id`){let o=t[n];if(o===void 0)return[];if(!Array.isArray(o))return i.push(`${e}: ${n} must be an array`),[];let s=new Set;return o.filter(t=>{let o=la(t)?t[a]:void 0;return typeof o!=`string`&&typeof o!=`number`||!r.includes(String(o))?(i.push(`${e}: ${n} has unknown ${a} ${JSON.stringify(o)}`),!1):s.has(String(o))?(i.push(`${e}: ${n} repeats ${a} ${JSON.stringify(o)}`),!1):(s.add(String(o)),!0)})}function ma(e,t,n){let r=structuredClone(n);return t===void 0?{out:r,problems:[],delivered:[],obj:null}:t===null?{out:r,problems:[`${e}.json is not valid JSON`],delivered:[],obj:null}:la(t)?{out:r,problems:[],delivered:[],obj:t}:{out:r,problems:[`${e}.json must be an object`],delivered:[],obj:null}}var ha=oa.filter(e=>e!==`hq`),ga={postal:[`sorting`,`dead_letter`],kitchen:[`walk_in`,`grill`]},_a={name:28,description:110,rule:140,tileName:22,tileDescription:110,who:60,why:70,memoTitle:28,memoText:140,choiceLabel:28},va=e=>la(e)&&typeof e.id==`string`&&/^[a-z][a-z0-9_]*$/.test(e.id)&&da(e.title,_a.memoTitle)&&da(e.text,_a.memoText)&&Array.isArray(e.choices)&&e.choices.length===2&&e.choices.every(e=>la(e)&&da(e.label,_a.choiceLabel)&&_t.includes(e.effect)&&Number.isInteger(e.value)&&e.value>=1&&e.value<=50),ya=Object.assign({"../content/adventurers.json":br,"../content/audit.json":I,"../content/board.json":xr,"../content/buyout.json":Sr,"../content/cards.json":Cr,"../content/careers.json":wr,"../content/caseFiles.json":Tr,"../content/company.json":Er,"../content/daily.json":ei,"../content/directors.json":ti,"../content/divisions.json":ni,"../content/dungeons.json":ri,"../content/floors.json":ii,"../content/gear.json":ai,"../content/heroEvents.json":oi,"../content/lines.json":si,"../content/memos.json":ci,"../content/monsters.json":li,"../content/names.json":ui,"../content/parties.json":di,"../content/roomNames.json":fi,"../content/skills.json":pi,"../content/staff.json":mi,"../content/talents.json":hi}),ba=e=>xa(ya[`../content/${e}.json`]);function xa(e){if(e!==void 0)return Ci(e)??null}function Sa(e,t){t.length}var Ca=ha.map(e=>({id:e,name:sa[e].name,description:sa[e].blurb,rule:``,tiles:Object.fromEntries(ga[e].map(e=>[e,{name:ca[e].name,description:ca[e].description}])),who:[],why:[],memos:[]}));Sa(`divisions`,function(e,t){let{out:n,problems:r,delivered:i,obj:a}=ma(`divisions`,e,t);if(!a)return{value:n,problems:r,delivered:i};for(let e of pa(`divisions`,a,`divisions`,ha,r)){let t=n.find(t=>t.id===e.id);if(da(e.name,_a.name)&&da(e.description,_a.description)&&da(e.rule,_a.rule)?(t.name=e.name,t.description=e.description,t.rule=e.rule,i.push(t.id)):r.push(`divisions.${t.id}: name ≤ ${_a.name}, description ≤ ${_a.description} and rule ≤ ${_a.rule} chars, non-empty`),e.tiles!==void 0){if(!la(e.tiles))r.push(`divisions.${t.id}: tiles must be an object`);else for(let[n,a]of Object.entries(e.tiles))ga[t.id].includes(n)?la(a)&&da(a.name,_a.tileName)&&da(a.description,_a.tileDescription)?(t.tiles[n]={name:a.name,description:a.description},i.push(`${t.id}.${n}`)):r.push(`divisions.${t.id}.tiles.${n}: name ≤ ${_a.tileName} and description ≤ ${_a.tileDescription} chars`):r.push(`divisions.${t.id}: unknown tile "${n}"`)}if(e.who!==void 0&&(Array.isArray(e.who)&&e.who.length>0&&e.who.every(e=>la(e)&&da(e.text,_a.who)&&Array.isArray(e.classes)&&e.classes.length>=1&&e.classes.length<=4&&e.classes.every(e=>ot.includes(e)))?(t.who=e.who.map(e=>({text:e.text,classes:[...e.classes]})),i.push(`${t.id}.who`)):r.push(`divisions.${t.id}: who needs entries with text ≤ ${_a.who} chars and 1–4 class ids`)),e.why!==void 0){let n=fa(e.why,_a.why);n?(t.why=n,i.push(`${t.id}.why`)):r.push(`divisions.${t.id}: why needs lines of at most ${_a.why} chars`)}if(e.memos!==void 0){let n=Array.isArray(e.memos)?e.memos:[],a=new Set,o=n.filter(e=>{let n=va(e)&&!a.has(e.id);return n?a.add(e.id):r.push(`divisions.${t.id}: memo ${JSON.stringify(la(e)?e.id:e)} rejected (snake_case id, title ≤ ${_a.memoTitle}, text ≤ ${_a.memoText}, 2 choices with a MEMO_EFFECTS effect and value 1–50)`),n});o.length&&(t.memos=o.map(e=>({...e,choices:e.choices.map(e=>({...e}))})),i.push(`${t.id}.memos`))}}return{value:n,problems:r,delivered:i}}(ba(`divisions`),Ca).problems);var wa=function(e,t){let n=e?.themes,r={...t},i=[];if(e===void 0)return{value:r,problems:i};if(!n||typeof n!=`object`)return{value:r,problems:[`roomNames: no themes`]};for(let e of Object.keys(t)){let t=n[e];t!==void 0&&(Array.isArray(t)&&t.length>=8&&t.every(e=>typeof e==`string`&&e.trim().length>0&&e.length<=28)&&new Set(t).size===t.length?r[e]=t:i.push(`roomNames.${e}: needs 8+ distinct names of 1-28 characters`))}return{value:r,problems:i}}(xa(ya[`../content/roomNames.json`]),{basement:[`The Copy Room`,`Lost & Found`,`The Boiler Room`,`Archive B`,`The Supply Closet`,`The Mail Room`,`Old Server Room`,`The Laundry`],crypt:[`The Quiet Wing`,`Ossuary Admin`,`The Urn Store`,`Records of the Dead`,`The Vestry`,`The Long Hall`,`Candle Stores`,`The Bone Annex`],vault:[`The Counting House`,`Safe Deposit`,`The Ledger Room`,`Petty Cash`,`The Strongroom`,`Audit Prep`,`The Coin Sorter`,`Bullion Bay`],sewer:[`The Overflow`,`Pump Station`,`The Grease Trap`,`Outfall Office`,`The Sluice`,`Rat Relations`,`Junction 9`,`The Drain Desk`],foundry:[`The Smelter`,`Quality Control`,`The Anvil Line`,`Slag Office`,`The Kiln`,`Rivet Stores`,`Night Shift Bay`,`The Bellows`],tower:[`The Observatory`,`Spellcheck Office`,`The Library`,`Scroll Stores`,`The Spiral Stair`,`Familiar Kennels`,`The Lab`,`Top Floor Lounge`],parking:[`The Reserved Bay`,`The Trolley Graveyard`,`The Stairwell Landing`,`The Endless Ramp`,`The Car Wash`,`The Clamp Pound`,`The Loading Bay`,`Lost Ticket Office`],callcentre:[`The Cubicle Farm`,`The Headset Wall`,`Break-Out Booths`,`The Endless Aisle`,`The Training Room`,`Hold Music Studio`,`The Wallboard Hall`,`The Script Library`],servers:[`The Rack Aisle`,`Cable Tray Crawl`,`The Cooling Loop`,`The Cold Aisle`,`The Network Core`,`The Lava Chiller`,`The Patch Bench`,`Backup Tape Cage`],hr:[`The Interview Room`,`Training Video Lounge`,`Complaints Filing`,`Onboarding Corridor`,`Team-Building Hall`,`The Policy Library`,`The Benefits Counter`,`The Wellness Corner`],marketing:[`Mood Board Studio`,`Mascot Costume Room`,`The Print Shop`,`Billboard Alley`,`The Pitch Room`,`The Photo Studio`,`The Neon Workshop`,`The Swag Cupboard`],legal:[`The Law Library`,`The Contract Stacks`,`The Deposition Room`,`Corridor of Appeals`,`The Jury Box`,`The Sealing Room`,`Archive of Precedent`,`The Evidence Locker`],executive:[`The Open-Plan Lounge`,`The Golf Simulator`,`The Wine Cellar`,`The Glass Corridor`,`The Putting Green`,`The Helipad Lobby`,`The Portrait Gallery`,`The Trophy Cabinet`]});Sa(`roomNames`,wa.problems),wa.value;var Ta={break_room:{id:`break_room`,name:`Break Room`,description:`Heroes raid the fridge and nothing else happens. Minion rooms next to it fight rested: +10% stats.`},records:{id:`records`,name:`Records Room`,description:`Pulls the party’s file: every blessing they carry fades by 5. Card shrines next to it offer one more card.`},furnace:{id:`furnace`,name:`Furnace`,description:`Scorches every hero for 4% of max HP (never below 1) and sets them burning. Heats the traps and build sites beside it.`}},Ea=(e,t,n,r)=>({name:e,classId:t,personalityId:n,line:r}),eo=(e,t,n,r,i)=>({dungeon:e,slot:t,name:n,goal:r,intro:`${n} kicks the door in. ${r}`,midLine:`Is it just me, or are these rooms getting meaner?`,heroesWin:`Thanks for the loot! Five stars, would raid again.`,heroesLose:`Tell my guild… I want a refund…`,members:i}),to={dungeons:{themes:[{id:`basement`,name:`The Basement`,description:`Damp, cheap and full of potential.`,lordName:`Grumbles the Goblin King`,managerName:`Pip Ledgerworth`,managerTitle:`Floor Manager`,managerLine:`I’ll keep the lights on. Mostly.`},{id:`crypt`,name:`The Crypt Annex`,description:`Coffins repurposed as filing cabinets.`,lordName:`Countess Overdue`,managerName:`Mortimer Filewright`,managerTitle:`Records Keeper`,managerLine:`Everything here is permanent. Especially me.`},{id:`vault`,name:`The Vault Level`,description:`Where adventurers come for the gold.`,lordName:`Baron Compound Interest`,managerName:`Chesterfield Lid`,managerTitle:`Vault Supervisor`,managerLine:`Nothing leaves without a receipt.`},{id:`sewer`,name:`Sewer Services`,description:`Unexpectedly profitable drainage.`,lordName:`The Grand Clog`,managerName:`Ooze McAllister`,managerTitle:`Flow Coordinator`,managerLine:`It all goes downhill from here.`},{id:`foundry`,name:`Infernal Foundry`,description:`Industrial-scale unfortunate surprises.`,lordName:`Forgemaster Overtime`,managerName:`Clank Ironfingers`,managerTitle:`Shift Lead`,managerLine:`Hard hats are optional. Hard heads are not.`},{id:`tower`,name:`Anomalous Tower`,description:`Magical research, questionable paperwork.`,lordName:`Archmage Red Tape`,managerName:`Professor Bindery`,managerTitle:`Head of Research`,managerLine:`Please do not touch the floating stairs.`},{id:`parking`,name:`Level B13`,description:`The car park under the car park. The exit ramp has been under review since the Bronze Age.`,lordName:`Warden Clampjaw`,managerName:`Gristle Ticketwhistle`,managerTitle:`Bay Attendant`,managerLine:`Pay at the machine. The machine is also a mimic.`},{id:`callcentre`,name:`The Hold Line`,description:`An endless call centre where the company has kept the same customers waiting for centuries.`,lordName:`Duchess Queuella Holdwell`,managerName:`Barry Headsett`,managerTitle:`Team Leader, Inbound`,managerLine:`Calls are recorded for training purposes. Mine.`},{id:`servers`,name:`The Server Pits`,description:`A basalt server farm cooled by a lava loop. The blinking racks never get a day off.`,lordName:`Lord Rootkit Vexbyte`,managerName:`Ticket Gremlin #404`,managerTitle:`Helpdesk Lead`,managerLine:`It works on my machine.`},{id:`hr`,name:`Inhuman Resources`,description:`A rose-carpeted office where every complaint has a file and every file can file a complaint.`,lordName:`Madame Grievance Thornquill`,managerName:`Doris Formwell`,managerTitle:`Onboarding Coordinator`,managerLine:`Welcome aboard. Sign here, here, and in blood here.`},{id:`marketing`,name:`The Brand Pit`,description:`An ad agency in a lava cave, with blank billboards, neon paper and a stage for anything.`,lordName:`Vicereine Spinwell Glossmaw`,managerName:`Kip Hashtagg`,managerTitle:`Social Media Imp`,managerLine:`Smile. You're content now.`},{id:`legal`,name:`Hall of Litigation`,description:`A courtroom buried in a law library where every appeal leads to another tied bundle of contracts.`,lordName:`Archbarrister Clauseworth Hexwrit`,managerName:`Paralegal Mumsby Quillfeather`,managerTitle:`Clerk of Appeals`,managerLine:`Objection noted, filed and lost.`},{id:`executive`,name:`The Executive Floor`,description:`A penthouse above the lava lake, with a private lift, immaculate carpet, and an unread pile of memos.`,lordName:`Lord Tarquin Gilt-Hornsby`,managerName:`Ms Pennywhistle Sharpe`,managerTitle:`Executive Assistant`,managerLine:`He's in a meeting. He is always in a meeting.`}]},parties:{story:[eo(1,`first`,`The Lost Receipt Society`,`We’re here for a stolen holy expense report.`,[Ea(`Sir Reginald`,`paladin`,`CAUTIOUS`,`Receipts are sacred.`),Ea(`Fingers McGee`,`rogue`,`GREEDY`,`I’ll hold the gold.`),Ea(`Professor Ink`,`mage`,`LAZY`,`Can we hurry?`)]),eo(1,`mid`,`Grog, Alone`,`A barbarian who refuses to work with anyone.`,[Ea(`Grog`,`barbarian`,`RECKLESS`,`GROG NEEDS NO TEAM.`)]),eo(1,`champion`,`The Bardic Collective`,`Four bards looking for a dungeon with good acoustics.`,[Ea(`Lute Legend`,`bard`,`GREEDY`,`Check, one, two.`),Ea(`Viola Volume`,`bard`,`RECKLESS`,`LOUDER!`),Ea(`Harp Harmony`,`bard`,`CAUTIOUS`,`Mind the echo.`),Ea(`Drum Dave`,`bard`,`LAZY`,`Do I have to carry the drum?`)]),eo(2,`first`,`Three Clerics, No Fighting`,`They came to talk you into a peaceful resolution.`,[Ea(`Brother Calm`,`cleric`,`CAUTIOUS`,`Violence is never the answer.`),Ea(`Sister Serene`,`cleric`,`LAZY`,`Prayer break?`),Ea(`Father Finesse`,`cleric`,`GREEDY`,`Donations welcome.`)]),eo(2,`champion`,`The Rival Interns`,`Interns from a rival dungeon, here to steal your best ideas.`,[Ea(`Intern Kevin`,`rogue`,`RECKLESS`,`Taking notes!`),Ea(`Intern Mei`,`ranger`,`CAUTIOUS`,`Mapping the traps.`),Ea(`Intern Hugo`,`knight`,`GREEDY`,`Ooh, a stapler.`)]),eo(3,`first`,`The Treasure Accountants`,`An audit team that thinks your vault is under-taxed.`,[Ea(`Auditor Asha`,`mage`,`CAUTIOUS`,`Show me the ledger.`),Ea(`Clerk Omar`,`knight`,`LAZY`,`Is it five o’clock?`)]),eo(3,`champion`,`Dame Terribly Professional’s Elite`,`The most famous raiding party in the realm, on a scheduled visit.`,[Ea(`Dame Terribly Professional`,`paladin`,`RECKLESS`,`Your defeat is at 3 p.m.`),Ea(`Nia Swift`,`rogue`,`GREEDY`,`Mine. Also mine.`),Ea(`Leon Sparks`,`mage`,`CAUTIOUS`,`Calculating.`),Ea(`Imani Song`,`bard`,`LAZY`,`Encore later.`)])],who:[{text:`A disgraced knight and her accountant`,classes:[`knight`,`mage`]},{text:`Two rogues who swear they’re just tourists`,classes:[`rogue`,`rogue`]},{text:`A ranger with a very large dog (it’s a bard)`,classes:[`ranger`,`bard`]},{text:`A barbarian and his emotional-support cleric`,classes:[`barbarian`,`cleric`]},{text:`A full-service adventuring firm`,classes:[`knight`,`mage`,`cleric`,`rogue`]},{text:`A paladin on a gap year`,classes:[`paladin`]}],why:[`…seeking the Lost Stapler of Destiny.`,`…on a team-building retreat.`,`…because the brochure said “all you can loot”.`,`…to collect an overdue library book.`,`…looking for the bathroom.`,`…to prove a point on the internet.`]},skills:[{id:`throwing_stars`,name:`Throwing Stars`,flavor:`Paper shuriken, sharpened with spite.`,evolvedName:`Hazard Pay Stars`,evolvedFlavor:`Now with bleeding and a pension plan.`},{id:`fireball`,name:`Fireball`,flavor:`Hot take, delivered in person.`,evolvedName:`Inferno`,evolvedFlavor:`Splashes the whole meeting.`},{id:`chain_lightning`,name:`Chain Lightning`,flavor:`Forwarded to everyone on the thread.`,evolvedName:`Storm Front`,evolvedFlavor:`Ignores all firewalls and armour.`},{id:`ice_shard`,name:`Ice Shard`,flavor:`A frosty reception.`,evolvedName:`Glacier`,evolvedFlavor:`Freezes the whole party once per fight.`},{id:`poison_cloud`,name:`Poison Cloud`,flavor:`Someone microwaved fish.`,evolvedName:`Toxic Workplace`,evolvedFlavor:`Poison stacks. HR is aware.`},{id:`meteor`,name:`Meteor`,flavor:`Rare, expensive, devastating.`,evolvedName:`Extinction Event`,evolvedFlavor:`Also stuns the survivors.`},{id:`paper_cut`,name:`Paper Cut`,flavor:`Death by a thousand memos.`,evolvedName:`Thousand Cuts`,evolvedFlavor:`More paper, more bleeding.`},{id:`arcane_memo`,name:`Arcane Memo`,flavor:`Mandatory reading that ignores resistance.`,evolvedName:`Mandatory Reading`,evolvedFlavor:`Also lowers hero attack.`}],board:{tiles:[{id:`start`,name:`Ticket Booth`,description:`Each lap pays you admission. Heroes get a little stronger.`},{id:`minion_room`,name:`Minion Room`,description:`Your stationed monsters fight here.`},{id:`trap`,name:`Trap`,description:`Fires at whoever lands here.`},{id:`vault`,name:`Treasure Vault`,description:`Heroes stuff raid loot into their sack.`},{id:`campfire`,name:`Campfire`,description:`Heroes heal and revive a fallen friend.`},{id:`shrine`,name:`Shrine`,description:`Heroes gain a blessing for the raid.`},{id:`build`,name:`Build Site`,description:`You build or upgrade something.`},{id:`card_shrine`,name:`Card Shrine`,description:`Your monsters learn a new trick.`},{id:`memo`,name:`Memo`,description:`A corporate event with a choice.`},{id:`corridor`,name:`Corridor`,description:`Nothing here. Yet.`}],traps:[{id:`spikes`,name:`Spike Pit`,description:`Pointy and to the point.`},{id:`fire_jet`,name:`Fire Jet`,description:`Burns over time.`},{id:`ice_floor`,name:`Ice Floor`,description:`May freeze a hero in place.`},{id:`lightning_rod`,name:`Lightning Rod`,description:`Shocked heroes take more damage.`},{id:`poison_gas`,name:`Poison Gas`,description:`Poisons the whole party.`},{id:`net`,name:`Net`,description:`The party loses a turn.`}],statuses:[{id:`burn`,name:`Burn`,description:`Takes fire damage each turn.`},{id:`freeze`,name:`Freeze`,description:`Skips the next action.`},{id:`shock`,name:`Shock`,description:`Takes extra damage.`},{id:`poison`,name:`Poison`,description:`Takes poison damage each turn.`},{id:`bleed`,name:`Bleed`,description:`Takes damage; crits make it worse.`}],bosses:{mini:`Guard Captain’s Office`,mid:`Vault Antechamber`,final:`The Dungeon Heart`}},memos:[{id:`union_break`,title:`Union Break`,text:`The minions demand a coffee break right now.`,choices:[{label:`Approve it`,effect:`monster_heal`,value:30},{label:`Deny it`,effect:`gold_gain`,value:10}]},{id:`safety_inspection`,title:`Safety Inspection`,text:`An inspector is measuring your spike pits.`,choices:[{label:`Bribe them`,effect:`gold_loss`,value:15},{label:`Hide the traps`,effect:`party_buff`,value:10}]},{id:`lost_and_found`,title:`Lost & Found`,text:`Someone left a glowing card in the break room.`,choices:[{label:`Keep it`,effect:`card_draw`,value:1},{label:`Sell it`,effect:`gold_gain`,value:20}]},{id:`pizza_party`,title:`Pizza Party`,text:`The heroes smell pizza. So do your monsters.`,choices:[{label:`Share with heroes`,effect:`party_heal`,value:15},{label:`Monsters only`,effect:`monster_heal`,value:20}]},{id:`trap_rnd`,title:`R&D Budget`,text:`Engineering wants to tinker with a trap.`,choices:[{label:`Fund it`,effect:`trap_upgrade`,value:1},{label:`Pocket it`,effect:`gold_gain`,value:15}]},{id:`ghost_audit`,title:`Ghost Audit`,text:`A ghost offers to haunt the heroes for a fee.`,choices:[{label:`Hire the ghost`,effect:`party_damage`,value:12},{label:`Collect souls`,effect:`soul_gain`,value:5}]}],heroEvents:{campfire:[`The party roasts marshmallows and their wounds close.`,`Someone tells a ghost story. It is about you.`,`They share snacks and feel much better.`],shrines:[{id:`attack`,name:`Shrine of Fury`,line:`The heroes feel suddenly stabby.`},{id:`defence`,name:`Shrine of Paperwork`,line:`The heroes are now very well documented.`},{id:`speed`,name:`Shrine of Haste`,line:`The heroes walk with purpose.`},{id:`luck`,name:`Shrine of Fortune`,line:`The heroes find a lucky penny.`}],vault:[`“Ooh, shiny!”`,`“Into the sack it goes.”`,`“Finders keepers!”`],lap:[`“Didn’t we just pass this?”`,`“Another ticket? Seriously?”`,`“We are definitely going in circles.”`]}},no=()=>new Set(ea.adventurers.personalities.map(e=>e.id));function ro(e,t){let n=[],r=(t,r)=>{t||n.push(`${e}: ${r}`)},i=(e,t,n)=>r(typeof e==`string`&&e.length>0&&e.length<=t*1.5,`${n} must be a string up to ~${t} chars`),a=(e,t,n)=>r(Array.isArray(e)&&e.length>=t&&e.every(e=>typeof e==`string`&&e.length>0),`${n} needs at least ${t} strings`),o=(e,t,n)=>{if(r(Array.isArray(e),`${n} must be an array`),Array.isArray(e))for(let i of t)r(e.filter(e=>e?.id===i).length===1,`${n} must contain "${i}" exactly once`)};try{if(e===`dungeons`){let e=t;o(e?.themes,gt,`themes`);for(let t of e?.themes??[])for(let e of[`name`,`description`,`lordName`,`managerName`,`managerTitle`,`managerLine`])i(t[e],e===`description`?110:e===`managerLine`?90:28,`${t.id}.${e}`)}if(e===`parties`){let e=t;r(Array.isArray(e?.story),`story must be an array`);let n=no();for(let t of[1,2,3])for(let n of[`first`,`champion`])r((e?.story??[]).filter(e=>e.dungeon===t&&e.slot===n).length===1,`dungeon ${t} needs exactly one ${n} story party`);for(let t of e?.story??[]){for(let e of[`name`,`goal`,`intro`,`midLine`,`heroesWin`,`heroesLose`])i(t[e],e===`name`?32:120,`story "${t.name}".${e}`);r(Array.isArray(t.members)&&t.members.length>=1&&t.members.length<=4,`story "${t.name}" needs 1-4 members`);for(let e of t.members??[])r(ot.includes(e.classId),`story "${t.name}" member ${e.name} has unknown classId`),r(n.has(e.personalityId),`story "${t.name}" member ${e.name} has unknown personalityId`),i(e.name,28,`member name`)}r(Array.isArray(e?.who)&&e.who.length>=3&&e.who.every(e=>typeof e.text==`string`&&Array.isArray(e.classes)&&e.classes.length>=1&&e.classes.length<=4&&e.classes.every(e=>ot.includes(e))),`who needs templates with 1-4 valid classes`),a(e?.why,3,`why`)}if(e===`skills`){o(t,pt,`skills`);for(let e of t??[])for(let t of[`name`,`flavor`,`evolvedName`,`evolvedFlavor`])i(e[t],t.endsWith(`lavor`)?80:24,`${e.id}.${t}`)}if(e===`board`){let e=t;o(e?.tiles,lt,`tiles`),o(e?.traps,ft,`traps`),o(e?.statuses,mt,`statuses`);for(let t of[`mini`,`mid`,`final`])i(e?.bosses?.[t],24,`bosses.${t}`)}if(e===`memos`){let e=t;r(Array.isArray(e)&&e.length>=3&&new Set(e.map(e=>e.id)).size===e.length,`memos needs at least 3 with unique ids`);for(let t of Array.isArray(e)?e:[]){i(t.title,28,`${t.id}.title`),i(t.text,140,`${t.id}.text`),r(Array.isArray(t.choices)&&t.choices.length===2,`${t.id} needs exactly 2 choices`);for(let e of t.choices??[])r(_t.includes(e.effect),`${t.id} has unknown effect ${e.effect}`),r(Number.isInteger(e.value)&&e.value>=1&&e.value<=50,`${t.id} choice value must be 1-50`),i(e.label,24,`${t.id} choice label`)}}if(e===`heroEvents`){let e=t;a(e?.campfire,3,`campfire`),a(e?.vault,3,`vault`),a(e?.lap,3,`lap`),o(e?.shrines,[`attack`,`defence`,`speed`,`luck`],`shrines`)}}catch(t){n.push(`${e}: unreadable (${t.message})`)}return n}var io=Object.assign({"../content/adventurers.json":br,"../content/audit.json":I,"../content/board.json":xr,"../content/buyout.json":Sr,"../content/cards.json":Cr,"../content/careers.json":wr,"../content/caseFiles.json":Tr,"../content/company.json":Er,"../content/daily.json":ei,"../content/directors.json":ti,"../content/divisions.json":ni,"../content/dungeons.json":ri,"../content/floors.json":ii,"../content/gear.json":ai,"../content/heroEvents.json":oi,"../content/lines.json":si,"../content/memos.json":ci,"../content/monsters.json":li,"../content/names.json":ui,"../content/parties.json":di,"../content/roomNames.json":fi,"../content/skills.json":pi,"../content/staff.json":mi,"../content/talents.json":hi});{let e={},t=t=>{let n=Ci(io[`../content/${t}.json`]);return n!==void 0&&!ro(t,n).length?(e[t]=`chatgpt`,n):(e[t]=`placeholder`,to[t])};t(`dungeons`),t(`parties`),t(`skills`),t(`board`),t(`memos`),t(`heroEvents`)}var ao=1e300;function oo(e,t=0){return Number.isNaN(e)?t:Math.max(-1e300,Math.min(ao,e))}var so={atk:1.3,hp:1.33},co={partiesBase:5,partiesGrowth:1.25,partiesCap:10,boardBase:24,boardStep:2,boardMax:40,alarmBase:[8,16,24],alarmMax:[12,24,36],heroBase:1.9,heroHpMult:2.2,tutorialMult:.45,onRamp:[.7,.8,.9,.85],dungeonPower:2,dungeonEscalation:1.15,raidPower:.08,championMult:1.15,lapPower:.05,escalationCap:4,get lateDungeonPower(){return gr.enabled?gr.hero.lateDungeonPower:so.atk},set lateDungeonPower(e){so.atk=e},get lateHpPower(){return gr.enabled?gr.hero.lateHpPower:so.hp},set lateHpPower(e){so.hp=e},lateDefPower:1.05,lateDefSizeRoot:!0,sizeMult:[0,2.3,1.45,1.15,1],potBase:250,potDungeonGrowth:1.42,potRaidGrowth:.08,championPot:2.5,ticketBase:12,heroGoldPct:8,vaultGrabPct:15,vaultInterestPct:50,vaultHealPct:0,campfireHealPct:20,campfireRevivePct:25,shrineBuffPct:10,windedPct:8,windedMax:3,championEarlyDungeons:2,probationDungeons:2,theftPct:15,theftCapPots:1,consolationPct:12,replayDifficulty:.7,soulsPerHero:vt.liteR6?yt.soulsPerHero:bt.soulsPerHero,soulsDungeonGrowth:1.25,xpPerRaid:30,xpDungeonGrowth:1.25,xpLossMult:.5,heroGearChance:.8,roomLevelBonusPct:4,fortifyPct:25,raidMinutesTarget:5,fatigueFloorPct:30,fatigueFromDungeon:5,fatigueRampPct:10,sustainlessFromDungeon:5,sustainlessToughness:2.5},lo=e=>Math.min(co.boardMax,co.boardBase+co.boardStep*(e-1)),uo=e=>gt[(e-1)%gt.length],fo=e=>function(e,t,n){return gr.enabled?vr(e):t**(e-1)}(e,co.potDungeonGrowth,gr.potLateGrowth),po=(e,t,n)=>oo(Math.round(co.potBase*fo(e)*(1+co.potRaidGrowth*(t-1))*(n?co.championPot:1))),mo=e=>po(e,1,!1)*60/co.raidMinutesTarget;({boss:{mini:1,mid:2,final:3},bossRanks:[3,6],bossMax:5,roomLevels:[1,15],room:[1,2]}).boss;var ho={fullHours:.5,halfLifeHours:.3};function go(e,t,n){let r={};for(let[i,a]of Object.entries(dn[e])){let e=rn.has(i)?F.gearPointGrowth:F.gearLevelGrowth;r[i]=a*en[t]*(1+e*(n-1))}return r}var _o=()=>({heroesDowned:0,heroesDownedByClass:{},raidsWon:0,upgrades:0,hires:0,merges:0,chestsOpened:0,collects:0,trapHits:0}),vo=e=>typeof e==`number`&&Number.isFinite(e)&&e>0?Math.floor(e):0,yo=e=>e.division&&e.division!==`hq`?e.divisions?.hq??[]:e.dungeons;function bo(e){return Math.max(vo(e.milestones?.cleared),...yo(e).filter(e=>e.cleared).map(e=>e.n),...(e.directors??[]).map(e=>vo(e.tenureN)),0)}var xo=(e,t,n,r,i,a)=>({crewGrade:e,tavernTier:t,gearGrade:n,monsterLevel:r,gearLevel:i,rank:a}),So=2,Co=(e,t,n)=>e[Math.min(e.indexOf(n),Math.floor((t-1)/So))],wo=e=>e<=6?15*e:90+10*(e-6),To=e=>Math.min(12,Math.max(2,1+Math.ceil(e/2)));function Eo(e){let t=Math.max(1,Math.floor(Number.isFinite(e)?e:1));return xo(Co(at,t,`mythic`),t<=1?`common`:Co(at,t-1,`epic`),Co(Ee,t,`absurd`),wo(t),Math.min(100,wo(t)),To(t))}Array.from({length:13},(e,t)=>Eo(t+1));var es=()=>dr(`store`),ts=()=>es()?`gold`:`gems`,ns={trapDamagePct:8,roomLevelBonusPct:1,buildCostPct:4,hireCostPct:5,xpPct:6,goldPct:5,supervisorPct:8,theftPct:5,skillDamagePct:6},rs={buildOption:5,trapDoubleStatus:10,roomSlot:5,bossSlot:10,noItemTheft:10,shrineCards:3,startSkill:6,earlyEvolution:10},is=(e,t,n)=>e.map((e,r)=>n[r+1]?{title:e,text:`${t(r+1)} · ${n[r+1]}`,milestone:!0}:{title:e,text:t(r+1)});is([`Safety Waiver`,`Sharper Spikes`,`Load-Bearing Walls`,`Bulk Concrete`,`Fourth Quote`,`Hazard Pay`,`Spec Sheet`,`Value Engineering`,`Site Survey`,`Double Dose`],e=>`Traps +${ns.trapDamagePct*e}% damage, rooms +${ns.roomLevelBonusPct*e}% per level, building −${ns.buildCostPct*e}%`,{[rs.buildOption]:`build tiles offer a 4th option`,[rs.trapDoubleStatus]:`trap statuses hit twice as hard`}),is([`Referral Bonus`,`Onboarding Deck`,`Mentorship`,`Team Building`,`Open Plan`,`Career Ladder`,`Lunch and Learn`,`Talent Pipeline`,`Succession Plan`,`Executive Suite`],e=>`Hiring −${ns.hireCostPct*e}%, monster XP +${ns.xpPct*e}%`,{[rs.roomSlot]:`+1 slot in every minion room`,[rs.bossSlot]:`+1 slot in every boss room`}),is([`Petty Cash`,`Cost Centre`,`Accruals`,`Overhead Audit`,`Quarterly Close`,`Compound Ledger`,`Shrinkage Report`,`Hedge Fund`,`Offshore Account`,`Iron Vault`],e=>`Raid gold +${ns.goldPct*e}%, supervisor income +${ns.supervisorPct*e}%, theft −${ns.theftPct*e}%`,{[rs.noItemTheft]:`thieves never take items`}),is([`Whiteboard`,`Prototype`,`Card Index`,`Lab Budget`,`Peer Review`,`Field Kit`,`Patent Office`,`Skunkworks`,`Moonshot`,`Early Adopter`],e=>`Skill damage +${ns.skillDamagePct*e}%`,{[rs.shrineCards]:`card shrines offer 4 cards`,[rs.startSkill]:`raids start with a random level-1 skill`,[rs.earlyEvolution]:`skills evolve at level 4`});var as=()=>({operations:0,hr:0,finance:0,rnd:0}),os=e=>at.indexOf(e),ss=e=>typeof e==`string`&&at.includes(e),cs=e=>at[os(e)+1]??null;function ls(e,t,n,r){let i=cn(e),a=cs(i);if(!a||a===`mythic`||r!==void 0&&os(a)>os(r))return i;let o=wt(t);return a===`legendary`&&(o=t>=Tt.rank?o*Tt.share:0),o>0&&Ce(n,`v07-rarity-bump`).nextFloat()*100<o?a:i}var us=[{level:1,name:`Intern`},{level:10,name:`Associate`},{level:25,name:`Specialist`},{level:50,name:`Senior Specialist`},{level:75,name:`Lead`},{level:100,name:`Principal`},{level:250,name:`Distinguished`},{level:500,name:`Legend`}],ds=1e3;function fs(e){let t=Math.max(1,Math.floor(e));if(t>=ds){let e=Math.floor(t/ds);return{index:us.length-1+e,name:`Legendary Distinction ${e}`,next:(e+1)*ds}}let n=0;return us.forEach((e,r)=>{t>=e.level&&(n=r)}),{index:n,name:us[n].name,next:us[n+1]?.level??ds}}var ps=e=>2*fs(e).index,ms=e=>Math.max(0,Math.floor(e.renewals??0)),hs=e=>(1+ps(e.level)/100)*(1+10*ms(e)/100),gs=(e,t)=>({kind:`stat_pct`,stat:e,value:t}),_s=(e,t)=>({kind:`post_stat_pct`,stat:e,value:t}),L=(e,t)=>({kind:e,value:t}),R=(e,t,...n)=>({id:e,name:t,effects:n}),vs={goblin_grunt:[R(`enforcer`,`Enforcer`,gs(`crit`,15)),R(`safety_inspector`,`Safety Inspector`,L(`trap_pct`,10)),R(`foreman`,`Foreman`,L(`room_cost_pct`,10))],slime_intern:[R(`absorption`,`Absorption Specialist`,L(`shield_start`,20)),R(`recycling`,`Recycling Specialist`,L(`bones_per_fight`,3)),R(`sanitation`,`Sanitation Lead`,{kind:`cleanse_once`})],goblin_shaman:[R(`arcane_auditor`,`Arcane Auditor`,L(`ignore_def`,20)),R(`elemental_tech`,`Elemental Technician`,L(`skill_level`,1)),R(`ritual_coordinator`,`Ritual Coordinator`,L(`heal_post`,10))],skeleton_clerk:[R(`claims_medic`,`Claims Medic`,L(`heal_pct`,30)),R(`records_archivist`,`Records Archivist`,L(`xp_pct`,20)),R(`compliance`,`Compliance Officer`,{kind:`enemy_stat_pct`,stats:[`atk`,`mag`],value:-10})],mimic_accountant:[R(`revenue_collector`,`Revenue Collector`,L(`gold_pct`,10)),R(`vault_custodian`,`Vault Custodian`,L(`vault_guard`,50)),R(`procurement`,`Procurement Lead`,L(`loot_upgrade`,15))],imp_marketing:[R(`campaign_blaster`,`Campaign Blaster`,L(`splash`,40)),R(`brand_hexer`,`Brand Hexer`,L(`weaken_on_hit`,25)),R(`pr_director`,`PR Director`,L(`memo_pct`,50))],ogre_bouncer:[R(`enforcer`,`Enforcer`,{kind:`taunt`},gs(`hp`,20)),R(`security`,`Security Specialist`,gs(`def`,15),gs(`res`,15)),R(`shift_marshal`,`Shift Marshal`,_s(`spd`,10))],spider_hr:[R(`toxic_relations`,`Toxic Relations`,{kind:`poison_stack`}),R(`benefits`,`Benefits Specialist`,_s(`all`,5)),R(`recruitment`,`Recruitment Lead`,L(`hire_pct`,10))],hellhound_courier:[R(`express`,`Express Delivery`,gs(`spd`,15)),R(`pack_leader`,`Pack Leader`,_s(`atk`,8)),R(`bloodhound`,`Bloodhound`,L(`lifesteal`,15))],gargoyle_night_guard:[R(`stone_wall`,`Stone Wall`,gs(`def`,20)),R(`watchman`,`Watchman`,L(`shield_start`,15)),R(`rooftop_patrol`,`Rooftop Patrol`,L(`vault_guard`,30))],kobold_trap_technician:[R(`rigging`,`Rigging Engineer`,L(`trap_pct`,15)),R(`maintenance`,`Maintenance Lead`,L(`room_cost_pct`,12)),R(`demolitions`,`Demolitions Expert`,L(`ignore_def`,25))],orc_union_rep:[R(`shop_steward`,`Shop Steward`,_s(`hp`,8)),R(`strike_organiser`,`Strike Organiser`,gs(`atk`,15)),R(`bargaining`,`Collective Bargaining`,L(`gold_pct`,8))],mummy_records_clerk:[R(`archive_keeper`,`Archive Keeper`,L(`xp_pct`,15)),R(`preservation`,`Preservation Expert`,gs(`hp`,20)),R(`curse_dept`,`Curse Department`,L(`weaken_on_hit`,20))],gremlin_it:[R(`network_admin`,`Network Admin`,L(`skill_level`,1)),R(`patch_tuesday`,`Patch Tuesday`,L(`heal_post`,8)),R(`hacker`,`Penetration Tester`,L(`ignore_def`,20))],cultist_compliance_officer:[R(`ritual_auditor`,`Ritual Auditor`,L(`heal_pct`,25)),R(`policy_enforcer`,`Policy Enforcer`,{kind:`enemy_stat_pct`,stats:[`def`,`res`],value:-10}),R(`tithe_collector`,`Tithe Collector`,L(`gold_pct`,8))],wisp_consultant:[R(`strategy`,`Strategy Consultant`,_s(`crit`,5)),R(`lead_generation`,`Lead Generation`,L(`loot_upgrade`,10)),R(`smoke_mirrors`,`Smoke and Mirrors`,gs(`dodge`,10))],succubus_sales_rep:[R(`closer`,`Closer`,gs(`crit`,12)),R(`upsell`,`Upsell Specialist`,L(`gold_pct`,12)),R(`retention`,`Retention Specialist`,L(`lifesteal`,15))],lich_accountant:[R(`ledger_keeper`,`Ledger Keeper`,L(`bones_per_fight`,4)),R(`undying_assets`,`Undying Assets`,L(`shield_start`,20)),R(`deferred_comp`,`Deferred Compensation`,L(`heal_post`,10))],minotaur_middle_manager:[R(`performance`,`Performance Manager`,_s(`atk`,10)),R(`escalation`,`Escalation Path`,gs(`atk`,20)),R(`maze_planner`,`Maze Planner`,L(`room_cost_pct`,10))],werewolf_night_lead:[R(`pack_mentality`,`Pack Mentality`,_s(`atk`,8)),R(`full_moon`,`Full Moon Overtime`,gs(`critdmg`,30)),R(`night_watch`,`Night Watch`,gs(`dodge`,8))],banshee_receptionist:[R(`front_desk`,`Front Desk`,{kind:`enemy_stat_pct`,stats:[`spd`],value:-10}),R(`hold_music`,`Hold Music`,L(`skill_level`,1)),R(`call_screening`,`Call Screening`,L(`shield_start`,15))],plague_doctor:[R(`occupational_health`,`Occupational Health`,L(`heal_pct`,30)),R(`quarantine`,`Quarantine Officer`,{kind:`cleanse_once`}),R(`field_medic`,`Field Medic`,L(`heal_post`,10))],brimstone_golem_doorman:[R(`bouncer_protocol`,`Bouncer Protocol`,gs(`hp`,25)),R(`heat_shield`,`Heat Shield`,gs(`res`,25)),R(`furnace_duty`,`Furnace Duty`,L(`trap_pct`,10))],wraith_auditor:[R(`forensic`,`Forensic Auditor`,L(`ignore_def`,25)),R(`hostile_review`,`Hostile Review`,L(`weaken_on_hit`,25)),R(`ghost_writer`,`Ghost Writer`,L(`memo_pct`,40))],fallen_angel_chaplain:[R(`last_rites`,`Last Rites`,L(`heal_pct`,35)),R(`guardian`,`Guardian Angel`,_s(`def`,10)),R(`benediction`,`Benediction`,L(`heal_post`,12))],beholder_auditor:[R(`eye_for_detail`,`Eye for Detail`,gs(`crit`,15)),R(`oversight`,`Oversight Committee`,{kind:`enemy_stat_pct`,stats:[`atk`,`mag`],value:-10}),R(`many_eyed`,`Many-Eyed Review`,L(`splash`,30))],djinn_concierge:[R(`wish_fulfilment`,`Wish Fulfilment`,L(`gold_pct`,15)),R(`room_service`,`Room Service`,L(`heal_post`,10)),R(`lamp_upgrade`,`Lamp Upgrade`,L(`loot_upgrade`,15))],chimera_liaison:[R(`cross_functional`,`Cross-Functional Lead`,_s(`all`,6)),R(`three_heads`,`Three Heads Better`,gs(`atk`,15)),R(`synergy`,`Synergy Officer`,L(`skill_level`,1))],hydra_board_member:[R(`hostile_takeover`,`Hostile Takeover`,gs(`hp`,25)),R(`portfolio`,`Diversified Portfolio`,_s(`hp`,10)),R(`golden_parachute`,`Golden Parachute`,L(`shield_start`,25))],dragon_cfo:[R(`treasure_hoarder`,`Treasure Hoarder`,L(`gold_pct`,20)),R(`fire_sale`,`Fire Sale`,L(`splash`,35)),R(`audit_committee`,`Audit Committee`,L(`ignore_def`,30))],kraken_logistics_chief:[R(`supply_chain`,`Supply Chain`,L(`bones_per_fight`,6)),R(`deep_logistics`,`Deep Logistics`,_s(`spd`,10)),R(`freight`,`Freight Handler`,gs(`def`,20))],archdemon_vp:[R(`executive_presence`,`Executive Presence`,_s(`all`,8)),R(`restructuring`,`Hostile Restructuring`,{kind:`enemy_stat_pct`,stats:[`def`,`res`],value:-15}),R(`stock_options`,`Stock Options`,L(`gold_pct`,15))]},ys=e=>vs[e]??[],bs=(e,t)=>t?ys(e).find(e=>e.id===t):void 0,xs=e=>bs(e.type,e.career),Ss=e=>xs(e)?.effects??[];fn.blacksmith,Et.unlockDungeon;var Cs=null,ws=()=>dr(`names2`)?Cs:null;function Ts(e,t){let n=(t,n)=>{e[t]=e[t]*(1+n/100)};switch(t){case`ATK_UP`:n(`atk`,10);break;case`DEF_UP`:n(`def`,15);break;case`HP_UP`:n(`hp`,15);break;case`SPD_UP`:n(`spd`,10);break;case`CRIT_UP`:e.crit+=8;break;case`DODGE_UP`:e.dodge+=6;break;case`MAG_UP`:n(`mag`,15);break;case`RES_UP`:n(`res`,15);break;case`ATK_DOWN_HP_UP`:n(`atk`,-10),n(`hp`,20);break;case`SPD_DOWN_DEF_UP`:n(`spd`,-10),n(`def`,15);break;case`GLASS_CANNON`:n(`atk`,20),n(`hp`,-20);break;case`LUCKY`:e.crit+=5,e.dodge+=5}}var Es=e=>1+.05*(e-1),ec=e=>e.level+Math.max(0,e.mastery??0);function tc(e,t){let n=ec(e),r=go(ra(e.defId,t).statProfile,e.rarity,n);return e.affix&&Number.isFinite(e.affix.value)&&(r[e.affix.stat]=(r[e.affix.stat]??0)+e.affix.value*Es(n)/Es(e.level)),r}var nc={knight:`knight_a_01.knight_a_02.knight_a_03.knight_a_04.knight_a_05.knight_a_06.knight_a_07.knight_a_08.knight_a_09.knight_a_10.knight_a_11.knight_a_12.knight_b_01.knight_b_02.knight_b_03.knight_b_04.knight_b_05.knight_b_06.knight_b_07.knight_b_08.knight_b_09.knight_b_10.knight_b_11.knight_b_12.special_a_01.special_a_08.special_b_04.special_b_10.special_b_12`.split(`.`),mage:`mage_a_01.mage_a_02.mage_a_03.mage_a_04.mage_a_05.mage_a_06.mage_a_07.mage_a_08.mage_a_09.mage_a_10.mage_a_11.mage_a_12.mage_b_01.mage_b_02.mage_b_03.mage_b_04.mage_b_05.mage_b_06.mage_b_07.mage_b_08.mage_b_09.mage_b_10.mage_b_11.mage_b_12.special_a_02.special_a_09.special_a_12.special_b_02.special_b_09`.split(`.`),cleric:`cleric_a_01.cleric_a_02.cleric_a_03.cleric_a_04.cleric_a_05.cleric_a_06.cleric_a_07.cleric_a_08.cleric_a_09.cleric_a_10.cleric_a_11.cleric_a_12.cleric_b_01.cleric_b_02.cleric_b_03.cleric_b_04.cleric_b_05.cleric_b_06.cleric_b_07.cleric_b_08.cleric_b_09.cleric_b_10.cleric_b_11.cleric_b_12.special_a_07.special_b_07`.split(`.`),rogue:`rogue_a_01.rogue_a_02.rogue_a_03.rogue_a_04.rogue_a_05.rogue_a_06.rogue_a_07.rogue_a_08.rogue_a_09.rogue_a_10.rogue_a_11.rogue_a_12.rogue_b_01.rogue_b_02.rogue_b_03.rogue_b_04.rogue_b_05.rogue_b_06.rogue_b_07.rogue_b_08.rogue_b_09.rogue_b_10.rogue_b_11.rogue_b_12.special_a_03.special_b_11`.split(`.`),ranger:`ranger_a_01.ranger_a_02.ranger_a_03.ranger_a_04.ranger_a_05.ranger_a_06.ranger_a_07.ranger_a_08.ranger_a_09.ranger_a_10.ranger_a_11.ranger_a_12.ranger_b_01.ranger_b_02.ranger_b_03.ranger_b_04.ranger_b_05.ranger_b_06.ranger_b_07.ranger_b_08.ranger_b_09.ranger_b_10.ranger_b_11.ranger_b_12.special_a_05.special_a_11.special_b_01.special_b_06`.split(`.`),barbarian:`barbarian_a_01.barbarian_a_02.barbarian_a_03.barbarian_a_04.barbarian_a_05.barbarian_a_06.barbarian_a_07.barbarian_a_08.barbarian_a_09.barbarian_a_10.barbarian_a_11.barbarian_a_12.barbarian_b_01.barbarian_b_02.barbarian_b_03.barbarian_b_04.barbarian_b_05.barbarian_b_06.barbarian_b_07.barbarian_b_08.barbarian_b_09.barbarian_b_10.barbarian_b_11.barbarian_b_12.special_a_04.special_a_10.special_b_03.special_b_08`.split(`.`),bard:`bard_a_01.bard_a_02.bard_a_03.bard_a_04.bard_a_05.bard_a_06.bard_a_07.bard_a_08.bard_a_09.bard_a_10.bard_a_11.bard_a_12.bard_b_01.bard_b_02.bard_b_03.bard_b_04.bard_b_05.bard_b_06.bard_b_07.bard_b_08.bard_b_09.bard_b_10.bard_b_11.bard_b_12.special_a_06.special_b_05`.split(`.`),paladin:[`paladin_a_01`,`paladin_a_02`,`paladin_a_03`,`paladin_a_04`,`paladin_a_05`,`paladin_a_06`,`paladin_a_07`,`paladin_a_08`,`paladin_a_09`,`paladin_a_10`,`paladin_a_11`,`paladin_a_12`,`paladin_b_01`,`paladin_b_02`,`paladin_b_03`,`paladin_b_04`,`paladin_b_05`,`paladin_b_06`,`paladin_b_07`,`paladin_b_08`,`paladin_b_09`,`paladin_b_10`,`paladin_b_11`,`paladin_b_12`]},rc=Object.fromEntries(ot.map(e=>[e,[...nc[e]??[]]])),ic=new Map;for(let e of ot)for(let t of rc[e])ic.set(t,e);function ac(e,t){let n=rc[e]??[];if(n.length===0)return e;let r=Math.floor(Ce(t,`appearance`).nextFloat()*n.length);return n[Math.min(r,n.length-1)]}function oc(e,t){let n=Array.from({length:Math.max(0,e)},(e,t)=>t),r=Ce(t,`v1-line-pool`);for(let e=n.length-1;e>0;e--){let t=Math.floor(r.nextFloat()*(e+1));[n[e],n[t]]=[n[t],n[e]]}return n}var sc=new Map;function cc(e,t,n){if(!e.length)return;let r=Number.isFinite(n)?Math.abs(Math.trunc(n)):0;return e[function(e,t){let n=`${e}|${t}`,r=sc.get(n);return r||(r=oc(e,t),sc.size>256&&sc.clear(),sc.set(n,r)),r}(e.length,t)[r%e.length]]}var lc=()=>`session:${Math.random().toString(36).slice(2)}:${Date.now().toString(36)}`;new class{seed;next=new Map;memo=new Map;owner=new Map;constructor(e=lc()){this.seed=e}pick(e,t,n){let r=`${e} ${n}`;if(this.memo.has(r))return this.memo.get(r);let i=this.next.get(e)??0,a=cc(t,`${this.seed}:${e}`,i);return a!==void 0&&this.next.set(e,i+1),this.remember(this.memo,r,a),a}once(e,t,n,r){let i=`${e} ${n}`,a=this.owner.get(i);if(a===void 0||a===r)return a===void 0&&this.remember(this.owner,i,r),this.pick(e,t,n)}drawn(e){return this.next.get(e)??0}remember(e,t,n){e.size>2e3&&e.delete(e.keys().next().value),e.set(t,n)}};var uc=[`trapHit`,`winQuote`,`lossQuote`,`midTaunt`,`cardShrine`,`memoArrival`,`ambush`,`emptyRoom`,`corridor`,`ticketBooth`,`bossAlarm`,`buildSite`,`heroShrine`,`ashes`,`netted`],dc={midTaunt:`Is it just me, or are these rooms getting meaner?`,lossQuote:`Thanks for the loot! Five stars, would raid again.`,winQuote:`We demand a refund…`},fc={trapHit:[`Facilities confirms: {trap}, working as designed.`],winQuote:[dc.winQuote],lossQuote:[dc.lossQuote],midTaunt:[dc.midTaunt],cardShrine:[`Card shrine! Your monsters learn a new trick.`],memoArrival:[`A memo arrives for management.`],ambush:[`Your minions spring out of the room!`],emptyRoom:[`An empty minion room. Nobody was on shift.`],corridor:[`An empty corridor. The party walks on, nervously.`],ticketBooth:[`The party lands on the ticket booth and pays full price.`],bossAlarm:[`The boss alarm rings!`],buildSite:[`Build site! Pick an upgrade for your dungeon.`],heroShrine:[`The heroes receive a blessing.`],ashes:[`Cold ashes. Nothing happens.`],netted:[`The party is still untangling itself from the net.`]},pc={trapHit:90,winQuote:120,lossQuote:120,midTaunt:120,cardShrine:90,memoArrival:90,ambush:90,emptyRoom:90,corridor:90,ticketBooth:90,bossAlarm:90,buildSite:90,heroShrine:90,ashes:90,netted:90},mc={trapHit:24,winQuote:24,lossQuote:12,midTaunt:24,cardShrine:12,memoArrival:12,ambush:12,emptyRoom:12,corridor:12,ticketBooth:12,bossAlarm:12,buildSite:12,heroShrine:12,ashes:12,netted:12},hc={trapHit:[`trap`]},gc=24,_c=/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u;function vc(e,t){let n=[];if(!Array.isArray(t))return[`${e}: must be a list of lines`];t.length<mc[e]&&n.push(`${e}: needs at least ${mc[e]} lines (has ${t.length})`);let r=new Set;for(let i of t){if(typeof i!=`string`||!i.trim()){n.push(`${e}: every line must be non-empty text`);continue}r.has(i)&&n.push(`${e}: "${i}" appears twice`),r.add(i),i.replace(/\{trap\}/g,`x`.repeat(gc)).length>pc[e]&&n.push(`${e}: "${i}" is over ${pc[e]} characters`);let t=[...i.matchAll(/\{([a-z]+)\}/g)].map(e=>e[1]);for(let r of t)(hc[e]??[]).includes(r)||n.push(`${e}: "${i}" uses an unknown placeholder {${r}}`);/[{}]/.test(i.replace(/\{[a-z]+\}/g,``))&&n.push(`${e}: "${i}" has a stray brace`),_c.test(i)&&n.push(`${e}: "${i}" contains an emoji`)}return n}var yc=Object.assign({"../content/lines.json":si}),bc=function(){let e=Ci(yc[`../content/lines.json`]),t={},n={},r=[];for(let i of uc){let a=e?.pools?.[i],o=a===void 0?[`${i}: missing`]:vc(i,a);o.length?(r.push(...o),t[i]=fc[i],n[i]=`placeholder`):(t[i]=[...a],n[i]=`delivered`)}return r.length,{pools:t,source:n,problems:r}}();bc.pools,bc.source,bc.problems;var xc=[`intro`,`midLine`];function Sc(e,t,n,r){if(!Array.isArray(t))return[`${e}: must be a list of lines`];let i=[];t.length<r&&i.push(`${e}: needs at least ${r} lines (has ${t.length})`);let a=new Set;for(let r of t)typeof r!=`string`||!r.trim()?i.push(`${e}: every line must be non-empty text`):(a.has(r)&&i.push(`${e}: "${r}" appears twice`),a.add(r),r.length>n&&i.push(`${e}: "${r}" is over ${n} characters`),/[{}]/.test(r)&&i.push(`${e}: "${r}" has a brace (no placeholders here)`),_c.test(r)&&i.push(`${e}: "${r}" contains an emoji`));return i}var Cc=function(){let e=Ci(yc[`../content/lines.json`]),t={},n={},r=[];for(let n of Sn){let i=e?.incidents?.[n];if(i===void 0)continue;let a=Sc(`incidents.${n}`,i,100,4);a.length?r.push(...a):t[n]=[...i]}for(let[t,i]of Object.entries(e?.storyRetry??{}))for(let e of xc){let a=i?.[e];if(a===void 0)continue;let o=Sc(`storyRetry.${t}.${e}`,a,120,1);o.length?r.push(...o):(n[t]??={})[e]=[...a]}return{incidents:t,storyRetry:n,problems:r}}();Object.fromEntries(Sn.map(e=>[e,Cc.incidents[e]??[Tn[e].fire]])),Cc.storyRetry,Cc.problems;var wc=e=>vn[e],Tc={postal:{difficultyOffset:1,tiles:{dead_letter:2,sorting:2}},kitchen:{difficultyOffset:2,tiles:{grill:2,walk_in:2}}},Ec=e=>typeof e==`string`&&oa.includes(e),el=e=>Ec(e.division)?e.division:`hq`,tl=(e,t)=>t+(e===`hq`?0:Tc[e].difficultyOffset),nl=new Set([`hp`,`atk`,`def`,`mag`,`res`]);function rl(e){let t={atk:0,critdmg:0,hp:0,def:0,spd:0,dodge:0,crit:0,goldfind:0,mag:0,res:0};for(let n of Te)for(let[r,i]of Object.entries(tn[n]))(rn.has(r)||r===`goldfind`)&&(t[r]+=i*e.attributes[n]);for(let[n,r]of Object.entries(e.soulLevels))t[n]+=nn[n]*r;return t}function il(e){let t={atk:1,critdmg:1,hp:1,def:1,spd:1,dodge:1,crit:1,goldfind:1,mag:1,res:1};for(let n of Te)for(let[r,i]of Object.entries(tn[n]))!rn.has(r)&&r!==`goldfind`&&(t[r]*=(1+i/100)**e.attributes[n]);return t}function al(e,t){let n=sn[t.type].base,r=(1+F.monsterLevelGrowth)**(t.level-1),i={};for(let n of et){let r=t.gear[n],a=r?e.inventory.find(e=>e.uid===r):void 0;if(a)for(let[e,t]of Object.entries(tc(a,n)))i[e]=(i[e]??0)+t}let a=rl(e),o=il(e),s=F.rankStatMult**(e.rank-1),c={goldfind:i.goldfind??0};for(let e of we)c[e]=rn.has(e)?n[e]+(i[e]??0)+a[e]:((e===`spd`?n[e]:n[e]*r)+(i[e]??0))*o[e]*(1+a[e]/100)*(nl.has(e)?s*F.crewStatMult:1);let l=Ct[function(e){let t=cn(e.type);return ss(e.rarity)&&os(e.rarity)>=os(t)?e.rarity:t}(t)]*hs(t)*xl(e);for(let e of nl)c[e]*=l;for(let e of Ss(t))if(e.kind===`stat_pct`)for(let t of e.stat===`all`?[...nl]:[e.stat])rn.has(t)?c[t]+=e.value:c[t]*=1+e.value/100;t.personality&&Ts(c,ea.adventurers.personalities.find(e=>e.id===t.personality)?.statEffect),c.crit=Math.min(an.crit,c.crit),c.dodge=Math.min(an.dodge,c.dodge);for(let e of we)c[e]=Math.round(c[e]*10)/10;return c}var ol={monsters:{goblin_grunt:[`goblin_grunt_a_01`,`goblin_grunt_a_02`,`goblin_grunt_a_03`,`goblin_grunt_a_04`,`goblin_grunt_a_05`,`goblin_grunt_a_06`,`goblin_grunt_a_07`,`goblin_grunt_a_08`,`goblin_grunt_a_09`,`goblin_grunt_a_10`,`goblin_grunt_a_11`,`goblin_grunt_a_12`,`goblin_grunt_b_01`,`goblin_grunt_b_02`,`goblin_grunt_b_03`,`goblin_grunt_b_04`,`goblin_grunt_b_05`,`goblin_grunt_b_06`,`goblin_grunt_b_07`,`goblin_grunt_b_08`,`goblin_grunt_b_09`,`goblin_grunt_b_10`,`goblin_grunt_b_11`,`goblin_grunt_b_12`],slime_intern:[`slime_intern_a_01`,`slime_intern_a_02`,`slime_intern_a_03`,`slime_intern_a_04`,`slime_intern_a_05`,`slime_intern_a_06`,`slime_intern_a_07`,`slime_intern_a_08`,`slime_intern_a_09`,`slime_intern_a_10`,`slime_intern_a_11`,`slime_intern_a_12`,`slime_intern_b_01`,`slime_intern_b_02`,`slime_intern_b_03`,`slime_intern_b_04`,`slime_intern_b_05`,`slime_intern_b_06`,`slime_intern_b_07`,`slime_intern_b_08`,`slime_intern_b_09`,`slime_intern_b_10`,`slime_intern_b_11`,`slime_intern_b_12`],goblin_shaman:[`goblin_shaman_a_01`,`goblin_shaman_a_02`,`goblin_shaman_a_03`,`goblin_shaman_a_04`,`goblin_shaman_a_05`,`goblin_shaman_a_06`,`goblin_shaman_a_07`,`goblin_shaman_a_08`,`goblin_shaman_a_09`,`goblin_shaman_a_10`,`goblin_shaman_a_11`,`goblin_shaman_a_12`,`goblin_shaman_b_01`,`goblin_shaman_b_02`,`goblin_shaman_b_03`,`goblin_shaman_b_04`,`goblin_shaman_b_05`,`goblin_shaman_b_06`,`goblin_shaman_b_07`,`goblin_shaman_b_08`,`goblin_shaman_b_09`,`goblin_shaman_b_10`,`goblin_shaman_b_11`,`goblin_shaman_b_12`],skeleton_clerk:[`skeleton_clerk_a_01`,`skeleton_clerk_a_02`,`skeleton_clerk_a_03`,`skeleton_clerk_a_04`,`skeleton_clerk_a_05`,`skeleton_clerk_a_06`,`skeleton_clerk_a_07`,`skeleton_clerk_a_08`,`skeleton_clerk_a_09`,`skeleton_clerk_a_10`,`skeleton_clerk_a_11`,`skeleton_clerk_a_12`,`skeleton_clerk_b_01`,`skeleton_clerk_b_02`,`skeleton_clerk_b_03`,`skeleton_clerk_b_04`,`skeleton_clerk_b_05`,`skeleton_clerk_b_06`,`skeleton_clerk_b_07`,`skeleton_clerk_b_08`,`skeleton_clerk_b_09`,`skeleton_clerk_b_10`,`skeleton_clerk_b_11`,`skeleton_clerk_b_12`],mimic_accountant:[`mimic_accountant_a_01`,`mimic_accountant_a_02`,`mimic_accountant_a_03`,`mimic_accountant_a_04`,`mimic_accountant_a_05`,`mimic_accountant_a_06`,`mimic_accountant_a_07`,`mimic_accountant_a_08`,`mimic_accountant_a_09`,`mimic_accountant_a_10`,`mimic_accountant_a_11`,`mimic_accountant_a_12`,`mimic_accountant_b_01`,`mimic_accountant_b_02`,`mimic_accountant_b_03`,`mimic_accountant_b_04`,`mimic_accountant_b_05`,`mimic_accountant_b_06`,`mimic_accountant_b_07`,`mimic_accountant_b_08`,`mimic_accountant_b_09`,`mimic_accountant_b_10`,`mimic_accountant_b_11`,`mimic_accountant_b_12`],imp_marketing:[`imp_marketing_a_01`,`imp_marketing_a_02`,`imp_marketing_a_03`,`imp_marketing_a_04`,`imp_marketing_a_05`,`imp_marketing_a_06`,`imp_marketing_a_07`,`imp_marketing_a_08`,`imp_marketing_a_09`,`imp_marketing_a_10`,`imp_marketing_a_11`,`imp_marketing_a_12`,`imp_marketing_b_01`,`imp_marketing_b_02`,`imp_marketing_b_03`,`imp_marketing_b_04`,`imp_marketing_b_05`,`imp_marketing_b_06`,`imp_marketing_b_07`,`imp_marketing_b_08`,`imp_marketing_b_09`,`imp_marketing_b_10`,`imp_marketing_b_11`,`imp_marketing_b_12`],ogre_bouncer:[`ogre_bouncer_a_01`,`ogre_bouncer_a_02`,`ogre_bouncer_a_03`,`ogre_bouncer_a_04`,`ogre_bouncer_a_05`,`ogre_bouncer_a_06`,`ogre_bouncer_a_07`,`ogre_bouncer_a_08`,`ogre_bouncer_a_09`,`ogre_bouncer_a_10`,`ogre_bouncer_a_11`,`ogre_bouncer_a_12`,`ogre_bouncer_b_01`,`ogre_bouncer_b_02`,`ogre_bouncer_b_03`,`ogre_bouncer_b_04`,`ogre_bouncer_b_05`,`ogre_bouncer_b_06`,`ogre_bouncer_b_07`,`ogre_bouncer_b_08`,`ogre_bouncer_b_09`,`ogre_bouncer_b_10`,`ogre_bouncer_b_11`,`ogre_bouncer_b_12`],spider_hr:[`spider_hr_a_01`,`spider_hr_a_02`,`spider_hr_a_03`,`spider_hr_a_04`,`spider_hr_a_05`,`spider_hr_a_06`,`spider_hr_a_07`,`spider_hr_a_08`,`spider_hr_a_09`,`spider_hr_a_10`,`spider_hr_a_11`,`spider_hr_a_12`,`spider_hr_b_01`,`spider_hr_b_02`,`spider_hr_b_03`,`spider_hr_b_04`,`spider_hr_b_05`,`spider_hr_b_06`,`spider_hr_b_07`,`spider_hr_b_08`,`spider_hr_b_09`,`spider_hr_b_10`,`spider_hr_b_11`,`spider_hr_b_12`],hellhound_courier:[`hellhound_courier_01`,`hellhound_courier_02`,`hellhound_courier_03`,`hellhound_courier_04`,`hellhound_courier_05`,`hellhound_courier_06`],gargoyle_night_guard:[`gargoyle_night_guard_01`,`gargoyle_night_guard_02`,`gargoyle_night_guard_03`,`gargoyle_night_guard_04`,`gargoyle_night_guard_05`,`gargoyle_night_guard_06`],kobold_trap_technician:[`kobold_trap_technician_01`,`kobold_trap_technician_02`,`kobold_trap_technician_03`,`kobold_trap_technician_04`,`kobold_trap_technician_05`,`kobold_trap_technician_06`],orc_union_rep:[`orc_union_rep_01`,`orc_union_rep_02`,`orc_union_rep_03`,`orc_union_rep_04`,`orc_union_rep_05`,`orc_union_rep_06`],mummy_records_clerk:[`mummy_records_clerk_01`,`mummy_records_clerk_02`,`mummy_records_clerk_03`,`mummy_records_clerk_04`,`mummy_records_clerk_05`,`mummy_records_clerk_06`],gremlin_it:[`gremlin_it_01`,`gremlin_it_02`,`gremlin_it_03`,`gremlin_it_04`,`gremlin_it_05`,`gremlin_it_06`],cultist_compliance_officer:[`cultist_compliance_officer_01`,`cultist_compliance_officer_02`,`cultist_compliance_officer_03`,`cultist_compliance_officer_04`,`cultist_compliance_officer_05`,`cultist_compliance_officer_06`],wisp_consultant:[`wisp_consultant_01`,`wisp_consultant_02`,`wisp_consultant_03`,`wisp_consultant_04`,`wisp_consultant_05`,`wisp_consultant_06`],succubus_sales_rep:[`succubus_sales_rep_01`,`succubus_sales_rep_02`,`succubus_sales_rep_03`,`succubus_sales_rep_04`,`succubus_sales_rep_05`,`succubus_sales_rep_06`],lich_accountant:[`lich_accountant_01`,`lich_accountant_02`,`lich_accountant_03`,`lich_accountant_04`,`lich_accountant_05`,`lich_accountant_06`],minotaur_middle_manager:[`minotaur_middle_manager_01`,`minotaur_middle_manager_02`,`minotaur_middle_manager_03`,`minotaur_middle_manager_04`,`minotaur_middle_manager_05`,`minotaur_middle_manager_06`],werewolf_night_lead:[`werewolf_night_lead_01`,`werewolf_night_lead_02`,`werewolf_night_lead_03`,`werewolf_night_lead_04`,`werewolf_night_lead_05`,`werewolf_night_lead_06`],banshee_receptionist:[`banshee_receptionist_01`,`banshee_receptionist_02`,`banshee_receptionist_03`,`banshee_receptionist_04`,`banshee_receptionist_05`,`banshee_receptionist_06`],plague_doctor:[`plague_doctor_01`,`plague_doctor_02`,`plague_doctor_03`,`plague_doctor_04`,`plague_doctor_05`,`plague_doctor_06`],brimstone_golem_doorman:[`brimstone_golem_doorman_01`,`brimstone_golem_doorman_02`,`brimstone_golem_doorman_03`,`brimstone_golem_doorman_04`,`brimstone_golem_doorman_05`,`brimstone_golem_doorman_06`],wraith_auditor:[`wraith_auditor_01`,`wraith_auditor_02`,`wraith_auditor_03`,`wraith_auditor_04`,`wraith_auditor_05`,`wraith_auditor_06`],fallen_angel_chaplain:[`fallen_angel_chaplain_01`,`fallen_angel_chaplain_02`,`fallen_angel_chaplain_03`,`fallen_angel_chaplain_04`,`fallen_angel_chaplain_05`,`fallen_angel_chaplain_06`],beholder_auditor:[`beholder_auditor_01`,`beholder_auditor_02`,`beholder_auditor_03`,`beholder_auditor_04`,`beholder_auditor_05`,`beholder_auditor_06`],djinn_concierge:[`djinn_concierge_01`,`djinn_concierge_02`,`djinn_concierge_03`,`djinn_concierge_04`,`djinn_concierge_05`,`djinn_concierge_06`],chimera_liaison:[`chimera_liaison_01`,`chimera_liaison_02`,`chimera_liaison_03`,`chimera_liaison_04`,`chimera_liaison_05`,`chimera_liaison_06`],hydra_board_member:[`hydra_board_member_01`,`hydra_board_member_02`,`hydra_board_member_03`,`hydra_board_member_04`,`hydra_board_member_05`,`hydra_board_member_06`],dragon_cfo:[`dragon_cfo_01`,`dragon_cfo_02`,`dragon_cfo_03`,`dragon_cfo_04`,`dragon_cfo_05`,`dragon_cfo_06`],kraken_logistics_chief:[`kraken_logistics_chief_01`,`kraken_logistics_chief_02`,`kraken_logistics_chief_03`,`kraken_logistics_chief_04`,`kraken_logistics_chief_05`,`kraken_logistics_chief_06`],archdemon_vp:[`archdemon_vp_01`,`archdemon_vp_02`,`archdemon_vp_03`,`archdemon_vp_04`,`archdemon_vp_05`,`archdemon_vp_06`]},staff:[{id:`office_staff_a_01`,role:`Maintenance technician`},{id:`office_staff_a_02`,role:`Payroll clerk`},{id:`office_staff_a_03`,role:`Mailroom courier`},{id:`office_staff_a_04`,role:`Marketing caller`},{id:`office_staff_a_05`,role:`Facilities security`},{id:`office_staff_a_06`,role:`HR recruiter`},{id:`office_staff_a_07`,role:`Forge worker`},{id:`office_staff_a_08`,role:`Janitor`},{id:`office_staff_a_09`,role:`Stockroom assistant`},{id:`office_staff_a_10`,role:`Cafeteria chef`},{id:`office_staff_a_11`,role:`Medic`},{id:`office_staff_a_12`,role:`Parcel courier`},{id:`office_staff_b_01`,role:`Records archivist`},{id:`office_staff_b_02`,role:`IT shaman`},{id:`office_staff_b_03`,role:`Hospitality attendant`},{id:`office_staff_b_04`,role:`Finance manager`},{id:`office_staff_b_05`,role:`Benefits specialist`},{id:`office_staff_b_06`,role:`PR executive`},{id:`office_staff_b_07`,role:`Cafeteria cook`},{id:`office_staff_b_08`,role:`Building inspector`},{id:`office_staff_b_09`,role:`Treasure appraiser`},{id:`office_staff_b_10`,role:`Alchemist`},{id:`office_staff_b_11`,role:`Armor mail carrier`},{id:`office_staff_b_12`,role:`Executive assistant`}],hints:JSON.parse(`{"goblin_grunt_a_01":"Club or tool swing","goblin_grunt_a_02":"Club or tool swing","goblin_grunt_a_03":"Club or tool swing","goblin_grunt_a_04":"Club or tool swing","goblin_grunt_a_05":"Club or tool swing","goblin_grunt_a_06":"Club or tool swing","goblin_grunt_a_07":"Club or tool swing","goblin_grunt_a_08":"Club or tool swing","goblin_grunt_a_09":"Club or tool swing","goblin_grunt_a_10":"Club or tool swing","goblin_grunt_a_11":"Club or tool swing","goblin_grunt_a_12":"Club or tool swing","goblin_grunt_b_01":"Club or tool swing","goblin_grunt_b_02":"Club or tool swing","goblin_grunt_b_03":"Club or tool swing","goblin_grunt_b_04":"Club or tool swing","goblin_grunt_b_05":"Club or tool swing","goblin_grunt_b_06":"Club or tool swing","goblin_grunt_b_07":"Club or tool swing","goblin_grunt_b_08":"Club or tool swing","goblin_grunt_b_09":"Club or tool swing","goblin_grunt_b_10":"Club or tool swing","goblin_grunt_b_11":"Club or tool swing","goblin_grunt_b_12":"Club or tool swing","slime_intern_a_01":"Shield-forming squash/stretch","slime_intern_a_02":"Shield-forming squash/stretch","slime_intern_a_03":"Shield-forming squash/stretch","slime_intern_a_04":"Shield-forming squash/stretch","slime_intern_a_05":"Shield-forming squash/stretch","slime_intern_a_06":"Shield-forming squash/stretch","slime_intern_a_07":"Shield-forming squash/stretch","slime_intern_a_08":"Shield-forming squash/stretch","slime_intern_a_09":"Shield-forming squash/stretch","slime_intern_a_10":"Shield-forming squash/stretch","slime_intern_a_11":"Shield-forming squash/stretch","slime_intern_a_12":"Shield-forming squash/stretch","slime_intern_b_01":"Shield-forming squash/stretch","slime_intern_b_02":"Shield-forming squash/stretch","slime_intern_b_03":"Shield-forming squash/stretch","slime_intern_b_04":"Shield-forming squash/stretch","slime_intern_b_05":"Shield-forming squash/stretch","slime_intern_b_06":"Shield-forming squash/stretch","slime_intern_b_07":"Shield-forming squash/stretch","slime_intern_b_08":"Shield-forming squash/stretch","slime_intern_b_09":"Shield-forming squash/stretch","slime_intern_b_10":"Shield-forming squash/stretch","slime_intern_b_11":"Shield-forming squash/stretch","slime_intern_b_12":"Shield-forming squash/stretch","goblin_shaman_a_01":"Staff cast","goblin_shaman_a_02":"Staff cast","goblin_shaman_a_03":"Staff cast","goblin_shaman_a_04":"Staff cast","goblin_shaman_a_05":"Staff cast","goblin_shaman_a_06":"Staff cast","goblin_shaman_a_07":"Staff cast","goblin_shaman_a_08":"Staff cast","goblin_shaman_a_09":"Staff cast","goblin_shaman_a_10":"Staff cast","goblin_shaman_a_11":"Staff cast","goblin_shaman_a_12":"Staff cast","goblin_shaman_b_01":"Staff cast","goblin_shaman_b_02":"Staff cast","goblin_shaman_b_03":"Staff cast","goblin_shaman_b_04":"Staff cast","goblin_shaman_b_05":"Staff cast","goblin_shaman_b_06":"Staff cast","goblin_shaman_b_07":"Staff cast","goblin_shaman_b_08":"Staff cast","goblin_shaman_b_09":"Staff cast","goblin_shaman_b_10":"Staff cast","goblin_shaman_b_11":"Staff cast","goblin_shaman_b_12":"Staff cast","skeleton_clerk_a_01":"Ledger/form-based healing gesture","skeleton_clerk_a_02":"Ledger/form-based healing gesture","skeleton_clerk_a_03":"Ledger/form-based healing gesture","skeleton_clerk_a_04":"Ledger/form-based healing gesture","skeleton_clerk_a_05":"Ledger/form-based healing gesture","skeleton_clerk_a_06":"Ledger/form-based healing gesture","skeleton_clerk_a_07":"Ledger/form-based healing gesture","skeleton_clerk_a_08":"Ledger/form-based healing gesture","skeleton_clerk_a_09":"Ledger/form-based healing gesture","skeleton_clerk_a_10":"Ledger/form-based healing gesture","skeleton_clerk_a_11":"Ledger/form-based healing gesture","skeleton_clerk_a_12":"Ledger/form-based healing gesture","skeleton_clerk_b_01":"Ledger/form-based healing gesture","skeleton_clerk_b_02":"Ledger/form-based healing gesture","skeleton_clerk_b_03":"Ledger/form-based healing gesture","skeleton_clerk_b_04":"Ledger/form-based healing gesture","skeleton_clerk_b_05":"Ledger/form-based healing gesture","skeleton_clerk_b_06":"Ledger/form-based healing gesture","skeleton_clerk_b_07":"Ledger/form-based healing gesture","skeleton_clerk_b_08":"Ledger/form-based healing gesture","skeleton_clerk_b_09":"Ledger/form-based healing gesture","skeleton_clerk_b_10":"Ledger/form-based healing gesture","skeleton_clerk_b_11":"Ledger/form-based healing gesture","skeleton_clerk_b_12":"Ledger/form-based healing gesture","mimic_accountant_a_01":"Lid snap or ledger lunge","mimic_accountant_a_02":"Lid snap or ledger lunge","mimic_accountant_a_03":"Lid snap or ledger lunge","mimic_accountant_a_04":"Lid snap or ledger lunge","mimic_accountant_a_05":"Lid snap or ledger lunge","mimic_accountant_a_06":"Lid snap or ledger lunge","mimic_accountant_a_07":"Lid snap or ledger lunge","mimic_accountant_a_08":"Lid snap or ledger lunge","mimic_accountant_a_09":"Lid snap or ledger lunge","mimic_accountant_a_10":"Lid snap or ledger lunge","mimic_accountant_a_11":"Lid snap or ledger lunge","mimic_accountant_a_12":"Lid snap or ledger lunge","mimic_accountant_b_01":"Lid snap or ledger lunge","mimic_accountant_b_02":"Lid snap or ledger lunge","mimic_accountant_b_03":"Lid snap or ledger lunge","mimic_accountant_b_04":"Lid snap or ledger lunge","mimic_accountant_b_05":"Lid snap or ledger lunge","mimic_accountant_b_06":"Lid snap or ledger lunge","mimic_accountant_b_07":"Lid snap or ledger lunge","mimic_accountant_b_08":"Lid snap or ledger lunge","mimic_accountant_b_09":"Lid snap or ledger lunge","mimic_accountant_b_10":"Lid snap or ledger lunge","mimic_accountant_b_11":"Lid snap or ledger lunge","mimic_accountant_b_12":"Lid snap or ledger lunge","imp_marketing_a_01":"Megaphone projection","imp_marketing_a_02":"Megaphone projection","imp_marketing_a_03":"Megaphone projection","imp_marketing_a_04":"Megaphone projection","imp_marketing_a_05":"Megaphone projection","imp_marketing_a_06":"Megaphone projection","imp_marketing_a_07":"Megaphone projection","imp_marketing_a_08":"Megaphone projection","imp_marketing_a_09":"Megaphone projection","imp_marketing_a_10":"Megaphone projection","imp_marketing_a_11":"Megaphone projection","imp_marketing_a_12":"Megaphone projection","imp_marketing_b_01":"Megaphone projection","imp_marketing_b_02":"Megaphone projection","imp_marketing_b_03":"Megaphone projection","imp_marketing_b_04":"Megaphone projection","imp_marketing_b_05":"Megaphone projection","imp_marketing_b_06":"Megaphone projection","imp_marketing_b_07":"Megaphone projection","imp_marketing_b_08":"Megaphone projection","imp_marketing_b_09":"Megaphone projection","imp_marketing_b_10":"Megaphone projection","imp_marketing_b_11":"Megaphone projection","imp_marketing_b_12":"Megaphone projection","ogre_bouncer_a_01":"Blocking or shoving stance","ogre_bouncer_a_02":"Blocking or shoving stance","ogre_bouncer_a_03":"Blocking or shoving stance","ogre_bouncer_a_04":"Blocking or shoving stance","ogre_bouncer_a_05":"Blocking or shoving stance","ogre_bouncer_a_06":"Blocking or shoving stance","ogre_bouncer_a_07":"Blocking or shoving stance","ogre_bouncer_a_08":"Blocking or shoving stance","ogre_bouncer_a_09":"Blocking or shoving stance","ogre_bouncer_a_10":"Blocking or shoving stance","ogre_bouncer_a_11":"Blocking or shoving stance","ogre_bouncer_a_12":"Blocking or shoving stance","ogre_bouncer_b_01":"Blocking or shoving stance","ogre_bouncer_b_02":"Blocking or shoving stance","ogre_bouncer_b_03":"Blocking or shoving stance","ogre_bouncer_b_04":"Blocking or shoving stance","ogre_bouncer_b_05":"Blocking or shoving stance","ogre_bouncer_b_06":"Blocking or shoving stance","ogre_bouncer_b_07":"Blocking or shoving stance","ogre_bouncer_b_08":"Blocking or shoving stance","ogre_bouncer_b_09":"Blocking or shoving stance","ogre_bouncer_b_10":"Blocking or shoving stance","ogre_bouncer_b_11":"Blocking or shoving stance","ogre_bouncer_b_12":"Blocking or shoving stance","spider_hr_a_01":"Clipboard gesture","spider_hr_a_02":"Clipboard gesture","spider_hr_a_03":"Clipboard gesture","spider_hr_a_04":"Clipboard gesture","spider_hr_a_05":"Clipboard gesture","spider_hr_a_06":"Clipboard gesture","spider_hr_a_07":"Clipboard gesture","spider_hr_a_08":"Clipboard gesture","spider_hr_a_09":"Clipboard gesture","spider_hr_a_10":"Clipboard gesture","spider_hr_a_11":"Clipboard gesture","spider_hr_a_12":"Clipboard gesture","spider_hr_b_01":"Clipboard gesture","spider_hr_b_02":"Clipboard gesture","spider_hr_b_03":"Clipboard gesture","spider_hr_b_04":"Clipboard gesture","spider_hr_b_05":"Clipboard gesture","spider_hr_b_06":"Clipboard gesture","spider_hr_b_07":"Clipboard gesture","spider_hr_b_08":"Clipboard gesture","spider_hr_b_09":"Clipboard gesture","spider_hr_b_10":"Clipboard gesture","spider_hr_b_11":"Clipboard gesture","spider_hr_b_12":"Clipboard gesture","banshee_receptionist_01":"Projects cut-paper sound rings","banshee_receptionist_02":"Projects cut-paper sound rings","plague_doctor_01":"Fans out a herbal tonic spray","plague_doctor_02":"Fans out a herbal tonic spray","brimstone_golem_doorman_01":"Counters with a layered ember fist","brimstone_golem_doorman_02":"Counters with a layered ember fist","wraith_auditor_01":"Reaches out with a spectral hand","wraith_auditor_02":"Reaches out with a spectral hand","fallen_angel_chaplain_01":"Lifts a cracked-halo blessing","fallen_angel_chaplain_02":"Lifts a cracked-halo blessing","beholder_auditor_01":"Projects a freezing vellum gaze","beholder_auditor_02":"Projects a freezing vellum gaze","djinn_concierge_01":"Conjures a shower of foil coins","djinn_concierge_02":"Conjures a shower of foil coins","chimera_liaison_01":"Roars with three heads in unison","chimera_liaison_02":"Roars with three heads in unison","hydra_board_member_01":"Cranes multiple heads forward together","hydra_board_member_02":"Cranes multiple heads forward together","dragon_cfo_01":"Breathes a stream of coins and paper fire","dragon_cfo_02":"Breathes a stream of coins and paper fire","kraken_logistics_chief_01":"Sweeps its shipping tentacles","kraken_logistics_chief_02":"Sweeps its shipping tentacles","archdemon_vp_01":"Makes a commanding hellfire gesture","archdemon_vp_02":"Makes a commanding hellfire gesture","hellhound_courier_01":"Lunges forward to bite","hellhound_courier_02":"Lunges forward to bite","gargoyle_night_guard_01":"Counters with a carved stone fist","gargoyle_night_guard_02":"Counters with a carved stone fist","kobold_trap_technician_01":"Tosses a rigged gadget","kobold_trap_technician_02":"Tosses a rigged gadget","orc_union_rep_01":"Raises a sign in a rallying shout","orc_union_rep_02":"Raises a sign in a rallying shout","mummy_records_clerk_01":"Lashes out with a bandage strip","mummy_records_clerk_02":"Lashes out with a bandage strip","gremlin_it_01":"Zaps from a makeshift router","gremlin_it_02":"Zaps from a makeshift router","cultist_compliance_officer_01":"Raises a layered purification form","cultist_compliance_officer_02":"Raises a layered purification form","wisp_consultant_01":"Unfurls a hypnotic paper swirl","wisp_consultant_02":"Unfurls a hypnotic paper swirl","succubus_sales_rep_01":"Offers an enchanted contract","succubus_sales_rep_02":"Offers an enchanted contract","lich_accountant_01":"Raises a spectral ledger","lich_accountant_02":"Raises a spectral ledger","minotaur_middle_manager_01":"Charges forward with its horns","minotaur_middle_manager_02":"Charges forward with its horns","werewolf_night_lead_01":"Lifts its head to howl","werewolf_night_lead_02":"Lifts its head to howl","hellhound_courier_03":"Lunges forward to bite","hellhound_courier_04":"Lunges forward to bite","hellhound_courier_05":"Lunges forward to bite","hellhound_courier_06":"Lunges forward to bite","gargoyle_night_guard_03":"Counters with a carved stone fist","gargoyle_night_guard_04":"Counters with a carved stone fist","gargoyle_night_guard_05":"Counters with a carved stone fist","gargoyle_night_guard_06":"Counters with a carved stone fist","kobold_trap_technician_03":"Tosses a rigged gadget","kobold_trap_technician_04":"Tosses a rigged gadget","kobold_trap_technician_05":"Tosses a rigged gadget","kobold_trap_technician_06":"Tosses a rigged gadget","orc_union_rep_03":"Raises a sign in a rallying shout","orc_union_rep_04":"Raises a sign in a rallying shout","orc_union_rep_05":"Raises a sign in a rallying shout","orc_union_rep_06":"Raises a sign in a rallying shout","mummy_records_clerk_03":"Lashes out with a bandage strip","mummy_records_clerk_04":"Lashes out with a bandage strip","mummy_records_clerk_05":"Lashes out with a bandage strip","mummy_records_clerk_06":"Lashes out with a bandage strip","gremlin_it_03":"Zaps from a makeshift router","gremlin_it_04":"Zaps from a makeshift router","gremlin_it_05":"Zaps from a makeshift router","gremlin_it_06":"Zaps from a makeshift router","cultist_compliance_officer_03":"Raises a layered purification form","cultist_compliance_officer_04":"Raises a layered purification form","cultist_compliance_officer_05":"Raises a layered purification form","cultist_compliance_officer_06":"Raises a layered purification form","wisp_consultant_03":"Unfurls a hypnotic paper swirl","wisp_consultant_04":"Unfurls a hypnotic paper swirl","wisp_consultant_05":"Unfurls a hypnotic paper swirl","wisp_consultant_06":"Unfurls a hypnotic paper swirl","succubus_sales_rep_03":"Offers an enchanted contract","succubus_sales_rep_04":"Offers an enchanted contract","succubus_sales_rep_05":"Offers an enchanted contract","succubus_sales_rep_06":"Offers an enchanted contract","lich_accountant_03":"Raises a spectral ledger","lich_accountant_04":"Raises a spectral ledger","lich_accountant_05":"Raises a spectral ledger","lich_accountant_06":"Raises a spectral ledger","minotaur_middle_manager_03":"Charges forward with its horns","minotaur_middle_manager_04":"Charges forward with its horns","minotaur_middle_manager_05":"Charges forward with its horns","minotaur_middle_manager_06":"Charges forward with its horns","werewolf_night_lead_03":"Lifts its head to howl","werewolf_night_lead_04":"Lifts its head to howl","werewolf_night_lead_05":"Lifts its head to howl","werewolf_night_lead_06":"Lifts its head to howl","banshee_receptionist_03":"Projects cut-paper sound rings","banshee_receptionist_04":"Projects cut-paper sound rings","banshee_receptionist_05":"Projects cut-paper sound rings","banshee_receptionist_06":"Projects cut-paper sound rings","plague_doctor_03":"Fans out a herbal tonic spray","plague_doctor_04":"Fans out a herbal tonic spray","plague_doctor_05":"Fans out a herbal tonic spray","plague_doctor_06":"Fans out a herbal tonic spray","brimstone_golem_doorman_03":"Counters with a layered ember fist","brimstone_golem_doorman_04":"Counters with a layered ember fist","brimstone_golem_doorman_05":"Counters with a layered ember fist","brimstone_golem_doorman_06":"Counters with a layered ember fist","wraith_auditor_03":"Reaches out with a spectral hand","wraith_auditor_04":"Reaches out with a spectral hand","wraith_auditor_05":"Reaches out with a spectral hand","wraith_auditor_06":"Reaches out with a spectral hand","fallen_angel_chaplain_03":"Lifts a cracked-halo blessing","fallen_angel_chaplain_04":"Lifts a cracked-halo blessing","fallen_angel_chaplain_05":"Lifts a cracked-halo blessing","fallen_angel_chaplain_06":"Lifts a cracked-halo blessing","beholder_auditor_03":"Projects a freezing vellum gaze","beholder_auditor_04":"Projects a freezing vellum gaze","beholder_auditor_05":"Projects a freezing vellum gaze","beholder_auditor_06":"Projects a freezing vellum gaze","djinn_concierge_03":"Conjures a shower of foil coins","djinn_concierge_04":"Conjures a shower of foil coins","djinn_concierge_05":"Conjures a shower of foil coins","djinn_concierge_06":"Conjures a shower of foil coins","chimera_liaison_03":"Roars with three heads in unison","chimera_liaison_04":"Roars with three heads in unison","chimera_liaison_05":"Roars with three heads in unison","chimera_liaison_06":"Roars with three heads in unison","hydra_board_member_03":"Cranes multiple heads forward together","hydra_board_member_04":"Cranes multiple heads forward together","hydra_board_member_05":"Cranes multiple heads forward together","hydra_board_member_06":"Cranes multiple heads forward together","dragon_cfo_03":"Breathes a stream of coins and paper fire","dragon_cfo_04":"Breathes a stream of coins and paper fire","dragon_cfo_05":"Breathes a stream of coins and paper fire","dragon_cfo_06":"Breathes a stream of coins and paper fire","kraken_logistics_chief_03":"Sweeps its shipping tentacles","kraken_logistics_chief_04":"Sweeps its shipping tentacles","kraken_logistics_chief_05":"Sweeps its shipping tentacles","kraken_logistics_chief_06":"Sweeps its shipping tentacles","archdemon_vp_03":"Makes a commanding hellfire gesture","archdemon_vp_04":"Makes a commanding hellfire gesture","archdemon_vp_05":"Makes a commanding hellfire gesture","archdemon_vp_06":"Makes a commanding hellfire gesture"}`)},sl=Object.fromEntries(it.map(e=>[e,[...ol.monsters[e]??[]]])),cl=ol.staff.map(e=>({id:e.id,role:e.role})),ll=new Map;for(let e of it)for(let t of sl[e])ll.set(t,e);function ul(e,t){let n=sl[e]??[];if(n.length===0)return e;let r=Math.floor(Ce(t,`monster-look`).nextFloat()*n.length);return n[Math.min(r,n.length-1)]}var dl=`Grubnik.Sludgeworth.Mabel.Thornton.Pip.Gristle.Dorothy.Krag.Wobbles.Bartholomew.Nettle.Snivel.Agatha.Clunk.Fennimore.Gloop.Hortense.Ichabod.Jinx.Klaus.Lurch.Marjorie.Nubbin.Ogden.Prudence.Quibble.Rumbold.Sprocket.Tibbs.Ursula.Velma.Wendell.Yorrick.Zelda.Bogsworth.Crumpet.Dregs.Edna.Fizzwick.Gordo.Hilda.Igor.Juniper.Knuckles.Lettuce.Mortimer.Noodle.Olga.Percival.Rusty.Spud.Trudy.Umbridge.Vex.Wilma.Yarnell.Zog.Brenda.Cuthbert.Doris`.split(`.`),fl=Object.assign({"../content/names.json":ui,"../content/staff.json":mi}),pl=(e,t)=>typeof e==`string`&&e.trim().length>0&&e.length<=t,ml=(()=>{let e=Ci(fl[`../content/names.json`]),t=Array.isArray(e?.monsterFirstNames)?e.monsterFirstNames.filter(e=>pl(e,16)):[];return t.length>=20?[...new Set(t)]:dl})();{let e=Ci(fl[`../content/staff.json`]),t={};if(e&&typeof e==`object`)for(let[n,r]of Object.entries(e)){let e=Array.isArray(r?.lines)?r.lines.filter(e=>pl(e,90)):[];e.length&&(t[n]=e)}}function hl(e,t){let n=Ce(t,`monster-identity`),r=ml[Math.floor(n.nextFloat()*ml.length)],i=ea.adventurers.personalities,a=i.length?i[Math.floor(n.nextFloat()*i.length)].id:``;return{name:ws()?.monsterName2(e,t)??r,look:ul(e,t),personality:a}}var gl=e=>Object.defineProperty(e,"currency",{get:ts,enumerable:!0});gl({id:`rare`,name:`Rare Chest`,items:3,boost:3,guarantee:`rare`,pity:null}),gl({id:`legendary`,name:`Legendary Chest`,items:4,boost:6,guarantee:`epic`,pity:10}),[...ot],gt.length,gt.slice(ht.length);var _l=e=>({kind:`title`,name:e}),vl=[{id:`day-one`,wing:`orientation`,name:`Day One`,gems:10,cosmetic:_l(`New Starter`)},{id:`crew-ground`,wing:`crew`,name:`Ground Floor`,gems:20,cosmetic:_l(`Floor Walker`)},{id:`crew-mezzanine`,wing:`crew`,name:`Mezzanine`,gems:25,cosmetic:_l(`Mezzanine Regular`)},{id:`crew-middle`,wing:`crew`,name:`Middle Management`,gems:30,cosmetic:_l(`Line Manager`)},{id:`crew-senior`,wing:`crew`,name:`The Corner Offices`,gems:30,cosmetic:_l(`Head of Department`)},{id:`crew-top`,wing:`crew`,name:`The Top Floor`,gems:30,cosmetic:_l(`Penthouse Key-Holder`)},{id:`grade-uncommon`,wing:`grades`,name:`Confirmed in Post`,gems:15,cosmetic:{kind:`frame`,name:`Teal-taped polaroid frame for your crew tiles`}},{id:`grade-rare`,wing:`grades`,name:`Senior Appointments`,gems:20,cosmetic:{kind:`frame`,name:`Pinned sky-edged frame`}},{id:`grade-epic`,wing:`grades`,name:`Principal Appointments`,gems:25,cosmetic:{kind:`letterhead`,name:`Plum wax-seal letterhead for memos`}},{id:`grade-legendary`,wing:`grades`,name:`Distinguished Service`,gems:30,cosmetic:{kind:`binder`,name:`Brass-cornered Bestiary binder`}},{id:`grade-mythic`,wing:`grades`,name:`Emeritus`,gems:0,cosmetic:{kind:`title+frame`,name:`Emeritus Employer, and a gold-foil frame`}},...ot.map(e=>({id:`visitors-${e}`,wing:`visitors`,name:`${e[0].toUpperCase()}${e.slice(1)}s`,gems:0,cosmetic:null,album:e})),{id:`visitors-special`,wing:`visitors`,name:`Special Cases`,gems:0,cosmetic:null,album:`special`},{id:`visitors-repeat`,wing:`visitors`,name:`Repeat Offenders`,gems:25,cosmetic:_l(`Most Wanted (by Them)`)},{id:`board-old`,wing:`board`,name:`The Founding Board`,gems:25,cosmetic:{kind:`boardroom`,name:`Oil-portrait frames for the six original chairs`}},{id:`board-tower`,wing:`board`,name:`The Full Board`,gems:40,cosmetic:_l(`Chair of the Board`)},{id:`sites-old`,wing:`sites`,name:`The Old Building`,gems:15,cosmetic:_l(`Building Manager`)},{id:`sites-tower`,wing:`sites`,name:`The Tower Block`,gems:20,cosmetic:_l(`Keeper of the Floor Plans`)},{id:`complete`,wing:`all`,name:`The Complete Records`,gems:40,cosmetic:{kind:`title+binder`,name:`Keeper of the Records, and the gold-foil binder`}}];vl.map(e=>e.id),at.slice(1).map(e=>`grade-${e}`);var yl=[...it.map(e=>`monster:${e}`),...ot.map(e=>`class:${e}`),...st.map(e=>`champion:${e}`),`nemesis`,...gt.map(e=>`lord:${e}`),...gt.map(e=>`site:${e}`)];new Set(yl),vl.map(e=>e.id).filter(e=>e!==`complete`),it.filter(e=>cn(e)===`legendary`);var bl=()=>gr.enabled?gr.partners:Et,xl=e=>1+bl().sharePct*Math.max(0,e.shares??0)/100,Sl=1.7,Cl=.11;function wl(e){let t=1-2*Cl,n=Sl-2*Cl,r=4.52,i=(e%r+r)%r;return i<n?{x:Cl,y:1.5899999999999999-i}:(i-=n)<t?{x:Cl+i,y:Cl}:(i-=t)<n?{x:.89,y:Cl+i}:(i-=n,{x:.89-i,y:1.5899999999999999})}function Tl(e,t){let n=t>0&&e>=12+2*t?2:0,r=e-n*t,i=1-2*Cl,a=Sl-2*Cl,o=Array.from({length:r},(e,t)=>wl(t/r*4.52)),s=Array.from({length:r},(e,t)=>[(t+1)%r]),c=[];for(let[e,r]of[[0,.68],[1,.34]]){if(e>=n)break;let l=Cl+r*a,u=e=>o.map((e,t)=>({i:t,p:e})).filter(({i:t,p:n})=>t!==0&&(e===`left`?n.x<.12:n.x>.88)).sort((e,t)=>Math.abs(e.p.y-l)-Math.abs(t.p.y-l))[0].i,d=u(`left`),f=u(`right`),p=o[d].y,m=o[f].y,h=[];for(let n=0;n<t;n++){let r=(n+1)/(t+1);h.push(o.length),o.push({x:Cl+r*i,y:p+(m-p)*r+Math.sin(r*Math.PI)*(e===0?.07:-.07)}),s.push([])}s[d]=[...s[d],h[0]],h.forEach((e,t)=>{s[e]=[t+1<h.length?h[t+1]:f]}),c.push({fork:d,join:f,nodes:h,y:(p+m)/2})}let l={};for(let e of c)l[`${e.fork}>${e.nodes[0]}`]=`Shortcut`,l[`${e.fork}>${(e.fork+1)%r}`]=`Outer corridor`;return{pos:o,links:s,ring:r,chords:c,shape:`ring`,aspect:Sl,branches:c.map(e=>({fork:e.fork,join:e.join,nodes:e.nodes,label:`Shortcut`})),end:null,labels:l,landmark:{x:.5,y:Sl/2}}}function El(e,t,n){let r=n?e.length:e.length-1,i=Array.from({length:r},(t,n)=>{let r=e[n],i=e[(n+1)%e.length];return Math.hypot(i[0]-r[0],i[1]-r[1])}),a=i.reduce((e,t)=>e+t,0),o=[];for(let s=0;s<t;s++){let c=n?s/t*a:t===1?0:s/(t-1)*a,l=0;for(;l<r-1&&c>i[l];)c-=i[l],l++;let u=e[l],d=e[(l+1)%e.length],f=i[l]?Math.min(1,c/i[l]):0;o.push([u[0]+(d[0]-u[0])*f,u[1]+(d[1]-u[1])*f])}return o}var eu=(e,t)=>({x:Math.round(e*1e4)/1e4,y:Math.round(t*1e4)/1e4}),tu=(e,t,n,r,i=!0)=>Array.from({length:n},(a,o)=>{let s=(o+1)/(n+1),c=e.x+(t.x-e.x)*s+r*Math.sqrt(Math.sin(Math.PI*s)),l=e.y+(t.y-e.y)*s;return eu(i?Math.max(.06,Math.min(.94,c)):c,l)}),nu=1.6,z=[[.15,1.42],[.1,1.2],[.16,.99],[.1,.79],[.14,.57],[.1,.36],[.18,.16],[.36,.1],[.5,.17],[.66,.09],[.84,.15],[.9,.36],[.85,.58],[.91,.8],[.86,1.01],[.91,1.22],[.84,1.43],[.66,1.5],[.49,1.44],[.31,1.51]];function B(e,t){let n=Tl(e,t),r=El(z,n.ring,!0).map(([e,t])=>eu(e,t)),i=[...r];n.chords.forEach((e,t)=>tu(r[e.fork],r[e.join],e.nodes.length,0,!1).forEach((n,r)=>{i[e.nodes[r]]=eu(n.x,n.y+Math.sin((r+1)/(e.nodes.length+1)*Math.PI)*(t===0?.06:-.06))}));let a=n.chords.map(e=>({...e,y:(i[e.fork].y+i[e.join].y)/2})),o={};for(let e of a)o[`${e.fork}>${e.nodes[0]}`]=`Bridge`,o[`${e.fork}>${(e.fork+1)%n.ring}`]=`Round the loop`;return{...n,pos:i,chords:a,shape:`loop`,aspect:nu,branches:a.map(e=>({fork:e.fork,join:e.join,nodes:e.nodes,label:`Bridge`})),labels:o,landmark:{x:.5,y:nu/2}}}function ru(e,t,n,r){let i=t.length,a=[...t],o=Array.from({length:i},(e,t)=>[(t+1)%i]),s={},c=[];for(let e of r){let t=e.pts.map(e=>(a.push(e),o.push([]),a.length-1));o[e.fork]=[...o[e.fork],t[0]],t.forEach((n,r)=>{o[n]=[r+1<t.length?t[r+1]:e.join]}),s[`${e.fork}>${e.fork+1}`]=e.main,s[`${e.fork}>${t[0]}`]=e.label,c.push({fork:e.fork,join:e.join,nodes:t,label:e.label})}let l=i-1;return{pos:a,links:o,ring:i,chords:[],shape:e,aspect:n,branches:c,end:l,labels:s,landmark:{x:t[l].x,y:Math.max(.05,t[l].y-.16)}}}var iu=.17,au=(e,t)=>e<t?`Shortcut`:e>t?`Long way round`:`Side passage`,ou={run:[[.23,-2],[.17,3]],braids:[[.13,0],[.17,-2],[.1,3]]};function su(e,t){let n=ou[t].map(([t,n])=>{let r=Math.max(1,Math.round(t*e));return[r,Math.max(1,r+n)]}),r=e-n.reduce((e,[t])=>e+t,0),i=.42+(r-1)*iu+.16,a=Array.from({length:r},(e,t)=>eu(.5+.15*Math.sin(t*.55),i-.16-t*iu)),o=n.length,s=r-3,c=2;return ru(t,a,i,n.map(([e,t],n)=>{let r=Math.max(c+1,Math.min(s-t-1,3+Math.floor((s-3)*n/o)));r+t+1>s&&(r=Math.max(3,s-t-1)),c=r;let i=Math.min(s,r+t+1),l=n%2==0?1:-1,u=tu(a[r],a[i],e,l*.34);return{fork:r,join:i,pts:u,label:au(e,i-r-1),main:`Main corridor`}}))}function cu(e){let t=Math.max(1,Math.round(.42*e/4.5));for(let n=t;n>=0;n--){let t=e-n,r=Math.ceil(t/5),i=Array.from({length:r},(e,t)=>t).filter(e=>e>=1&&(e+1)*5+4<=t-2);if(i.length<n)continue;let a=Array.from({length:n},(e,t)=>i[Math.round(t*(i.length-1)/Math.max(1,n-1))]);if(new Set(a).size<n)continue;let o=.34,s=.42+(r-1)*o+.16,c=e=>{let t=Math.floor(e/5),n=e%5;return t%2==0?n:4-n},l=Array.from({length:t},(e,t)=>eu(.12+c(t)*.19,s-.16-Math.floor(t/5)*o));return ru(`switchbacks`,l,s,a.map(e=>{let t=e*5,n=(e+1)*5+4,r=l[t],i=l[n];return{fork:t,join:n,pts:[eu(r.x,(r.y+i.y)/2)],label:`Ladder`,main:`Switchback`}}))}return su(e,`run`)}function lu(e){let t=Math.floor((e-5)/2),n=e-3-2*t,r=[.3,.7],i=[0,1],a=.3+(2+t+n)*iu+.14,o=e=>a-.14-e*iu,s=[eu(.5,o(0)),eu(.5,o(1)),eu(.5,o(2))],c=Array.from({length:2},()=>[]),l=e=>{for(let n=0;n<t;n++)c[e].push(s.length),s.push(eu(r[e],o(3+n)))};l(i[0]);let u=s.length;for(let e=0;e<n;e++)s.push(eu(.5,o(3+t+e)));let d=s.length-1;for(let e of i.slice(1))l(e);let f=s.map((e,t)=>t===d?[0]:t<2||t>=u&&t<d?[t+1]:[]);f[2]=i.map(e=>c[e][0]);let p={},m=e=>[`Left lane`,`Right lane`][e];i.forEach(e=>{p[`2>${c[e][0]}`]=m(e)});for(let e=0;e<2;e++)c[e].forEach((n,r)=>{f[n]=[r+1<t?c[e][r+1]:u]});let h=[];for(let e=1;e+2<t;e+=4)for(let t=0;t<2;t++){let n=c[t][e];p[`${n}>${c[t][e+1]}`]=`Stay in lane`;for(let r of[t-1,t+1])if(r>=0&&r<2){let t=c[r][e+1];f[n]=[...f[n],t],p[`${n}>${t}`]=`Cross to the ${m(r).toLowerCase()}`,h.push({fork:n,join:t,nodes:[],label:`Crossover`})}}let g=i.slice(1).map(e=>({fork:2,join:u,nodes:c[e],label:m(e)}));return{pos:s,links:f,ring:u+n,chords:[],shape:`lanes`,aspect:a,branches:[...g,...h],end:d,labels:p,landmark:{x:.5,y:Math.max(.05,s[d].y-.16)}}}function uu(e){let t=Math.max(5,Math.round(e*.25)),n=e-t-3,r=Math.max(.36,Math.min(.44,n*.017)),i=r*Math.max(1,n*.052),a=.12+2*i+2*r*1.1+.1,o={x:.5,y:a-.12-i},s={x:.5,y:o.y-i-r*1.1},c=Math.floor(n/2),l=(e,t,n=r,i=n)=>eu(e.x+n*Math.cos(t),e.y+i*Math.sin(t)),u=[];for(let e=0;e<=c;e++)u.push(l(o,Math.PI/2+e/c*Math.PI,r,i));for(let e=1;e<=t;e++)u.push(l(s,Math.PI/2-e/(t+1)*2*Math.PI,r*1.1));let d=n-1-c,f=[];for(let e=1;e<=d;e++)f.push(u.length),u.push(l(o,-Math.PI/2+e/(d+1)*Math.PI,r,i));let p=u.length,m=u.map((e,t)=>[(t+1)%p]),h=c+t;m[h]=[c],m[c]=[c+1,h+1<p?h+1:0];let g=u[3],_=f.reduce((e,t)=>Math.abs(u[t].y-g.y)<Math.abs(u[e].y-g.y)?t:e,f[f.length-1]),v=tu(g,u[_],3,0,!1).map((e,t)=>(u.push(eu(e.x,e.y-Math.sin((t+1)/4*Math.PI)*.05)),m.push([]),u.length-1));m[3]=[4,v[0]],v.forEach((e,t)=>{m[e]=[t+1<v.length?v[t+1]:_]});let y=Array.from({length:t},(e,t)=>c+1+t),b={[`${c}>${c+1}`]:`Far loop`,[`${c}>${m[c][1]}`]:`Back to the lobby`,"3>4":`Up to the hub`,[`3>${v[0]}`]:`Bridge`};return{pos:u,links:m,ring:p,chords:[],shape:`twin`,aspect:a,branches:[{fork:c,join:c,nodes:y,label:`Far loop`},{fork:3,join:_,nodes:v,label:`Bridge`}],end:null,hub:c,labels:b,landmark:s}}function du(e){let t=Math.max(4,Math.floor(e*.25)),n=e-2*t,r={x:.5,y:.95},i=Math.floor(n/2),a=[],o=(e,t=.4,n=r)=>eu(n.x+t*Math.cos(e),n.y+t*Math.sin(e));for(let e=0;e<n;e++)a.push(o(Math.PI/2+e/n*2*Math.PI));let s=i,c=a[s],l=[];for(let e of[-1,1]){let n={x:c.x+e*.2,y:c.y-.22},r=[];for(let i=0;i<t;i++)r.push(a.length),a.push(o(Math.PI/2+e*((i+1)/(t+1))*2*Math.PI,.17,n));l.push(r)}let u=a.map((e,t)=>t<n?[(t+1)%n]:[]),d={[`${s}>${(s+1)%n}`]:`Back to the lobby`};return{pos:a,links:u,ring:n,chords:[],shape:`spokes`,aspect:1.6,branches:l.map((e,t)=>{u[s]=[...u[s],e[0]],e.forEach((t,n)=>{u[t]=[n+1<e.length?e[n+1]:s]});let n=t===0?`West spoke`:`East spoke`;return d[`${s}>${e[0]}`]=n,{fork:s,join:s,nodes:e,label:n}}),end:null,hub:s,labels:d,landmark:{x:.5,y:r.y}}}var fu={ring:2,loop:12,run:16,braids:20,switchbacks:16,lanes:16,twin:14,spokes:16};function pu(e,t=0,n=`ring`){switch(n!==`ring`&&e<fu[n]&&(n=`ring`),n){case`loop`:return B(e,t);case`run`:case`braids`:return su(e,n);case`switchbacks`:return cu(e);case`lanes`:return lu(e);case`twin`:return uu(e);case`spokes`:return du(e);default:return Tl(e,t)}}function mu(e,t,n=2){let r=[],i=a=>{if(a.length>n)r.push(a);else for(let n of e.links[a.at(-1)]??[])t[n]&&!a.includes(n)&&i([...a,n])};return t.forEach((e,t)=>{e&&i([t])}),r}var hu={gates:[4,8,12],trapTiles:[2,5],interimPct:25};function gu(e){let t=pu(e.tiles.length,e.chords??0,e.shape??`ring`),n=Array(e.tiles.length).fill(1/0);n[0]=0;let r=[0];for(;r.length;){let e=r.shift();for(let i of t.links[e]??[])n[i]===1/0&&(n[i]=n[e]+1,r.push(i))}return n}function _u(e,t){let n=e.tiles.map(e=>({...e})),[r,i]=hu.trapTiles,a=n.findIndex((e,t)=>t>=r&&t<=i&&e.kind===`trap`);if(a<0){let e=n.findIndex((e,t)=>(t<r||t>i)&&e.kind===`trap`),t=[...Array(i-r+1).keys()].map(e=>e+r),o=t.find(e=>n[e].kind===`corridor`)??t.find(e=>n[e].kind!==`minion_room`)??r;e>=0?[n[e],n[o]]=[n[o],n[e]]:n[o]={kind:`trap`,level:1},a=o}n[a]={...n[a],kind:`trap`,trap:`spikes`,level:1};let o={};n.forEach((e,t)=>{e.kind===`minion_room`&&(o[String(t)]=[])});let s=gu({...e,tiles:n}),c=Object.keys(o).map(Number).sort((e,t)=>s[e]-s[t]||e-t)[0],l=t.find(e=>e.type===`goblin_grunt`);l&&c!==void 0&&(o[String(c)]=[l.uid]);let u=l&&c!==void 0?l.uid:null;return{...e,tiles:n,rooms:o,bosses:{...e.bosses,final:t.map(e=>e.uid).filter(e=>e!==u)},firstSession:!0}}ho.fullHours;var vu=new Set([`hp`,`atk`,`def`,`mag`,`res`]);function yu(e,t,n,r,i=1){let a=Object.fromEntries(we.map(e=>[e,0]));for(let e of n)e.type===`stat_pct`&&e.stat&&(a[e.stat]+=e.value);for(let n of t){let t=e.monsters.find(e=>e.uid===n);if(t&&(r[n]===void 0||r[n]>0)){for(let e of Ss(t))if(e.kind===`post_stat_pct`)for(let t of e.stat===`all`?[...vu]:[e.stat])a[t]+=e.value}}return t.flatMap((t,n)=>{let o=e.monsters.find(e=>e.uid===t);if(!o)return[];let s=al(e,o),c={...s};for(let e of we)c[e]=e===`crit`||e===`dodge`||e===`critdmg`?s[e]+a[e]:s[e]*(1+a[e]/100),vu.has(e)&&(c[e]*=i);c.crit=Math.min(100,c.crit),c.dodge=Math.min(60,c.dodge);let l=sn[o.type],u=Math.round(c.hp),d=r[t]===void 0?u:Math.min(u,r[t]);if(d<=0)return[];let f=Ss(o),p=wu(f),m={...l.targetsBack?{targetsBack:!0}:{},...l.special===`hoard`?{hoardPct:Cu(e.gold,Su(e))}:{},...p?{career:p}:{}};return[{id:t,side:`crew`,name:o.name??ia(o.type).name,kind:o.type,slot:n,role:l.role,attack:l.attack,special:l.special,taunt:l.taunt||f.some(e=>e.kind===`taunt`)||void 0,stats:c,hp:d,...o.look?{look:o.look}:{},...m}]}).map((e,t)=>({...e,slot:t}))}var bu={maxPct:50,capHours:2},xu=e=>{let t=e.dungeons.reduce((e,t)=>Math.max(e,t.n),1),n=(e.division&&e.division!==`hq`?e.divisions?.hq??[]:[]).reduce((e,t)=>Math.max(e,t.n),1),r=bo({directors:[],...e});return Math.max(tl(el(e),t),n,r>0?r+1:1)},Su=e=>Math.max(1,Math.round(bu.capHours*mo(xu(e)))),Cu=(e,t)=>Math.min(bu.maxPct,Math.max(0,Math.floor(bu.maxPct*e/Math.max(1,t))));function wu(e){if(!e.length)return;let t={},n=t=>function(e,t){return e.reduce((e,n)=>e+(n.kind===t&&`value`in n&&typeof n.value==`number`?n.value:0),0)}(e,t);n(`shield_start`)&&(t.shieldStartPct=n(`shield_start`)),n(`ignore_def`)&&(t.ignoreDefPct=n(`ignore_def`)),n(`skill_level`)&&(t.skillLevel=n(`skill_level`)),n(`heal_pct`)&&(t.healPct=n(`heal_pct`)),n(`lifesteal`)&&(t.lifesteal=n(`lifesteal`)),n(`weaken_on_hit`)&&(t.weakenOnHit=n(`weaken_on_hit`)),n(`splash`)&&(t.splashPct=n(`splash`)),e.some(e=>e.kind===`poison_stack`)&&(t.poisonStack=!0),e.some(e=>e.kind===`cleanse_once`)&&(t.cleanseOnce=!0);for(let n of e)if(n.kind===`enemy_stat_pct`)for(let e of n.stats)t.enemyPct={...t.enemyPct,[e]:(t.enemyPct?.[e]??0)+n.value};return Object.keys(t).length?t:void 0}new Set(ln.map((e,t)=>`m:${t+1}`)),`${{opensAt:6,tickets:{cap:3,perDay:1,start:1},takeover:{laps:3,hpMult:1,milestones:[10,25,50,75,100],crates:[`supply`,`supply`,`supply`,`rare`,`rare`],maxTurns:90},overtime:{floorStepPct:8,startPct:100,arrivePct:50,baseRaid:1,dungeonsBack:4,rooms:!1,soulsPerFloor:1,bonesPerFloor:6,crateEvery:8,crate:`supply`,payStepPct:0,maxFloors:200}}.opensAt}`,F.reviveHpPct,{start:1,max:3,memo:1,paperwork:2}.memo,{oncePerRaid:!0,guaranteeSkill:!0,statMult:3}.statMult,`${{perParty:3,reviews:[9,18,27],rewardsFrom:4,chests:[10,20,30],reviewNames:[`Regional Office`,`Divisional HQ`,`Flagship`],baseName:`Branch Office`,reviewCrates:[`supply`,`supply`,`supply`],chestTiers:[`supply`,`rare`,`rare`],chestSouls:[3,10,25],parSims:2,damageShare:.5,perkCap:2,payPct:10}.payPct}`;var Tu={permitsBase:5,permitsPerDungeon:1,permitsMax:16,goldPerPermitBase:40,goldPerPermitGrowth:1.45,goldRefundPct:50,fitPermits:1,fitCap:3,feePotPct:0,minimum:{minion_room:3,vault:1,campfire:2,shrine:2,card_shrine:1},maximum:{vault:4,break_room:2,records:2,furnace:2,build:3,memo:2},lobbySlots:2,incomePctPerSynergy:2,incomeMaxPct:16,trapsInRowMax:2},Eu={chainPct:50,theftMult:.5,warmHealPct:25,forgePct:30,restedPct:10,libraryCards:1,foundryOptions:1,recordsBuffDrain:5,furnaceScorchPct:4};[...lt,...ut,...dt],new Map(Object.entries({start:`S`,minion_room:`M`,vault:`V`,campfire:`F`,shrine:`H`,build:`B`,card_shrine:`C`,memo:`O`,corridor:`.`,sorting:`P`,dead_letter:`D`,walk_in:`W`,grill:`G`,break_room:`K`,records:`R`,furnace:`U`}).map(([e,t])=>[t,e])),`${Eu.chainPct}`,`${Math.round((1-Eu.theftMult)*100)}`,`${Eu.warmHealPct}`,`${Eu.forgePct}`,`${Eu.restedPct}`,`${Eu.libraryCards}`,`${Eu.foundryOptions}`,[...ft.map(e=>({id:`trap:${e}`,kind:`trap`,trap:e,permits:2}))],`${Tu.trapsInRowMax}`;var ed={basement:[`loop`,`switchbacks`,`lanes`],crypt:[`run`,`braids`,`twin`],vault:[`loop`,`twin`,`run`],sewer:[`switchbacks`,`lanes`,`twin`],foundry:[`loop`,`twin`,`lanes`],tower:[`run`,`switchbacks`,`braids`],parking:[`switchbacks`,`run`,`lanes`],callcentre:[`lanes`,`twin`,`braids`],servers:[`loop`,`lanes`,`twin`],hr:[`loop`,`twin`,`switchbacks`],marketing:[`run`,`loop`,`lanes`],legal:[`braids`,`switchbacks`,`twin`],executive:[`run`,`loop`,`braids`]},td={postal:`twin`,kitchen:`lanes`},nd={enabled:!0};function rd(e,t=`hq`){return nd.enabled?t===`hq`?e<=1?`ring`:ed[uo(e)][Math.min(2,Math.floor((e-1)/gt.length))]??`ring`:td[t]??`ring`:`ring`}function id(e,t){let n=lo(t),r=n-24,i=Ce(e,`v05-board:${t}`),a=[[`minion_room`,5+Math.ceil(r/4)],[`trap`,3+Math.floor(r/6)],[`vault`,2],[`campfire`,2],[`shrine`,2],[`build`,3],[`card_shrine`,3],[`memo`,2]].flatMap(([e,t])=>Array(t).fill(e));for(;a.length<n-1;)a.push(`corridor`);for(let e=a.length-1;e>0;e--){let t=Math.floor(i.nextFloat()*(e+1));[a[e],a[t]]=[a[t],a[e]]}for(let e=0;e<2;e++)if(a[e]===`campfire`||a[e]===`shrine`){let t=a.findIndex((e,t)=>t>3&&(e===`minion_room`||e===`trap`));t>0&&([a[e],a[t]]=[a[t],a[e]])}return[{kind:`start`,level:1},...a.map(e=>({kind:e,level:1,...e===`trap`?{trap:ft[Math.floor(i.nextFloat()*ft.length)]}:{}}))]}function ad(e,t,n,r){if(t.shape===`ring`||t.shape===`loop`)return e;let i=[...e],a=Ce(n,`v12-shape:${r}`),o=e=>e.map(e=>e.kind===`trap`),s=(e,t)=>!(e>=1&&e<=2&&(t===`campfire`||t===`shrine`));for(let e=0;e<64;e++){let e=mu(t,o(i));if(!e.length)break;let n=new Map;for(let t of e)for(let e of t)n.set(e,(n.get(e)??0)+1);let r=[...n.entries()].sort((e,t)=>t[1]-e[1]||e[0]-t[0])[0][0],c=i.map((e,t)=>t).filter(e=>e>0&&i[e].kind!==`trap`&&i[e].kind!==`start`&&s(r,i[e].kind));for(let e=c.length-1;e>0;e--){let t=Math.floor(a.nextFloat()*(e+1));[c[e],c[t]]=[c[t],c[e]]}let l=e=>{let t=[...i];return[t[r],t[e]]=[t[e],t[r]],t},u=c.find(n=>mu(t,o(l(n))).length<e.length)??c[0];if(u===void 0)break;let d=l(u);i.splice(0,i.length,...d)}return i}function od(e,t,n=0,r=rd(t)){let i=pu(lo(t),3,r),a=ad(id(e,t),i,e,String(t)),o={};return a.forEach((e,t)=>{e.kind===`minion_room`&&(o[String(t)]=[])}),{n:t,theme:uo(t),tiles:a,rooms:o,bosses:{mini:[],mid:[],final:[]},raidsWon:0,raidsLost:0,cleared:!1,manager:null,lastClaim:n,chords:3,shape:i.shape}}function sd(e,t=0,n={}){var r;let i=ln.map((t,n)=>({uid:`m:${n+1}`,type:t,level:1,xp:0,gear:{},rarity:`common`,...hl(t,`${e}:starter:${n}`)})),a=[`skeleton_clerk`,`goblin_grunt`,`slime_intern`],o=od(e,1,t);o.bosses.final=i.map(e=>e.uid);let s=n.firstSession?_u(o,i):o;return r={version:2,seed:e,gold:0,souls:0,rank:1,attributes:{might:0,grit:0,hustle:0,luck:0,sorcery:0},soulLevels:{atk:0,critdmg:0,hp:0,def:0,spd:0,dodge:0,crit:0,goldfind:0,mag:0,res:0},monsters:i,inventory:[],tavern:{candidates:a,refresh:0,offers:a.map((t,n)=>hl(t,`${e}:tavern:0:${n}`)),rarities:a.map((t,n)=>ls(t,1,`${e}:tavern:0:${n}`))},nextUid:i.length+1,counters:{raids:0,raidsWon:0,raidsLost:0,kills:0,promotions:0,laps:0},dungeons:[s],raid:null,lastOutcome:null,prefs:{autoEquip:!0},bones:0,gems:0,gemDust:0,chestPity:0,chestsOpened:0,seen:[],contractPity:0,mythicPity:0,shares:0,buyouts:0,directors:[],audit:null,auditsRun:0,album:{},albumClaimed:[],daily:null,talents:as(),stats:_o(),...yr.branches?{branchRules:1}:{},...hr()},pr=r?.econ===2?2:1,r}var cd={bossMult:2,heroBase:.35,heroGrowth:1.3,levelStride:5,energyPerAction:10,trapStatuses:[`poison`,`burn`,`bleed`]},ld=[`hp`,`atk`,`def`,`mag`,`res`],ud=null,dd=()=>ud??={...sd(`shift-combat`),monsters:[],inventory:[]},fd=e=>1+(Math.max(1,e)-1)*cd.levelStride,pd=e=>({uid:e.id,type:e.kind,level:fd(e.level),xp:0,gear:{},look:ul(e.kind,e.id)});function md(e,t){let n=pd({id:`probe`,kind:e,level:t});return Math.max(1,Math.round(al({...dd(),monsters:[n]},n).hp))}function hd(e){let t=e.filter(e=>!e.down&&e.hp>0),n=t.map(pd),r={...dd(),monsters:n},i=new Map(t.map(e=>[e.id,md(e.kind,e.level)])),a=Object.fromEntries(t.map(e=>[e.id,Math.max(1,Math.round(e.hp/Math.max(1,e.maxHp)*i.get(e.id)))]));return{units:yu(r,t.map(e=>e.id),[],a,1),prodMax:i}}function gd(e,t,n=`shift`){let r=Math.max(1,Math.min(4,e.length)),i=co.sizeMult[r]??1,a=Array.from({length:Math.max(0,t)},(e,t)=>cd.trapStatuses[t%cd.trapStatuses.length]);return e.map((e,t)=>{let r=e.kind in un?e.kind:`knight`,o=un[r],s=Math.max(1,e.level),c=cd.heroBase*cd.heroGrowth**(s-1)*(e.boss?cd.bossMult:1),l={...o.base};for(let e of ld)l[e]*=e===`atk`||e===`mag`?c*Math.sqrt(i):c*co.heroHpMult*i;l.spd*=Math.min(2,1+.04*(s-1));for(let e of Object.keys(l))l[e]=Math.round(l[e]*10)/10;return{id:`h:${t}`,side:`enemy`,name:r.charAt(0).toUpperCase()+r.slice(1),kind:r,slot:t,role:o.role,attack:o.attack,special:o.special,taunt:o.taunt,targetsBack:o.targetsBack,stats:l,hp:Math.round(l.hp),boss:!!e.boss,resist:wc(r),look:ac(r,`${n}:${t}`),...a.length?{statuses:[...a]}:{}}})}var _d=(e,t)=>e.reduce((e,n)=>fe[n]?.mod===t?e+fe[n].value:e,0);function vd(e,t){let n=e=>t.find(t=>fe[t]?.mod===e)??null,r=(e,t)=>e?{id:e,text:`${fe[e].name} ${t}`}:null;return e.kind===`heal`&&e.special===`lifesteal`?r(n(`lifesteal`),`+${e.amount??0}`):e.kind===`damage`&&e.special===`thorns`?r(n(`thorns`),`−${e.amount??0}`):e.kind===`damage`&&e.special===`double_strike_card`?r(n(`doubleStrike`),`×2`):null}var yd={fight(e,t,n,r,i){let{units:a,prodMax:o}=hd(e),s=gd(t,i,n);if(!a.length)return{won:!1,crew:e.map(e=>({id:e.id,hp:0,energy:e.energy})),log:[`Nobody could fight.`],stage:{units:[],events:[],winner:`enemy`}};let c=ir({crew:a,enemies:s,seed:n,mods:{lifesteal:_d(r,`lifesteal`),thorns:_d(r,`thorns`),doubleStrike:_d(r,`doubleStrike`),shieldStart:_d(r,`shieldStart`),executeBelow:0,reviveCharges:0,reviveHpPct:0}}),l=c.winner===`crew`,u=_d(r,`startEnergy`),d=new Map(e.map(e=>[e.id,e])),f=c.units.map(e=>e.side===`crew`?Math.min(100,(d.get(e.id)?.energy??0)+u):0),p=new Map(c.units.map((e,t)=>[e.id,t])),m=new Map,h=[],g=e=>h.push({...e,i:h.length,energy:[...f]}),_=c.units.flatMap((e,t)=>e.side===`crew`?[t]:[]);for(let e of c.events){if(e.kind===`action`&&e.actor){m.set(e.actor,(m.get(e.actor)??0)+1);let t=p.get(e.actor);t!==void 0&&(f[t]=Math.min(100,f[t]+cd.energyPerAction))}if(e.kind===`end`)break;let t=vd(e,r);if(g({...e,...t?{mutation:t}:{}}),e.kind===`start`){let t=_d(r,`shieldStart`),n=r.find(e=>fe[e]?.mod===`shieldStart`);if(n&&t>0){let r=_.reduce((e,n)=>e+Math.round(c.units[n].maxHp*t/100),0);g({kind:`shield`,text:`The crew braces: a shield worth ${t}% of max HP.`,special:`thickhide`,hp:e.hp,mutation:{id:n,text:`${fe[n].name} shield ${r}`}})}let i=r.find(e=>fe[e]?.mod===`startEnergy`);i&&u>0&&g({kind:`status`,text:`The crew starts charged: +${u} energy.`,special:`livewire`,hp:e.hp,mutation:{id:i,text:`${fe[i].name} +${u} energy`}})}}let v=_d(r,`regenPct`)/100,y=r.find(e=>fe[e]?.mod===`regenPct`),b=c.units.map(e=>c.finalHp[e.id]??0);if(y&&v>0)for(let e of _){let t=c.units[e];if(b[e]<=0)continue;let n=Math.min(t.maxHp-b[e],Math.round(t.maxHp*v*Math.max(1,m.get(t.id)??0)));n<=0||(b[e]=b[e]+n,g({kind:`heal`,actor:t.id,target:t.id,amount:n,special:`regrow`,text:`${t.name} regrows ${n} HP.`,hp:[...b],mutation:{id:y,text:`${fe[y].name} +${n}`}}))}let x=c.events.at(-1);return x?.kind===`end`&&g({...x,hp:[...b]}),{won:l,crew:e.map(e=>{let t=o.get(e.id),n=p.get(e.id);return t===void 0||n===void 0?{id:e.id,hp:e.hp,energy:e.energy}:{id:e.id,hp:Math.max(0,Math.round(b[n]/t*e.maxHp)),energy:f[n]}}),log:[l?`The crew won in ${c.actions} actions`:`The crew fell after ${c.actions} actions`,...c.kills?[`${c.kills} heroes down`]:[]],stage:{units:c.units,events:h,winner:c.winner}}}},bd=yd;function xd(e,t,n){switch(t.t){case`roll`:return O(e);case`choose`:return ne(e,t.branch);case`pick`:return se(e,t.option);case`resolve`:return oe(e,{maxHpOf:md});case`fight`:return ce(e,n)}}function Sd(e,t){switch(e.phase.t){case`landed`:return{t:`resolve`};case`battle`:return{t:`fight`};case`ready`:return t?{t:`roll`}:null;default:return null}}var Cd={hop:260,raid:1400,invasion:2600,autoRoll:700};function wd(e,t){let n=e.phase,r=n.t===`landed`?Math.max(1,n.path.length)*Cd.hop:n.t===`battle`?n.kind===`invasion`?Cd.invasion:Cd.raid:Cd.autoRoll;return Math.round(r/t)}var Td=e=>ve(e.getItem(pe)).state,Ed=(e,t)=>e.setItem(pe,function(e){return JSON.stringify(e)}(t)),ef=e=>e.removeItem(pe),tf=e=>be(e.getItem(me)),nf=(e,t)=>e.setItem(me,JSON.stringify(t));function rf(e,t){let n=tf(e),r=xe(n,t);return r!==n&&nf(e,r),r}function af(e,t,n=0){return ee({boardId:`hollows`,crew:e,seed:t,shiftId:`shift-${t}`,threat:n})}var of=bd,sf=()=>of,cf=950,lf=e=>Math.max(320,Math.round(cf/e));function uf(e){let t=[];for(let n of e){let e=n.kind===`action`||n.kind===`start`||n.kind===`end`||t.length===0,r=t[t.length-1];e||!r||r.events[0].kind===`end`?t.push({events:[n]}):r.events.push(n)}return t}var df={characters:{barbarian_a_01:[.176,.391,.82,.938],barbarian_a_02:[.16,.391,.84,.938],barbarian_a_03:[.156,.391,.844,.938],barbarian_a_04:[.176,.391,.824,.938],barbarian_a_05:[.156,.391,.844,.938],barbarian_a_06:[.148,.391,.852,.938],barbarian_a_07:[.195,.391,.805,.938],barbarian_a_08:[.176,.391,.824,.938],barbarian_a_09:[.164,.391,.836,.938],barbarian_a_10:[.164,.391,.836,.938],barbarian_a_11:[.156,.391,.844,.938],barbarian_a_12:[.176,.391,.824,.938],barbarian_b_01:[.191,.391,.809,.938],barbarian_b_02:[.164,.391,.836,.938],barbarian_b_03:[.172,.391,.828,.938],barbarian_b_04:[.172,.391,.828,.938],barbarian_b_05:[.152,.391,.848,.938],barbarian_b_06:[.176,.391,.824,.938],barbarian_b_07:[.164,.391,.832,.938],barbarian_b_08:[.191,.391,.812,.938],barbarian_b_09:[.168,.391,.832,.938],barbarian_b_10:[.188,.391,.812,.938],barbarian_b_11:[.176,.391,.82,.938],barbarian_b_12:[.176,.391,.82,.938],bard_a_01:[.242,.391,.758,.938],bard_a_02:[.262,.391,.738,.938],bard_a_03:[.242,.391,.762,.938],bard_a_04:[.23,.391,.77,.938],bard_a_05:[.234,.391,.766,.938],bard_a_06:[.219,.391,.781,.938],bard_a_07:[.219,.391,.785,.938],bard_a_08:[.227,.391,.773,.938],bard_a_09:[.219,.391,.785,.938],bard_a_10:[.227,.391,.773,.938],bard_a_11:[.223,.391,.777,.938],bard_a_12:[.227,.391,.773,.938],bard_b_01:[.258,.391,.746,.938],bard_b_02:[.285,.391,.711,.938],bard_b_03:[.285,.391,.715,.938],bard_b_04:[.285,.391,.715,.938],bard_b_05:[.277,.391,.727,.938],bard_b_06:[.258,.391,.742,.938],bard_b_07:[.266,.391,.734,.938],bard_b_08:[.254,.391,.746,.938],bard_b_09:[.262,.391,.738,.938],bard_b_10:[.262,.391,.738,.938],bard_b_11:[.254,.391,.746,.938],bard_b_12:[.258,.391,.742,.938],cleric_a_01:[.281,.391,.719,.938],cleric_a_02:[.234,.391,.766,.938],cleric_a_03:[.227,.391,.773,.938],cleric_a_04:[.227,.391,.773,.938],cleric_a_05:[.227,.391,.777,.938],cleric_a_06:[.215,.391,.785,.938],cleric_a_07:[.219,.391,.781,.938],cleric_a_08:[.211,.391,.789,.938],cleric_a_09:[.219,.391,.777,.938],cleric_a_10:[.223,.391,.773,.938],cleric_a_11:[.215,.391,.785,.938],cleric_a_12:[.215,.391,.785,.938],cleric_b_01:[.262,.391,.738,.938],cleric_b_02:[.254,.391,.746,.938],cleric_b_03:[.242,.391,.758,.938],cleric_b_04:[.246,.391,.754,.938],cleric_b_05:[.242,.391,.758,.938],cleric_b_06:[.25,.391,.75,.938],cleric_b_07:[.238,.391,.762,.938],cleric_b_08:[.25,.391,.75,.938],cleric_b_09:[.254,.391,.746,.938],cleric_b_10:[.242,.391,.758,.938],cleric_b_11:[.246,.391,.754,.938],cleric_b_12:[.242,.391,.762,.938],knight_a_01:[.188,.391,.812,.938],knight_a_02:[.148,.391,.848,.938],knight_a_03:[.156,.391,.844,.938],knight_a_04:[.16,.391,.84,.938],knight_a_05:[.172,.391,.828,.938],knight_a_06:[.137,.391,.863,.938],knight_a_07:[.152,.391,.848,.938],knight_a_08:[.145,.391,.855,.938],knight_a_09:[.148,.391,.852,.938],knight_a_10:[.152,.391,.844,.938],knight_a_11:[.148,.391,.852,.938],knight_a_12:[.156,.391,.844,.938],knight_b_01:[.203,.391,.797,.938],knight_b_02:[.184,.391,.816,.938],knight_b_03:[.195,.391,.805,.938],knight_b_04:[.188,.391,.812,.938],knight_b_05:[.145,.391,.855,.938],knight_b_06:[.199,.391,.801,.938],knight_b_07:[.191,.391,.809,.938],knight_b_08:[.191,.391,.809,.938],knight_b_09:[.195,.391,.805,.938],knight_b_10:[.207,.391,.789,.938],knight_b_11:[.195,.391,.805,.938],knight_b_12:[.191,.391,.809,.938],mage_a_01:[.195,.391,.805,.938],mage_a_02:[.191,.391,.809,.938],mage_a_03:[.191,.391,.805,.938],mage_a_04:[.191,.391,.805,.938],mage_a_05:[.191,.391,.809,.938],mage_a_06:[.203,.391,.793,.938],mage_a_07:[.207,.391,.793,.938],mage_a_08:[.199,.391,.801,.938],mage_a_09:[.199,.391,.801,.938],mage_a_10:[.195,.391,.805,.938],mage_a_11:[.199,.391,.801,.938],mage_a_12:[.195,.391,.805,.938],mage_b_01:[.203,.391,.797,.938],mage_b_02:[.203,.391,.797,.938],mage_b_03:[.199,.391,.797,.938],mage_b_04:[.191,.391,.809,.938],mage_b_05:[.23,.391,.77,.938],mage_b_06:[.207,.391,.797,.938],mage_b_07:[.219,.391,.781,.938],mage_b_08:[.184,.391,.816,.938],mage_b_09:[.203,.391,.797,.938],mage_b_10:[.211,.391,.789,.938],mage_b_11:[.223,.391,.777,.938],mage_b_12:[.219,.391,.781,.938],paladin_a_01:[.195,.391,.805,.938],paladin_a_02:[.242,.391,.758,.938],paladin_a_03:[.25,.391,.75,.938],paladin_a_04:[.246,.391,.754,.938],paladin_a_05:[.242,.391,.758,.938],paladin_a_06:[.242,.391,.758,.938],paladin_a_07:[.246,.391,.758,.938],paladin_a_08:[.246,.391,.754,.938],paladin_a_09:[.242,.391,.758,.938],paladin_a_10:[.238,.391,.766,.938],paladin_a_11:[.234,.391,.766,.938],paladin_a_12:[.234,.391,.766,.938],paladin_b_01:[.219,.391,.781,.938],paladin_b_02:[.227,.391,.773,.938],paladin_b_03:[.227,.391,.773,.938],paladin_b_04:[.223,.391,.773,.938],paladin_b_05:[.219,.391,.781,.938],paladin_b_06:[.223,.391,.777,.938],paladin_b_07:[.223,.391,.777,.938],paladin_b_08:[.223,.391,.777,.938],paladin_b_09:[.223,.391,.781,.938],paladin_b_10:[.223,.391,.777,.938],paladin_b_11:[.219,.391,.781,.938],paladin_b_12:[.219,.391,.781,.938],ranger_a_01:[.234,.391,.77,.938],ranger_a_02:[.211,.379,.789,.938],ranger_a_03:[.238,.391,.762,.938],ranger_a_04:[.227,.391,.773,.938],ranger_a_05:[.227,.391,.773,.938],ranger_a_06:[.223,.391,.773,.938],ranger_a_07:[.227,.391,.773,.938],ranger_a_08:[.211,.391,.793,.938],ranger_a_09:[.23,.391,.77,.938],ranger_a_10:[.215,.391,.785,.938],ranger_a_11:[.199,.391,.801,.938],ranger_a_12:[.191,.391,.809,.938],ranger_b_01:[.215,.391,.785,.938],ranger_b_02:[.207,.391,.789,.938],ranger_b_03:[.207,.391,.793,.938],ranger_b_04:[.203,.391,.797,.938],ranger_b_05:[.195,.391,.805,.938],ranger_b_06:[.207,.391,.797,.938],ranger_b_07:[.203,.391,.793,.938],ranger_b_08:[.207,.391,.793,.938],ranger_b_09:[.207,.391,.793,.938],ranger_b_10:[.199,.391,.801,.938],ranger_b_11:[.199,.391,.797,.938],ranger_b_12:[.203,.391,.793,.938],rogue_a_01:[.227,.391,.773,.938],rogue_a_02:[.172,.391,.828,.938],rogue_a_03:[.168,.391,.832,.938],rogue_a_04:[.168,.391,.832,.938],rogue_a_05:[.168,.391,.832,.938],rogue_a_06:[.188,.391,.812,.938],rogue_a_07:[.184,.391,.82,.938],rogue_a_08:[.188,.391,.812,.938],rogue_a_09:[.195,.391,.805,.938],rogue_a_10:[.184,.391,.816,.938],rogue_a_11:[.176,.391,.824,.938],rogue_a_12:[.172,.391,.828,.938],rogue_b_01:[.199,.391,.801,.938],rogue_b_02:[.188,.391,.812,.938],rogue_b_03:[.184,.391,.816,.938],rogue_b_04:[.184,.391,.816,.938],rogue_b_05:[.18,.391,.816,.938],rogue_b_06:[.184,.391,.816,.938],rogue_b_07:[.188,.391,.812,.938],rogue_b_08:[.176,.391,.82,.938],rogue_b_09:[.18,.391,.82,.938],rogue_b_10:[.176,.391,.824,.938],rogue_b_11:[.172,.391,.828,.938],rogue_b_12:[.18,.391,.82,.938],special_a_01:[.188,.391,.812,.938],special_a_02:[.164,.391,.836,.938],special_a_03:[.156,.391,.844,.938],special_a_04:[.227,.391,.773,.938],special_a_05:[.195,.391,.805,.938],special_a_06:[.254,.391,.746,.938],special_a_07:[.227,.391,.773,.938],special_a_08:[.168,.391,.832,.938],special_a_09:[.219,.391,.781,.938],special_a_10:[.203,.391,.797,.938],special_a_11:[.211,.391,.793,.938],special_a_12:[.168,.391,.828,.938],special_b_01:[.191,.391,.809,.938],special_b_02:[.188,.391,.812,.938],special_b_03:[.234,.391,.766,.938],special_b_04:[.176,.391,.824,.938],special_b_05:[.227,.391,.773,.938],special_b_06:[.191,.391,.809,.938],special_b_07:[.195,.391,.805,.938],special_b_08:[.195,.391,.801,.938],special_b_09:[.234,.391,.766,.938],special_b_10:[.156,.391,.844,.938],special_b_11:[.191,.391,.809,.938],special_b_12:[.18,.391,.82,.938]},monsters:JSON.parse(`{"archdemon_vp_01":[0.051,0.047,0.949,0.938],"archdemon_vp_02":[0.074,0.047,0.926,0.938],"archdemon_vp_03":[0.074,0.047,0.926,0.938],"archdemon_vp_04":[0.086,0.047,0.91,0.938],"archdemon_vp_05":[0.059,0.047,0.941,0.938],"archdemon_vp_06":[0.066,0.047,0.934,0.938],"banshee_receptionist_01":[0.242,0.324,0.758,0.871],"banshee_receptionist_02":[0.262,0.324,0.738,0.875],"banshee_receptionist_03":[0.281,0.324,0.719,0.871],"banshee_receptionist_04":[0.293,0.324,0.703,0.875],"banshee_receptionist_05":[0.27,0.324,0.727,0.875],"banshee_receptionist_06":[0.266,0.324,0.734,0.875],"beholder_auditor_01":[0.074,0.059,0.922,0.828],"beholder_auditor_02":[0.098,0.062,0.902,0.828],"beholder_auditor_03":[0.09,0.062,0.91,0.828],"beholder_auditor_04":[0.129,0.062,0.871,0.828],"beholder_auditor_05":[0.133,0.062,0.867,0.828],"beholder_auditor_06":[0.176,0.062,0.824,0.828],"brimstone_golem_doorman_01":[0.055,0.047,0.945,0.938],"brimstone_golem_doorman_02":[0.039,0.047,0.961,0.938],"brimstone_golem_doorman_03":[0.059,0.047,0.941,0.938],"brimstone_golem_doorman_04":[0.051,0.047,0.949,0.938],"brimstone_golem_doorman_05":[0.039,0.047,0.961,0.938],"brimstone_golem_doorman_06":[0.047,0.047,0.953,0.938],"chimera_liaison_01":[0.078,0.172,0.922,0.938],"chimera_liaison_02":[0.137,0.172,0.859,0.938],"chimera_liaison_03":[0.133,0.172,0.867,0.938],"chimera_liaison_04":[0.145,0.172,0.855,0.938],"chimera_liaison_05":[0.137,0.172,0.863,0.938],"chimera_liaison_06":[0.133,0.172,0.863,0.938],"cultist_compliance_officer_01":[0.23,0.391,0.766,0.938],"cultist_compliance_officer_02":[0.246,0.391,0.75,0.938],"cultist_compliance_officer_03":[0.27,0.391,0.73,0.938],"cultist_compliance_officer_04":[0.266,0.391,0.73,0.938],"cultist_compliance_officer_05":[0.266,0.391,0.734,0.938],"cultist_compliance_officer_06":[0.27,0.391,0.734,0.938],"djinn_concierge_01":[0.23,0.336,0.77,0.883],"djinn_concierge_02":[0.234,0.336,0.766,0.883],"djinn_concierge_03":[0.262,0.336,0.738,0.883],"djinn_concierge_04":[0.223,0.336,0.773,0.883],"djinn_concierge_05":[0.254,0.336,0.746,0.883],"djinn_concierge_06":[0.238,0.336,0.762,0.883],"dragon_cfo_01":[0.043,0.039,0.957,0.938],"dragon_cfo_02":[0.051,0.047,0.949,0.938],"dragon_cfo_03":[0.051,0.047,0.949,0.938],"dragon_cfo_04":[0.039,0.047,0.961,0.938],"dragon_cfo_05":[0.039,0.047,0.961,0.938],"dragon_cfo_06":[0.039,0.051,0.961,0.938],"fallen_angel_chaplain_01":[0.223,0.391,0.777,0.938],"fallen_angel_chaplain_02":[0.238,0.391,0.758,0.938],"fallen_angel_chaplain_03":[0.266,0.391,0.734,0.938],"fallen_angel_chaplain_04":[0.238,0.391,0.766,0.938],"fallen_angel_chaplain_05":[0.262,0.391,0.738,0.938],"fallen_angel_chaplain_06":[0.246,0.391,0.754,0.938],"gargoyle_night_guard_01":[0.297,0.551,0.699,0.938],"gargoyle_night_guard_02":[0.316,0.555,0.684,0.938],"gargoyle_night_guard_03":[0.316,0.555,0.684,0.938],"gargoyle_night_guard_04":[0.293,0.555,0.703,0.938],"gargoyle_night_guard_05":[0.305,0.555,0.695,0.938],"gargoyle_night_guard_06":[0.32,0.555,0.68,0.938],"goblin_grunt_a_01":[0.242,0.551,0.758,0.938],"goblin_grunt_a_02":[0.242,0.555,0.758,0.938],"goblin_grunt_a_03":[0.262,0.555,0.738,0.938],"goblin_grunt_a_04":[0.258,0.555,0.742,0.938],"goblin_grunt_a_05":[0.25,0.555,0.75,0.938],"goblin_grunt_a_06":[0.254,0.555,0.746,0.938],"goblin_grunt_a_07":[0.258,0.555,0.742,0.938],"goblin_grunt_a_08":[0.246,0.555,0.75,0.938],"goblin_grunt_a_09":[0.258,0.555,0.742,0.938],"goblin_grunt_a_10":[0.258,0.555,0.746,0.938],"goblin_grunt_a_11":[0.246,0.555,0.754,0.938],"goblin_grunt_a_12":[0.25,0.555,0.75,0.938],"goblin_grunt_b_01":[0.27,0.555,0.727,0.938],"goblin_grunt_b_02":[0.273,0.555,0.723,0.938],"goblin_grunt_b_03":[0.266,0.555,0.734,0.938],"goblin_grunt_b_04":[0.27,0.555,0.727,0.938],"goblin_grunt_b_05":[0.273,0.555,0.727,0.938],"goblin_grunt_b_06":[0.246,0.555,0.754,0.938],"goblin_grunt_b_07":[0.25,0.555,0.75,0.938],"goblin_grunt_b_08":[0.262,0.555,0.734,0.938],"goblin_grunt_b_09":[0.254,0.555,0.746,0.938],"goblin_grunt_b_10":[0.273,0.555,0.723,0.938],"goblin_grunt_b_11":[0.266,0.555,0.734,0.938],"goblin_grunt_b_12":[0.254,0.555,0.746,0.938],"goblin_shaman_a_01":[0.273,0.551,0.727,0.938],"goblin_shaman_a_02":[0.289,0.555,0.711,0.938],"goblin_shaman_a_03":[0.293,0.555,0.711,0.938],"goblin_shaman_a_04":[0.238,0.555,0.762,0.938],"goblin_shaman_a_05":[0.258,0.555,0.742,0.938],"goblin_shaman_a_06":[0.258,0.555,0.742,0.938],"goblin_shaman_a_07":[0.266,0.555,0.734,0.938],"goblin_shaman_a_08":[0.262,0.555,0.738,0.938],"goblin_shaman_a_09":[0.262,0.555,0.738,0.938],"goblin_shaman_a_10":[0.258,0.555,0.742,0.938],"goblin_shaman_a_11":[0.266,0.555,0.734,0.938],"goblin_shaman_a_12":[0.25,0.555,0.75,0.938],"goblin_shaman_b_01":[0.289,0.555,0.711,0.938],"goblin_shaman_b_02":[0.316,0.555,0.68,0.938],"goblin_shaman_b_03":[0.309,0.555,0.688,0.938],"goblin_shaman_b_04":[0.273,0.555,0.723,0.938],"goblin_shaman_b_05":[0.27,0.555,0.727,0.938],"goblin_shaman_b_06":[0.273,0.555,0.727,0.938],"goblin_shaman_b_07":[0.27,0.555,0.73,0.938],"goblin_shaman_b_08":[0.27,0.555,0.73,0.938],"goblin_shaman_b_09":[0.281,0.555,0.719,0.938],"goblin_shaman_b_10":[0.254,0.555,0.746,0.938],"goblin_shaman_b_11":[0.273,0.555,0.727,0.938],"goblin_shaman_b_12":[0.273,0.555,0.727,0.938],"gremlin_it_01":[0.359,0.691,0.641,0.938],"gremlin_it_02":[0.355,0.691,0.645,0.938],"gremlin_it_03":[0.371,0.691,0.629,0.938],"gremlin_it_04":[0.363,0.691,0.637,0.938],"gremlin_it_05":[0.371,0.691,0.629,0.938],"gremlin_it_06":[0.371,0.691,0.629,0.938],"hellhound_courier_01":[0.285,0.555,0.715,0.938],"hellhound_courier_02":[0.277,0.555,0.723,0.938],"hellhound_courier_03":[0.258,0.555,0.742,0.938],"hellhound_courier_04":[0.277,0.555,0.719,0.938],"hellhound_courier_05":[0.281,0.555,0.719,0.938],"hellhound_courier_06":[0.277,0.555,0.723,0.938],"hydra_board_member_01":[0.039,0.047,0.961,0.938],"hydra_board_member_02":[0.066,0.047,0.93,0.938],"hydra_board_member_03":[0.078,0.047,0.922,0.938],"hydra_board_member_04":[0.078,0.047,0.922,0.938],"hydra_board_member_05":[0.066,0.047,0.93,0.938],"hydra_board_member_06":[0.062,0.047,0.938,0.938],"imp_marketing_a_01":[0.293,0.555,0.707,0.938],"imp_marketing_a_02":[0.305,0.555,0.691,0.938],"imp_marketing_a_03":[0.309,0.555,0.691,0.938],"imp_marketing_a_04":[0.309,0.555,0.691,0.938],"imp_marketing_a_05":[0.309,0.555,0.688,0.938],"imp_marketing_a_06":[0.312,0.555,0.688,0.938],"imp_marketing_a_07":[0.312,0.555,0.688,0.938],"imp_marketing_a_08":[0.32,0.555,0.676,0.938],"imp_marketing_a_09":[0.328,0.555,0.668,0.938],"imp_marketing_a_10":[0.316,0.555,0.684,0.938],"imp_marketing_a_11":[0.324,0.555,0.676,0.938],"imp_marketing_a_12":[0.32,0.555,0.68,0.938],"imp_marketing_b_01":[0.32,0.555,0.676,0.938],"imp_marketing_b_02":[0.316,0.555,0.684,0.938],"imp_marketing_b_03":[0.316,0.555,0.68,0.938],"imp_marketing_b_04":[0.316,0.555,0.68,0.938],"imp_marketing_b_05":[0.32,0.555,0.68,0.938],"imp_marketing_b_06":[0.316,0.555,0.684,0.938],"imp_marketing_b_07":[0.32,0.555,0.68,0.938],"imp_marketing_b_08":[0.312,0.555,0.688,0.938],"imp_marketing_b_09":[0.305,0.555,0.695,0.938],"imp_marketing_b_10":[0.312,0.555,0.688,0.938],"imp_marketing_b_11":[0.312,0.555,0.684,0.938],"imp_marketing_b_12":[0.309,0.555,0.691,0.938],"kobold_trap_technician_01":[0.27,0.551,0.73,0.938],"kobold_trap_technician_02":[0.289,0.555,0.707,0.938],"kobold_trap_technician_03":[0.312,0.555,0.684,0.938],"kobold_trap_technician_04":[0.312,0.555,0.688,0.938],"kobold_trap_technician_05":[0.309,0.555,0.688,0.938],"kobold_trap_technician_06":[0.32,0.555,0.68,0.938],"kraken_logistics_chief_01":[0.039,0.047,0.961,0.938],"kraken_logistics_chief_02":[0.039,0.047,0.961,0.938],"kraken_logistics_chief_03":[0.039,0.047,0.961,0.938],"kraken_logistics_chief_04":[0.039,0.102,0.961,0.938],"kraken_logistics_chief_05":[0.039,0.047,0.957,0.938],"kraken_logistics_chief_06":[0.039,0.047,0.961,0.938],"lich_accountant_01":[0.301,0.391,0.699,0.938],"lich_accountant_02":[0.246,0.391,0.754,0.938],"lich_accountant_03":[0.285,0.391,0.715,0.938],"lich_accountant_04":[0.277,0.391,0.723,0.938],"lich_accountant_05":[0.25,0.391,0.75,0.938],"lich_accountant_06":[0.27,0.391,0.73,0.938],"mimic_accountant_a_01":[0.324,0.688,0.676,0.938],"mimic_accountant_a_02":[0.371,0.691,0.625,0.938],"mimic_accountant_a_03":[0.375,0.691,0.625,0.938],"mimic_accountant_a_04":[0.371,0.691,0.629,0.938],"mimic_accountant_a_05":[0.371,0.691,0.625,0.938],"mimic_accountant_a_06":[0.371,0.691,0.625,0.938],"mimic_accountant_a_07":[0.371,0.691,0.625,0.938],"mimic_accountant_a_08":[0.371,0.691,0.625,0.938],"mimic_accountant_a_09":[0.371,0.691,0.629,0.938],"mimic_accountant_a_10":[0.371,0.691,0.625,0.938],"mimic_accountant_a_11":[0.371,0.691,0.625,0.938],"mimic_accountant_a_12":[0.375,0.691,0.625,0.938],"mimic_accountant_b_01":[0.383,0.691,0.613,0.938],"mimic_accountant_b_02":[0.383,0.691,0.617,0.938],"mimic_accountant_b_03":[0.379,0.691,0.621,0.938],"mimic_accountant_b_04":[0.379,0.691,0.621,0.938],"mimic_accountant_b_05":[0.379,0.691,0.621,0.938],"mimic_accountant_b_06":[0.379,0.691,0.621,0.938],"mimic_accountant_b_07":[0.383,0.691,0.617,0.938],"mimic_accountant_b_08":[0.379,0.691,0.621,0.938],"mimic_accountant_b_09":[0.379,0.691,0.621,0.938],"mimic_accountant_b_10":[0.379,0.691,0.621,0.938],"mimic_accountant_b_11":[0.379,0.691,0.621,0.938],"mimic_accountant_b_12":[0.379,0.691,0.625,0.938],"minotaur_middle_manager_01":[0.152,0.172,0.848,0.938],"minotaur_middle_manager_02":[0.105,0.172,0.898,0.938],"minotaur_middle_manager_03":[0.039,0.172,0.961,0.938],"minotaur_middle_manager_04":[0.039,0.172,0.961,0.938],"minotaur_middle_manager_05":[0.039,0.172,0.957,0.938],"minotaur_middle_manager_06":[0.07,0.172,0.926,0.938],"mummy_records_clerk_01":[0.227,0.391,0.773,0.938],"mummy_records_clerk_02":[0.23,0.391,0.77,0.938],"mummy_records_clerk_03":[0.242,0.391,0.762,0.938],"mummy_records_clerk_04":[0.227,0.391,0.773,0.938],"mummy_records_clerk_05":[0.246,0.391,0.75,0.938],"mummy_records_clerk_06":[0.23,0.391,0.77,0.938],"ogre_bouncer_a_01":[0.051,0.168,0.949,0.938],"ogre_bouncer_a_02":[0.125,0.172,0.871,0.938],"ogre_bouncer_a_03":[0.156,0.172,0.844,0.938],"ogre_bouncer_a_04":[0.137,0.172,0.863,0.938],"ogre_bouncer_a_05":[0.125,0.172,0.871,0.938],"ogre_bouncer_a_06":[0.145,0.172,0.855,0.938],"ogre_bouncer_a_07":[0.137,0.172,0.863,0.938],"ogre_bouncer_a_08":[0.09,0.172,0.91,0.938],"ogre_bouncer_a_09":[0.094,0.172,0.906,0.938],"ogre_bouncer_a_10":[0.113,0.172,0.887,0.938],"ogre_bouncer_a_11":[0.102,0.172,0.898,0.938],"ogre_bouncer_a_12":[0.078,0.172,0.918,0.938],"ogre_bouncer_b_01":[0.102,0.172,0.898,0.938],"ogre_bouncer_b_02":[0.129,0.172,0.871,0.938],"ogre_bouncer_b_03":[0.094,0.172,0.902,0.938],"ogre_bouncer_b_04":[0.105,0.172,0.895,0.938],"ogre_bouncer_b_05":[0.109,0.172,0.887,0.938],"ogre_bouncer_b_06":[0.078,0.172,0.922,0.938],"ogre_bouncer_b_07":[0.094,0.172,0.906,0.938],"ogre_bouncer_b_08":[0.082,0.172,0.918,0.938],"ogre_bouncer_b_09":[0.094,0.172,0.906,0.938],"ogre_bouncer_b_10":[0.078,0.172,0.926,0.938],"ogre_bouncer_b_11":[0.09,0.172,0.91,0.938],"ogre_bouncer_b_12":[0.098,0.172,0.902,0.938],"orc_union_rep_01":[0.141,0.09,0.859,0.938],"orc_union_rep_02":[0.152,0.172,0.848,0.938],"orc_union_rep_03":[0.16,0.172,0.84,0.938],"orc_union_rep_04":[0.176,0.172,0.824,0.938],"orc_union_rep_05":[0.168,0.172,0.828,0.938],"orc_union_rep_06":[0.18,0.172,0.816,0.938],"plague_doctor_01":[0.199,0.391,0.801,0.938],"plague_doctor_02":[0.172,0.391,0.828,0.938],"plague_doctor_03":[0.254,0.391,0.742,0.938],"plague_doctor_04":[0.223,0.391,0.777,0.938],"plague_doctor_05":[0.238,0.391,0.758,0.938],"plague_doctor_06":[0.211,0.391,0.789,0.938],"skeleton_clerk_a_01":[0.25,0.391,0.754,0.938],"skeleton_clerk_a_02":[0.246,0.391,0.754,0.938],"skeleton_clerk_a_03":[0.246,0.391,0.758,0.938],"skeleton_clerk_a_04":[0.238,0.391,0.762,0.938],"skeleton_clerk_a_05":[0.238,0.391,0.762,0.938],"skeleton_clerk_a_06":[0.242,0.391,0.758,0.938],"skeleton_clerk_a_07":[0.238,0.391,0.762,0.938],"skeleton_clerk_a_08":[0.23,0.391,0.77,0.938],"skeleton_clerk_a_09":[0.23,0.391,0.766,0.938],"skeleton_clerk_a_10":[0.23,0.391,0.77,0.938],"skeleton_clerk_a_11":[0.23,0.391,0.77,0.938],"skeleton_clerk_a_12":[0.234,0.391,0.766,0.938],"skeleton_clerk_b_01":[0.285,0.391,0.711,0.938],"skeleton_clerk_b_02":[0.285,0.391,0.715,0.938],"skeleton_clerk_b_03":[0.273,0.391,0.727,0.938],"skeleton_clerk_b_04":[0.273,0.391,0.727,0.938],"skeleton_clerk_b_05":[0.25,0.391,0.746,0.938],"skeleton_clerk_b_06":[0.273,0.391,0.727,0.938],"skeleton_clerk_b_07":[0.277,0.391,0.723,0.938],"skeleton_clerk_b_08":[0.254,0.391,0.746,0.938],"skeleton_clerk_b_09":[0.262,0.391,0.738,0.938],"skeleton_clerk_b_10":[0.25,0.391,0.75,0.938],"skeleton_clerk_b_11":[0.246,0.391,0.754,0.938],"skeleton_clerk_b_12":[0.266,0.391,0.734,0.938],"slime_intern_a_01":[0.254,0.688,0.746,0.938],"slime_intern_a_02":[0.344,0.691,0.656,0.938],"slime_intern_a_03":[0.344,0.691,0.656,0.938],"slime_intern_a_04":[0.348,0.691,0.652,0.938],"slime_intern_a_05":[0.348,0.691,0.652,0.938],"slime_intern_a_06":[0.344,0.691,0.656,0.938],"slime_intern_a_07":[0.336,0.691,0.664,0.938],"slime_intern_a_08":[0.328,0.691,0.668,0.938],"slime_intern_a_09":[0.34,0.691,0.66,0.938],"slime_intern_a_10":[0.336,0.691,0.664,0.938],"slime_intern_a_11":[0.316,0.691,0.684,0.938],"slime_intern_a_12":[0.328,0.691,0.672,0.938],"slime_intern_b_01":[0.348,0.691,0.652,0.938],"slime_intern_b_02":[0.359,0.691,0.637,0.938],"slime_intern_b_03":[0.344,0.691,0.656,0.938],"slime_intern_b_04":[0.355,0.691,0.645,0.938],"slime_intern_b_05":[0.332,0.691,0.668,0.938],"slime_intern_b_06":[0.34,0.691,0.66,0.938],"slime_intern_b_07":[0.348,0.691,0.648,0.938],"slime_intern_b_08":[0.289,0.691,0.711,0.938],"slime_intern_b_09":[0.348,0.691,0.652,0.938],"slime_intern_b_10":[0.332,0.691,0.668,0.938],"slime_intern_b_11":[0.34,0.691,0.66,0.938],"slime_intern_b_12":[0.336,0.691,0.66,0.938],"spider_hr_a_01":[0.312,0.551,0.684,0.938],"spider_hr_a_02":[0.312,0.555,0.688,0.938],"spider_hr_a_03":[0.305,0.555,0.695,0.938],"spider_hr_a_04":[0.309,0.555,0.691,0.938],"spider_hr_a_05":[0.301,0.555,0.699,0.938],"spider_hr_a_06":[0.305,0.555,0.695,0.938],"spider_hr_a_07":[0.305,0.555,0.691,0.938],"spider_hr_a_08":[0.309,0.555,0.691,0.938],"spider_hr_a_09":[0.305,0.555,0.695,0.938],"spider_hr_a_10":[0.301,0.555,0.699,0.938],"spider_hr_a_11":[0.301,0.555,0.699,0.938],"spider_hr_a_12":[0.312,0.555,0.688,0.938],"spider_hr_b_01":[0.301,0.555,0.695,0.938],"spider_hr_b_02":[0.305,0.555,0.695,0.938],"spider_hr_b_03":[0.301,0.555,0.699,0.938],"spider_hr_b_04":[0.305,0.555,0.695,0.938],"spider_hr_b_05":[0.301,0.555,0.699,0.938],"spider_hr_b_06":[0.301,0.555,0.699,0.938],"spider_hr_b_07":[0.297,0.555,0.703,0.938],"spider_hr_b_08":[0.297,0.555,0.703,0.938],"spider_hr_b_09":[0.297,0.555,0.703,0.938],"spider_hr_b_10":[0.297,0.555,0.703,0.938],"spider_hr_b_11":[0.297,0.555,0.703,0.938],"spider_hr_b_12":[0.297,0.555,0.703,0.938],"succubus_sales_rep_01":[0.254,0.391,0.746,0.938],"succubus_sales_rep_02":[0.262,0.391,0.734,0.938],"succubus_sales_rep_03":[0.246,0.391,0.754,0.938],"succubus_sales_rep_04":[0.273,0.391,0.727,0.938],"succubus_sales_rep_05":[0.246,0.391,0.754,0.938],"succubus_sales_rep_06":[0.246,0.391,0.754,0.938],"werewolf_night_lead_01":[0.207,0.168,0.793,0.938],"werewolf_night_lead_02":[0.211,0.172,0.789,0.938],"werewolf_night_lead_03":[0.215,0.172,0.785,0.938],"werewolf_night_lead_04":[0.242,0.172,0.758,0.938],"werewolf_night_lead_05":[0.227,0.172,0.773,0.938],"werewolf_night_lead_06":[0.191,0.172,0.805,0.938],"wisp_consultant_01":[0.375,0.523,0.625,0.773],"wisp_consultant_02":[0.367,0.527,0.633,0.773],"wisp_consultant_03":[0.371,0.527,0.625,0.773],"wisp_consultant_04":[0.363,0.527,0.633,0.773],"wisp_consultant_05":[0.379,0.527,0.617,0.773],"wisp_consultant_06":[0.359,0.527,0.641,0.773],"wraith_auditor_01":[0.223,0.324,0.777,0.875],"wraith_auditor_02":[0.199,0.324,0.797,0.871],"wraith_auditor_03":[0.238,0.324,0.758,0.875],"wraith_auditor_04":[0.219,0.324,0.781,0.871],"wraith_auditor_05":[0.234,0.324,0.766,0.871],"wraith_auditor_06":[0.227,0.324,0.773,0.875]}`)},ff=new URL(`barbarian-DgC31ORW.webp`,import.meta.url).href,pf=new URL(`bard-BmyJpkoC.webp`,import.meta.url).href,mf=new URL(`cleric-Xw20iJQb.webp`,import.meta.url).href,hf=new URL(`knight-B9VM6c2k.webp`,import.meta.url).href,gf=new URL(`mage-CUirKCVv.webp`,import.meta.url).href,_f=new URL(`paladin-CszFje6m.webp`,import.meta.url).href,vf=new URL(`ranger-BNGRX_m7.webp`,import.meta.url).href,yf=new URL(`rogue-Cp4fxCY9.webp`,import.meta.url).href,bf=new URL(`goblin_grunt-Cy4UNy5Y.webp`,import.meta.url).href,xf=new URL(`goblin_shaman-CwEmNWzR.webp`,import.meta.url).href,Sf=new URL(`imp_marketing-2sM3jSoC.webp`,import.meta.url).href,Cf=new URL(`skeleton_clerk-fBZzMbr2.webp`,import.meta.url).href,wf=new URL(`slime_intern-DSmA6OBB.webp`,import.meta.url).href,Tf=new URL(`board-atlas-DIXW2Byw.webp`,import.meta.url).href,Ef=e((e=>{var t=Symbol.for(`react.transitional.element`);function n(e,n,r){var i=null;if(r!==void 0&&(i=``+r),n.key!==void 0&&(i=``+n.key),`key`in n)for(var a in r={},n)a!==`key`&&(r[a]=n[a]);else r=n;return n=r.ref,{$$typeof:t,type:e,key:i,ref:n===void 0?null:n,props:r}}e.Fragment=Symbol.for(`react.fragment`),e.jsx=n,e.jsxs=n})),V=e(((e,t)=>{t.exports=Ef()}))(),ep=Object.assign({});function tp({sheet:e,index:t,className:n=``,style:r={}}){let i=ep[`./assets/v03-${e}.webp`],a=(Math.trunc(t)%36+36)%36,o=i?a:a%16,s=i?6:4;return V.jsx(`span`,{"aria-hidden":`true`,className:`atlas-art ${n}`,style:{backgroundImage:`url("${i??Tf}")`,backgroundSize:`${s*100}% ${s*100}%`,backgroundPosition:`${o%s*100/(s-1)}% ${Math.floor(o/s)*100/(s-1)}%`,...r}})}var np={WARRIOR:[`poses-a`,0],MAGE:[`poses-a`,1],PALADIN:[`poses-a`,2],GOBLIN_GUARD:[`poses-a`,3],SPIDER:[`poses-a`,4],MIMIC:[`poses-a`,5],GOBLIN_KING:[`poses-b`,0],TRAP:[`poses-b`,1],SKELETON_CLERK:[`poses-b`,2],SLIME_ARCHIVIST:[`poses-b`,3],WARDEN:[`poses-b`,4],GARGOYLE:[`poses-b`,5],GHOST:[`poses-c`,0],ROGUE:[`poses-c`,1],CLERIC:[`poses-c`,2],RANGER:[`poses-c`,3]},rp=[`anticipate`,`attack`,`recover`,`hit`,`celebrate`,`defeat`];function ip(e,t){let n=np[e.toUpperCase()],r=rp.indexOf(t);return n&&r>=0&&function(e){return!!ep[`./assets/v03-${e}.webp`]}(n[0])?{sheet:n[0],index:n[1]*6+r}:void 0}var ap={ui:{ui:[],stat:[],rank:[],stamp:[],texture:[],chest:[],background:[]},biome:{stages:{},tiles:{},boards:[],divisions:[]},gear:{legacy:{},entries:{}},traps:{},portraits:[],theme:{},paperKit:{emblems:[]},ui:{ui:[`dungeons`,`crew`,`company`,`blacksmith`,`tavern`,`gold`,`souls`,`settings`,`help`,`roll`,`autopilot`,`speed`,`leave`,`lock`,`alert`,`handbook`],stat:[`might`,`grit`,`hustle`,`luck`,`sorcery`,`hp`,`attack`,`defence`,`magic`,`resistance`,`speed`,`crit`,`dodge`,`card`,`chest`,`promotion`,`bones`,`gems`,`bone_pile`,`gem_cluster`],rank:[`rank_1`,`rank_2`,`rank_3`,`rank_4`,`rank_5`,`rank_6`,`rank_7`,`rank_8`,`rank_9`,`rank_10`,`rank_11`,`rank_12`],stamp:[`approved`,`written_off`,`certified`,`filed`,`confidential`,`past_due`,`promoted`,`void`,`favoured`,`even`,`risky`,`hired`,`merged`,`claimed`,`collected`,`cleared`],texture:[`paper_aged`,`paper_ledger`,`panel_ink`,`brass_foil`,`card_crimson`,`paper_manila`,`vellum`,`ink_speckle`],chest:[{id:`supply_closed`,baseline:.8037},{id:`supply_open`,baseline:.8965},{id:`rare_closed`,baseline:.8223},{id:`rare_open`,baseline:.8975},{id:`legendary_closed`,baseline:.8926},{id:`legendary_open`,baseline:.8965}],background:[`forge`],redesign:[`class-knight`,`class-cleric`,`class-ranger`,`class-mage`,`class-barbarian`,`class-bard`,`class-paladin`,`class-rogue`,`ticket-board_approval`,`ticket-overtime`,`rank-regional_office`,`rank-divisional_hq`,`rank-flagship`,`chest-star_closed`,`chest-star_open`,`cert-dividend`,`bust-supervisor-basement`,`bust-supervisor-crypt`,`bust-supervisor-vault`,`bust-supervisor-sewer`,`bust-supervisor-foundry`,`bust-supervisor-tower`,`raider-hostile_takeover`]},biome:JSON.parse(`{"stages":{"basement":{"battle":{"floorTop":0.6494,"floorHeight":0.3506,"estimated":false},"boss_mini":{"floorTop":0.625,"floorHeight":0.375,"estimated":false},"boss_mid":{"floorTop":0.582,"floorHeight":0.418,"estimated":false},"boss_final":{"floorTop":0.6445,"floorHeight":0.3555,"estimated":false}},"callcentre":{"battle":{"floorTop":0.6123,"floorHeight":0.3877,"estimated":false},"boss_mini":{"floorTop":0.625,"floorHeight":0.375,"estimated":false},"boss_mid":{"floorTop":0.5625,"floorHeight":0.4375,"estimated":false},"boss_final":{"floorTop":0.6016,"floorHeight":0.3984,"estimated":false}},"crypt":{"battle":{"floorTop":0.6318,"floorHeight":0.3682,"estimated":false},"boss_mini":{"floorTop":0.625,"floorHeight":0.375,"estimated":false},"boss_mid":{"floorTop":0.6172,"floorHeight":0.3828,"estimated":false},"boss_final":{"floorTop":0.6016,"floorHeight":0.3984,"estimated":false}},"executive":{"battle":{"floorTop":0.5625,"floorHeight":0.4375,"estimated":false},"boss_mini":{"floorTop":0.6533,"floorHeight":0.3467,"estimated":false},"boss_mid":{"floorTop":0.5625,"floorHeight":0.4375,"estimated":false},"boss_final":{"floorTop":0.5625,"floorHeight":0.4375,"estimated":false}},"foundry":{"battle":{"floorTop":0.6221,"floorHeight":0.3779,"estimated":false},"boss_mini":{"floorTop":0.6152,"floorHeight":0.3848,"estimated":false},"boss_mid":{"floorTop":0.6133,"floorHeight":0.3867,"estimated":false},"boss_final":{"floorTop":0.6641,"floorHeight":0.3359,"estimated":false}},"hr":{"battle":{"floorTop":0.6152,"floorHeight":0.3848,"estimated":false},"boss_mini":{"floorTop":0.6201,"floorHeight":0.3799,"estimated":false},"boss_mid":{"floorTop":0.5625,"floorHeight":0.4375,"estimated":false},"boss_final":{"floorTop":0.6348,"floorHeight":0.3652,"estimated":false}},"kitchen":{"battle":{"floorTop":0.6094,"floorHeight":0.3906,"estimated":false},"boss_mini":{"floorTop":0.623,"floorHeight":0.377,"estimated":false},"boss_mid":{"floorTop":0.6348,"floorHeight":0.3652,"estimated":false},"boss_final":{"floorTop":0.5859,"floorHeight":0.4141,"estimated":false}},"legal":{"battle":{"floorTop":0.5684,"floorHeight":0.4316,"estimated":false},"boss_mini":{"floorTop":0.5625,"floorHeight":0.4375,"estimated":false},"boss_mid":{"floorTop":0.6006,"floorHeight":0.3994,"estimated":false},"boss_final":{"floorTop":0.5625,"floorHeight":0.4375,"estimated":false}},"marketing":{"battle":{"floorTop":0.625,"floorHeight":0.375,"estimated":false},"boss_mini":{"floorTop":0.625,"floorHeight":0.375,"estimated":false},"boss_mid":{"floorTop":0.5859,"floorHeight":0.4141,"estimated":false},"boss_final":{"floorTop":0.6016,"floorHeight":0.3984,"estimated":false}},"parking":{"battle":{"floorTop":0.6279,"floorHeight":0.3721,"estimated":false},"boss_mini":{"floorTop":0.6279,"floorHeight":0.3721,"estimated":false},"boss_mid":{"floorTop":0.626,"floorHeight":0.374,"estimated":false},"boss_final":{"floorTop":0.6279,"floorHeight":0.3721,"estimated":false}},"postal":{"battle":{"floorTop":0.6094,"floorHeight":0.3906,"estimated":false},"boss_mini":{"floorTop":0.6172,"floorHeight":0.3828,"estimated":false},"boss_mid":{"floorTop":0.5977,"floorHeight":0.4023,"estimated":false},"boss_final":{"floorTop":0.6348,"floorHeight":0.3652,"estimated":false}},"servers":{"battle":{"floorTop":0.6172,"floorHeight":0.3828,"estimated":false},"boss_mini":{"floorTop":0.625,"floorHeight":0.375,"estimated":false},"boss_mid":{"floorTop":0.625,"floorHeight":0.375,"estimated":false},"boss_final":{"floorTop":0.5625,"floorHeight":0.4375,"estimated":false}},"sewer":{"battle":{"floorTop":0.5996,"floorHeight":0.4004,"estimated":false},"boss_mini":{"floorTop":0.6094,"floorHeight":0.3906,"estimated":false},"boss_mid":{"floorTop":0.5928,"floorHeight":0.4072,"estimated":false},"boss_final":{"floorTop":0.6191,"floorHeight":0.3809,"estimated":false}},"tower":{"battle":{"floorTop":0.6133,"floorHeight":0.3867,"estimated":false},"boss_mini":{"floorTop":0.6455,"floorHeight":0.3545,"estimated":false},"boss_mid":{"floorTop":0.6133,"floorHeight":0.3867,"estimated":false},"boss_final":{"floorTop":0.623,"floorHeight":0.377,"estimated":false}},"vault":{"battle":{"floorTop":0.6436,"floorHeight":0.3564,"estimated":false},"boss_mini":{"floorTop":0.6172,"floorHeight":0.3828,"estimated":false},"boss_mid":{"floorTop":0.5977,"floorHeight":0.4023,"estimated":false},"boss_final":{"floorTop":0.6338,"floorHeight":0.3662,"estimated":false}}},"tiles":{"basement":["start","minion_room","trap","vault","campfire","shrine","build","card_shrine","memo","corridor","mini","mid","final","path","corner","prop"],"callcentre":["start","minion_room","trap","vault","campfire","shrine","build","card_shrine","memo","corridor","mini","mid","final","path","corner","prop"],"crypt":["start","minion_room","trap","vault","campfire","shrine","build","card_shrine","memo","corridor","mini","mid","final","path","corner","prop"],"executive":["start","minion_room","trap","vault","campfire","shrine","build","card_shrine","memo","corridor","mini","mid","final","path","corner","prop"],"foundry":["start","minion_room","trap","vault","campfire","shrine","build","card_shrine","memo","corridor","mini","mid","final","path","corner","prop"],"hr":["start","minion_room","trap","vault","campfire","shrine","build","card_shrine","memo","corridor","mini","mid","final","path","corner","prop"],"kitchen":["start","minion_room","trap","vault","campfire","shrine","build","card_shrine","memo","corridor","mini","mid","final","walk_in","grill","path"],"legal":["start","minion_room","trap","vault","campfire","shrine","build","card_shrine","memo","corridor","mini","mid","final","path","corner","prop"],"marketing":["start","minion_room","trap","vault","campfire","shrine","build","card_shrine","memo","corridor","mini","mid","final","path","corner","prop"],"parking":["start","minion_room","trap","vault","campfire","shrine","build","card_shrine","memo","corridor","mini","mid","final","path","corner","prop"],"postal":["start","minion_room","trap","vault","campfire","shrine","build","card_shrine","memo","corridor","mini","mid","final","sorting","dead_letter","path"],"servers":["start","minion_room","trap","vault","campfire","shrine","build","card_shrine","memo","corridor","mini","mid","final","path","corner","prop"],"sewer":["start","minion_room","trap","vault","campfire","shrine","build","card_shrine","memo","corridor","mini","mid","final","path","corner","prop"],"tower":["start","minion_room","trap","vault","campfire","shrine","build","card_shrine","memo","corridor","mini","mid","final","path","corner","prop"],"vault":["start","minion_room","trap","vault","campfire","shrine","build","card_shrine","memo","corridor","mini","mid","final","path","corner","prop"]},"boards":["postal","kitchen"],"divisions":["postal","kitchen"],"variants":{"basement":{"battle":[{"place":"The Boiler Annex","floorTop":0.6494,"floorHeight":0.3506,"estimated":false},{"place":"The Mop Closet Bullpen","floorTop":0.6367,"floorHeight":0.3633,"estimated":false},{"place":"The Fuse Room","floorTop":0.6582,"floorHeight":0.3418,"estimated":false},{"place":"The Copy Room","floorTop":0.6348,"floorHeight":0.3652,"estimated":false}],"boss_mini":[{"place":"the supervisor's kiosk","floorTop":0.625,"floorHeight":0.375,"estimated":false},{"place":"The Valve Desk","floorTop":0.6543,"floorHeight":0.3457,"estimated":false},{"place":"The Timecard Booth","floorTop":0.5801,"floorHeight":0.4199,"estimated":false},{"place":"The Break Room","floorTop":0.6689,"floorHeight":0.3311,"estimated":false}],"boss_mid":[{"place":"the pressure gate","floorTop":0.582,"floorHeight":0.418,"estimated":false},{"place":"The Pump Hall","floorTop":0.6074,"floorHeight":0.3926,"estimated":false},{"place":"The Facilities Office","floorTop":0.6357,"floorHeight":0.3643,"estimated":false},{"place":"The Steam Manifold","floorTop":0.584,"floorHeight":0.416,"estimated":false}],"boss_final":[{"place":"the boiler heart","floorTop":0.6445,"floorHeight":0.3555,"estimated":false},{"place":"The Boiler Throne","floorTop":0.627,"floorHeight":0.373,"estimated":false},{"place":"The Payroll Clock","floorTop":0.6377,"floorHeight":0.3623,"estimated":false},{"place":"The Founding Office","floorTop":0.6504,"floorHeight":0.3496,"estimated":false}]},"callcentre":{"battle":[{"place":"The Cubicle Farm","floorTop":0.6123,"floorHeight":0.3877,"estimated":false},{"place":"The Headset Wall","floorTop":0.5957,"floorHeight":0.4043,"estimated":false},{"place":"The Break-Out Booths","floorTop":0.5625,"floorHeight":0.4375,"estimated":false},{"place":"The Endless Aisle","floorTop":0.6426,"floorHeight":0.3574,"estimated":false}],"boss_mini":[{"place":"The Team Leader’s Desk","floorTop":0.625,"floorHeight":0.375,"estimated":false},{"place":"The Quality Monitoring Booth","floorTop":0.6006,"floorHeight":0.3994,"estimated":false},{"place":"The Script Library","floorTop":0.5625,"floorHeight":0.4375,"estimated":false},{"place":"The Survey Kiosk","floorTop":0.5859,"floorHeight":0.4141,"estimated":false}],"boss_mid":[{"place":"The Escalation Suite","floorTop":0.5625,"floorHeight":0.4375,"estimated":false},{"place":"The Training Room","floorTop":0.6016,"floorHeight":0.3984,"estimated":false},{"place":"The Hold Music Studio","floorTop":0.5625,"floorHeight":0.4375,"estimated":false},{"place":"The Wallboard Hall","floorTop":0.5859,"floorHeight":0.4141,"estimated":false}],"boss_final":[{"place":"The Switchboard","floorTop":0.6016,"floorHeight":0.3984,"estimated":false},{"place":"The Hold Queue","floorTop":0.5889,"floorHeight":0.4111,"estimated":false},{"place":"The Complaints Furnace","floorTop":0.6416,"floorHeight":0.3584,"estimated":false},{"place":"The Call Recording Archive","floorTop":0.5693,"floorHeight":0.4307,"estimated":false}]},"crypt":{"battle":[{"place":"Expired Contracts","floorTop":0.6318,"floorHeight":0.3682,"estimated":false},{"place":"Bone Inventory","floorTop":0.6289,"floorHeight":0.3711,"estimated":false},{"place":"Shift Handover","floorTop":0.6191,"floorHeight":0.3809,"estimated":false},{"place":"The Overflow Ossuary","floorTop":0.6523,"floorHeight":0.3477,"estimated":false}],"boss_mini":[{"place":"the clerk's altar","floorTop":0.625,"floorHeight":0.375,"estimated":false},{"place":"The Reading Room","floorTop":0.6465,"floorHeight":0.3535,"estimated":false},{"place":"Lost and Found of Souls","floorTop":0.6436,"floorHeight":0.3564,"estimated":false},{"place":"The Notary's Niche","floorTop":0.6592,"floorHeight":0.3408,"estimated":false}],"boss_mid":[{"place":"the doors of arrears","floorTop":0.6172,"floorHeight":0.3828,"estimated":false},{"place":"The Chapel of Minutes","floorTop":0.6729,"floorHeight":0.3271,"estimated":false},{"place":"The Mausoleum Boardroom","floorTop":0.6309,"floorHeight":0.3691,"estimated":false},{"place":"The Embalming Office","floorTop":0.6133,"floorHeight":0.3867,"estimated":false}],"boss_final":[{"place":"the heart reliquary","floorTop":0.6016,"floorHeight":0.3984,"estimated":false},{"place":"The Director's Archive","floorTop":0.6338,"floorHeight":0.3662,"estimated":false},{"place":"The Hall of Overdue Notices","floorTop":0.6387,"floorHeight":0.3613,"estimated":false},{"place":"The Countess's Archive","floorTop":0.6133,"floorHeight":0.3867,"estimated":false}]},"executive":{"battle":[{"place":"The Open-Plan Lounge","floorTop":0.5625,"floorHeight":0.4375,"estimated":false},{"place":"The Golf Simulator","floorTop":0.5625,"floorHeight":0.4375,"estimated":false},{"place":"The Wine Cellar","floorTop":0.5566,"floorHeight":0.4434,"estimated":false},{"place":"The Glass Corridor","floorTop":0.667,"floorHeight":0.333,"estimated":false}],"boss_mini":[{"place":"The Assistant's Desk","floorTop":0.6533,"floorHeight":0.3467,"estimated":false},{"place":"The Cocktail Bar","floorTop":0.6738,"floorHeight":0.3262,"estimated":false},{"place":"The Private Lift","floorTop":0.5713,"floorHeight":0.4287,"estimated":false},{"place":"The Trophy Cabinet","floorTop":0.6016,"floorHeight":0.3984,"estimated":false}],"boss_mid":[{"place":"The Boardroom","floorTop":0.5625,"floorHeight":0.4375,"estimated":false},{"place":"The Putting Green","floorTop":0.5625,"floorHeight":0.4375,"estimated":false},{"place":"The Helipad Lobby","floorTop":0.5625,"floorHeight":0.4375,"estimated":false},{"place":"The Portrait Gallery","floorTop":0.6113,"floorHeight":0.3887,"estimated":false}],"boss_final":[{"place":"The Corner Office","floorTop":0.5625,"floorHeight":0.4375,"estimated":false},{"place":"The Penthouse Terrace over the lava lake","floorTop":0.5723,"floorHeight":0.4277,"estimated":false},{"place":"The Chairman's Study","floorTop":0.6113,"floorHeight":0.3887,"estimated":false},{"place":"The Bonus Pool","floorTop":0.582,"floorHeight":0.418,"estimated":false}]},"foundry":{"battle":[{"place":"the forge floor","floorTop":0.6221,"floorHeight":0.3779,"estimated":false},{"place":"The Casting Line","floorTop":0.623,"floorHeight":0.377,"estimated":false},{"place":"The Slag Yard","floorTop":0.6318,"floorHeight":0.3682,"estimated":false},{"place":"The Tool Crib","floorTop":0.6172,"floorHeight":0.3828,"estimated":false}],"boss_mini":[{"place":"the anvil office","floorTop":0.6152,"floorHeight":0.3848,"estimated":false},{"place":"The Punch Clock","floorTop":0.6533,"floorHeight":0.3467,"estimated":false},{"place":"The Quality Control Bench","floorTop":0.6572,"floorHeight":0.3428,"estimated":false},{"place":"The Safety Office","floorTop":0.5664,"floorHeight":0.4336,"estimated":false}],"boss_mid":[{"place":"the gear gate","floorTop":0.6133,"floorHeight":0.3867,"estimated":false},{"place":"The Crane Bay","floorTop":0.5654,"floorHeight":0.4346,"estimated":false},{"place":"The Bellows Hall","floorTop":0.6143,"floorHeight":0.3857,"estimated":false},{"place":"The Shift Manager's Gantry","floorTop":0.5664,"floorHeight":0.4336,"estimated":false}],"boss_final":[{"place":"the heart furnace","floorTop":0.6641,"floorHeight":0.3359,"estimated":false},{"place":"The Forge Hearth","floorTop":0.6289,"floorHeight":0.3711,"estimated":false},{"place":"The Crucible Pour","floorTop":0.6211,"floorHeight":0.3789,"estimated":false},{"place":"The Overtime Engine","floorTop":0.5801,"floorHeight":0.4199,"estimated":false}]},"hr":{"battle":[{"place":"The Interview Room","floorTop":0.6152,"floorHeight":0.3848,"estimated":false},{"place":"The Training Video Lounge","floorTop":0.5967,"floorHeight":0.4033,"estimated":false},{"place":"The Complaints Filing","floorTop":0.5625,"floorHeight":0.4375,"estimated":false},{"place":"The Onboarding Corridor","floorTop":0.5625,"floorHeight":0.4375,"estimated":false}],"boss_mini":[{"place":"The Reception Desk","floorTop":0.6201,"floorHeight":0.3799,"estimated":false},{"place":"The Exit Interview Booth","floorTop":0.5889,"floorHeight":0.4111,"estimated":false},{"place":"The Benefits Counter","floorTop":0.5625,"floorHeight":0.4375,"estimated":false},{"place":"The Wellness Corner","floorTop":0.6494,"floorHeight":0.3506,"estimated":false}],"boss_mid":[{"place":"The Disciplinary Hearing","floorTop":0.5625,"floorHeight":0.4375,"estimated":false},{"place":"The Team-Building Hall","floorTop":0.5977,"floorHeight":0.4023,"estimated":false},{"place":"The Policy Library","floorTop":0.5664,"floorHeight":0.4336,"estimated":false},{"place":"The Trust Fall Platform","floorTop":0.5645,"floorHeight":0.4355,"estimated":false}],"boss_final":[{"place":"The Complaints Box","floorTop":0.6348,"floorHeight":0.3652,"estimated":false},{"place":"The Personnel Archive","floorTop":0.5625,"floorHeight":0.4375,"estimated":false},{"place":"The Mandatory Fun Ballroom","floorTop":0.5645,"floorHeight":0.4355,"estimated":false},{"place":"The Performance Review Throne","floorTop":0.5684,"floorHeight":0.4316,"estimated":false}]},"kitchen":{"battle":[{"place":"the line","floorTop":0.6094,"floorHeight":0.3906,"estimated":false},{"place":"The Walk-in Cooler","floorTop":0.6738,"floorHeight":0.3262,"estimated":false},{"place":"The Pot Wash","floorTop":0.6074,"floorHeight":0.3926,"estimated":false},{"place":"The Pastry Station","floorTop":0.5898,"floorHeight":0.4102,"estimated":false}],"boss_mini":[{"place":"the range","floorTop":0.623,"floorHeight":0.377,"estimated":false},{"place":"The Expo Window","floorTop":0.6074,"floorHeight":0.3926,"estimated":false},{"place":"The Spice Pantry","floorTop":0.623,"floorHeight":0.377,"estimated":false},{"place":"The Staff Meal Table","floorTop":0.5996,"floorHeight":0.4004,"estimated":false}],"boss_mid":[{"place":"the dining room door","floorTop":0.6348,"floorHeight":0.3652,"estimated":false},{"place":"The Banquet Hall","floorTop":0.6738,"floorHeight":0.3262,"estimated":false},{"place":"The Butchery","floorTop":0.6113,"floorHeight":0.3887,"estimated":false},{"place":"The Grill Pit","floorTop":0.6211,"floorHeight":0.3789,"estimated":false}],"boss_final":[{"place":"the heart oven","floorTop":0.5859,"floorHeight":0.4141,"estimated":false},{"place":"The Pass","floorTop":0.6738,"floorHeight":0.3262,"estimated":false},{"place":"The Hellfire Rotisserie","floorTop":0.6045,"floorHeight":0.3955,"estimated":false},{"place":"The Chef's Table","floorTop":0.584,"floorHeight":0.416,"estimated":false}]},"legal":{"battle":[{"place":"The Law Library","floorTop":0.5684,"floorHeight":0.4316,"estimated":false},{"place":"The Contract Stacks","floorTop":0.5918,"floorHeight":0.4082,"estimated":false},{"place":"The Deposition Room","floorTop":0.5693,"floorHeight":0.4307,"estimated":false},{"place":"The Corridor of Appeals","floorTop":0.583,"floorHeight":0.417,"estimated":false}],"boss_mini":[{"place":"The Clerk’s Counter","floorTop":0.5625,"floorHeight":0.4375,"estimated":false},{"place":"The Notary Desk","floorTop":0.5625,"floorHeight":0.4375,"estimated":false},{"place":"The Evidence Locker","floorTop":0.5625,"floorHeight":0.4375,"estimated":false},{"place":"The Witness Stand","floorTop":0.5645,"floorHeight":0.4355,"estimated":false}],"boss_mid":[{"place":"The Courtroom","floorTop":0.6006,"floorHeight":0.3994,"estimated":false},{"place":"The Jury Box","floorTop":0.5918,"floorHeight":0.4082,"estimated":false},{"place":"The Sealing Chamber","floorTop":0.5674,"floorHeight":0.4326,"estimated":false},{"place":"The Archive of Precedent","floorTop":0.6436,"floorHeight":0.3564,"estimated":false}],"boss_final":[{"place":"The Infernal Contract","floorTop":0.5625,"floorHeight":0.4375,"estimated":false},{"place":"The Supreme Bench","floorTop":0.584,"floorHeight":0.416,"estimated":false},{"place":"The Signing Chamber","floorTop":0.6523,"floorHeight":0.3477,"estimated":false},{"place":"The Vault of Fine Print","floorTop":0.5625,"floorHeight":0.4375,"estimated":false}]},"marketing":{"battle":[{"place":"The Mood Board Studio","floorTop":0.625,"floorHeight":0.375,"estimated":false},{"place":"The Mascot Costume Room","floorTop":0.625,"floorHeight":0.375,"estimated":false},{"place":"The Print Shop","floorTop":0.5938,"floorHeight":0.4062,"estimated":false},{"place":"The Billboard Alley","floorTop":0.625,"floorHeight":0.375,"estimated":false}],"boss_mini":[{"place":"The Social Media Desk","floorTop":0.625,"floorHeight":0.375,"estimated":false},{"place":"The Focus Group Mirror","floorTop":0.6016,"floorHeight":0.3984,"estimated":false},{"place":"The Swag Cupboard","floorTop":0.5859,"floorHeight":0.4141,"estimated":false},{"place":"The Jingle Booth","floorTop":0.625,"floorHeight":0.375,"estimated":false}],"boss_mid":[{"place":"The Pitch Room","floorTop":0.5859,"floorHeight":0.4141,"estimated":false},{"place":"The Photo Studio","floorTop":0.625,"floorHeight":0.375,"estimated":false},{"place":"The Neon Workshop","floorTop":0.625,"floorHeight":0.375,"estimated":false},{"place":"The Launch Stage","floorTop":0.5859,"floorHeight":0.4141,"estimated":false}],"boss_final":[{"place":"The Hype Engine","floorTop":0.6016,"floorHeight":0.3984,"estimated":false},{"place":"The Campaign War Room","floorTop":0.6016,"floorHeight":0.3984,"estimated":false},{"place":"The Red Carpet","floorTop":0.5625,"floorHeight":0.4375,"estimated":false},{"place":"The Brand Shrine","floorTop":0.625,"floorHeight":0.375,"estimated":false}]},"parking":{"battle":[{"place":"Bay 13B","floorTop":0.6279,"floorHeight":0.3721,"estimated":false},{"place":"The Trolley Graveyard","floorTop":0.5801,"floorHeight":0.4199,"estimated":false},{"place":"The Stairwell Landing","floorTop":0.5684,"floorHeight":0.4316,"estimated":false},{"place":"The Endless Ramp","floorTop":0.6279,"floorHeight":0.3721,"estimated":false}],"boss_mini":[{"place":"The Pay Machine","floorTop":0.6279,"floorHeight":0.3721,"estimated":false},{"place":"The Attendant’s Booth","floorTop":0.6309,"floorHeight":0.3691,"estimated":false},{"place":"The Lost Ticket Office","floorTop":0.5615,"floorHeight":0.4385,"estimated":false},{"place":"The Valet Stand","floorTop":0.6299,"floorHeight":0.3701,"estimated":false}],"boss_mid":[{"place":"The Barrier Gate","floorTop":0.626,"floorHeight":0.374,"estimated":false},{"place":"The Car Wash","floorTop":0.5615,"floorHeight":0.4385,"estimated":false},{"place":"The Clamp Pound","floorTop":0.5615,"floorHeight":0.4385,"estimated":false},{"place":"The Loading Bay","floorTop":0.5771,"floorHeight":0.4229,"estimated":false}],"boss_final":[{"place":"The Ticket Barrier","floorTop":0.6279,"floorHeight":0.3721,"estimated":false},{"place":"The Lowest Level","floorTop":0.5781,"floorHeight":0.4219,"estimated":false},{"place":"The Lift Shaft","floorTop":0.6279,"floorHeight":0.3721,"estimated":false},{"place":"The Reserved Space","floorTop":0.6279,"floorHeight":0.3721,"estimated":false}]},"postal":{"battle":[{"place":"the sorting hall","floorTop":0.6094,"floorHeight":0.3906,"estimated":false},{"place":"The Parcel Belt","floorTop":0.6562,"floorHeight":0.3438,"estimated":false},{"place":"The Dead Letter Office","floorTop":0.6475,"floorHeight":0.3525,"estimated":false},{"place":"The Franking Room","floorTop":0.5938,"floorHeight":0.4062,"estimated":false}],"boss_mini":[{"place":"the counter","floorTop":0.6172,"floorHeight":0.3828,"estimated":false},{"place":"The Weighing Station","floorTop":0.6562,"floorHeight":0.3438,"estimated":false},{"place":"The Pneumatic Exchange","floorTop":0.584,"floorHeight":0.416,"estimated":false},{"place":"The Returns Desk","floorTop":0.6738,"floorHeight":0.3262,"estimated":false}],"boss_mid":[{"place":"the registered mail gate","floorTop":0.5977,"floorHeight":0.4023,"estimated":false},{"place":"Pigeonhole Canyon","floorTop":0.6738,"floorHeight":0.3262,"estimated":false},{"place":"The Stamp Press","floorTop":0.583,"floorHeight":0.417,"estimated":false},{"place":"The Customs Hall","floorTop":0.6738,"floorHeight":0.3262,"estimated":false}],"boss_final":[{"place":"the heart of the sorter","floorTop":0.6348,"floorHeight":0.3652,"estimated":false},{"place":"The Sorting Engine","floorTop":0.6738,"floorHeight":0.3262,"estimated":false},{"place":"The Eternal Queue","floorTop":0.5967,"floorHeight":0.4033,"estimated":false},{"place":"The Undeliverable Vault","floorTop":0.6738,"floorHeight":0.3262,"estimated":false}]},"servers":{"battle":[{"place":"The Rack Aisle","floorTop":0.6172,"floorHeight":0.3828,"estimated":false},{"place":"The Cable Tray Crawl","floorTop":0.5625,"floorHeight":0.4375,"estimated":false},{"place":"The Cooling Loop","floorTop":0.5625,"floorHeight":0.4375,"estimated":false},{"place":"The Cold Aisle","floorTop":0.625,"floorHeight":0.375,"estimated":false}],"boss_mini":[{"place":"The Helpdesk","floorTop":0.625,"floorHeight":0.375,"estimated":false},{"place":"The Ticket Spike Wall","floorTop":0.625,"floorHeight":0.375,"estimated":false},{"place":"The Patch Bench","floorTop":0.625,"floorHeight":0.375,"estimated":false},{"place":"The Backup Tape Cage","floorTop":0.5938,"floorHeight":0.4062,"estimated":false}],"boss_mid":[{"place":"The Network Core","floorTop":0.625,"floorHeight":0.375,"estimated":false},{"place":"The Firewall","floorTop":0.625,"floorHeight":0.375,"estimated":false},{"place":"The Lava Chiller","floorTop":0.625,"floorHeight":0.375,"estimated":false},{"place":"The Server Cathedral","floorTop":0.5703,"floorHeight":0.4297,"estimated":false}],"boss_final":[{"place":"The Mainframe","floorTop":0.5625,"floorHeight":0.4375,"estimated":false},{"place":"The Data Lake","floorTop":0.6172,"floorHeight":0.3828,"estimated":false},{"place":"The Root Directory","floorTop":0.5781,"floorHeight":0.4219,"estimated":false},{"place":"The Blue Screen Chamber","floorTop":0.5859,"floorHeight":0.4141,"estimated":false}]},"sewer":{"battle":[{"place":"Valve Junction · Shift Dispatch","floorTop":0.5996,"floorHeight":0.4004,"estimated":false},{"place":"The Overflow Channel","floorTop":0.6201,"floorHeight":0.3799,"estimated":false},{"place":"The Grate Gallery","floorTop":0.6055,"floorHeight":0.3945,"estimated":false},{"place":"Lost Ducks Office","floorTop":0.5996,"floorHeight":0.4004,"estimated":false}],"boss_mini":[{"place":"the inspection booth","floorTop":0.6094,"floorHeight":0.3906,"estimated":false},{"place":"The Pump Kiosk","floorTop":0.6514,"floorHeight":0.3486,"estimated":false},{"place":"The Flood Desk","floorTop":0.5684,"floorHeight":0.4316,"estimated":false},{"place":"The Lock Keeper's Hut","floorTop":0.5918,"floorHeight":0.4082,"estimated":false}],"boss_mid":[{"place":"the outflow gate","floorTop":0.5928,"floorHeight":0.4072,"estimated":false},{"place":"The Cistern","floorTop":0.5752,"floorHeight":0.4248,"estimated":false},{"place":"The Settling Tanks","floorTop":0.5928,"floorHeight":0.4072,"estimated":false},{"place":"The Clog Shrine","floorTop":0.5684,"floorHeight":0.4316,"estimated":false}],"boss_final":[{"place":"the heart pumpworks","floorTop":0.6191,"floorHeight":0.3809,"estimated":false},{"place":"The Cistern Sluice","floorTop":0.6455,"floorHeight":0.3545,"estimated":false},{"place":"The Sludge Throne","floorTop":0.5957,"floorHeight":0.4043,"estimated":false},{"place":"The Treatment Plant","floorTop":0.6025,"floorHeight":0.3975,"estimated":false}]},"tower":{"battle":[{"place":"the crystal library","floorTop":0.6133,"floorHeight":0.3867,"estimated":false},{"place":"The Potion Lab","floorTop":0.6738,"floorHeight":0.3262,"estimated":false},{"place":"The Scroll Copy Room","floorTop":0.6719,"floorHeight":0.3281,"estimated":false},{"place":"The Spiral Stair Landing","floorTop":0.6035,"floorHeight":0.3965,"estimated":false}],"boss_mini":[{"place":"the observatory desk","floorTop":0.6455,"floorHeight":0.3545,"estimated":false},{"place":"The Grant Office","floorTop":0.6738,"floorHeight":0.3262,"estimated":false},{"place":"The Enchanted Mailroom","floorTop":0.6621,"floorHeight":0.3379,"estimated":false},{"place":"The Ethics Committee Nook","floorTop":0.6611,"floorHeight":0.3389,"estimated":false}],"boss_mid":[{"place":"the arcane door","floorTop":0.6133,"floorHeight":0.3867,"estimated":false},{"place":"The Summoning Circle","floorTop":0.5684,"floorHeight":0.4316,"estimated":false},{"place":"The Peer Review Lectern","floorTop":0.6562,"floorHeight":0.3438,"estimated":false},{"place":"The Hall of Mirrors","floorTop":0.584,"floorHeight":0.416,"estimated":false}],"boss_final":[{"place":"the heart orrery","floorTop":0.623,"floorHeight":0.377,"estimated":false},{"place":"The Orrery","floorTop":0.666,"floorHeight":0.334,"estimated":false},{"place":"The Rooftop Observatory","floorTop":0.5879,"floorHeight":0.4121,"estimated":false},{"place":"The Paradox Office","floorTop":0.6738,"floorHeight":0.3262,"estimated":false}]},"vault":{"battle":[{"place":"The Strongroom · Night Deposit","floorTop":0.6436,"floorHeight":0.3564,"estimated":false},{"place":"The Counting House","floorTop":0.6113,"floorHeight":0.3887,"estimated":false},{"place":"Deposit Box Corridor","floorTop":0.623,"floorHeight":0.377,"estimated":false},{"place":"The Coin Laundry","floorTop":0.5938,"floorHeight":0.4062,"estimated":false}],"boss_mini":[{"place":"the teller's cage","floorTop":0.6172,"floorHeight":0.3828,"estimated":false},{"place":"The Loan Office","floorTop":0.6094,"floorHeight":0.3906,"estimated":false},{"place":"The Appraisal Desk","floorTop":0.6689,"floorHeight":0.3311,"estimated":false},{"place":"The Petty Cash Window","floorTop":0.665,"floorHeight":0.335,"estimated":false}],"boss_mid":[{"place":"the double doors","floorTop":0.5977,"floorHeight":0.4023,"estimated":false},{"place":"The Trading Floor","floorTop":0.5762,"floorHeight":0.4238,"estimated":false},{"place":"The Mint Press","floorTop":0.6025,"floorHeight":0.3975,"estimated":false},{"place":"The Audit Chamber","floorTop":0.5684,"floorHeight":0.4316,"estimated":false}],"boss_final":[{"place":"The Infernal Audit","floorTop":0.6338,"floorHeight":0.3662,"estimated":false},{"place":"The Vault Door","floorTop":0.6709,"floorHeight":0.3291,"estimated":false},{"place":"The Gold Reserve","floorTop":0.6143,"floorHeight":0.3857,"estimated":false},{"place":"The Compound Interest Engine","floorTop":0.5762,"floorHeight":0.4238,"estimated":false}]}}}`),gear:JSON.parse(`{"legacy":{"discount_wooden_sword":"weapon_sword_wood_01","club_of_consensus":"weapon_mace_01","reply_all_wand":"weapon_wand_01","queue_cutter":"weapon_dagger_01","spork_of_destiny":"weapon_kitchen_01","fiscal_axe":"weapon_axe_01","performance_bow":"weapon_bow_01","desk_lamp_scepter":"weapon_scepter_02","mace_of_minutes":"weapon_mace_02","letter_opener":"weapon_stationery_02","fountain_pen_staff":"weapon_staff_02","hammer_of_approval":"weapon_hammer_02","paperclip_whip":"weapon_whip_02","bonus_blade":"weapon_sword_steel_02","staple_gun_crossbow":"weapon_crossbow_03","mop_of_malice":"weapon_staff_03","boxing_gloves_hr":"weapon_fist_03","wand_of_oh_no":"weapon_wand_03","sabre_of_the_board":"weapon_sword_steel_03","ultimate_pie_server":"weapon_kitchen_03","helm_of_mild_concern":"armor_helm_01","probationary_vest":"armor_vest_01","cardigan_of_compliance":"armor_cardigan_01","quartermaster_coat":"armor_coat_01","steel_toed_slippers":"armor_boots_01","apron_of_liability":"armor_apron_01","cape_of_side_quests":"armor_cloak_01","shield_of_denial":"armor_shield_02","suit_of_armor":"armor_suit_02","goggles_of_oversight":"armor_goggles_02","hard_hat_of_prophecy":"armor_hat_02","robe_of_technicalities":"armor_robe_02","comfy_combat_boots":"armor_boots_02","paper_plate_armor":"armor_plate_02","vest_of_reserves":"armor_vest_03","gauntlets_of_grit":"armor_gauntlets_03","raincoat_of_omen":"armor_coat_03","crown_of_middle_management":"armor_crown_03","cloak_of_executive_escape":"armor_cloak_03","armor_of_unlimited_pto":"armor_plate_03","lucky_copper":"trinket_coin_01","mug_of_morale":"trinket_mug_01","cracked_hourglass":"trinket_hourglass_01","lanyard_of_authority":"trinket_lanyard_01","rubber_stamp":"trinket_stamp_01","abacus_of_fate":"trinket_abacus_02","ring_of_plausibility":"trinket_ring_02","tiny_desk_fan":"trinket_fan_02","inkwell_of_ancients":"trinket_inkwell_02","executive_cufflinks":"trinket_cufflinks_02","pocket_mushroom":"trinket_plant_02","unbreakable_clipboard":"trinket_clipboard_02","souvenir_soul_wisp":"trinket_jar_03","emergency_whistle":"trinket_whistle_03","charm_of_side_eye":"trinket_amulet_03","pension_piggy":"trinket_piggy_bank_03"},"entries":{"weapon_sword_wood_01":{"slot":"weapon","family":"sword_wood","variant":1},"weapon_sword_steel_01":{"slot":"weapon","family":"sword_steel","variant":1},"weapon_axe_01":{"slot":"weapon","family":"axe","variant":1},"weapon_mace_01":{"slot":"weapon","family":"mace","variant":1},"weapon_hammer_01":{"slot":"weapon","family":"hammer","variant":1},"weapon_dagger_01":{"slot":"weapon","family":"dagger","variant":1},"weapon_spear_01":{"slot":"weapon","family":"spear","variant":1},"weapon_stationery_01":{"slot":"weapon","family":"stationery","variant":1},"weapon_bow_01":{"slot":"weapon","family":"bow","variant":1},"weapon_crossbow_01":{"slot":"weapon","family":"crossbow","variant":1},"weapon_staff_01":{"slot":"weapon","family":"staff","variant":1},"weapon_wand_01":{"slot":"weapon","family":"wand","variant":1},"weapon_scepter_01":{"slot":"weapon","family":"scepter","variant":1},"weapon_whip_01":{"slot":"weapon","family":"whip","variant":1},"weapon_fist_01":{"slot":"weapon","family":"fist","variant":1},"weapon_kitchen_01":{"slot":"weapon","family":"kitchen","variant":1},"weapon_sword_wood_02":{"slot":"weapon","family":"sword_wood","variant":2},"weapon_sword_steel_02":{"slot":"weapon","family":"sword_steel","variant":2},"weapon_axe_02":{"slot":"weapon","family":"axe","variant":2},"weapon_mace_02":{"slot":"weapon","family":"mace","variant":2},"weapon_hammer_02":{"slot":"weapon","family":"hammer","variant":2},"weapon_dagger_02":{"slot":"weapon","family":"dagger","variant":2},"weapon_spear_02":{"slot":"weapon","family":"spear","variant":2},"weapon_stationery_02":{"slot":"weapon","family":"stationery","variant":2},"weapon_bow_02":{"slot":"weapon","family":"bow","variant":2},"weapon_crossbow_02":{"slot":"weapon","family":"crossbow","variant":2},"weapon_staff_02":{"slot":"weapon","family":"staff","variant":2},"weapon_wand_02":{"slot":"weapon","family":"wand","variant":2},"weapon_scepter_02":{"slot":"weapon","family":"scepter","variant":2},"weapon_whip_02":{"slot":"weapon","family":"whip","variant":2},"weapon_fist_02":{"slot":"weapon","family":"fist","variant":2},"weapon_kitchen_02":{"slot":"weapon","family":"kitchen","variant":2},"weapon_sword_wood_03":{"slot":"weapon","family":"sword_wood","variant":3},"weapon_sword_steel_03":{"slot":"weapon","family":"sword_steel","variant":3},"weapon_axe_03":{"slot":"weapon","family":"axe","variant":3},"weapon_mace_03":{"slot":"weapon","family":"mace","variant":3},"weapon_hammer_03":{"slot":"weapon","family":"hammer","variant":3},"weapon_dagger_03":{"slot":"weapon","family":"dagger","variant":3},"weapon_spear_03":{"slot":"weapon","family":"spear","variant":3},"weapon_stationery_03":{"slot":"weapon","family":"stationery","variant":3},"weapon_bow_03":{"slot":"weapon","family":"bow","variant":3},"weapon_crossbow_03":{"slot":"weapon","family":"crossbow","variant":3},"weapon_staff_03":{"slot":"weapon","family":"staff","variant":3},"weapon_wand_03":{"slot":"weapon","family":"wand","variant":3},"weapon_scepter_03":{"slot":"weapon","family":"scepter","variant":3},"weapon_whip_03":{"slot":"weapon","family":"whip","variant":3},"weapon_fist_03":{"slot":"weapon","family":"fist","variant":3},"weapon_kitchen_03":{"slot":"weapon","family":"kitchen","variant":3},"armor_helm_01":{"slot":"armor","family":"helm","variant":1},"armor_hat_01":{"slot":"armor","family":"hat","variant":1},"armor_hood_01":{"slot":"armor","family":"hood","variant":1},"armor_vest_01":{"slot":"armor","family":"vest","variant":1},"armor_coat_01":{"slot":"armor","family":"coat","variant":1},"armor_robe_01":{"slot":"armor","family":"robe","variant":1},"armor_cardigan_01":{"slot":"armor","family":"cardigan","variant":1},"armor_plate_01":{"slot":"armor","family":"plate","variant":1},"armor_cloak_01":{"slot":"armor","family":"cloak","variant":1},"armor_boots_01":{"slot":"armor","family":"boots","variant":1},"armor_gauntlets_01":{"slot":"armor","family":"gauntlets","variant":1},"armor_shield_01":{"slot":"armor","family":"shield","variant":1},"armor_apron_01":{"slot":"armor","family":"apron","variant":1},"armor_crown_01":{"slot":"armor","family":"crown","variant":1},"armor_goggles_01":{"slot":"armor","family":"goggles","variant":1},"armor_suit_01":{"slot":"armor","family":"suit","variant":1},"armor_helm_02":{"slot":"armor","family":"helm","variant":2},"armor_hat_02":{"slot":"armor","family":"hat","variant":2},"armor_hood_02":{"slot":"armor","family":"hood","variant":2},"armor_vest_02":{"slot":"armor","family":"vest","variant":2},"armor_coat_02":{"slot":"armor","family":"coat","variant":2},"armor_robe_02":{"slot":"armor","family":"robe","variant":2},"armor_cardigan_02":{"slot":"armor","family":"cardigan","variant":2},"armor_plate_02":{"slot":"armor","family":"plate","variant":2},"armor_cloak_02":{"slot":"armor","family":"cloak","variant":2},"armor_boots_02":{"slot":"armor","family":"boots","variant":2},"armor_gauntlets_02":{"slot":"armor","family":"gauntlets","variant":2},"armor_shield_02":{"slot":"armor","family":"shield","variant":2},"armor_apron_02":{"slot":"armor","family":"apron","variant":2},"armor_crown_02":{"slot":"armor","family":"crown","variant":2},"armor_goggles_02":{"slot":"armor","family":"goggles","variant":2},"armor_suit_02":{"slot":"armor","family":"suit","variant":2},"armor_helm_03":{"slot":"armor","family":"helm","variant":3},"armor_hat_03":{"slot":"armor","family":"hat","variant":3},"armor_hood_03":{"slot":"armor","family":"hood","variant":3},"armor_vest_03":{"slot":"armor","family":"vest","variant":3},"armor_coat_03":{"slot":"armor","family":"coat","variant":3},"armor_robe_03":{"slot":"armor","family":"robe","variant":3},"armor_cardigan_03":{"slot":"armor","family":"cardigan","variant":3},"armor_plate_03":{"slot":"armor","family":"plate","variant":3},"armor_cloak_03":{"slot":"armor","family":"cloak","variant":3},"armor_boots_03":{"slot":"armor","family":"boots","variant":3},"armor_gauntlets_03":{"slot":"armor","family":"gauntlets","variant":3},"armor_shield_03":{"slot":"armor","family":"shield","variant":3},"armor_apron_03":{"slot":"armor","family":"apron","variant":3},"armor_crown_03":{"slot":"armor","family":"crown","variant":3},"armor_goggles_03":{"slot":"armor","family":"goggles","variant":3},"armor_suit_03":{"slot":"armor","family":"suit","variant":3},"trinket_coin_01":{"slot":"trinket","family":"coin","variant":1},"trinket_mug_01":{"slot":"trinket","family":"mug","variant":1},"trinket_hourglass_01":{"slot":"trinket","family":"hourglass","variant":1},"trinket_lanyard_01":{"slot":"trinket","family":"lanyard","variant":1},"trinket_ring_01":{"slot":"trinket","family":"ring","variant":1},"trinket_amulet_01":{"slot":"trinket","family":"amulet","variant":1},"trinket_stamp_01":{"slot":"trinket","family":"stamp","variant":1},"trinket_abacus_01":{"slot":"trinket","family":"abacus","variant":1},"trinket_clipboard_01":{"slot":"trinket","family":"clipboard","variant":1},"trinket_fan_01":{"slot":"trinket","family":"fan","variant":1},"trinket_inkwell_01":{"slot":"trinket","family":"inkwell","variant":1},"trinket_cufflinks_01":{"slot":"trinket","family":"cufflinks","variant":1},"trinket_plant_01":{"slot":"trinket","family":"plant","variant":1},"trinket_jar_01":{"slot":"trinket","family":"jar","variant":1},"trinket_whistle_01":{"slot":"trinket","family":"whistle","variant":1},"trinket_piggy_bank_01":{"slot":"trinket","family":"piggy_bank","variant":1},"trinket_coin_02":{"slot":"trinket","family":"coin","variant":2},"trinket_mug_02":{"slot":"trinket","family":"mug","variant":2},"trinket_hourglass_02":{"slot":"trinket","family":"hourglass","variant":2},"trinket_lanyard_02":{"slot":"trinket","family":"lanyard","variant":2},"trinket_ring_02":{"slot":"trinket","family":"ring","variant":2},"trinket_amulet_02":{"slot":"trinket","family":"amulet","variant":2},"trinket_stamp_02":{"slot":"trinket","family":"stamp","variant":2},"trinket_abacus_02":{"slot":"trinket","family":"abacus","variant":2},"trinket_clipboard_02":{"slot":"trinket","family":"clipboard","variant":2},"trinket_fan_02":{"slot":"trinket","family":"fan","variant":2},"trinket_inkwell_02":{"slot":"trinket","family":"inkwell","variant":2},"trinket_cufflinks_02":{"slot":"trinket","family":"cufflinks","variant":2},"trinket_plant_02":{"slot":"trinket","family":"plant","variant":2},"trinket_jar_02":{"slot":"trinket","family":"jar","variant":2},"trinket_whistle_02":{"slot":"trinket","family":"whistle","variant":2},"trinket_piggy_bank_02":{"slot":"trinket","family":"piggy_bank","variant":2},"trinket_coin_03":{"slot":"trinket","family":"coin","variant":3},"trinket_mug_03":{"slot":"trinket","family":"mug","variant":3},"trinket_hourglass_03":{"slot":"trinket","family":"hourglass","variant":3},"trinket_lanyard_03":{"slot":"trinket","family":"lanyard","variant":3},"trinket_ring_03":{"slot":"trinket","family":"ring","variant":3},"trinket_amulet_03":{"slot":"trinket","family":"amulet","variant":3},"trinket_stamp_03":{"slot":"trinket","family":"stamp","variant":3},"trinket_abacus_03":{"slot":"trinket","family":"abacus","variant":3},"trinket_clipboard_03":{"slot":"trinket","family":"clipboard","variant":3},"trinket_fan_03":{"slot":"trinket","family":"fan","variant":3},"trinket_inkwell_03":{"slot":"trinket","family":"inkwell","variant":3},"trinket_cufflinks_03":{"slot":"trinket","family":"cufflinks","variant":3},"trinket_plant_03":{"slot":"trinket","family":"plant","variant":3},"trinket_jar_03":{"slot":"trinket","family":"jar","variant":3},"trinket_whistle_03":{"slot":"trinket","family":"whistle","variant":3},"trinket_piggy_bank_03":{"slot":"trinket","family":"piggy_bank","variant":3}}}`),traps:{fire_jet:{levels:[{look:`lv1`,minLevel:1},{look:`lv10`,minLevel:10},{look:`lv25`,minLevel:25}],triggered:!0},ice_floor:{levels:[{look:`lv1`,minLevel:1},{look:`lv10`,minLevel:10},{look:`lv25`,minLevel:25}],triggered:!0},lightning_rod:{levels:[{look:`lv1`,minLevel:1},{look:`lv10`,minLevel:10},{look:`lv25`,minLevel:25}],triggered:!0},net:{levels:[{look:`lv1`,minLevel:1},{look:`lv10`,minLevel:10},{look:`lv25`,minLevel:25}],triggered:!0},poison_gas:{levels:[{look:`lv1`,minLevel:1},{look:`lv10`,minLevel:10},{look:`lv25`,minLevel:25}],triggered:!0},spikes:{levels:[{look:`lv1`,minLevel:1},{look:`lv10`,minLevel:10},{look:`lv25`,minLevel:25}],triggered:!0}},portraits:[`champion_archmage`,`champion_bard`,`champion_paladin`],theme:{paper_lined:{kind:`surface`,tile:`xy`,alpha:!1,width:512,height:512},paper_graph:{kind:`surface`,tile:`xy`,alpha:!1,width:512,height:512},paper_kraft:{kind:`surface`,tile:`xy`,alpha:!1,width:512,height:512},blueprint:{kind:`surface`,tile:`xy`,alpha:!1,width:512,height:512},basalt_desk:{kind:`surface`,tile:`xy`,alpha:!1,width:1024,height:1024},singe_corner:{kind:`edge`,tile:`none`,alpha:!0,width:512,height:512},singe_edge:{kind:`edge`,tile:`x`,alpha:!0,width:1024,height:128},letterhead:{kind:`stationery`,tile:`none`,alpha:!0,width:1024,height:256},crest:{kind:`stationery`,tile:`none`,alpha:!0,width:512,height:512},form_header:{kind:`stationery`,tile:`none`,alpha:!0,width:1024,height:192},seal_horn_ember:{kind:`seal`,tile:`none`,alpha:!0,width:256,height:256},seal_horn_plum:{kind:`seal`,tile:`none`,alpha:!0,width:256,height:256},seal_horn_teal:{kind:`seal`,tile:`none`,alpha:!0,width:256,height:256},seal_horn_mustard:{kind:`seal`,tile:`none`,alpha:!0,width:256,height:256},seal_broken_ember:{kind:`seal`,tile:`none`,alpha:!0,width:256,height:256},seal_crest_ember:{kind:`seal`,tile:`none`,alpha:!0,width:256,height:256},seal_blank_ember:{kind:`seal`,tile:`none`,alpha:!0,width:256,height:256},seal_blank_plum:{kind:`seal`,tile:`none`,alpha:!0,width:256,height:256},tape_ember:{kind:`tape`,tile:`x`,alpha:!0,width:1024,height:96},tape_teal:{kind:`tape`,tile:`x`,alpha:!0,width:1024,height:96},tape_mustard:{kind:`tape`,tile:`x`,alpha:!0,width:1024,height:96},tape_plum:{kind:`tape`,tile:`x`,alpha:!0,width:1024,height:96},tape_masking:{kind:`tape`,tile:`x`,alpha:!0,width:1024,height:96},embers:{kind:`fx`,tile:`none`,alpha:!0,width:1024,height:256,frames:4,fps:8,loop:!0}},paperKit:{emblems:[`winded`,`red_tape`,`permit`,`remodel`,`synergy`,`goal_now`,`goal_today`,`goal_long`,`haul`,`interim_supervisor`,`relocate`,`get_stronger`,`shred`]},boardKit:{basement:`basement_floor.basement_landmark.basement_bossroom_mini.basement_bossroom_mid.basement_bossroom_final.basement_slab_plain.basement_slab_worn.basement_slab_bridge.basement_slab_junction.basement_prop_00.basement_prop_01.basement_prop_02.basement_prop_03.basement_prop_04.basement_prop_05.basement_prop_06.basement_prop_07.basement_prop_08.basement_prop_09.basement_prop_10.basement_prop_11.basement_decal_rug.basement_decal_spill.basement_decal_scorch.basement_decal_arrow.basement_decal_grate.basement_decal_chalk.basement_decal_crack.basement_decal_papers`.split(`.`),callcentre:`callcentre_floor.callcentre_landmark.callcentre_bossroom_mini.callcentre_bossroom_mid.callcentre_bossroom_final.callcentre_slab_plain.callcentre_slab_worn.callcentre_slab_bridge.callcentre_slab_junction.callcentre_prop_00.callcentre_prop_01.callcentre_prop_02.callcentre_prop_03.callcentre_prop_04.callcentre_prop_05.callcentre_prop_06.callcentre_prop_07.callcentre_prop_08.callcentre_prop_09.callcentre_prop_10.callcentre_prop_11.callcentre_decal_rug.callcentre_decal_spill.callcentre_decal_scorch.callcentre_decal_arrow.callcentre_decal_grate.callcentre_decal_chalk.callcentre_decal_crack.callcentre_decal_papers`.split(`.`),crypt:`crypt_floor.crypt_landmark.crypt_bossroom_mini.crypt_bossroom_mid.crypt_bossroom_final.crypt_slab_plain.crypt_slab_worn.crypt_slab_bridge.crypt_slab_junction.crypt_prop_00.crypt_prop_01.crypt_prop_02.crypt_prop_03.crypt_prop_04.crypt_prop_05.crypt_prop_06.crypt_prop_07.crypt_prop_08.crypt_prop_09.crypt_prop_10.crypt_prop_11.crypt_decal_rug.crypt_decal_spill.crypt_decal_scorch.crypt_decal_arrow.crypt_decal_grate.crypt_decal_chalk.crypt_decal_crack.crypt_decal_papers`.split(`.`),executive:`executive_floor.executive_landmark.executive_bossroom_mini.executive_bossroom_mid.executive_bossroom_final.executive_slab_plain.executive_slab_worn.executive_slab_bridge.executive_slab_junction.executive_prop_00.executive_prop_01.executive_prop_02.executive_prop_03.executive_prop_04.executive_prop_05.executive_prop_06.executive_prop_07.executive_prop_08.executive_prop_09.executive_prop_10.executive_prop_11.executive_decal_rug.executive_decal_spill.executive_decal_scorch.executive_decal_arrow.executive_decal_grate.executive_decal_chalk.executive_decal_crack.executive_decal_papers`.split(`.`),foundry:`foundry_floor.foundry_landmark.foundry_bossroom_mini.foundry_bossroom_mid.foundry_bossroom_final.foundry_slab_plain.foundry_slab_worn.foundry_slab_bridge.foundry_slab_junction.foundry_prop_00.foundry_prop_01.foundry_prop_02.foundry_prop_03.foundry_prop_04.foundry_prop_05.foundry_prop_06.foundry_prop_07.foundry_prop_08.foundry_prop_09.foundry_prop_10.foundry_prop_11.foundry_decal_rug.foundry_decal_spill.foundry_decal_scorch.foundry_decal_arrow.foundry_decal_grate.foundry_decal_chalk.foundry_decal_crack.foundry_decal_papers`.split(`.`),hr:`hr_floor.hr_landmark.hr_bossroom_mini.hr_bossroom_mid.hr_bossroom_final.hr_slab_plain.hr_slab_worn.hr_slab_bridge.hr_slab_junction.hr_prop_00.hr_prop_01.hr_prop_02.hr_prop_03.hr_prop_04.hr_prop_05.hr_prop_06.hr_prop_07.hr_prop_08.hr_prop_09.hr_prop_10.hr_prop_11.hr_decal_rug.hr_decal_spill.hr_decal_scorch.hr_decal_arrow.hr_decal_grate.hr_decal_chalk.hr_decal_crack.hr_decal_papers`.split(`.`),kit:[`stand_base`,`step_coin`,`fog_sheet`,`fog_peel`,`kit_lift_car`,`kit_signpost`,`kit_pennant`,`kit_stanchions`,`kit_cone`,`kit_switch`,`kit_lantern`,`kit_chute`],kitchen:`kitchen_floor.kitchen_landmark.kitchen_bossroom_mini.kitchen_bossroom_mid.kitchen_bossroom_final.kitchen_slab_plain.kitchen_slab_worn.kitchen_slab_bridge.kitchen_slab_junction.kitchen_prop_00.kitchen_prop_01.kitchen_prop_02.kitchen_prop_03.kitchen_prop_04.kitchen_prop_05.kitchen_prop_06.kitchen_prop_07.kitchen_prop_08.kitchen_prop_09.kitchen_prop_10.kitchen_prop_11.kitchen_decal_rug.kitchen_decal_spill.kitchen_decal_scorch.kitchen_decal_arrow.kitchen_decal_grate.kitchen_decal_chalk.kitchen_decal_crack.kitchen_decal_papers.kitchen_stop_build.kitchen_stop_campfire.kitchen_stop_card_shrine.kitchen_stop_corridor.kitchen_stop_final.kitchen_stop_memo.kitchen_stop_mid.kitchen_stop_mini.kitchen_stop_minion_room.kitchen_stop_path.kitchen_stop_shrine.kitchen_stop_start.kitchen_stop_trap.kitchen_stop_vault.kitchen_stop_grill.kitchen_stop_walk_in`.split(`.`),legal:`legal_floor.legal_landmark.legal_bossroom_mini.legal_bossroom_mid.legal_bossroom_final.legal_slab_plain.legal_slab_worn.legal_slab_bridge.legal_slab_junction.legal_prop_00.legal_prop_01.legal_prop_02.legal_prop_03.legal_prop_04.legal_prop_05.legal_prop_06.legal_prop_07.legal_prop_08.legal_prop_09.legal_prop_10.legal_prop_11.legal_decal_rug.legal_decal_spill.legal_decal_scorch.legal_decal_arrow.legal_decal_grate.legal_decal_chalk.legal_decal_crack.legal_decal_papers`.split(`.`),marketing:`marketing_floor.marketing_landmark.marketing_bossroom_mini.marketing_bossroom_mid.marketing_bossroom_final.marketing_slab_plain.marketing_slab_worn.marketing_slab_bridge.marketing_slab_junction.marketing_prop_00.marketing_prop_01.marketing_prop_02.marketing_prop_03.marketing_prop_04.marketing_prop_05.marketing_prop_06.marketing_prop_07.marketing_prop_08.marketing_prop_09.marketing_prop_10.marketing_prop_11.marketing_decal_rug.marketing_decal_spill.marketing_decal_scorch.marketing_decal_arrow.marketing_decal_grate.marketing_decal_chalk.marketing_decal_crack.marketing_decal_papers`.split(`.`),parking:`parking_floor.parking_landmark.parking_bossroom_mini.parking_bossroom_mid.parking_bossroom_final.parking_slab_plain.parking_slab_worn.parking_slab_bridge.parking_slab_junction.parking_prop_00.parking_prop_01.parking_prop_02.parking_prop_03.parking_prop_04.parking_prop_05.parking_prop_06.parking_prop_07.parking_prop_08.parking_prop_09.parking_prop_10.parking_prop_11.parking_decal_rug.parking_decal_spill.parking_decal_scorch.parking_decal_arrow.parking_decal_grate.parking_decal_chalk.parking_decal_crack.parking_decal_papers`.split(`.`),postal:`postal_floor.postal_landmark.postal_bossroom_mini.postal_bossroom_mid.postal_bossroom_final.postal_slab_plain.postal_slab_worn.postal_slab_bridge.postal_slab_junction.postal_prop_00.postal_prop_01.postal_prop_02.postal_prop_03.postal_prop_04.postal_prop_05.postal_prop_06.postal_prop_07.postal_prop_08.postal_prop_09.postal_prop_10.postal_prop_11.postal_decal_rug.postal_decal_spill.postal_decal_scorch.postal_decal_arrow.postal_decal_grate.postal_decal_chalk.postal_decal_crack.postal_decal_papers.postal_stop_build.postal_stop_campfire.postal_stop_card_shrine.postal_stop_corridor.postal_stop_final.postal_stop_memo.postal_stop_mid.postal_stop_mini.postal_stop_minion_room.postal_stop_path.postal_stop_shrine.postal_stop_start.postal_stop_trap.postal_stop_vault.postal_stop_sorting.postal_stop_dead_letter`.split(`.`),servers:`servers_floor.servers_landmark.servers_bossroom_mini.servers_bossroom_mid.servers_bossroom_final.servers_slab_plain.servers_slab_worn.servers_slab_bridge.servers_slab_junction.servers_prop_00.servers_prop_01.servers_prop_02.servers_prop_03.servers_prop_04.servers_prop_05.servers_prop_06.servers_prop_07.servers_prop_08.servers_prop_09.servers_prop_10.servers_prop_11.servers_decal_rug.servers_decal_spill.servers_decal_scorch.servers_decal_arrow.servers_decal_grate.servers_decal_chalk.servers_decal_crack.servers_decal_papers`.split(`.`),sewer:`sewer_floor.sewer_landmark.sewer_bossroom_mini.sewer_bossroom_mid.sewer_bossroom_final.sewer_slab_plain.sewer_slab_worn.sewer_slab_bridge.sewer_slab_junction.sewer_prop_00.sewer_prop_01.sewer_prop_02.sewer_prop_03.sewer_prop_04.sewer_prop_05.sewer_prop_06.sewer_prop_07.sewer_prop_08.sewer_prop_09.sewer_prop_10.sewer_prop_11.sewer_decal_rug.sewer_decal_spill.sewer_decal_scorch.sewer_decal_arrow.sewer_decal_grate.sewer_decal_chalk.sewer_decal_crack.sewer_decal_papers`.split(`.`),tower:`tower_floor.tower_landmark.tower_bossroom_mini.tower_bossroom_mid.tower_bossroom_final.tower_slab_plain.tower_slab_worn.tower_slab_bridge.tower_slab_junction.tower_prop_00.tower_prop_01.tower_prop_02.tower_prop_03.tower_prop_04.tower_prop_05.tower_prop_06.tower_prop_07.tower_prop_08.tower_prop_09.tower_prop_10.tower_prop_11.tower_decal_rug.tower_decal_spill.tower_decal_scorch.tower_decal_arrow.tower_decal_grate.tower_decal_chalk.tower_decal_crack.tower_decal_papers`.split(`.`),vault:`vault_floor.vault_landmark.vault_bossroom_mini.vault_bossroom_mid.vault_bossroom_final.vault_slab_plain.vault_slab_worn.vault_slab_bridge.vault_slab_junction.vault_prop_00.vault_prop_01.vault_prop_02.vault_prop_03.vault_prop_04.vault_prop_05.vault_prop_06.vault_prop_07.vault_prop_08.vault_prop_09.vault_prop_10.vault_prop_11.vault_decal_rug.vault_decal_spill.vault_decal_scorch.vault_decal_arrow.vault_decal_grate.vault_decal_chalk.vault_decal_crack.vault_decal_papers`.split(`.`)},town:{archive:{w:280,h:506,top:201,lit:{x:45,y:413,w:113,h:65},parts:{drawer:{x:140,y:272,w:103,h:65,frames:3}}},bench:{w:220,h:130,top:3},boardroom:{w:620,h:900,emblem:{x:243,y:301,w:134,h:140},door:{x:228,y:680,w:168,h:190},top:20,lit:{x:22,y:16,w:527,h:884},parts:{envelope:{x:112,y:781,w:78,h:58,frames:2}}},branches:{w:680,h:900,emblem:{x:286,y:569,w:105,h:89},door:{x:258,y:666,w:87,h:205},top:26,lit:{x:66,y:176,w:553,h:709}},bunting:{w:1024,h:160},cart:{w:260,h:180,top:3},"chimney-smoke":{w:160,h:400,parts:{rise:{x:0,y:50,w:134,h:349,frames:3}}},clinic:{w:620,h:900,emblem:{x:174,y:695,w:64,h:73},door:{x:238,y:671,w:130,h:199},top:19,lit:{x:64,y:120,w:487,h:770},parts:{steam:{x:482,y:19,w:91,h:129,frames:3}}},crates:{w:180,h:150,top:3},elevator:{w:560,h:900,emblem:{x:96,y:559,w:84,h:78},door:{x:185,y:679,w:195,h:191},top:60,lit:{x:134,y:178,w:380,h:722},parts:{dial:{x:244,y:543,w:75,h:60,frames:3}}},"elevator-l3":{w:560,h:900,emblem:{x:96,y:559,w:84,h:78},door:{x:185,y:679,w:195,h:191},top:60,lit:{x:134,y:178,w:380,h:722},parts:{dial:{x:244,y:543,w:75,h:60,frames:3}}},"elevator-l5":{w:560,h:900,emblem:{x:96,y:559,w:84,h:78},door:{x:185,y:679,w:195,h:191},top:60,lit:{x:134,y:178,w:380,h:722},parts:{dial:{x:244,y:543,w:75,h:60,frames:3}}},embers:{w:512,h:512,parts:{drift:{x:56,y:209,w:424,h:240,frames:3}}},events:{w:600,h:900,emblem:{x:233,y:450,w:126,h:181},door:{x:360,y:680,w:145,h:190},top:12,lit:{x:71,y:119,w:457,h:781},parts:{shred:{x:145,y:784,w:53,h:44,frames:3}}},fog:{w:2048,h:360},forge:{w:680,h:900,emblem:{x:286,y:447,w:108,h:142},door:{x:449,y:680,w:144,h:190},top:0,lit:{x:62,y:289,w:587,h:611},parts:{sparks:{x:188,y:743,w:91,h:105,frames:3},smoke:{x:517,y:0,w:102,h:55,frames:3}}},"forge-l3":{w:680,h:900,emblem:{x:286,y:447,w:108,h:142},door:{x:449,y:680,w:144,h:190},top:0,lit:{x:82,y:235,w:526,h:626},parts:{sparks:{x:189,y:721,w:91,h:105,frames:3},smoke:{x:508,y:0,w:102,h:55,frames:3}}},"forge-l5":{w:680,h:900,emblem:{x:286,y:447,w:108,h:142},door:{x:449,y:680,w:144,h:190},top:0,lit:{x:82,y:165,w:539,h:698},parts:{sparks:{x:191,y:721,w:91,h:105,frames:3},smoke:{x:534,y:0,w:102,h:55,frames:3}}},gargoyle:{w:160,h:220,top:3},headoffice:{w:640,h:900,emblem:{x:273,y:399,w:92,h:113},door:{x:243,y:675,w:157,h:194},top:23,lit:{x:42,y:307,w:552,h:593},parts:{flag:{x:444,y:116,w:63,h:37,frames:2}}},"headoffice-l3":{w:640,h:900,emblem:{x:273,y:399,w:92,h:113},door:{x:243,y:675,w:157,h:194},top:23,lit:{x:19,y:140,w:603,h:731},parts:{flag:{x:414,y:105,w:63,h:37,frames:2}}},"headoffice-l5":{w:640,h:900,emblem:{x:273,y:399,w:92,h:113},door:{x:243,y:675,w:157,h:194},top:23,lit:{x:90,y:199,w:458,h:673},parts:{flag:{x:424,y:102,w:63,h:37,frames:2}}},"interior-boardroom":{w:780,h:232},"interior-forge":{w:780,h:232},"interior-mergers":{w:780,h:232},"interior-tavern":{w:780,h:232},"interior-training":{w:780,h:232},"interior-treasury":{w:780,h:232},lamp:{w:120,h:560,top:7,lit:{x:14,y:80,w:92,h:71}},lot:{w:600,h:900,top:98},mailbox:{w:120,h:220,top:3},memo:{w:600,h:900,emblem:{x:237,y:452,w:122,h:164},door:{x:248,y:679,w:110,h:190},top:25,lit:{x:84,y:158,w:435,h:731},parts:{notes:{x:417,y:775,w:72,h:62,frames:3}}},"memo-l3":{w:600,h:900,emblem:{x:237,y:452,w:122,h:164},door:{x:248,y:679,w:110,h:190},top:25,lit:{x:55,y:147,w:486,h:697},parts:{notes:{x:458,y:774,w:72,h:62,frames:3}}},"memo-l5":{w:600,h:900,emblem:{x:237,y:452,w:122,h:164},door:{x:248,y:679,w:110,h:190},top:25,lit:{x:46,y:193,w:469,h:654},parts:{notes:{x:422,y:775,w:72,h:62,frames:3}}},mergers:{w:600,h:900,emblem:{x:237,y:450,w:126,h:150},door:{x:229,y:681,w:144,h:192},top:26,lit:{x:76,y:142,w:457,h:747},parts:{stamp:{x:466,y:714,w:45,h:74,frames:2}}},mixer:{w:600,h:900,emblem:{x:253,y:458,w:96,h:155},door:{x:382,y:680,w:161,h:190},top:29,lit:{x:25,y:156,w:552,h:737}},"mixer-l3":{w:600,h:900,emblem:{x:253,y:458,w:96,h:155},door:{x:382,y:680,w:161,h:190},top:29,lit:{x:25,y:156,w:552,h:737}},"mixer-l5":{w:600,h:900,emblem:{x:253,y:458,w:96,h:155},door:{x:382,y:680,w:161,h:190},top:29,lit:{x:25,y:156,w:552,h:737}},noticeboard:{w:216,h:398,top:145,parts:{notes:{x:35,y:203,w:149,h:64,frames:3}}},ridge:{w:1400,h:440},road:{w:2048,h:360},shareholders:{w:720,h:900,emblem:{x:320,y:404,w:82,h:119},door:{x:274,y:680,w:169,h:190},top:51,lit:{x:17,y:47,w:678,h:853},parts:{frames:{x:121,y:536,w:475,h:245,frames:3}}},"signpost-a":{w:160,h:300,top:80},"signpost-b":{w:160,h:300,top:80},"signpost-c":{w:160,h:300,top:80},sky:{w:2048,h:1456,parts:{lava:{x:998,y:1157,w:494,h:156,frames:3}}},"skyline-far":{w:2048,h:600},"skyline-mid":{w:2048,h:520},"skyline-near":{w:2048,h:420},store:{w:600,h:900,emblem:{x:253,y:330,w:93,h:132},door:{x:48,y:680,w:130,h:190},top:23,lit:{x:60,y:157,w:475,h:742}},tavern:{w:680,h:900,emblem:{x:286,y:481,w:107,h:129},door:{x:276,y:679,w:128,h:191},top:0,lit:{x:46,y:220,w:581,h:680},parts:{smoke:{x:445,y:0,w:104,h:62,frames:3}}},"tavern-l3":{w:680,h:900,emblem:{x:286,y:481,w:107,h:129},door:{x:276,y:679,w:128,h:191},top:0,lit:{x:46,y:220,w:581,h:680},parts:{smoke:{x:445,y:0,w:104,h:62,frames:3}}},"tavern-l5":{w:680,h:900,emblem:{x:286,y:481,w:107,h:129},door:{x:276,y:679,w:128,h:191},top:0,lit:{x:46,y:220,w:581,h:680},parts:{smoke:{x:445,y:0,w:104,h:62,frames:3}}},tempagency:{w:560,h:900,emblem:{x:450,y:515,w:95,h:123},door:{x:97,y:676,w:117,h:196},top:28,lit:{x:96,y:296,w:347,h:597},parts:{temp:{x:267,y:782,w:158,h:111,frames:3}}},training:{w:640,h:900,emblem:{x:272,y:613,w:98,h:90},door:{x:246,y:685,w:147,h:186},top:25,lit:{x:66,y:178,w:514,h:711}},treasury:{w:660,h:900,emblem:{x:287,y:471,w:84,h:149},door:{x:193,y:680,w:274,h:190},top:48,lit:{x:24,y:96,w:613,h:804},parts:{awning:{x:176,y:637,w:309,h:43,frames:2}}}},competitor:{surface:`sewer_walk_1.sewer_walk_2.sewer_walk_3.sewer_walk_4.sewer_secret.postal_walk_1.postal_walk_2.postal_walk_3.postal_walk_4.postal_secret.basement_walk_1.basement_walk_2.basement_walk_3.basement_walk_4.basement_secret.parking_walk_1.parking_walk_2.parking_walk_3.parking_walk_4.parking_secret.crypt_walk_1.crypt_walk_2.crypt_walk_3.crypt_walk_4.crypt_secret.legal_walk_1.legal_walk_2.legal_walk_3.legal_walk_4.legal_secret.event_M1.event_M2.event_M3.event_M4.event_M5.event_M6.event_M7.event_M8.vault_walk_1.vault_walk_2.vault_walk_3.vault_walk_4.vault_secret.kitchen_walk_1.kitchen_walk_2.kitchen_walk_3.kitchen_walk_4.kitchen_secret.foundry_walk_1.foundry_walk_2.foundry_walk_3.foundry_walk_4.foundry_secret.servers_walk_1.servers_walk_2.servers_walk_3.servers_walk_4.servers_secret.event_M10.event_M11.event_M13.event_M15.event_M18.event_M20.event_M22.event_UN1.tower_walk_1.tower_walk_2.tower_walk_3.tower_walk_4.tower_secret.marketing_walk_1.marketing_walk_2.marketing_walk_3.marketing_walk_4.marketing_secret.callcentre_walk_1.callcentre_walk_2.callcentre_walk_3.callcentre_walk_4.callcentre_secret.hr_walk_1.hr_walk_2.hr_walk_3.hr_walk_4.hr_secret.executive_walk_1.executive_walk_2.executive_walk_3.executive_walk_4.executive_secret.event_UN3.event_OQ4.event_GC1.event_GC3.event_SW3.event_SS5.event_PP1.event_IH1`.split(`.`),stand:[`sewer_door`,`postal_door`,`basement_door`,`parking_door`,`crypt_door`,`legal_door`,`vault_door`,`kitchen_door`,`foundry_door`,`servers_door`,`tower_door`,`marketing_door`,`callcentre_door`,`hr_door`,`executive_door`],sprite:`ceo_undertow.ceo_undertow_bust.agent_knight_a.bust_knight_a.agent_knight_b.bust_knight_b.agent_mage_a.bust_mage_a.agent_mage_b.bust_mage_b.agent_cleric_a.bust_cleric_a.agent_cleric_b.bust_cleric_b.agent_rogue_a.bust_rogue_a.agent_rogue_b.bust_rogue_b.agent_ranger_a.bust_ranger_a.agent_ranger_b.bust_ranger_b.agent_barbarian_a.bust_barbarian_a.agent_barbarian_b.bust_barbarian_b.agent_bard_a.bust_bard_a.agent_bard_b.bust_bard_b.agent_paladin_a.bust_paladin_a.agent_paladin_b.bust_paladin_b.ceo_brimstone.ceo_brimstone_bust.ceo_ossuary.ceo_ossuary_bust.ceo_gildmaw.ceo_gildmaw_bust.ceo_slagworks.ceo_slagworks_bust.ceo_spire.ceo_spire_bust.ceo_pandemonium.ceo_pandemonium_bust.ceo_holdings.ceo_holdings_bust`.split(`.`),kit:[`report_kit`,`chaperone_kit`,`elite_kit`],icon:`logo_brimstone.logo_undertow.logo_ossuary.logo_gildmaw.logo_slagworks.logo_spire.logo_pandemonium.logo_holdings.map_pin_card.map_pin_pushpin.map_pin_padlock_tag.map_pin_red_string_end.intel_folder.intel_keycard.intel_shred.intel_merger_seal.node_fo_1.node_fo_2.node_fo_3.node_fo_4.node_fo_5.node_fo_6.node_an_1.node_an_2.node_an_3.node_an_4.node_an_5.node_an_6.node_lo_1.node_lo_2.node_lo_3.node_lo_4.node_lo_5.node_lo_6.node_li_1.node_li_2.node_li_3.node_li_4.node_li_5.node_li_6.day_enemy.day_treasure.day_shrine.day_merchant.day_mystery.day_elite.day_boss.day_secret.card_burnout.card_cold_shoulder.card_static_office.card_toxic_positivity.card_paper_trail.card_star_performer.card_policy_update.card_restructuring`.split(`.`)},v1:`binder_page_v1.frame_story_v1.frame_champion_v1.letterhead_promotion.stamp_offer.stamp_passed.stamp_case_closed.stamp_seated.stamp_vacant.stamp_unseated.seating_chart.mugshot_wall.permit_emblem.synergy_thread.synergy_pin.remodel_emblem.red_tape_complaint.tab_hq.tab_postal.tab_kitchen.clip_silver.clip_brass.corner_black.corner_kraft.room_break_room.room_records.room_furnace.incident_fire_drill.incident_coffee_break.incident_team_building.incident_hr_complaint.incident_double_shift.incident_walkout.incident_audit.incident_performance_review.incident_power_cut.incident_mandatory_fun.nemesis_trophy.stamp_nemesis_defeated`.split(`.`),bestiary:{accessory_epic:{w:160,h:160,baked:!0},accessory_legendary:{w:160,h:160,baked:!0},accessory_mythic:{w:160,h:160,baked:!0},accessory_rare:{w:160,h:160,baked:!0},accessory_uncommon:{w:160,h:160,baked:!0},bio_frame:{w:240,h:260,window:{x:12,y:12,w:216,h:216}},folder_classified:{w:216,h:216},frame_common:{w:240,h:260,window:{x:12,y:12,w:216,h:216}},frame_epic:{w:240,h:260,window:{x:12,y:12,w:216,h:216}},frame_legendary:{w:240,h:260,window:{x:12,y:12,w:216,h:216}},frame_mythic:{w:240,h:260,window:{x:12,y:12,w:216,h:216}},frame_rare:{w:240,h:260,window:{x:12,y:12,w:216,h:216}},frame_uncommon:{w:240,h:260,window:{x:12,y:12,w:216,h:216}},poster_paper:{w:720,h:1040},wing_board:{w:128,h:128,baked:!0},wing_crew:{w:128,h:128,baked:!0},wing_grades:{w:128,h:128,baked:!0},wing_sites:{w:128,h:128,baked:!0},wing_visitors:{w:128,h:128,baked:!0}},events:{"banner-fire_drill":{w:640,h:240},"banner-rain_check":{w:640,h:240},"banner-shred_week":{w:640,h:240},"finale-shred_week":{w:960,h:640},"icon-brownie_point":{w:128,h:128,baked:!0},"icon-raffle_ticket":{w:128,h:128,baked:!0},"icon-swag_bag":{w:128,h:128,baked:!0},"icon-ticket_stub":{w:128,h:128,baked:!0},"jackpot-big_bin":{w:128,h:128,baked:!0},"jackpot-discretionary_fund":{w:128,h:128,baked:!0},"jackpot-filing_cabinet":{w:128,h:128,baked:!0},"jackpot-podium":{w:128,h:128,baked:!0},"jackpot-punch_bowl":{w:128,h:128,baked:!0},"shredder-bin":{w:72,h:128,frames:9},"shredder-machine":{w:680,h:940},"shredder-memo":{w:48,h:48,baked:!0},"shredder-mouth":{w:176,h:48},"shredder-peg":{w:32,h:16},"sticker-agenda_item":{w:128,h:128,baked:!0},"sticker-budget_line":{w:128,h:128,baked:!0},"sticker-confidential_bin":{w:128,h:128,baked:!0},"sticker-party_invite":{w:128,h:128,baked:!0},"sticker-receipt":{w:128,h:128,baked:!0}},portraitStages:{basement:{walk_1:{w:1170,h:1560,floorY:1370,plate:{x:493,y:706,w:185,h:63}},walk_2:{w:1170,h:1560,floorY:1370,plate:{x:499,y:688,w:172,h:76}},walk_3:{w:1170,h:1560,floorY:1370,plate:{x:504,y:699,w:161,h:54}},walk_4:{w:1170,h:1560,floorY:1370,plate:{x:510,y:693,w:148,h:57}},secret:{w:1170,h:1560,floorY:1370},ceo:{w:1170,h:1560,floorY:1370}},callcentre:{walk_1:{w:1170,h:1560,floorY:1370,plate:{x:486,y:681,w:235,h:75}},walk_2:{w:1170,h:1560,floorY:1370,plate:{x:471,y:682,w:239,h:70}},walk_3:{w:1170,h:1560,floorY:1370,plate:{x:475,y:674,w:246,h:80}},walk_4:{w:1170,h:1560,floorY:1370,plate:{x:471,y:658,w:250,h:101}},secret:{w:1170,h:1560,floorY:1370},ceo:{w:1170,h:1560,floorY:1370,plate:{x:475,y:666,w:220,h:87}}},crypt:{walk_1:{w:1170,h:1560,floorY:1370,plate:{x:469,y:690,w:240,h:61}},walk_2:{w:1170,h:1560,floorY:1370,plate:{x:466,y:688,w:240,h:62}},walk_3:{w:1170,h:1560,floorY:1370,plate:{x:464,y:690,w:242,h:59}},walk_4:{w:1170,h:1560,floorY:1370,plate:{x:466,y:680,w:238,h:67}},secret:{w:1170,h:1560,floorY:1370},ceo:{w:1170,h:1560,floorY:1370,plate:{x:469,y:679,w:233,h:72}}},executive:{walk_1:{w:1170,h:1560,floorY:1370,plate:{x:434,y:679,w:312,h:81}},walk_2:{w:1170,h:1560,floorY:1370,plate:{x:434,y:683,w:306,h:74}},walk_3:{w:1170,h:1560,floorY:1370,plate:{x:471,y:679,w:250,h:73}},walk_4:{w:1170,h:1560,floorY:1370,plate:{x:465,y:667,w:260,h:87}},secret:{w:1170,h:1560,floorY:1370},ceo:{w:1170,h:1560,floorY:1370,plate:{x:424,y:657,w:297,h:111}}},foundry:{walk_1:{w:1170,h:1560,floorY:1370,plate:{x:454,y:650,w:267,h:101}},walk_2:{w:1170,h:1560,floorY:1370,plate:{x:454,y:671,w:267,h:75}},walk_3:{w:1170,h:1560,floorY:1370,plate:{x:449,y:646,w:276,h:106}},walk_4:{w:1170,h:1560,floorY:1370,plate:{x:449,y:646,w:276,h:106}},secret:{w:1170,h:1560,floorY:1370},ceo:{w:1170,h:1560,floorY:1370,plate:{x:439,y:678,w:301,h:89}}},hr:{walk_1:{w:1170,h:1560,floorY:1370,plate:{x:465,y:686,w:260,h:73}},walk_2:{w:1170,h:1560,floorY:1370,plate:{x:471,y:680,w:254,h:79}},walk_3:{w:1170,h:1560,floorY:1370,plate:{x:465,y:650,w:245,h:110}},walk_4:{w:1170,h:1560,floorY:1370,plate:{x:465,y:650,w:240,h:108}},secret:{w:1170,h:1560,floorY:1370},ceo:{w:1170,h:1560,floorY:1370,plate:{x:424,y:704,w:275,h:89}}},kitchen:{walk_1:{w:1170,h:1560,floorY:1370,plate:{x:454,y:683,w:267,h:85}},walk_2:{w:1170,h:1560,floorY:1370,plate:{x:445,y:685,w:276,h:83}},walk_3:{w:1170,h:1560,floorY:1370,plate:{x:439,y:690,w:297,h:73}},walk_4:{w:1170,h:1560,floorY:1370,plate:{x:434,y:684,w:287,h:80}},secret:{w:1170,h:1560,floorY:1370},ceo:{w:1170,h:1560,floorY:1370,plate:{x:475,y:706,w:224,h:62}}},legal:{walk_1:{w:1170,h:1560,floorY:1370,plate:{x:460,y:683,w:250,h:73}},walk_2:{w:1170,h:1560,floorY:1370,plate:{x:480,y:707,w:215,h:49}},walk_3:{w:1170,h:1560,floorY:1370,plate:{x:471,y:665,w:224,h:92}},walk_4:{w:1170,h:1560,floorY:1370,plate:{x:475,y:676,w:224,h:83}},secret:{w:1170,h:1560,floorY:1370},ceo:{w:1170,h:1560,floorY:1370,plate:{x:475,y:706,w:230,h:56}}},marketing:{walk_1:{w:1170,h:1560,floorY:1370,plate:{x:480,y:692,w:210,h:61}},walk_2:{w:1170,h:1560,floorY:1370,plate:{x:480,y:692,w:210,h:61}},walk_3:{w:1170,h:1560,floorY:1370,plate:{x:465,y:688,w:240,h:64}},walk_4:{w:1170,h:1560,floorY:1370,plate:{x:471,y:671,w:234,h:87}},secret:{w:1170,h:1560,floorY:1370},ceo:{w:1170,h:1560,floorY:1370,plate:{x:424,y:648,w:327,h:130}}},parking:{walk_1:{w:1170,h:1560,floorY:1370,plate:{x:460,y:707,w:256,h:57}},walk_2:{w:1170,h:1560,floorY:1370,plate:{x:460,y:707,w:250,h:56}},walk_3:{w:1170,h:1560,floorY:1370,plate:{x:454,y:676,w:256,h:77}},walk_4:{w:1170,h:1560,floorY:1370,plate:{x:460,y:650,w:256,h:102}},secret:{w:1170,h:1560,floorY:1370},ceo:{w:1170,h:1560,floorY:1370,plate:{x:480,y:697,w:215,h:62}}},postal:{walk_1:{w:1170,h:1560,floorY:1370,plate:{x:510,y:688,w:224,h:51}},walk_2:{w:1170,h:1560,floorY:1370,plate:{x:463,y:702,w:242,h:50}},walk_3:{w:1170,h:1560,floorY:1370,plate:{x:490,y:686,w:190,h:56}},walk_4:{w:1170,h:1560,floorY:1370,plate:{x:475,y:675,w:243,h:69}},secret:{w:1170,h:1560,floorY:1370},ceo:{w:1170,h:1560,floorY:1370}},servers:{walk_1:{w:1170,h:1560,floorY:1370,plate:{x:460,y:675,w:261,h:76}},walk_2:{w:1170,h:1560,floorY:1370,plate:{x:460,y:668,w:265,h:83}},walk_3:{w:1170,h:1560,floorY:1370,plate:{x:465,y:650,w:260,h:100}},walk_4:{w:1170,h:1560,floorY:1370,plate:{x:465,y:650,w:245,h:97}},secret:{w:1170,h:1560,floorY:1370},ceo:{w:1170,h:1560,floorY:1370,plate:{x:454,y:648,w:267,h:114}}},sewer:{walk_1:{w:1170,h:1560,floorY:1370,plate:{x:464,y:679,w:236,h:68}},walk_2:{w:1170,h:1560,floorY:1370,plate:{x:462,y:696,w:246,h:58}},walk_3:{w:1170,h:1560,floorY:1370,plate:{x:478,y:686,w:215,h:61}},walk_4:{w:1170,h:1560,floorY:1370,plate:{x:470,y:702,w:232,h:49}},secret:{w:1170,h:1560,floorY:1370},ceo:{w:1170,h:1560,floorY:1370,plate:{x:499,y:697,w:172,h:63}}},tower:{walk_1:{w:1170,h:1560,floorY:1370,plate:{x:449,y:685,w:272,h:71}},walk_2:{w:1170,h:1560,floorY:1370,plate:{x:445,y:687,w:276,h:70}},walk_3:{w:1170,h:1560,floorY:1370,plate:{x:471,y:667,w:228,h:90}},walk_4:{w:1170,h:1560,floorY:1370,plate:{x:475,y:662,w:224,h:91}},secret:{w:1170,h:1560,floorY:1370},ceo:{w:1170,h:1560,floorY:1370,plate:{x:434,y:660,w:312,h:99}}},vault:{walk_1:{w:1170,h:1560,floorY:1370,plate:{x:435,y:669,w:299,h:93}},walk_2:{w:1170,h:1560,floorY:1370,plate:{x:468,y:679,w:240,h:81}},walk_3:{w:1170,h:1560,floorY:1370,plate:{x:459,y:679,w:252,h:84}},walk_4:{w:1170,h:1560,floorY:1370,plate:{x:450,y:683,w:271,h:73}},secret:{w:1170,h:1560,floorY:1370},ceo:{w:1170,h:1560,floorY:1370,plate:{x:433,y:651,w:304,h:101}}}}};function op(e){let t=0x811c9dc5;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619)>>>0;return t>>>0}function sp(e,t,n,r){return e>1?(op(`scene:${Math.floor(n)}:${t}`)%e+(t===`battle`&&r!==void 0&&Number.isFinite(r)?Math.max(0,Math.floor(r)):0))%e:0}var cp=(e,t)=>(ap.biome.variants?.[e]?.[t]??[]).map((n,r)=>({...n,variant:r+1,file:r?`${e}-${t}-v${r+1}`:`${e}-${t}`})),lp=new URL(`crypt_floor-CbImxzQZ.webp`,import.meta.url).href,up=new URL(`crypt_slab_plain-BJGFSeWg.webp`,import.meta.url).href,dp=new URL(`barbarian_a_01-hbwjfwBv.webp`,import.meta.url).href,H=new URL(`barbarian_a_02-2m7AGbsj.webp`,import.meta.url).href,U=new URL(`barbarian_a_03-CFUB_6Nw.webp`,import.meta.url).href,fp=new URL(`barbarian_a_04-D7SUh_h9.webp`,import.meta.url).href,pp=new URL(`barbarian_a_05-BX6TEsww.webp`,import.meta.url).href,mp=new URL(`barbarian_a_06-E4b9PB04.webp`,import.meta.url).href,hp=new URL(`barbarian_a_07-CSuQPlGI.webp`,import.meta.url).href,gp=new URL(`barbarian_a_08-CYUKuHza.webp`,import.meta.url).href,_p=new URL(`barbarian_a_09-CIAr84iy.webp`,import.meta.url).href,vp=new URL(`barbarian_a_10-CA9nRvyx.webp`,import.meta.url).href,yp=new URL(`barbarian_a_11-v-h_Mn4F.webp`,import.meta.url).href,bp=new URL(`barbarian_a_12-CWYVK4D2.webp`,import.meta.url).href,xp=new URL(`barbarian_b_01-B2TE2LZy.webp`,import.meta.url).href,Sp=new URL(`barbarian_b_02-B2t7-IJ4.webp`,import.meta.url).href,Cp=new URL(`barbarian_b_03-xaVtHpoS.webp`,import.meta.url).href,wp=new URL(`barbarian_b_04-s_hxh4Gy.webp`,import.meta.url).href,Tp=new URL(`barbarian_b_05-Jkl3iqWt.webp`,import.meta.url).href,Ep=new URL(`barbarian_b_06-BFRX_byU.webp`,import.meta.url).href,em=new URL(`barbarian_b_07-BXx1w8r8.webp`,import.meta.url).href,tm=new URL(`barbarian_b_08-hSxETuH2.webp`,import.meta.url).href,nm=new URL(`barbarian_b_09-DJAvHFtH.webp`,import.meta.url).href,rm=new URL(`barbarian_b_10-CF0gN6OT.webp`,import.meta.url).href,im=new URL(`barbarian_b_11-DzPsD_5k.webp`,import.meta.url).href,am=new URL(`barbarian_b_12-rM9vrKPU.webp`,import.meta.url).href,om=new URL(`bard_a_01-vpLeS1ud.webp`,import.meta.url).href,sm=new URL(`bard_a_02-CdjnWKRY.webp`,import.meta.url).href,cm=new URL(`bard_a_03-WiEShgub.webp`,import.meta.url).href,lm=new URL(`bard_a_04-GRfAI0_U.webp`,import.meta.url).href,um=new URL(`bard_a_05-Ztjplu4G.webp`,import.meta.url).href,dm=new URL(`bard_a_06-8wm2rhaL.webp`,import.meta.url).href,fm=new URL(`bard_a_07-D0RMvQz6.webp`,import.meta.url).href,pm=new URL(`bard_a_08-CI-XIXgI.webp`,import.meta.url).href,mm=new URL(`bard_a_09-B78eJjks.webp`,import.meta.url).href,hm=new URL(`bard_a_10-CbTo9zSt.webp`,import.meta.url).href,gm=new URL(`bard_a_11-CjVOSSYF.webp`,import.meta.url).href,_m=new URL(`bard_a_12-EMfrciaH.webp`,import.meta.url).href,vm=new URL(`bard_b_01-DOJiKtCH.webp`,import.meta.url).href,ym=new URL(`bard_b_02-Cqdx6J-I.webp`,import.meta.url).href,bm=new URL(`bard_b_03-BMrEbqkg.webp`,import.meta.url).href,xm=new URL(`bard_b_04-BgMiriqP.webp`,import.meta.url).href,Sm=new URL(`bard_b_05-C43X1XKo.webp`,import.meta.url).href,Cm=new URL(`bard_b_06-DaENM9iJ.webp`,import.meta.url).href,wm=new URL(`bard_b_07-BBSBR9Wa.webp`,import.meta.url).href,Tm=new URL(`bard_b_08-CDv9ueT7.webp`,import.meta.url).href,Em=new URL(`bard_b_09-BK28h-aN.webp`,import.meta.url).href,eh=new URL(`bard_b_10-CAyXAi_q.webp`,import.meta.url).href,th=new URL(`bard_b_11-CxGxBnOS.webp`,import.meta.url).href,nh=new URL(`bard_b_12-BmZdPn-7.webp`,import.meta.url).href,rh=new URL(`cleric_a_01-Dvqv-2Kh.webp`,import.meta.url).href,ih=new URL(`cleric_a_02-CGnXlQDh.webp`,import.meta.url).href,ah=new URL(`cleric_a_03-Bd_tg-go.webp`,import.meta.url).href,oh=new URL(`cleric_a_04-1imIbyJH.webp`,import.meta.url).href,sh=new URL(`cleric_a_05-DPb63A7x.webp`,import.meta.url).href,ch=new URL(`cleric_a_06-DTkzujKS.webp`,import.meta.url).href,lh=new URL(`cleric_a_07-Dbb5MH9X.webp`,import.meta.url).href,uh=new URL(`cleric_a_08-Br6eZcYZ.webp`,import.meta.url).href,dh=new URL(`cleric_a_09-BUzEXFGJ.webp`,import.meta.url).href,fh=new URL(`cleric_a_10-B5CWb2cv.webp`,import.meta.url).href,ph=new URL(`cleric_a_11-BAWC_qBm.webp`,import.meta.url).href,mh=new URL(`cleric_a_12-6pwve8ZU.webp`,import.meta.url).href,hh=new URL(`cleric_b_01-CC3jYRoy.webp`,import.meta.url).href,gh=new URL(`cleric_b_02-7IHiCDab.webp`,import.meta.url).href,_h=new URL(`cleric_b_03-1-2eGUeI.webp`,import.meta.url).href,vh=new URL(`cleric_b_04-BaSFvW07.webp`,import.meta.url).href,yh=new URL(`cleric_b_05-DEhnpfjO.webp`,import.meta.url).href,bh=new URL(`cleric_b_06-CLL4fIR8.webp`,import.meta.url).href,xh=new URL(`cleric_b_07-DlumsnFx.webp`,import.meta.url).href,Sh=new URL(`cleric_b_08-CIqNexHs.webp`,import.meta.url).href,Ch=new URL(`cleric_b_09-ByKqtW7l.webp`,import.meta.url).href,wh=new URL(`cleric_b_10-BgRw4BVD.webp`,import.meta.url).href,Th=new URL(`cleric_b_11-UaxE95hu.webp`,import.meta.url).href,Eh=new URL(`cleric_b_12-CubuEKci.webp`,import.meta.url).href,eg=new URL(`knight_a_01-bStp2v-n.webp`,import.meta.url).href,tg=new URL(`knight_a_02-wQTEHDO_.webp`,import.meta.url).href,ng=new URL(`knight_a_03-BWjTNKXP.webp`,import.meta.url).href,rg=new URL(`knight_a_04-CLcqFCYF.webp`,import.meta.url).href,ig=new URL(`knight_a_05-Blfjodfv.webp`,import.meta.url).href,ag=new URL(`knight_a_06-DBVaUAwF.webp`,import.meta.url).href,og=new URL(`knight_a_07-6tSijQZz.webp`,import.meta.url).href,sg=new URL(`knight_a_08-G8pYeuF9.webp`,import.meta.url).href,cg=new URL(`knight_a_09-DRSlhG2A.webp`,import.meta.url).href,lg=new URL(`knight_a_10-BpmjEPcJ.webp`,import.meta.url).href,ug=new URL(`knight_a_11-HQSseI6m.webp`,import.meta.url).href,dg=new URL(`knight_a_12-DtqiXg-i.webp`,import.meta.url).href,fg=new URL(`knight_b_01-BzRmjG3X.webp`,import.meta.url).href,pg=new URL(`knight_b_02-DkVNkZPF.webp`,import.meta.url).href,mg=new URL(`knight_b_03-CiZK299u.webp`,import.meta.url).href,hg=new URL(`knight_b_04-DhWIoSVk.webp`,import.meta.url).href,gg=new URL(`knight_b_05-Mr9V00Or.webp`,import.meta.url).href,_g=new URL(`knight_b_06-CrdxNbvO.webp`,import.meta.url).href,vg=new URL(`knight_b_07-C304woaT.webp`,import.meta.url).href,yg=new URL(`knight_b_08-CL6gduNH.webp`,import.meta.url).href,bg=new URL(`knight_b_09-DBStP5E7.webp`,import.meta.url).href,xg=new URL(`knight_b_10-BxGxg6f2.webp`,import.meta.url).href,Sg=new URL(`knight_b_11-D5Zhh9G7.webp`,import.meta.url).href,Cg=new URL(`knight_b_12-DqxdK25v.webp`,import.meta.url).href,wg=new URL(`mage_a_01-C5IK9zqr.webp`,import.meta.url).href,Tg=new URL(`mage_a_02-KyCSZDxx.webp`,import.meta.url).href,Eg=new URL(`mage_a_03-BV3b21mq.webp`,import.meta.url).href,e_=new URL(`mage_a_04-Dtf3t23Q.webp`,import.meta.url).href,t_=new URL(`mage_a_05-BFkw5NE3.webp`,import.meta.url).href,n_=new URL(`mage_a_06-BuB_DuxO.webp`,import.meta.url).href,r_=new URL(`mage_a_07-Cs7dnbA3.webp`,import.meta.url).href,i_=new URL(`mage_a_08-C5sLrtt5.webp`,import.meta.url).href,a_=new URL(`mage_a_09-BwiSKkrS.webp`,import.meta.url).href,o_=new URL(`mage_a_10-ChTo89c0.webp`,import.meta.url).href,s_=new URL(`mage_a_11-CorJ298r.webp`,import.meta.url).href,c_=new URL(`mage_a_12-Cry4pcTO.webp`,import.meta.url).href,l_=new URL(`mage_b_01-C1faQD4Z.webp`,import.meta.url).href,u_=new URL(`mage_b_02-CGAoHLdN.webp`,import.meta.url).href,d_=new URL(`mage_b_03-D_j3vmOc.webp`,import.meta.url).href,f_=new URL(`mage_b_04-BLzbh6XO.webp`,import.meta.url).href,p_=new URL(`mage_b_05-D9rjGtrr.webp`,import.meta.url).href,m_=new URL(`mage_b_06-DzMao2qa.webp`,import.meta.url).href,h_=new URL(`mage_b_07-ChdL19AU.webp`,import.meta.url).href,g_=new URL(`mage_b_08-BsbY8H2s.webp`,import.meta.url).href,__=new URL(`mage_b_09-DytA97TG.webp`,import.meta.url).href,v_=new URL(`mage_b_10-Ccl3A8RD.webp`,import.meta.url).href,y_=new URL(`mage_b_11-r7OwqhWe.webp`,import.meta.url).href,b_=new URL(`mage_b_12-CNpHtV8Q.webp`,import.meta.url).href,x_=new URL(`paladin_a_01-dUc6rxqZ.webp`,import.meta.url).href,S_=new URL(`paladin_a_02-B7MrqEMh.webp`,import.meta.url).href,C_=new URL(`paladin_a_03-pklv3_yq.webp`,import.meta.url).href,w_=new URL(`paladin_a_04-sZ3IuuOS.webp`,import.meta.url).href,T_=new URL(`paladin_a_05-Bec55SL7.webp`,import.meta.url).href,E_=new URL(`paladin_a_06-IdS9RzQy.webp`,import.meta.url).href,e1=new URL(`paladin_a_07-sIKXg6Qb.webp`,import.meta.url).href,t1=new URL(`paladin_a_08-BzF5YqJB.webp`,import.meta.url).href,n1=new URL(`paladin_a_09-DHBYGZ1c.webp`,import.meta.url).href,r1=new URL(`paladin_a_10-C-xQw_FF.webp`,import.meta.url).href,i1=new URL(`paladin_a_11-b1dFr3FE.webp`,import.meta.url).href,a1=new URL(`paladin_a_12-D4Kmebm6.webp`,import.meta.url).href,o1=new URL(`paladin_b_01-BJYV6UoA.webp`,import.meta.url).href,s1=new URL(`paladin_b_02-BUV4D60A.webp`,import.meta.url).href,c1=new URL(`paladin_b_03-CbmwM7aO.webp`,import.meta.url).href,l1=new URL(`paladin_b_04-o3Ij5JCZ.webp`,import.meta.url).href,u1=new URL(`paladin_b_05-BhKhi5Pf.webp`,import.meta.url).href,d1=new URL(`paladin_b_06-MkJ72c74.webp`,import.meta.url).href,f1=new URL(`paladin_b_07-Du9APbag.webp`,import.meta.url).href,p1=new URL(`paladin_b_08-BBjwMXlW.webp`,import.meta.url).href,m1=new URL(`paladin_b_09-DygOPVZV.webp`,import.meta.url).href,W=new URL(`paladin_b_10-D5P7GYq5.webp`,import.meta.url).href,h1=new URL(`paladin_b_11-D7frjKT8.webp`,import.meta.url).href,g1=new URL(`paladin_b_12-CexEdRtc.webp`,import.meta.url).href,_1=new URL(`ranger_a_01-D0IuuiX6.webp`,import.meta.url).href,v1=new URL(`ranger_a_02-B8cJZkC-.webp`,import.meta.url).href,y1=new URL(`ranger_a_03-CoYv3TtG.webp`,import.meta.url).href,b1=new URL(`ranger_a_04-DDnOAs7_.webp`,import.meta.url).href,x1=new URL(`ranger_a_05-DEJWvtAl.webp`,import.meta.url).href,S1=new URL(`ranger_a_06-Dvme8byk.webp`,import.meta.url).href,C1=new URL(`ranger_a_07-DFlGq_6_.webp`,import.meta.url).href,w1=new URL(`ranger_a_08-DWglQ11H.webp`,import.meta.url).href,T1=new URL(`ranger_a_09-B9P6w98Y.webp`,import.meta.url).href,E1=new URL(`ranger_a_10-BHk2gCgk.webp`,import.meta.url).href,e0=new URL(`ranger_a_11-BLGydoxp.webp`,import.meta.url).href,t0=new URL(`ranger_a_12-D8g-V1Hd.webp`,import.meta.url).href,n0=new URL(`ranger_b_01-CNRI8KKl.webp`,import.meta.url).href,r0=new URL(`ranger_b_02-CpRJywJK.webp`,import.meta.url).href,i0=new URL(`ranger_b_03-rw6zyoic.webp`,import.meta.url).href,a0=new URL(`ranger_b_04-53elQWBU.webp`,import.meta.url).href,o0=new URL(`ranger_b_05-Coo72qpc.webp`,import.meta.url).href,s0=new URL(`ranger_b_06-DOu0WaDr.webp`,import.meta.url).href,c0=new URL(`ranger_b_07-CKDJuxuy.webp`,import.meta.url).href,l0=new URL(`ranger_b_08-BuPczum3.webp`,import.meta.url).href,u0=new URL(`ranger_b_09-DBC8Pi3T.webp`,import.meta.url).href,d0=new URL(`ranger_b_10-CbVhgM8-.webp`,import.meta.url).href,f0=new URL(`ranger_b_11-BNDjCWEv.webp`,import.meta.url).href,p0=new URL(`ranger_b_12-cCovSc1g.webp`,import.meta.url).href,m0=new URL(`rogue_a_01-99VM3Jhx.webp`,import.meta.url).href,h0=new URL(`rogue_a_02-CHwA6rru.webp`,import.meta.url).href,g0=new URL(`rogue_a_03-CME0TDv5.webp`,import.meta.url).href,_0=new URL(`rogue_a_04-DNL-c6Aa.webp`,import.meta.url).href,v0=new URL(`rogue_a_05-CC4aKW8V.webp`,import.meta.url).href,y0=new URL(`rogue_a_06-DAatcVtE.webp`,import.meta.url).href,b0=new URL(`rogue_a_07-m83A5JIC.webp`,import.meta.url).href,x0=new URL(`rogue_a_08-BLA7bbn4.webp`,import.meta.url).href,S0=new URL(`rogue_a_09-CD3YNvRi.webp`,import.meta.url).href,C0=new URL(`rogue_a_10-BpF-3XiY.webp`,import.meta.url).href,w0=new URL(`rogue_a_11-DNc0jVTw.webp`,import.meta.url).href,T0=new URL(`rogue_a_12-D2xDUWvE.webp`,import.meta.url).href,E0=new URL(`rogue_b_01-Lb4Ysxqt.webp`,import.meta.url).href,ev=new URL(`rogue_b_02-kTtwLyyM.webp`,import.meta.url).href,tv=new URL(`rogue_b_03-D27QEMVq.webp`,import.meta.url).href,G=new URL(`rogue_b_04-DpXUOcKM.webp`,import.meta.url).href,nv=new URL(`rogue_b_05-CTW0Eh6c.webp`,import.meta.url).href,rv=new URL(`rogue_b_06-BQ6sf7tG.webp`,import.meta.url).href,iv=new URL(`rogue_b_07-DjOYL0_H.webp`,import.meta.url).href,av=new URL(`rogue_b_08-B2YP-9H-.webp`,import.meta.url).href,ov=new URL(`rogue_b_09-B1Y_CUMR.webp`,import.meta.url).href,sv=new URL(`rogue_b_10-CyZ25fPS.webp`,import.meta.url).href,cv=new URL(`rogue_b_11-CPYdSIUa.webp`,import.meta.url).href,lv=new URL(`rogue_b_12-H0vmORAa.webp`,import.meta.url).href,uv=new URL(`special_a_01-B8iUjiz5.webp`,import.meta.url).href,dv=new URL(`special_a_02-DO4TzUD6.webp`,import.meta.url).href,fv=new URL(`special_a_03-CNRtSZN9.webp`,import.meta.url).href,pv=new URL(`special_a_04-DLbwSO_t.webp`,import.meta.url).href,mv=new URL(`special_a_05-BT0LeS8K.webp`,import.meta.url).href,hv=new URL(`special_a_06-BODNsgH-.webp`,import.meta.url).href,gv=new URL(`special_a_07-DlGwUNTX.webp`,import.meta.url).href,_v=new URL(`special_a_08-h8da5kzY.webp`,import.meta.url).href,vv=new URL(`special_a_09-BIktWYK0.webp`,import.meta.url).href,yv=new URL(`special_a_10-BF_RRD7c.webp`,import.meta.url).href,bv=new URL(`special_a_11-C5mPxYTH.webp`,import.meta.url).href,xv=new URL(`special_a_12-CFXRrNgT.webp`,import.meta.url).href,Sv=new URL(`special_b_01-B0UHcUTj.webp`,import.meta.url).href,Cv=new URL(`special_b_02-BoteG1dB.webp`,import.meta.url).href,wv=new URL(`special_b_03-ByBwszuG.webp`,import.meta.url).href,Tv=new URL(`special_b_04-C7IfaVND.webp`,import.meta.url).href,Ev=new URL(`special_b_05-C-dtWBMQ.webp`,import.meta.url).href,ey=new URL(`special_b_06-CuqEZbaB.webp`,import.meta.url).href,ty=new URL(`special_b_07-Da0IO9mK.webp`,import.meta.url).href,ny=new URL(`special_b_08-rF9UGgkw.webp`,import.meta.url).href,ry=new URL(`special_b_09-9ojfHFoM.webp`,import.meta.url).href,iy=new URL(`special_b_10-DOGl6lwn.webp`,import.meta.url).href,ay=new URL(`special_b_11-IGXXAwKT.webp`,import.meta.url).href,oy=new URL(`special_b_12-DuLRSImI.webp`,import.meta.url).href,sy=new URL(`goblin_grunt_a_01-GUNzuXBn.webp`,import.meta.url).href,cy=new URL(`goblin_grunt_a_02-B8qkAUnI.webp`,import.meta.url).href,ly=new URL(`goblin_grunt_a_03-qViVgdZQ.webp`,import.meta.url).href,uy=new URL(`goblin_grunt_a_04-BkwOzkfE.webp`,import.meta.url).href,dy=new URL(`goblin_grunt_a_05-Ci4MBqos.webp`,import.meta.url).href,fy=new URL(`goblin_grunt_a_06-rvBB72nc.webp`,import.meta.url).href,py=new URL(`goblin_grunt_a_07-CzXIpn6z.webp`,import.meta.url).href,my=new URL(`goblin_grunt_a_08-CbAR7mG0.webp`,import.meta.url).href,hy=new URL(`goblin_grunt_a_09-BlmTRXTA.webp`,import.meta.url).href,gy=new URL(`goblin_grunt_a_10-CV4K9h_Z.webp`,import.meta.url).href,_y=new URL(`goblin_grunt_a_11-dCm83mgl.webp`,import.meta.url).href,vy=new URL(`goblin_grunt_a_12--TlNH784.webp`,import.meta.url).href,yy=new URL(`goblin_grunt_b_01-DPEKlGJB.webp`,import.meta.url).href,by=new URL(`goblin_grunt_b_02-BBhcHKZS.webp`,import.meta.url).href,xy=new URL(`goblin_grunt_b_03-D_VjKQlS.webp`,import.meta.url).href,Sy=new URL(`goblin_grunt_b_04-BhYikTb3.webp`,import.meta.url).href,Cy=new URL(`goblin_grunt_b_05-Cmc5bEzJ.webp`,import.meta.url).href,K=new URL(`goblin_grunt_b_06-bbu7CL-X.webp`,import.meta.url).href,q=new URL(`goblin_grunt_b_07-BKiOvNtP.webp`,import.meta.url).href,J=new URL(`goblin_grunt_b_08-B_nRoin6.webp`,import.meta.url).href,Y=new URL(`goblin_grunt_b_09-B2Rtet78.webp`,import.meta.url).href,X=new URL(`goblin_grunt_b_10-CFblmAzA.webp`,import.meta.url).href,wy=new URL(`goblin_grunt_b_11-APh0jjMq.webp`,import.meta.url).href,Ty=new URL(`goblin_grunt_b_12-kyIJAPGT.webp`,import.meta.url).href,Ey=new URL(`goblin_shaman_a_01-DfFVz7oW.webp`,import.meta.url).href,e2=new URL(`goblin_shaman_a_02-4KZg0GrN.webp`,import.meta.url).href,t2=new URL(`goblin_shaman_a_03-alZtI9-i.webp`,import.meta.url).href,n2=new URL(`goblin_shaman_a_04-BFYR8pA3.webp`,import.meta.url).href,r2=new URL(`goblin_shaman_a_05-B4BmFOUs.webp`,import.meta.url).href,i2=new URL(`goblin_shaman_a_06-CpjxPXnq.webp`,import.meta.url).href,a2=new URL(`goblin_shaman_a_07-iGEMYlzK.webp`,import.meta.url).href,o2=new URL(`goblin_shaman_a_08-Ccz44wY5.webp`,import.meta.url).href,s2=new URL(`goblin_shaman_a_09-Dv9jTez_.webp`,import.meta.url).href,c2=new URL(`goblin_shaman_a_10-VpBUu3FN.webp`,import.meta.url).href,l2=new URL(`goblin_shaman_a_11-FuckRzWc.webp`,import.meta.url).href,u2=new URL(`goblin_shaman_a_12-xqgcEgDO.webp`,import.meta.url).href,d2=new URL(`goblin_shaman_b_01-BOdK17eJ.webp`,import.meta.url).href,f2=new URL(`goblin_shaman_b_02-C7GMscrk.webp`,import.meta.url).href,p2=new URL(`goblin_shaman_b_03-BK6XmCi0.webp`,import.meta.url).href,m2=new URL(`goblin_shaman_b_04-igMqyf6p.webp`,import.meta.url).href,h2=new URL(`goblin_shaman_b_05-CI9eIQGn.webp`,import.meta.url).href,g2=new URL(`goblin_shaman_b_06-DikW_SnY.webp`,import.meta.url).href,_2=new URL(`goblin_shaman_b_07-B5L4oWPi.webp`,import.meta.url).href,v2=new URL(`goblin_shaman_b_08-Dw2chI0Y.webp`,import.meta.url).href,y2=new URL(`goblin_shaman_b_09-CUM0g5C_.webp`,import.meta.url).href,b2=new URL(`goblin_shaman_b_10-oM6k4Peh.webp`,import.meta.url).href,x2=new URL(`goblin_shaman_b_11-Go0fxwza.webp`,import.meta.url).href,S2=new URL(`goblin_shaman_b_12-Byjy9SIs.webp`,import.meta.url).href,C2=new URL(`imp_marketing_a_01-D325QUnv.webp`,import.meta.url).href,w2=new URL(`imp_marketing_a_02-CaaYX7hS.webp`,import.meta.url).href,T2=new URL(`imp_marketing_a_03-Bs7VLipx.webp`,import.meta.url).href,E2=new URL(`imp_marketing_a_04-DGviS2Kt.webp`,import.meta.url).href,e4=new URL(`imp_marketing_a_05-BLK8wxrl.webp`,import.meta.url).href,t4=new URL(`imp_marketing_a_06-DDVv2Qq5.webp`,import.meta.url).href,n4=new URL(`imp_marketing_a_07-DLMlUby0.webp`,import.meta.url).href,r4=new URL(`imp_marketing_a_08-BIS8vRgx.webp`,import.meta.url).href,i4=new URL(`imp_marketing_a_09-BxEzXT32.webp`,import.meta.url).href,a4=new URL(`imp_marketing_a_10--Zh-jPC1.webp`,import.meta.url).href,o4=new URL(`imp_marketing_a_11-CNCsueeC.webp`,import.meta.url).href,s4=new URL(`imp_marketing_a_12-CJD3o1J5.webp`,import.meta.url).href,c4=new URL(`imp_marketing_b_01-QMvxkLNr.webp`,import.meta.url).href,l4=new URL(`imp_marketing_b_02-bh79xROd.webp`,import.meta.url).href,u4=new URL(`imp_marketing_b_03-vRN0-8J1.webp`,import.meta.url).href,d4=new URL(`imp_marketing_b_04-Bnfx3Zsw.webp`,import.meta.url).href,f4=new URL(`imp_marketing_b_05-CxB9CXZt.webp`,import.meta.url).href,p4=new URL(`imp_marketing_b_06-DxzDMfA8.webp`,import.meta.url).href,m4=new URL(`imp_marketing_b_07-CQxnrbng.webp`,import.meta.url).href,h4=new URL(`imp_marketing_b_08-Bxrq9v-Z.webp`,import.meta.url).href,g4=new URL(`imp_marketing_b_09-D6FQwd6D.webp`,import.meta.url).href,_4=new URL(`imp_marketing_b_10-CntTZbVY.webp`,import.meta.url).href,v4=new URL(`imp_marketing_b_11-DoRonwZS.webp`,import.meta.url).href,y4=new URL(`imp_marketing_b_12-DdJ3xpiT.webp`,import.meta.url).href,b4=new URL(`skeleton_clerk_a_01-BH-BcsGU.webp`,import.meta.url).href,x4=new URL(`skeleton_clerk_a_02-CmxptJFj.webp`,import.meta.url).href,S4=new URL(`skeleton_clerk_a_03-DQv96oZv.webp`,import.meta.url).href,C4=new URL(`skeleton_clerk_a_04-DBlSeMMv.webp`,import.meta.url).href,w4=new URL(`skeleton_clerk_a_05-C9jAiPZt.webp`,import.meta.url).href,T4=new URL(`skeleton_clerk_a_06-C4BrxKO0.webp`,import.meta.url).href,E4=new URL(`skeleton_clerk_a_07-DMTquZ8C.webp`,import.meta.url).href,e3=new URL(`skeleton_clerk_a_08-BCGUWwUi.webp`,import.meta.url).href,t3=new URL(`skeleton_clerk_a_09-D4Y66VzN.webp`,import.meta.url).href,n3=new URL(`skeleton_clerk_a_10-DiVZthkb.webp`,import.meta.url).href,r3=new URL(`skeleton_clerk_a_11-CUCZnbxP.webp`,import.meta.url).href,i3=new URL(`skeleton_clerk_a_12-DHWlztWm.webp`,import.meta.url).href,a3=new URL(`skeleton_clerk_b_01-DWJlCZu5.webp`,import.meta.url).href,o3=new URL(`skeleton_clerk_b_02-CprzU8ua.webp`,import.meta.url).href,s3=new URL(`skeleton_clerk_b_03-UpyZ_Z92.webp`,import.meta.url).href,c3=new URL(`skeleton_clerk_b_04-CokiobI0.webp`,import.meta.url).href,l3=new URL(`skeleton_clerk_b_05-DwqfgaHM.webp`,import.meta.url).href,Z=new URL(`skeleton_clerk_b_06-Cmd1lzhK.webp`,import.meta.url).href,u3=new URL(`skeleton_clerk_b_07-CAJ5Yqbv.webp`,import.meta.url).href,d3=new URL(`skeleton_clerk_b_08-Ce744aiA.webp`,import.meta.url).href,f3=new URL(`skeleton_clerk_b_09-CM5noKfi.webp`,import.meta.url).href,p3=new URL(`skeleton_clerk_b_10-FxpKeaN_.webp`,import.meta.url).href,m3=new URL(`skeleton_clerk_b_11-UZY-UlHH.webp`,import.meta.url).href,h3=new URL(`skeleton_clerk_b_12-CTmcIDfk.webp`,import.meta.url).href,g3=new URL(`slime_intern_a_01-CO63tGBE.webp`,import.meta.url).href,_3=new URL(`slime_intern_a_02-Bb7lrSW0.webp`,import.meta.url).href,v3=new URL(`slime_intern_a_03-B_1QaDmj.webp`,import.meta.url).href,y3=new URL(`slime_intern_a_04-CqbzWNKq.webp`,import.meta.url).href,b3=new URL(`slime_intern_a_05-CmMMwUep.webp`,import.meta.url).href,x3=new URL(`slime_intern_a_06-1799dre6.webp`,import.meta.url).href,S3=new URL(`slime_intern_a_07-BGLi091_.webp`,import.meta.url).href,C3=new URL(`slime_intern_a_08-DfNZo_C8.webp`,import.meta.url).href,w3=new URL(`slime_intern_a_09-DeeDv7hP.webp`,import.meta.url).href,T3=new URL(`slime_intern_a_10-mTuxOTUC.webp`,import.meta.url).href,E3=new URL(`slime_intern_a_11-BlOCCr2M.webp`,import.meta.url).href,e6=new URL(`slime_intern_a_12-W6dYac8H.webp`,import.meta.url).href,t6=new URL(`slime_intern_b_01-BohZWPkj.webp`,import.meta.url).href,n6=new URL(`slime_intern_b_02-DAwi5erk.webp`,import.meta.url).href,r6=new URL(`slime_intern_b_03-CtND3X-R.webp`,import.meta.url).href,i6=new URL(`slime_intern_b_04-YvwKdGib.webp`,import.meta.url).href,a6=new URL(`slime_intern_b_05-DVTZyVne.webp`,import.meta.url).href,o6=new URL(`slime_intern_b_06-ZpHj0hrM.webp`,import.meta.url).href,s6=new URL(`slime_intern_b_07-DbJBThA7.webp`,import.meta.url).href,c6=new URL(`slime_intern_b_08-D9v9Srwx.webp`,import.meta.url).href,Q=new URL(`slime_intern_b_09-Z4VL_-dD.webp`,import.meta.url).href,l6=new URL(`slime_intern_b_10-CJspm4Wg.webp`,import.meta.url).href,u6=new URL(`slime_intern_b_11-DkAW-FmJ.webp`,import.meta.url).href,d6=new URL(`slime_intern_b_12-Drih9sKC.webp`,import.meta.url).href,f6=new URL(`basement-battle-BdNyFUra.webp`,import.meta.url).href,p6=new URL(`crypt-campfire-BmzbthWD.webp`,import.meta.url).href,m6=new URL(`crypt-card_shrine-BLF7nxkG.webp`,import.meta.url).href,h6=new URL(`crypt-minion_room-DNCjcJis.webp`,import.meta.url).href,g6=new URL(`crypt-shrine-C-B2bO66.webp`,import.meta.url).href,_6=new URL(`crypt-start-CebSroQP.webp`,import.meta.url).href,v6=new URL(`crypt-trap-C3qe5CNK.webp`,import.meta.url).href,y6=new URL(`crypt-vault-CGxJ4rco.webp`,import.meta.url).href,b6=Object.assign({"../art/v05/boardkit/crypt_floor.webp":lp,"../art/v05/boardkit/crypt_slab_plain.webp":up,"../art/v05/characters/barbarian_a_01.webp":dp,"../art/v05/characters/barbarian_a_02.webp":H,"../art/v05/characters/barbarian_a_03.webp":U,"../art/v05/characters/barbarian_a_04.webp":fp,"../art/v05/characters/barbarian_a_05.webp":pp,"../art/v05/characters/barbarian_a_06.webp":mp,"../art/v05/characters/barbarian_a_07.webp":hp,"../art/v05/characters/barbarian_a_08.webp":gp,"../art/v05/characters/barbarian_a_09.webp":_p,"../art/v05/characters/barbarian_a_10.webp":vp,"../art/v05/characters/barbarian_a_11.webp":yp,"../art/v05/characters/barbarian_a_12.webp":bp,"../art/v05/characters/barbarian_b_01.webp":xp,"../art/v05/characters/barbarian_b_02.webp":Sp,"../art/v05/characters/barbarian_b_03.webp":Cp,"../art/v05/characters/barbarian_b_04.webp":wp,"../art/v05/characters/barbarian_b_05.webp":Tp,"../art/v05/characters/barbarian_b_06.webp":Ep,"../art/v05/characters/barbarian_b_07.webp":em,"../art/v05/characters/barbarian_b_08.webp":tm,"../art/v05/characters/barbarian_b_09.webp":nm,"../art/v05/characters/barbarian_b_10.webp":rm,"../art/v05/characters/barbarian_b_11.webp":im,"../art/v05/characters/barbarian_b_12.webp":am,"../art/v05/characters/bard_a_01.webp":om,"../art/v05/characters/bard_a_02.webp":sm,"../art/v05/characters/bard_a_03.webp":cm,"../art/v05/characters/bard_a_04.webp":lm,"../art/v05/characters/bard_a_05.webp":um,"../art/v05/characters/bard_a_06.webp":dm,"../art/v05/characters/bard_a_07.webp":fm,"../art/v05/characters/bard_a_08.webp":pm,"../art/v05/characters/bard_a_09.webp":mm,"../art/v05/characters/bard_a_10.webp":hm,"../art/v05/characters/bard_a_11.webp":gm,"../art/v05/characters/bard_a_12.webp":_m,"../art/v05/characters/bard_b_01.webp":vm,"../art/v05/characters/bard_b_02.webp":ym,"../art/v05/characters/bard_b_03.webp":bm,"../art/v05/characters/bard_b_04.webp":xm,"../art/v05/characters/bard_b_05.webp":Sm,"../art/v05/characters/bard_b_06.webp":Cm,"../art/v05/characters/bard_b_07.webp":wm,"../art/v05/characters/bard_b_08.webp":Tm,"../art/v05/characters/bard_b_09.webp":Em,"../art/v05/characters/bard_b_10.webp":eh,"../art/v05/characters/bard_b_11.webp":th,"../art/v05/characters/bard_b_12.webp":nh,"../art/v05/characters/cleric_a_01.webp":rh,"../art/v05/characters/cleric_a_02.webp":ih,"../art/v05/characters/cleric_a_03.webp":ah,"../art/v05/characters/cleric_a_04.webp":oh,"../art/v05/characters/cleric_a_05.webp":sh,"../art/v05/characters/cleric_a_06.webp":ch,"../art/v05/characters/cleric_a_07.webp":lh,"../art/v05/characters/cleric_a_08.webp":uh,"../art/v05/characters/cleric_a_09.webp":dh,"../art/v05/characters/cleric_a_10.webp":fh,"../art/v05/characters/cleric_a_11.webp":ph,"../art/v05/characters/cleric_a_12.webp":mh,"../art/v05/characters/cleric_b_01.webp":hh,"../art/v05/characters/cleric_b_02.webp":gh,"../art/v05/characters/cleric_b_03.webp":_h,"../art/v05/characters/cleric_b_04.webp":vh,"../art/v05/characters/cleric_b_05.webp":yh,"../art/v05/characters/cleric_b_06.webp":bh,"../art/v05/characters/cleric_b_07.webp":xh,"../art/v05/characters/cleric_b_08.webp":Sh,"../art/v05/characters/cleric_b_09.webp":Ch,"../art/v05/characters/cleric_b_10.webp":wh,"../art/v05/characters/cleric_b_11.webp":Th,"../art/v05/characters/cleric_b_12.webp":Eh,"../art/v05/characters/knight_a_01.webp":eg,"../art/v05/characters/knight_a_02.webp":tg,"../art/v05/characters/knight_a_03.webp":ng,"../art/v05/characters/knight_a_04.webp":rg,"../art/v05/characters/knight_a_05.webp":ig,"../art/v05/characters/knight_a_06.webp":ag,"../art/v05/characters/knight_a_07.webp":og,"../art/v05/characters/knight_a_08.webp":sg,"../art/v05/characters/knight_a_09.webp":cg,"../art/v05/characters/knight_a_10.webp":lg,"../art/v05/characters/knight_a_11.webp":ug,"../art/v05/characters/knight_a_12.webp":dg,"../art/v05/characters/knight_b_01.webp":fg,"../art/v05/characters/knight_b_02.webp":pg,"../art/v05/characters/knight_b_03.webp":mg,"../art/v05/characters/knight_b_04.webp":hg,"../art/v05/characters/knight_b_05.webp":gg,"../art/v05/characters/knight_b_06.webp":_g,"../art/v05/characters/knight_b_07.webp":vg,"../art/v05/characters/knight_b_08.webp":yg,"../art/v05/characters/knight_b_09.webp":bg,"../art/v05/characters/knight_b_10.webp":xg,"../art/v05/characters/knight_b_11.webp":Sg,"../art/v05/characters/knight_b_12.webp":Cg,"../art/v05/characters/mage_a_01.webp":wg,"../art/v05/characters/mage_a_02.webp":Tg,"../art/v05/characters/mage_a_03.webp":Eg,"../art/v05/characters/mage_a_04.webp":e_,"../art/v05/characters/mage_a_05.webp":t_,"../art/v05/characters/mage_a_06.webp":n_,"../art/v05/characters/mage_a_07.webp":r_,"../art/v05/characters/mage_a_08.webp":i_,"../art/v05/characters/mage_a_09.webp":a_,"../art/v05/characters/mage_a_10.webp":o_,"../art/v05/characters/mage_a_11.webp":s_,"../art/v05/characters/mage_a_12.webp":c_,"../art/v05/characters/mage_b_01.webp":l_,"../art/v05/characters/mage_b_02.webp":u_,"../art/v05/characters/mage_b_03.webp":d_,"../art/v05/characters/mage_b_04.webp":f_,"../art/v05/characters/mage_b_05.webp":p_,"../art/v05/characters/mage_b_06.webp":m_,"../art/v05/characters/mage_b_07.webp":h_,"../art/v05/characters/mage_b_08.webp":g_,"../art/v05/characters/mage_b_09.webp":__,"../art/v05/characters/mage_b_10.webp":v_,"../art/v05/characters/mage_b_11.webp":y_,"../art/v05/characters/mage_b_12.webp":b_,"../art/v05/characters/paladin_a_01.webp":x_,"../art/v05/characters/paladin_a_02.webp":S_,"../art/v05/characters/paladin_a_03.webp":C_,"../art/v05/characters/paladin_a_04.webp":w_,"../art/v05/characters/paladin_a_05.webp":T_,"../art/v05/characters/paladin_a_06.webp":E_,"../art/v05/characters/paladin_a_07.webp":e1,"../art/v05/characters/paladin_a_08.webp":t1,"../art/v05/characters/paladin_a_09.webp":n1,"../art/v05/characters/paladin_a_10.webp":r1,"../art/v05/characters/paladin_a_11.webp":i1,"../art/v05/characters/paladin_a_12.webp":a1,"../art/v05/characters/paladin_b_01.webp":o1,"../art/v05/characters/paladin_b_02.webp":s1,"../art/v05/characters/paladin_b_03.webp":c1,"../art/v05/characters/paladin_b_04.webp":l1,"../art/v05/characters/paladin_b_05.webp":u1,"../art/v05/characters/paladin_b_06.webp":d1,"../art/v05/characters/paladin_b_07.webp":f1,"../art/v05/characters/paladin_b_08.webp":p1,"../art/v05/characters/paladin_b_09.webp":m1,"../art/v05/characters/paladin_b_10.webp":W,"../art/v05/characters/paladin_b_11.webp":h1,"../art/v05/characters/paladin_b_12.webp":g1,"../art/v05/characters/ranger_a_01.webp":_1,"../art/v05/characters/ranger_a_02.webp":v1,"../art/v05/characters/ranger_a_03.webp":y1,"../art/v05/characters/ranger_a_04.webp":b1,"../art/v05/characters/ranger_a_05.webp":x1,"../art/v05/characters/ranger_a_06.webp":S1,"../art/v05/characters/ranger_a_07.webp":C1,"../art/v05/characters/ranger_a_08.webp":w1,"../art/v05/characters/ranger_a_09.webp":T1,"../art/v05/characters/ranger_a_10.webp":E1,"../art/v05/characters/ranger_a_11.webp":e0,"../art/v05/characters/ranger_a_12.webp":t0,"../art/v05/characters/ranger_b_01.webp":n0,"../art/v05/characters/ranger_b_02.webp":r0,"../art/v05/characters/ranger_b_03.webp":i0,"../art/v05/characters/ranger_b_04.webp":a0,"../art/v05/characters/ranger_b_05.webp":o0,"../art/v05/characters/ranger_b_06.webp":s0,"../art/v05/characters/ranger_b_07.webp":c0,"../art/v05/characters/ranger_b_08.webp":l0,"../art/v05/characters/ranger_b_09.webp":u0,"../art/v05/characters/ranger_b_10.webp":d0,"../art/v05/characters/ranger_b_11.webp":f0,"../art/v05/characters/ranger_b_12.webp":p0,"../art/v05/characters/rogue_a_01.webp":m0,"../art/v05/characters/rogue_a_02.webp":h0,"../art/v05/characters/rogue_a_03.webp":g0,"../art/v05/characters/rogue_a_04.webp":_0,"../art/v05/characters/rogue_a_05.webp":v0,"../art/v05/characters/rogue_a_06.webp":y0,"../art/v05/characters/rogue_a_07.webp":b0,"../art/v05/characters/rogue_a_08.webp":x0,"../art/v05/characters/rogue_a_09.webp":S0,"../art/v05/characters/rogue_a_10.webp":C0,"../art/v05/characters/rogue_a_11.webp":w0,"../art/v05/characters/rogue_a_12.webp":T0,"../art/v05/characters/rogue_b_01.webp":E0,"../art/v05/characters/rogue_b_02.webp":ev,"../art/v05/characters/rogue_b_03.webp":tv,"../art/v05/characters/rogue_b_04.webp":G,"../art/v05/characters/rogue_b_05.webp":nv,"../art/v05/characters/rogue_b_06.webp":rv,"../art/v05/characters/rogue_b_07.webp":iv,"../art/v05/characters/rogue_b_08.webp":av,"../art/v05/characters/rogue_b_09.webp":ov,"../art/v05/characters/rogue_b_10.webp":sv,"../art/v05/characters/rogue_b_11.webp":cv,"../art/v05/characters/rogue_b_12.webp":lv,"../art/v05/characters/special_a_01.webp":uv,"../art/v05/characters/special_a_02.webp":dv,"../art/v05/characters/special_a_03.webp":fv,"../art/v05/characters/special_a_04.webp":pv,"../art/v05/characters/special_a_05.webp":mv,"../art/v05/characters/special_a_06.webp":hv,"../art/v05/characters/special_a_07.webp":gv,"../art/v05/characters/special_a_08.webp":_v,"../art/v05/characters/special_a_09.webp":vv,"../art/v05/characters/special_a_10.webp":yv,"../art/v05/characters/special_a_11.webp":bv,"../art/v05/characters/special_a_12.webp":xv,"../art/v05/characters/special_b_01.webp":Sv,"../art/v05/characters/special_b_02.webp":Cv,"../art/v05/characters/special_b_03.webp":wv,"../art/v05/characters/special_b_04.webp":Tv,"../art/v05/characters/special_b_05.webp":Ev,"../art/v05/characters/special_b_06.webp":ey,"../art/v05/characters/special_b_07.webp":ty,"../art/v05/characters/special_b_08.webp":ny,"../art/v05/characters/special_b_09.webp":ry,"../art/v05/characters/special_b_10.webp":iy,"../art/v05/characters/special_b_11.webp":ay,"../art/v05/characters/special_b_12.webp":oy,"../art/v05/monsters/goblin_grunt_a_01.webp":sy,"../art/v05/monsters/goblin_grunt_a_02.webp":cy,"../art/v05/monsters/goblin_grunt_a_03.webp":ly,"../art/v05/monsters/goblin_grunt_a_04.webp":uy,"../art/v05/monsters/goblin_grunt_a_05.webp":dy,"../art/v05/monsters/goblin_grunt_a_06.webp":fy,"../art/v05/monsters/goblin_grunt_a_07.webp":py,"../art/v05/monsters/goblin_grunt_a_08.webp":my,"../art/v05/monsters/goblin_grunt_a_09.webp":hy,"../art/v05/monsters/goblin_grunt_a_10.webp":gy,"../art/v05/monsters/goblin_grunt_a_11.webp":_y,"../art/v05/monsters/goblin_grunt_a_12.webp":vy,"../art/v05/monsters/goblin_grunt_b_01.webp":yy,"../art/v05/monsters/goblin_grunt_b_02.webp":by,"../art/v05/monsters/goblin_grunt_b_03.webp":xy,"../art/v05/monsters/goblin_grunt_b_04.webp":Sy,"../art/v05/monsters/goblin_grunt_b_05.webp":Cy,"../art/v05/monsters/goblin_grunt_b_06.webp":K,"../art/v05/monsters/goblin_grunt_b_07.webp":q,"../art/v05/monsters/goblin_grunt_b_08.webp":J,"../art/v05/monsters/goblin_grunt_b_09.webp":Y,"../art/v05/monsters/goblin_grunt_b_10.webp":X,"../art/v05/monsters/goblin_grunt_b_11.webp":wy,"../art/v05/monsters/goblin_grunt_b_12.webp":Ty,"../art/v05/monsters/goblin_shaman_a_01.webp":Ey,"../art/v05/monsters/goblin_shaman_a_02.webp":e2,"../art/v05/monsters/goblin_shaman_a_03.webp":t2,"../art/v05/monsters/goblin_shaman_a_04.webp":n2,"../art/v05/monsters/goblin_shaman_a_05.webp":r2,"../art/v05/monsters/goblin_shaman_a_06.webp":i2,"../art/v05/monsters/goblin_shaman_a_07.webp":a2,"../art/v05/monsters/goblin_shaman_a_08.webp":o2,"../art/v05/monsters/goblin_shaman_a_09.webp":s2,"../art/v05/monsters/goblin_shaman_a_10.webp":c2,"../art/v05/monsters/goblin_shaman_a_11.webp":l2,"../art/v05/monsters/goblin_shaman_a_12.webp":u2,"../art/v05/monsters/goblin_shaman_b_01.webp":d2,"../art/v05/monsters/goblin_shaman_b_02.webp":f2,"../art/v05/monsters/goblin_shaman_b_03.webp":p2,"../art/v05/monsters/goblin_shaman_b_04.webp":m2,"../art/v05/monsters/goblin_shaman_b_05.webp":h2,"../art/v05/monsters/goblin_shaman_b_06.webp":g2,"../art/v05/monsters/goblin_shaman_b_07.webp":_2,"../art/v05/monsters/goblin_shaman_b_08.webp":v2,"../art/v05/monsters/goblin_shaman_b_09.webp":y2,"../art/v05/monsters/goblin_shaman_b_10.webp":b2,"../art/v05/monsters/goblin_shaman_b_11.webp":x2,"../art/v05/monsters/goblin_shaman_b_12.webp":S2,"../art/v05/monsters/imp_marketing_a_01.webp":C2,"../art/v05/monsters/imp_marketing_a_02.webp":w2,"../art/v05/monsters/imp_marketing_a_03.webp":T2,"../art/v05/monsters/imp_marketing_a_04.webp":E2,"../art/v05/monsters/imp_marketing_a_05.webp":e4,"../art/v05/monsters/imp_marketing_a_06.webp":t4,"../art/v05/monsters/imp_marketing_a_07.webp":n4,"../art/v05/monsters/imp_marketing_a_08.webp":r4,"../art/v05/monsters/imp_marketing_a_09.webp":i4,"../art/v05/monsters/imp_marketing_a_10.webp":a4,"../art/v05/monsters/imp_marketing_a_11.webp":o4,"../art/v05/monsters/imp_marketing_a_12.webp":s4,"../art/v05/monsters/imp_marketing_b_01.webp":c4,"../art/v05/monsters/imp_marketing_b_02.webp":l4,"../art/v05/monsters/imp_marketing_b_03.webp":u4,"../art/v05/monsters/imp_marketing_b_04.webp":d4,"../art/v05/monsters/imp_marketing_b_05.webp":f4,"../art/v05/monsters/imp_marketing_b_06.webp":p4,"../art/v05/monsters/imp_marketing_b_07.webp":m4,"../art/v05/monsters/imp_marketing_b_08.webp":h4,"../art/v05/monsters/imp_marketing_b_09.webp":g4,"../art/v05/monsters/imp_marketing_b_10.webp":_4,"../art/v05/monsters/imp_marketing_b_11.webp":v4,"../art/v05/monsters/imp_marketing_b_12.webp":y4,"../art/v05/monsters/skeleton_clerk_a_01.webp":b4,"../art/v05/monsters/skeleton_clerk_a_02.webp":x4,"../art/v05/monsters/skeleton_clerk_a_03.webp":S4,"../art/v05/monsters/skeleton_clerk_a_04.webp":C4,"../art/v05/monsters/skeleton_clerk_a_05.webp":w4,"../art/v05/monsters/skeleton_clerk_a_06.webp":T4,"../art/v05/monsters/skeleton_clerk_a_07.webp":E4,"../art/v05/monsters/skeleton_clerk_a_08.webp":e3,"../art/v05/monsters/skeleton_clerk_a_09.webp":t3,"../art/v05/monsters/skeleton_clerk_a_10.webp":n3,"../art/v05/monsters/skeleton_clerk_a_11.webp":r3,"../art/v05/monsters/skeleton_clerk_a_12.webp":i3,"../art/v05/monsters/skeleton_clerk_b_01.webp":a3,"../art/v05/monsters/skeleton_clerk_b_02.webp":o3,"../art/v05/monsters/skeleton_clerk_b_03.webp":s3,"../art/v05/monsters/skeleton_clerk_b_04.webp":c3,"../art/v05/monsters/skeleton_clerk_b_05.webp":l3,"../art/v05/monsters/skeleton_clerk_b_06.webp":Z,"../art/v05/monsters/skeleton_clerk_b_07.webp":u3,"../art/v05/monsters/skeleton_clerk_b_08.webp":d3,"../art/v05/monsters/skeleton_clerk_b_09.webp":f3,"../art/v05/monsters/skeleton_clerk_b_10.webp":p3,"../art/v05/monsters/skeleton_clerk_b_11.webp":m3,"../art/v05/monsters/skeleton_clerk_b_12.webp":h3,"../art/v05/monsters/slime_intern_a_01.webp":g3,"../art/v05/monsters/slime_intern_a_02.webp":_3,"../art/v05/monsters/slime_intern_a_03.webp":v3,"../art/v05/monsters/slime_intern_a_04.webp":y3,"../art/v05/monsters/slime_intern_a_05.webp":b3,"../art/v05/monsters/slime_intern_a_06.webp":x3,"../art/v05/monsters/slime_intern_a_07.webp":S3,"../art/v05/monsters/slime_intern_a_08.webp":C3,"../art/v05/monsters/slime_intern_a_09.webp":w3,"../art/v05/monsters/slime_intern_a_10.webp":T3,"../art/v05/monsters/slime_intern_a_11.webp":E3,"../art/v05/monsters/slime_intern_a_12.webp":e6,"../art/v05/monsters/slime_intern_b_01.webp":t6,"../art/v05/monsters/slime_intern_b_02.webp":n6,"../art/v05/monsters/slime_intern_b_03.webp":r6,"../art/v05/monsters/slime_intern_b_04.webp":i6,"../art/v05/monsters/slime_intern_b_05.webp":a6,"../art/v05/monsters/slime_intern_b_06.webp":o6,"../art/v05/monsters/slime_intern_b_07.webp":s6,"../art/v05/monsters/slime_intern_b_08.webp":c6,"../art/v05/monsters/slime_intern_b_09.webp":Q,"../art/v05/monsters/slime_intern_b_10.webp":l6,"../art/v05/monsters/slime_intern_b_11.webp":u6,"../art/v05/monsters/slime_intern_b_12.webp":d6,"../art/v05/stages/basement-battle.webp":f6,"../art/v05/tiles/crypt-campfire.webp":p6,"../art/v05/tiles/crypt-card_shrine.webp":m6,"../art/v05/tiles/crypt-minion_room.webp":h6,"../art/v05/tiles/crypt-shrine.webp":g6,"../art/v05/tiles/crypt-start.webp":_6,"../art/v05/tiles/crypt-trap.webp":v6,"../art/v05/tiles/crypt-vault.webp":y6}),x6=(e,t)=>b6[`../art/v05/${e}/${t}.webp`],$=new Set(Object.entries({adventurers:[`barbarian`,`bard`,`champion_archmage`,`champion_bard`,`champion_paladin`,`cleric`,`knight`,`mage`,`paladin`,`ranger`,`rogue`],monsters:[`goblin_grunt`,`goblin_shaman`,`imp_marketing`,`mimic_accountant`,`ogre_bouncer`,`skeleton_clerk`,`slime_intern`,`spider_hr`],"v05/adventurers":[`barbarian_2`,`bard_2`,`cleric_2`,`knight_2`,`mage_2`,`paladin_2`,`ranger_2`,`rogue_2`],"v05/bestiary":[`accessory_epic`,`accessory_legendary`,`accessory_mythic`,`accessory_rare`,`accessory_uncommon`,`wing_board`,`wing_crew`,`wing_grades`,`wing_sites`,`wing_visitors`],"v05/characters":`barbarian_a_01.barbarian_a_02.barbarian_a_03.barbarian_a_04.barbarian_a_05.barbarian_a_06.barbarian_a_07.barbarian_a_08.barbarian_a_09.barbarian_a_10.barbarian_a_11.barbarian_a_12.barbarian_b_01.barbarian_b_02.barbarian_b_03.barbarian_b_04.barbarian_b_05.barbarian_b_06.barbarian_b_07.barbarian_b_08.barbarian_b_09.barbarian_b_10.barbarian_b_11.barbarian_b_12.bard_a_01.bard_a_02.bard_a_03.bard_a_04.bard_a_05.bard_a_06.bard_a_07.bard_a_08.bard_a_09.bard_a_10.bard_a_11.bard_a_12.bard_b_01.bard_b_02.bard_b_03.bard_b_04.bard_b_05.bard_b_06.bard_b_07.bard_b_08.bard_b_09.bard_b_10.bard_b_11.bard_b_12.cleric_a_01.cleric_a_02.cleric_a_03.cleric_a_04.cleric_a_05.cleric_a_06.cleric_a_07.cleric_a_08.cleric_a_09.cleric_a_10.cleric_a_11.cleric_a_12.cleric_b_01.cleric_b_02.cleric_b_03.cleric_b_04.cleric_b_05.cleric_b_06.cleric_b_07.cleric_b_08.cleric_b_09.cleric_b_10.cleric_b_11.cleric_b_12.knight_a_01.knight_a_02.knight_a_03.knight_a_04.knight_a_05.knight_a_06.knight_a_07.knight_a_08.knight_a_09.knight_a_10.knight_a_11.knight_a_12.knight_b_01.knight_b_02.knight_b_03.knight_b_04.knight_b_05.knight_b_06.knight_b_07.knight_b_08.knight_b_09.knight_b_10.knight_b_11.knight_b_12.mage_a_01.mage_a_02.mage_a_03.mage_a_04.mage_a_05.mage_a_06.mage_a_07.mage_a_08.mage_a_09.mage_a_10.mage_a_11.mage_a_12.mage_b_01.mage_b_02.mage_b_03.mage_b_04.mage_b_05.mage_b_06.mage_b_07.mage_b_08.mage_b_09.mage_b_10.mage_b_11.mage_b_12.paladin_a_01.paladin_a_02.paladin_a_03.paladin_a_04.paladin_a_05.paladin_a_06.paladin_a_07.paladin_a_08.paladin_a_09.paladin_a_10.paladin_a_11.paladin_a_12.paladin_b_01.paladin_b_02.paladin_b_03.paladin_b_04.paladin_b_05.paladin_b_06.paladin_b_07.paladin_b_08.paladin_b_09.paladin_b_10.paladin_b_11.paladin_b_12.ranger_a_01.ranger_a_02.ranger_a_03.ranger_a_04.ranger_a_05.ranger_a_06.ranger_a_07.ranger_a_08.ranger_a_09.ranger_a_10.ranger_a_11.ranger_a_12.ranger_b_01.ranger_b_02.ranger_b_03.ranger_b_04.ranger_b_05.ranger_b_06.ranger_b_07.ranger_b_08.ranger_b_09.ranger_b_10.ranger_b_11.ranger_b_12.rogue_a_01.rogue_a_02.rogue_a_03.rogue_a_04.rogue_a_05.rogue_a_06.rogue_a_07.rogue_a_08.rogue_a_09.rogue_a_10.rogue_a_11.rogue_a_12.rogue_b_01.rogue_b_02.rogue_b_03.rogue_b_04.rogue_b_05.rogue_b_06.rogue_b_07.rogue_b_08.rogue_b_09.rogue_b_10.rogue_b_11.rogue_b_12.special_a_01.special_a_02.special_a_03.special_a_04.special_a_05.special_a_06.special_a_07.special_a_08.special_a_09.special_a_10.special_a_11.special_a_12.special_b_01.special_b_02.special_b_03.special_b_04.special_b_05.special_b_06.special_b_07.special_b_08.special_b_09.special_b_10.special_b_11.special_b_12`.split(`.`),"v05/competitor":`agent_barbarian_a.agent_barbarian_b.agent_bard_a.agent_bard_b.agent_cleric_a.agent_cleric_b.agent_knight_a.agent_knight_b.agent_mage_a.agent_mage_b.agent_paladin_a.agent_paladin_b.agent_ranger_a.agent_ranger_b.agent_rogue_a.agent_rogue_b.bust_barbarian_a.bust_barbarian_b.bust_bard_a.bust_bard_b.bust_cleric_a.bust_cleric_b.bust_knight_a.bust_knight_b.bust_mage_a.bust_mage_b.bust_paladin_a.bust_paladin_b.bust_ranger_a.bust_ranger_b.bust_rogue_a.bust_rogue_b.ceo_brimstone_bust.ceo_gildmaw.ceo_gildmaw_bust.ceo_holdings.ceo_holdings_bust.ceo_ossuary.ceo_ossuary_bust.ceo_pandemonium.ceo_pandemonium_bust.ceo_slagworks.ceo_slagworks_bust.ceo_spire.ceo_spire_bust.ceo_undertow.ceo_undertow_bust.chaperone_kit.elite_kit`.split(`.`),"v05/directors":[`basement`,`callcentre`,`crypt`,`executive`,`foundry`,`hr`,`legal`,`marketing`,`parking`,`sewer`,`tower`,`vault`],"v05/events":[`icon-brownie_point`,`icon-raffle_ticket`,`icon-swag_bag`,`icon-ticket_stub`,`jackpot-big_bin`,`jackpot-discretionary_fund`,`jackpot-filing_cabinet`,`jackpot-podium`,`jackpot-punch_bowl`,`shredder-memo`,`sticker-agenda_item`,`sticker-budget_line`,`sticker-confidential_bin`,`sticker-party_invite`,`sticker-receipt`],"v05/monsters":`archdemon_vp_01.archdemon_vp_02.archdemon_vp_03.archdemon_vp_04.archdemon_vp_05.archdemon_vp_06.banshee_receptionist_01.banshee_receptionist_02.banshee_receptionist_03.banshee_receptionist_04.banshee_receptionist_05.banshee_receptionist_06.beholder_auditor_01.beholder_auditor_02.beholder_auditor_03.beholder_auditor_04.beholder_auditor_05.beholder_auditor_06.brimstone_golem_doorman_01.brimstone_golem_doorman_02.brimstone_golem_doorman_03.brimstone_golem_doorman_04.brimstone_golem_doorman_05.brimstone_golem_doorman_06.chimera_liaison_01.chimera_liaison_02.chimera_liaison_03.chimera_liaison_04.chimera_liaison_05.chimera_liaison_06.cultist_compliance_officer_01.cultist_compliance_officer_02.cultist_compliance_officer_03.cultist_compliance_officer_04.cultist_compliance_officer_05.cultist_compliance_officer_06.djinn_concierge_01.djinn_concierge_02.djinn_concierge_03.djinn_concierge_04.djinn_concierge_05.djinn_concierge_06.dragon_cfo_01.dragon_cfo_02.dragon_cfo_03.dragon_cfo_04.dragon_cfo_05.dragon_cfo_06.fallen_angel_chaplain_01.fallen_angel_chaplain_02.fallen_angel_chaplain_03.fallen_angel_chaplain_04.fallen_angel_chaplain_05.fallen_angel_chaplain_06.gargoyle_night_guard_01.gargoyle_night_guard_02.gargoyle_night_guard_03.gargoyle_night_guard_04.gargoyle_night_guard_05.gargoyle_night_guard_06.goblin_grunt_a_01.goblin_grunt_a_02.goblin_grunt_a_03.goblin_grunt_a_04.goblin_grunt_a_05.goblin_grunt_a_06.goblin_grunt_a_07.goblin_grunt_a_08.goblin_grunt_a_09.goblin_grunt_a_10.goblin_grunt_a_11.goblin_grunt_a_12.goblin_grunt_b_01.goblin_grunt_b_02.goblin_grunt_b_03.goblin_grunt_b_04.goblin_grunt_b_05.goblin_grunt_b_06.goblin_grunt_b_07.goblin_grunt_b_08.goblin_grunt_b_09.goblin_grunt_b_10.goblin_grunt_b_11.goblin_grunt_b_12.goblin_shaman_a_01.goblin_shaman_a_02.goblin_shaman_a_03.goblin_shaman_a_04.goblin_shaman_a_05.goblin_shaman_a_06.goblin_shaman_a_07.goblin_shaman_a_08.goblin_shaman_a_09.goblin_shaman_a_10.goblin_shaman_a_11.goblin_shaman_a_12.goblin_shaman_b_01.goblin_shaman_b_02.goblin_shaman_b_03.goblin_shaman_b_04.goblin_shaman_b_05.goblin_shaman_b_06.goblin_shaman_b_07.goblin_shaman_b_08.goblin_shaman_b_09.goblin_shaman_b_10.goblin_shaman_b_11.goblin_shaman_b_12.gremlin_it_01.gremlin_it_02.gremlin_it_03.gremlin_it_04.gremlin_it_05.gremlin_it_06.hellhound_courier_01.hellhound_courier_02.hellhound_courier_03.hellhound_courier_04.hellhound_courier_05.hellhound_courier_06.hydra_board_member_01.hydra_board_member_02.hydra_board_member_03.hydra_board_member_04.hydra_board_member_05.hydra_board_member_06.imp_marketing_a_01.imp_marketing_a_02.imp_marketing_a_03.imp_marketing_a_04.imp_marketing_a_05.imp_marketing_a_06.imp_marketing_a_07.imp_marketing_a_08.imp_marketing_a_09.imp_marketing_a_10.imp_marketing_a_11.imp_marketing_a_12.imp_marketing_b_01.imp_marketing_b_02.imp_marketing_b_03.imp_marketing_b_04.imp_marketing_b_05.imp_marketing_b_06.imp_marketing_b_07.imp_marketing_b_08.imp_marketing_b_09.imp_marketing_b_10.imp_marketing_b_11.imp_marketing_b_12.kobold_trap_technician_01.kobold_trap_technician_02.kobold_trap_technician_03.kobold_trap_technician_04.kobold_trap_technician_05.kobold_trap_technician_06.kraken_logistics_chief_01.kraken_logistics_chief_02.kraken_logistics_chief_03.kraken_logistics_chief_04.kraken_logistics_chief_05.kraken_logistics_chief_06.lich_accountant_01.lich_accountant_02.lich_accountant_03.lich_accountant_04.lich_accountant_05.lich_accountant_06.mimic_accountant_a_01.mimic_accountant_a_02.mimic_accountant_a_03.mimic_accountant_a_04.mimic_accountant_a_05.mimic_accountant_a_06.mimic_accountant_a_07.mimic_accountant_a_08.mimic_accountant_a_09.mimic_accountant_a_10.mimic_accountant_a_11.mimic_accountant_a_12.mimic_accountant_b_01.mimic_accountant_b_02.mimic_accountant_b_03.mimic_accountant_b_04.mimic_accountant_b_05.mimic_accountant_b_06.mimic_accountant_b_07.mimic_accountant_b_08.mimic_accountant_b_09.mimic_accountant_b_10.mimic_accountant_b_11.mimic_accountant_b_12.minotaur_middle_manager_01.minotaur_middle_manager_02.minotaur_middle_manager_03.minotaur_middle_manager_04.minotaur_middle_manager_05.minotaur_middle_manager_06.mummy_records_clerk_01.mummy_records_clerk_02.mummy_records_clerk_03.mummy_records_clerk_04.mummy_records_clerk_05.mummy_records_clerk_06.ogre_bouncer_a_01.ogre_bouncer_a_02.ogre_bouncer_a_03.ogre_bouncer_a_04.ogre_bouncer_a_05.ogre_bouncer_a_06.ogre_bouncer_a_07.ogre_bouncer_a_08.ogre_bouncer_a_09.ogre_bouncer_a_10.ogre_bouncer_a_11.ogre_bouncer_a_12.ogre_bouncer_b_01.ogre_bouncer_b_02.ogre_bouncer_b_03.ogre_bouncer_b_04.ogre_bouncer_b_05.ogre_bouncer_b_06.ogre_bouncer_b_07.ogre_bouncer_b_08.ogre_bouncer_b_09.ogre_bouncer_b_10.ogre_bouncer_b_11.ogre_bouncer_b_12.orc_union_rep_01.orc_union_rep_02.orc_union_rep_03.orc_union_rep_04.orc_union_rep_05.orc_union_rep_06.plague_doctor_01.plague_doctor_02.plague_doctor_03.plague_doctor_04.plague_doctor_05.plague_doctor_06.skeleton_clerk_a_01.skeleton_clerk_a_02.skeleton_clerk_a_03.skeleton_clerk_a_04.skeleton_clerk_a_05.skeleton_clerk_a_06.skeleton_clerk_a_07.skeleton_clerk_a_08.skeleton_clerk_a_09.skeleton_clerk_a_10.skeleton_clerk_a_11.skeleton_clerk_a_12.skeleton_clerk_b_01.skeleton_clerk_b_02.skeleton_clerk_b_03.skeleton_clerk_b_04.skeleton_clerk_b_05.skeleton_clerk_b_06.skeleton_clerk_b_07.skeleton_clerk_b_08.skeleton_clerk_b_09.skeleton_clerk_b_10.skeleton_clerk_b_11.skeleton_clerk_b_12.slime_intern_a_01.slime_intern_a_02.slime_intern_a_03.slime_intern_a_04.slime_intern_a_05.slime_intern_a_06.slime_intern_a_07.slime_intern_a_08.slime_intern_a_09.slime_intern_a_10.slime_intern_a_11.slime_intern_a_12.slime_intern_b_01.slime_intern_b_02.slime_intern_b_03.slime_intern_b_04.slime_intern_b_05.slime_intern_b_06.slime_intern_b_07.slime_intern_b_08.slime_intern_b_09.slime_intern_b_10.slime_intern_b_11.slime_intern_b_12.spider_hr_a_01.spider_hr_a_02.spider_hr_a_03.spider_hr_a_04.spider_hr_a_05.spider_hr_a_06.spider_hr_a_07.spider_hr_a_08.spider_hr_a_09.spider_hr_a_10.spider_hr_a_11.spider_hr_a_12.spider_hr_b_01.spider_hr_b_02.spider_hr_b_03.spider_hr_b_04.spider_hr_b_05.spider_hr_b_06.spider_hr_b_07.spider_hr_b_08.spider_hr_b_09.spider_hr_b_10.spider_hr_b_11.spider_hr_b_12.succubus_sales_rep_01.succubus_sales_rep_02.succubus_sales_rep_03.succubus_sales_rep_04.succubus_sales_rep_05.succubus_sales_rep_06.werewolf_night_lead_01.werewolf_night_lead_02.werewolf_night_lead_03.werewolf_night_lead_04.werewolf_night_lead_05.werewolf_night_lead_06.wisp_consultant_01.wisp_consultant_02.wisp_consultant_03.wisp_consultant_04.wisp_consultant_05.wisp_consultant_06.wraith_auditor_01.wraith_auditor_02.wraith_auditor_03.wraith_auditor_04.wraith_auditor_05.wraith_auditor_06`.split(`.`)}).flatMap(([e,t])=>t.map(t=>`${e}/${t}`))),S6=(e,t)=>!!t&&$.has(`${e}/${t}`),C6=(e,t)=>S6(e,t)?{"data-baked":``}:{},w6=Object.assign({"../art/adventurers/barbarian.webp":ff,"../art/adventurers/bard.webp":pf,"../art/adventurers/cleric.webp":mf,"../art/adventurers/knight.webp":hf,"../art/adventurers/mage.webp":gf,"../art/adventurers/paladin.webp":_f,"../art/adventurers/ranger.webp":vf,"../art/adventurers/rogue.webp":yf,"../art/monsters/goblin_grunt.webp":bf,"../art/monsters/goblin_shaman.webp":xf,"../art/monsters/imp_marketing.webp":Sf,"../art/monsters/skeleton_clerk.webp":Cf,"../art/monsters/slime_intern.webp":wf}),T6=(e,t)=>e.startsWith(`v05/`)?x6(e.slice(4),t):w6[`../art/${e}/${t}.webp`],E6={goblin_grunt:ip(`GOBLIN_GUARD`,`recover`),slime_intern:ip(`SLIME_ARCHIVIST`,`recover`),goblin_shaman:ip(`GOBLIN_KING`,`anticipate`),skeleton_clerk:ip(`SKELETON_CLERK`,`recover`),mimic_accountant:ip(`MIMIC`,`recover`),imp_marketing:ip(`GARGOYLE`,`recover`),ogre_bouncer:ip(`WARDEN`,`recover`),spider_hr:ip(`SPIDER`,`recover`),...Object.fromEntries([[`hellhound_courier`,`GOBLIN_GUARD`],[`gargoyle_night_guard`,`GARGOYLE`],[`kobold_trap_technician`,`GOBLIN_GUARD`],[`orc_union_rep`,`GOBLIN_KING`],[`mummy_records_clerk`,`SKELETON_CLERK`],[`gremlin_it`,`GOBLIN_GUARD`],[`cultist_compliance_officer`,`SKELETON_CLERK`],[`wisp_consultant`,`GHOST`],[`succubus_sales_rep`,`GHOST`],[`lich_accountant`,`SKELETON_CLERK`],[`minotaur_middle_manager`,`WARDEN`],[`werewolf_night_lead`,`WARDEN`],[`banshee_receptionist`,`GHOST`],[`plague_doctor`,`SKELETON_CLERK`],[`brimstone_golem_doorman`,`WARDEN`],[`wraith_auditor`,`GHOST`],[`fallen_angel_chaplain`,`GHOST`],[`beholder_auditor`,`SLIME_ARCHIVIST`],[`djinn_concierge`,`GHOST`],[`chimera_liaison`,`GARGOYLE`],[`hydra_board_member`,`SPIDER`],[`dragon_cfo`,`GARGOYLE`],[`kraken_logistics_chief`,`SPIDER`],[`archdemon_vp`,`GOBLIN_KING`]].map(([e,t])=>[e,ip(t,`anticipate`)]))},eb={knight:ip(`WARRIOR`,`recover`),mage:ip(`MAGE`,`recover`),cleric:ip(`CLERIC`,`recover`),rogue:ip(`ROGUE`,`recover`),ranger:ip(`RANGER`,`recover`),barbarian:{sheet:`adventurers`,index:3},bard:{sheet:`adventurers`,index:10},paladin:ip(`PALADIN`,`recover`),champion_paladin:ip(`PALADIN`,`anticipate`),champion_archmage:ip(`MAGE`,`anticipate`),champion_bard:{sheet:`adventurers`,index:11}};function tb({kind:e,id:t,className:n=``,style:r}){let i=T6(e===`monster`?`monsters`:`adventurers`,t);if(i)return V.jsx(`img`,{src:i,alt:``,"aria-hidden":`true`,className:`v4-sprite ${n}`,style:r,draggable:!1,...C6(e===`monster`?`monsters`:`adventurers`,t)});let a=(e===`monster`?E6:eb)[t]??{sheet:`employees`,index:0};return V.jsx(tp,{...a,className:`v4-sprite v4-sprite-atlas ${n}`,style:r})}var nb=x6,rb={start:0,minion_room:1,trap:2,vault:3,campfire:4,shrine:5,build:6,card_shrine:7,memo:8,corridor:9,mini:10,mid:11,final:12,die:13,alarm:14,sack:15},ib={start:`🚪`,minion_room:`🛡️`,trap:`⚠️`,vault:`💰`,campfire:`🔥`,shrine:`⛩️`,build:`🔨`,card_shrine:`🃏`,memo:`✉️`,corridor:`▫️`,mini:`👹`,mid:`👺`,final:`💀`,die:`🎲`,alarm:`🔔`,sack:`💰`},ab=e=>e.replace(/_/g,` `),ob=e=>nb(`characters`,e),sb=e=>nb(`monsters`,e),cb=e=>nb(`adventurers`,e),lb=e=>rb[e]===void 0?void 0:nb(`icons`,`board-${rb[e]}`),ub=e=>nb(`backgrounds`,`boss_${e}`),db=e=>nb(`v1`,e),fb=(e,t)=>({"--strip":`url("${e}")`,"--strip-x":t===`action`?`100%`:`0%`});function pb({look:e,classId:t,pose:n=`idle`,className:r=``,style:i}){let a=e?ob(e):void 0;if(a)return V.jsx(gb,{url:a,look:e,pose:n,kind:`v5-char`,className:r,style:i});let o=e?cb(e):void 0;return V.jsx(`div`,{className:`v5-char v5-char-fallback ${r}`,"data-pose":n,"data-look":e??t,"aria-hidden":`true`,...o?C6(`v05/adventurers`,e):{},style:{width:`100%`,aspectRatio:`1`,...i},children:o?V.jsx(`img`,{className:`v4-sprite`,src:o,alt:``,draggable:!1,...C6(`v05/adventurers`,e)}):V.jsx(tb,{kind:`adventurer`,id:t})})}var mb=df;function hb(e,t,n){let r=t?mb[e]?.[t]:void 0;if(!r)return;let[i,a,o,s]=r,c=Math.min(4,.74/Math.max(s-a,.01),.92/Math.max(o-i,.01));if(c<=1.02)return;let l=.5-(i+o)/2*c-(n===`action`?c:0),u=.88-s*c,d=`${(200*c).toFixed(2)}% ${(100*c).toFixed(2)}%`,f=`${(l/(1-2*c)*100).toFixed(2)}%`,p=`${(u/(1-c)*100).toFixed(2)}%`;return{backgroundSize:d,backgroundPosition:`${f} ${p}`,"--strip-size":d,"--strip-x":f,"--strip-y":p}}function gb({url:e,look:t,pose:n,kind:r,className:i,style:a}){let o=r===`v5-mon`?hb(`monsters`,t,n):r===`v5-char`?hb(`characters`,t,n):void 0;return V.jsx(`div`,{className:`${r} ${r}-${n} ${i}`,"data-pose":n,"data-look":t,"data-art":`strip`,...r===`v5-mon`?C6(`v05/monsters`,t):r===`v5-char`?C6(`v05/characters`,t):r===`v7-dir-art`?C6(`v05/directors`,t.replace(/^director_/,``)):{},"aria-hidden":`true`,style:{width:`100%`,aspectRatio:`1`,backgroundImage:`url("${e}")`,backgroundRepeat:`no-repeat`,backgroundSize:`200% 100%`,backgroundPosition:n===`action`?`100% 0%`:`0% 0%`,...fb(e,n),...o,...a}})}function _b({look:e,type:t,pose:n=`idle`,className:r=``,style:i}){let a=e?sb(e):void 0;return a?V.jsx(gb,{url:a,look:e,pose:n,kind:`v5-mon`,className:r,style:i}):V.jsx(`div`,{className:`v5-mon v5-mon-fallback ${r}`,"data-pose":n,"data-look":e??t,"aria-hidden":`true`,style:{width:`100%`,aspectRatio:`1`,...i},children:V.jsx(tb,{kind:`monster`,id:t})})}new Map(cl.map(e=>[e.id,e.role]));function vb({url:e,fallback:t,name:n,kind:r,className:i=``,style:a}){return e?V.jsx(`img`,{className:`v5-icon v5-icon-${r} ${i}`,src:e,alt:``,"aria-hidden":`true`,draggable:!1,loading:`lazy`,style:a}):V.jsx(`span`,{className:`v5-icon v5-icon-fallback v5-icon-${r} ${i}`,role:`img`,"aria-label":ab(n),title:ab(n),style:a,children:t})}function yb({id:e,kit:t,className:n=``,style:r}){let i=e8(t??``,e)??e8(Eb[e]??``,e);return i?V.jsx(vb,{url:i,fallback:`▫️`,name:e,kind:`tile`,className:n,style:r}):ut.includes(e)?V.jsx(bb,{id:e,className:n,style:r}):dt.includes(e)?V.jsx(xb,{id:e,className:n,style:r}):V.jsx(vb,{url:lb(e),fallback:ib[e]??`▫️`,name:e,kind:`tile`,className:n,style:r})}function bb({id:e,className:t=``,style:n}){return V.jsx(`span`,{className:`v5-icon v5-icon-fallback v5-icon-tile v7b-tile-icon ${t}`,"data-tile":e,role:`img`,"aria-label":ab(e),title:ab(e),style:n,children:V.jsx(`i`,{"aria-hidden":`true`})})}function xb({id:e,className:t=``,style:n}){let r=db(`room_${e}`);return r?V.jsx(vb,{url:r,fallback:`▫️`,name:e,kind:`tile`,className:t,style:n}):V.jsx(`span`,{className:`v5-icon v5-icon-fallback v5-icon-tile v8-tile-icon ${t}`,"data-tile":e,role:`img`,"aria-label":Ta[e].name,title:Ta[e].name,style:n,children:V.jsx(`i`,{"aria-hidden":`true`})})}`${[2,3,4,5,6,8].map(e=>`@keyframes v5fx-frames-${e}{from{transform:translateX(0)}to{transform:translateX(${-Math.round((e-1)/e*1e4)/100}%)}}`).join(`
`)}`;var Sb=(e,t)=>nb(`stages`,`${e}-${t}`),Cb=(e,t,n)=>wb(e,t,n)?.url??(t?Sb(e,`boss_${t}`)??ub(t):Sb(e,`battle`));function wb(e,t,n){if(!n)return null;let r=function(e,t,n,r){let i=cp(e,t);return i.length?i[sp(i.length,t,n,r)]:null}(e,t?`boss_${t}`:`battle`,n.dungeon,t?void 0:n.tile),i=r?nb(`stages`,r.file):void 0;return r&&i?{url:i,floor:{floorTop:r.floorTop,floorHeight:r.floorHeight,estimated:r.estimated},place:r.place,file:r.file}:null}var Tb=e=>nb(`boardkit`,e),Eb={sorting:`postal`,dead_letter:`postal`,walk_in:`kitchen`,grill:`kitchen`},e8=(e,t)=>e?nb(`tiles`,`${e}-${t}`):void 0,t8=e=>it.includes(e),n8=e=>ot.includes(e);function r8(e){try{if(t8(e))return ia(e).name;if(n8(e))return aa(e).name}catch{}return e.replace(/_/g,` `).replace(/^./,e=>e.toUpperCase())}var i8=e=>e.filter(e=>!e.down),a8=(e,t)=>Math.max(1,Math.round(e*t/100));function o8(e,t){let n=fe[e],r=n.value,i=t[0],a=i8(t),o=a.length,s=i?r8(i.kind):`commander`,c=i?.maxHp??0;return{key:e,title:n.name,rule:n.text,forCrew:{lifesteal:()=>`Your ${s} (${i?.hp??0}/${c} HP) heals ${r}% of every hit it lands${i&&i.hp<c?`, starting now`:``}.`,thorns:()=>`${o} of your crew hit back for ${r}% of what they take; your ${s} (${c} HP) soaks the most.`,startEnergy:()=>`${o} monster${o===1?``:`s`} open${o===1?`s`:``} every fight with +${r} energy.`,shieldStart:()=>`Your ${s} starts each fight behind a ${a8(c,r)} HP shield; ${a.reduce((e,t)=>e+a8(t.maxHp,r),0)} across the crew.`,doubleStrike:()=>`About 1 in ${Math.max(1,Math.round(100/Math.max(1,r)))} of your crew's attacks lands twice.`,regenPct:()=>`Your ${s} regrows ~${a8(c,r)} HP a round.`}[n.mod](),tag:`Lasts this shift`}}function s8(e,t){let n=e.recruitLevel??ie({crew:t}),r=e.recruitMaxHp??ae(n),i=Math.round(g.restPct*100),a=t.filter(e=>e.down).length,o=i8(t).reduce((e,t)=>e+Math.min(t.maxHp-t.hp,Math.round(t.maxHp*g.restPct)),0);return e.options.map(s=>s===`recruit`?{key:`recruit`,title:`Recruit ${r8(e.recruit)}`,rule:`Lv ${n} · ${r} HP joins the crew.`,forCrew:`Your crew fights ${i8(t).length+1} strong until the shift ends.`,tag:`Temporary ally`}:{key:`rest`,title:`Rest at camp`,rule:`Everyone heals ${i}% of max HP${a?` and the fallen get back up`:``}.`,forCrew:a?`Revives ${a} and restores about ${o} HP.`:o?`Restores about ${o} HP across the crew.`:`Your crew is already at full HP.`,tag:`Now`})}function c8(e,t,n){let r=n>2,i=r?Math.ceil(n/2):Math.max(1,n),a=r&&t%2==1,o=r?Math.floor(t/2):t,s=n<=1?40:n===2?30:n<=4?28:24,c=r?(48-s)/(i-.5):i>1?(48-s)/(i-1):0,l=1+o*c+(a?c/2:0);return{position:`absolute`,bottom:`${a?13:3}%`,[e===`crew`?`left`:`right`]:`${l.toFixed(1)}%`,width:`min(${s}%, 38cqh)`,zIndex:a?10+t:30+t}}function l8(e){let t=e.mutation,n=fe[t.id]?.name;return n&&e.amount&&(e.kind===`damage`||e.kind===`heal`)?`${n} ${e.kind===`heal`?`+`:`−`}${e.amount}`:t.text.length<=28||!n?t.text:n}function u8(e){return e.ultimate?{tone:`ult`,id:e.ultimate.job,text:e.ultimate.text||e.ultimate.name}:e.gift?.id===`rescue`?{tone:`rescue`,id:`rescue`,text:`Back on your feet!`}:e.gift?{tone:`gift`,id:e.gift.id,text:e.gift.text}:e.mutation?{tone:`mut`,id:e.mutation.id,text:l8(e)}:null}var d8=1800,f8={invasion:[`The gate held`,`The gate fell`],raid:[`Raid repelled`,`The raiders got through`],battle:[`Victory`,`The road got the last word`],elite:[`The elites fall`,`The road got the last word`],boss:[`Guardian defeated`,`The road got the last word`]},p8=(e,t)=>Math.max(0,Math.min(100,e/Math.max(1,t)*100));function m8(e,t){let n=e.units.map(e=>e.maxHp),r=e.units.map(()=>0);for(let e of t)e.hp?.length&&(n=e.hp),e.energy?.length&&(r=e.energy);return{hp:n,energy:r}}function h8({u:e,acting:t,hit:n}){let r=t?`action`:`idle`,i=it.includes(e.kind),a=!i&&ot.includes(e.kind),o=i&&e.side===`enemy`||a&&e.side===`crew`?{transform:`scaleX(-1)`}:void 0,s=i?V.jsx(_b,{type:e.kind,look:e.look,pose:r,style:o}):a?V.jsx(pb,{classId:e.kind,look:e.look,pose:r,style:o}):V.jsx(`div`,{className:`sh-puppet-missing`,children:r8(e.kind)});return V.jsx(`div`,{className:`sh-puppet${t?` is-acting`:``}${n?` is-hit`:``}`,"data-side":e.side,children:s})}function g8({battle:e,kind:t,title:n,stage:r,speed:i,onSpeed:a,onDone:o,autoContinue:s,verdict:c,intro:u}){let d=l.useMemo(()=>uf(e.events),[e]),[f,p]=l.useState(1),m=i??f,h=e=>{p(e),a?.(e)},[g,_]=l.useState(0),[v,y]=l.useState([]),b=g>=d.length;l.useEffect(()=>{_(0),y([])},[e]),l.useEffect(()=>{if(b)return;let e=window.setTimeout(()=>_(e=>e+1),g===0?u?Math.round(d8/m):450:lf(m));return()=>window.clearTimeout(e)},[g,m,b]);let x=l.useRef(!1);l.useEffect(()=>{x.current=!1},[e]);let S=()=>{x.current||(x.current=!0,o(e.winner))};l.useEffect(()=>{if(!b||!s)return;let e=window.setTimeout(S,Math.round(900/m));return()=>window.clearTimeout(e)},[b,s,m]);let C=l.useMemo(()=>new Map(e.units.map((e,t)=>[e.id,t])),[e]),w=g>0&&g<=d.length?d[g-1]:null,T=l.useRef(0);l.useEffect(()=>{if(!w)return;let e=[];for(let t of w.events){let n=t.target===void 0?void 0:C.get(t.target);if(n===void 0)continue;let r=`${T.current++}`,i=u8(t);i?e.push({key:`m${r}`,unit:n,text:i.text,tone:i.tone}):t.kind===`damage`&&t.amount?e.push({key:r,unit:n,text:`−${t.amount}`,tone:t.crit?`crit`:`hit`}):t.kind===`heal`&&t.amount?e.push({key:r,unit:n,text:`+${t.amount}`,tone:`heal`}):t.kind===`miss`&&e.push({key:r,unit:n,text:`Miss`,tone:`miss`})}e.length&&y(t=>[...t.slice(-12),...e])},[w,C]);let E=l.useMemo(()=>d.slice(0,g).flatMap(e=>e.events),[d,g]),{hp:ee,energy:D}=l.useMemo(()=>m8(e,E),[e,E]),te=w?.events.find(e=>e.kind===`action`)?.actor,O=new Set(w?.events.filter(e=>e.kind===`damage`).map(e=>C.get(e.target??``))??[]),ne=(w?.events??[]).map(u8).filter(e=>!!e),re=ne.find(e=>e.tone===`ult`)??ne.find(e=>e.tone===`rescue`)??ne[0]??null,ie=t=>e.units.map((e,t)=>({u:e,i:t})).filter(e=>e.u.side===t),ae=ie(`crew`),oe=ie(`enemy`),se=e.winner===`crew`,[ce,le]=c??f8[t],ue=se?ce:le,de=r??Cb(`basement`);return V.jsxs(`section`,{className:`sh-stage`,"data-kind":t,"data-ended":b||void 0,"aria-label":`${n}: ${t===`boss`?`guardian`:t} battle`,children:[V.jsx(`div`,{className:`sh-stage-scene`,style:de?{backgroundImage:`url("${de}")`}:void 0,"aria-hidden":`true`}),V.jsx(`div`,{className:`sh-stage-floor`,"aria-hidden":`true`}),V.jsxs(`header`,{className:`sh-stage-head`,children:[V.jsx(`span`,{className:`sh-kicker`,children:n}),!b&&V.jsxs(`span`,{className:`sh-stage-ctl`,children:[V.jsxs(`button`,{type:`button`,className:`sh-chip`,"aria-pressed":m===2,onClick:()=>h(m===1?2:1),"aria-label":`Speed ${m}×, tap for ${m===1?2:1}×`,children:[m,`×`]}),V.jsx(`button`,{type:`button`,className:`sh-chip`,"data-skip":!0,onClick:()=>_(d.length),children:`Skip`})]})]}),V.jsx(`div`,{className:`sh-stage-arena`,children:[...ae,...oe].map(({u:e,i:t})=>{let n=e.side===`crew`?ae:oe,r=n.findIndex(e=>e.i===t),i=(ee[t]??0)<=0;return V.jsxs(`div`,{className:`sh-fighter${i?` is-down`:``}`,style:c8(e.side,r,n.length),"data-unit":e.id,"data-side":e.side,"data-back":n.length>2&&r%2==1||void 0,children:[V.jsx(h8,{u:e,acting:te===e.id,hit:O.has(t)}),V.jsx(`i`,{className:`sh-bar sh-bar-hp sh-feet`,"aria-hidden":`true`,children:V.jsx(`span`,{style:{width:`${p8(ee[t]??0,e.maxHp)}%`}})}),v.filter(e=>e.unit===t).map(e=>V.jsx(`span`,{className:`sh-float`,"data-tone":e.tone,onAnimationEnd:()=>y(t=>t.filter(t=>t.key!==e.key)),children:e.text},e.key))]},e.id)})}),V.jsx(`div`,{className:`sh-roster`,"aria-label":`Fighters`,children:[ae,oe].map((e,t)=>V.jsx(`ul`,{"data-side":t?`enemy`:`crew`,children:e.map(({u:e,i:t})=>V.jsxs(`li`,{className:`sh-plate`,"data-plate":e.id,"data-down":(ee[t]??0)<=0||void 0,"aria-label":`${r8(e.kind)}: ${Math.max(0,ee[t]??0)} of ${e.maxHp} HP`,children:[V.jsx(`b`,{children:r8(e.kind)}),V.jsx(`small`,{"aria-hidden":`true`,children:Math.max(0,ee[t]??0)}),V.jsx(`i`,{className:`sh-bar sh-bar-hp`,"aria-hidden":`true`,children:V.jsx(`span`,{style:{width:`${p8(ee[t]??0,e.maxHp)}%`}})}),V.jsx(`i`,{className:`sh-bar sh-bar-en`,"aria-hidden":`true`,children:V.jsx(`span`,{style:{width:`${p8(D[t]??0,100)}%`}})})]},e.id))},t))}),u&&g===0&&V.jsxs(`button`,{type:`button`,className:`sh-intro`,"data-intro":!0,onClick:()=>_(1),"aria-label":`${u.kicker}: ${u.title}${u.sub?`, ${u.sub}`:``}. Tap to start`,children:[V.jsx(`small`,{children:u.kicker}),V.jsx(`b`,{children:u.title}),u.sub&&V.jsx(`span`,{children:u.sub})]}),re&&V.jsxs(`div`,{className:`sh-mut-flash`,role:`status`,"data-beat":re.tone,"data-mutation":re.tone===`mut`?re.id:void 0,"data-gift":re.tone===`gift`||re.tone===`rescue`?re.id:void 0,children:[re.tone===`ult`&&V.jsx(`small`,{children:`Ultimate`}),re.text]},`${g}`),b&&V.jsxs(`div`,{className:`sh-stage-end`,role:`status`,children:[V.jsx(`p`,{className:`sh-verdict`,"data-won":se||void 0,children:ue}),V.jsx(`button`,{type:`button`,className:`sh-primary`,onClick:S,autoFocus:!0,children:`Continue`})]})]})}function _8({offer:e,crew:t,onPick:n}){let r=function(e,t){return e.kind===`mutation`?e.options.map(e=>o8(e,t)):s8(e,t)}(e,t),i=e.kind===`mutation`?`Mutation · pick one`:`Camp · pick one`;return V.jsxs(`section`,{className:`sh-offer`,"aria-label":i,"data-offer":e.kind,children:[V.jsx(`h2`,{className:`sh-kicker`,children:i}),V.jsx(`div`,{className:`sh-offer-row`,children:r.map((e,t)=>V.jsxs(`button`,{type:`button`,className:`sh-card`,"data-card":e.key,onClick:()=>n(t),children:[e.tag&&V.jsx(`small`,{className:`sh-card-tag`,children:e.tag}),V.jsx(`b`,{className:`sh-card-title`,children:e.title}),V.jsx(`span`,{className:`sh-card-rule`,children:e.rule}),V.jsx(`span`,{className:`sh-card-crew`,children:e.forCrew})]},e.key))})]})}function v8({state:e,before:t,onAnother:n,onPrep:r,onInspect:i}){let a=e.phase.t===`report`&&e.phase.won,o=T(e),s=Math.min(e.lap,o.laps),c=function(e,t){return Object.entries(e.earned.xp).filter(([,e])=>e>0).map(([e,n])=>{let r=t.xp[e]??0;return{kind:e,name:r8(e),xp:n,from:Se(r),to:Se(r+n)}})}(e,t),l=e.crew.filter(e=>e.temp);return V.jsxs(`section`,{className:`sh-report`,"aria-labelledby":`sh-report-title`,"data-won":a||void 0,children:[V.jsx(`p`,{className:`sh-kicker`,children:`Shift report`}),V.jsx(`h2`,{id:`sh-report-title`,className:`sh-report-title`,children:a?`Stage cleared`:`The gate fell`}),V.jsxs(`dl`,{className:`sh-report-facts`,children:[V.jsxs(`div`,{children:[V.jsx(`dt`,{children:`Rolls`}),V.jsx(`dd`,{children:e.rolls})]}),V.jsxs(`div`,{children:[V.jsx(`dt`,{children:`Gates held`}),V.jsxs(`dd`,{children:[s,`/`,o.laps]})]}),V.jsxs(`div`,{children:[V.jsx(`dt`,{children:`Gold banked`}),V.jsxs(`dd`,{"data-gold":!0,children:[`+`,e.earned.gold]})]}),V.jsxs(`div`,{children:[V.jsx(`dt`,{children:`Ore banked`}),V.jsxs(`dd`,{"data-ore":!0,children:[`+`,e.earned.ore]})]})]}),c.length>0&&V.jsx(`ul`,{className:`sh-report-xp`,"aria-label":`Experience`,children:c.map(e=>V.jsxs(`li`,{"data-xp":e.kind,"data-level-up":e.to>e.from||void 0,children:[V.jsx(`span`,{children:e.name}),V.jsxs(`span`,{children:[`+`,e.xp,` XP`]}),e.to>e.from?V.jsxs(`b`,{children:[`Lv `,e.from,` → `,e.to]}):V.jsxs(`small`,{children:[`Lv `,e.from]})]},e.kind))}),V.jsx(`p`,{className:`sh-report-expire`,"data-expire":!0,children:e.mutations.length||l.length?V.jsxs(V.Fragment,{children:[`Expire now: `,[...e.mutations.map(e=>fe[e].name),...l.map(e=>r8(e.kind))].join(`, `),`. Mutations and temporary allies last one shift.`]}):V.jsx(V.Fragment,{children:`Mutations and temporary allies last one shift; none were in play.`})}),V.jsxs(`div`,{className:`sh-report-actions`,children:[V.jsx(`button`,{type:`button`,className:`sh-primary`,onClick:n,"data-another":!0,children:`Another shift`}),V.jsxs(`div`,{className:`sh-report-links`,children:[V.jsx(`button`,{type:`button`,className:`sh-link`,onClick:r,"data-prep":!0,children:`Prep`}),i&&V.jsx(`button`,{type:`button`,className:`sh-link`,onClick:i,"data-inspect":!0,children:`Inspect last fight`})]})]})]})}var y8=[{id:`c0`,kind:`goblin_grunt`,level:3,maxHp:md(`goblin_grunt`,3)},{id:`c1`,kind:`slime_intern`,level:3,maxHp:md(`slime_intern`,3)},{id:`c2`,kind:`goblin_shaman`,level:3,maxHp:md(`goblin_shaman`,3)}],b8=e=>af(y8,`lab-${e}-${Date.now().toString(36)}`),x8=e=>{let t=T(e);return t.nodes.find(e=>e.next.length===1&&e.next[0]===t.gate)?.id??t.gate},S8=(e,t)=>({...e,crew:e.crew.map(e=>({...e,hp:Math.max(1,Math.round(e.maxHp*t))}))}),C8=[{id:`fork-38`,name:`Fork · 38% HP`,build:()=>S8(O(b8(`fork38`),5),.38)},{id:`fork-full`,name:`Fork · full HP`,build:()=>O(b8(`forkfull`),5)},{id:`final`,name:`Final invasion`,build:()=>{let e=b8(`final`);return{...e,lap:T(e).laps-1,at:x8(e)}}},{id:`lap`,name:`Lap change`,build:()=>{let e=b8(`lap`);return{...e,lap:0,at:x8(e)}}}],w8=[[`goblin_grunt`,`Front line`],[`slime_intern`,`Soaks hits`],[`imp_marketing`,`Burns from range`],[`skeleton_clerk`,`Steady damage`],[`goblin_shaman`,`Heals the crew`]].map(([e,t])=>({kind:e,name:r8(e),role:t})),T8=(e,t)=>Se(e.xp[t]??0),E8={gate:`Gate`,path:`Path`,treasure:`Treasure`,raid:`Raid`,sanctuary:`Sanctuary`,mutation:`Mutation`,camp:`Camp`,trap:`Trap`};function ex({crew:e}){let t=e.filter(e=>!e.temp).slice(0,3),n=e.filter(e=>e.temp),r=e=>Math.round(100*e.hp/e.maxHp);return V.jsxs(`div`,{className:`sh-crew-wrap`,children:[V.jsx(`ul`,{className:`sh-crewstrip`,"aria-label":`Crew`,children:t.map(t=>V.jsxs(`li`,{className:t.down?`is-down`:``,"data-crew":t.id,children:[V.jsx(`b`,{children:r8(t.kind)}),t===e[0]&&V.jsx(`em`,{className:`sh-cmd`,children:`Commander`}),V.jsx(`span`,{className:`sh-hp`,role:`meter`,"aria-label":`${r8(t.kind)} HP`,"aria-valuemin":0,"aria-valuemax":t.maxHp,"aria-valuenow":t.hp,children:V.jsx(`i`,{style:{width:`${r(t)}%`}})}),V.jsx(`small`,{children:t.down?`Down`:`${t.hp}/${t.maxHp} HP`})]},t.id))}),n.length>0&&V.jsx(`ul`,{className:`sh-temps`,"aria-label":`Temporary allies`,children:n.map(e=>V.jsxs(`li`,{className:e.down?`is-down`:``,"data-crew":e.id,"data-temp":!0,children:[r8(e.kind),` `,V.jsx(`small`,{children:e.down?`Down`:`${r(e)}%`})]},e.id))})]})}function tx({state:e}){let t=ue(e),n=le(e),r=de(e);return V.jsxs(`p`,{className:`sh-gatenote`,"data-gate-note":!0,children:[r,` step`,r===1?``:`s`,` to the gate · lap `,e.lap+1,` invasion: `,t?.enemies.length??0,` heroes`,n.length>0&&r<=6&&V.jsxs(V.Fragment,{children:[` · after it: `,n.map(e=>e.note).join(`; `)]})]})}var nx=[`plain`,`worn`,`bridge`,`junction`],rx=[`rug`,`spill`,`scorch`,`arrow`,`grate`,`chalk`,`crack`,`papers`],ix=[`lift_car`,`signpost`,`pennant`,`stanchions`,`cone`,`switch`,`lantern`,`chute`],ax={basement:{hi:`#2f4b47`,lo:`#121c1b`,lip:`#1d2a28`},crypt:{hi:`#46305a`,lo:`#170f1f`,lip:`#28193a`},vault:{hi:`#5a2a24`,lo:`#1e0d0b`,lip:`#331713`},sewer:{hi:`#28463a`,lo:`#0d1a15`,lip:`#173025`},foundry:{hi:`#5a3121`,lo:`#1f110b`,lip:`#2a1712`},tower:{hi:`#2c2f5e`,lo:`#0f1024`,lip:`#1c1d3c`},parking:{hi:`#46443f`,lo:`#191816`,lip:`#2a2925`},callcentre:{hi:`#2e4157`,lo:`#10171f`,lip:`#1b2735`},servers:{hi:`#23403a`,lo:`#0b1512`,lip:`#142824`},hr:{hi:`#5a3341`,lo:`#1f1116`,lip:`#341d26`},marketing:{hi:`#4b2741`,lo:`#1a0d16`,lip:`#2c1626`},legal:{hi:`#2b3552`,lo:`#0f121d`,lip:`#1a2033`},executive:{hi:`#3e3a22`,lo:`#15130b`,lip:`#262313`},postal:{hi:`#2c4a4c`,lo:`#0f1a1b`,lip:`#1a2d2e`},kitchen:{hi:`#5a2620`,lo:`#1f0c0a`,lip:`#33150f`}},ox=new Map;function sx(e){if(ox.has(e))return ox.get(e);let t=e?Tb(`${e}_floor`):void 0,n=null;if(t){let r=(e,t)=>Object.fromEntries(e.map(e=>[e,Tb(t(e))]));n={kit:e,floor:t,slab:r(nx,t=>`${e}_slab_${t}`),stop:t=>Tb(`${e}_stop_${t}`),bossroom:r([`mini`,`mid`,`final`],t=>`${e}_bossroom_${t}`),landmark:Tb(`${e}_landmark`),props:Array.from({length:12},(t,n)=>Tb(`${e}_prop_${String(n).padStart(2,`0`)}`)).filter(e=>!!e),decals:rx.map(t=>Tb(`${e}_decal_${t}`)).filter(e=>!!e),piece:r(ix,e=>`kit_${e}`),base:Tb(`stand_base`),coin:Tb(`step_coin`),fog:Tb(`fog_sheet`),peel:Tb(`fog_peel`),sky:ax[e]??ax.basement}}return ox.set(e,n),n}var cx=null;function lx(){if(!cx)return;window.clearInterval(cx.timer);let{bus:e}=cx;cx=null;try{e.gain.setTargetAtTime(0,e.context.currentTime,.08),window.setTimeout(()=>e.disconnect(),400)}catch{e.disconnect()}}if(typeof document<`u`&&document.addEventListener(`visibilitychange`,()=>{document.visibilityState===`hidden`&&lx()}),typeof window<`u`)for(let e of[`pointerdown`,`touchstart`,`keydown`,`click`])window.addEventListener(e,e=>{e.isTrusted},{capture:!0,passive:!0});var ux=()=>{try{return typeof window<`u`&&!!window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches}catch{return!1}},dx=null,fx=()=>dx??(ux()?`reduced`:`full`),px=()=>fx()===`reduced`;function mx(e,{reduced:t=!1}={}){let n=gx(e);if(t)return{throwMs:0,tumbleMs:0,landAt:0,hopAt:400};let r=Math.max(60,Math.round(200/n)),i=Math.max(90,Math.round(400/n)),a=r+i;return{throwMs:r,tumbleMs:i,landAt:a,hopAt:a+_x(n)}}var hx=1.6,gx=e=>Math.min(hx,Math.max(1,e)),_x=e=>Math.max(150,Math.round(350/gx(e))),vx=e=>Math.max(60,Math.round(180/gx(e))),yx=e=>e<.5?2*e*e:1-(-2*e+2)**2/2;function bx(e,t){if(e<1-t)return{sx:1,sy:1};let n=Math.sin(Math.PI*((e-(1-t))/t));return{sx:1+.12*n,sy:1-.14*n}}function xx(e,t){if(t=Math.min(1,Math.max(0,t)),e===`brace`){let e=t<.25?0:Math.sin(Math.PI*((t-.25)/.75)),{sx:n,sy:r}=t<.25?{sx:1+.1*Math.sin(t/.25*Math.PI),sy:1-.12*Math.sin(t/.25*Math.PI)}:bx(t,.2);return{lift:e*16,sx:n,sy:r,opacity:1,dy:0,along:1}}if(e===`hop`){let e=t<.12?Math.sin(t/.12*Math.PI):0,n=t<.12?0:Math.sin(Math.PI*((t-.12)/.88)),{sx:r,sy:i}=t<.12?{sx:1+.06*e,sy:1-.08*e}:bx(t,.18);return{lift:n*38,sx:r,sy:i,opacity:1,dy:0,along:t<.12?0:yx((t-.12)/.88)}}if(t<.45){let e=t/.45;return{lift:0,sx:1+.08*e,sy:1-.4*e,opacity:1-e,dy:18*e,along:0}}if(t<.55)return{lift:0,sx:1,sy:1,opacity:0,dy:0,along:1};let n=(t-.55)/.45,r=1-n*n,{sx:i,sy:a}=bx(t,.14);return{lift:64*r,sx:i,sy:a,opacity:Math.min(1,n*2.5),dy:0,along:1}}function Sx({size:e=40}){let t=l.useRef(null);return l.useEffect(()=>{let n=Array.from(t.current?.children??[]).map((t,n)=>{let r=n*60+15,i=e*.55;return typeof t.animate==`function`?t.animate([{opacity:.9,transform:`rotate(${r}deg) translateX(${e*.12}px) scale(1)`},{opacity:0,transform:`rotate(${r}deg) translateX(${i}px) translateY(-${e*.15}px) scale(0.6)`}],{duration:520,easing:`cubic-bezier(.2,.8,.2,1)`,fill:`forwards`}):null});return()=>n.forEach(e=>e?.cancel())},[e]),V.jsx(`span`,{ref:t,className:`ld-dust`,"aria-hidden":`true`,style:{position:`absolute`,left:`50%`,bottom:`30%`,width:0,height:0,pointerEvents:`none`},children:[0,1,2,3,4,5].map(e=>V.jsx(`i`,{style:{position:`absolute`,left:-3,top:-2,width:6,height:4,borderRadius:1,background:`var(--surface-card)`,boxShadow:`0 0 0 1px var(--edge)`,opacity:0}},e))})}function Cx(e){let t=e.nodes.map(e=>e.x),n=e.nodes.map(e=>e.y),r=Math.min(...t),i=Math.min(...n),a=new Map(e.nodes.map(e=>[e.id,{x:120+(e.x-r)*96+48,y:120+(e.y-i)*96+48}]));return{w:240+(Math.max(...t)-r+1)*96,h:240+(Math.max(...n)-i+1)*96,at:e=>a.get(e)??{x:0,y:0}}}var wx=4.6,Tx=.45,Ex=1.6;function e5(e,t,n,r=56,i={top:0,bottom:0}){let a=Math.min(...n.map(e=>e.x))-38,o=Math.max(...n.map(e=>e.x))+38,s=Math.min(...n.map(e=>e.y))-38,c=Math.max(...n.map(e=>e.y))+38,l=Math.max(1,t.w-r*2),u=Math.max(1,t.h-r*2-i.top-i.bottom),d=o5(t.w/(96*wx),Tx,Ex),f=o5(Math.min(l/(o-a),u/(c-s),d),Tx,Ex),p=(s+c)/2-(i.top-i.bottom)/2/f;return{zoom:f,x:(a+o)/2,y:p}}var t5=(e,t)=>`translate(${c5(t.w/2-e.x*e.zoom)}px, ${c5(t.h/2-e.y*e.zoom)}px) scale(${l5(e.zoom)})`,n5=(e,t,n)=>({x:t.w/2+(n.x-e.x)*e.zoom,y:t.h/2+(n.y-e.y)*e.zoom}),r5={gate:`start`,path:`corridor`,treasure:`vault`,raid:`minion_room`,sanctuary:`shrine`,mutation:`card_shrine`,camp:`campfire`,trap:`trap`},i5={gate:`The gate`,path:`Path`,treasure:`Treasure`,raid:`Raid`,sanctuary:`Sanctuary`,mutation:`Mutation`,camp:`Camp`,trap:`Trap`};function a5(e,t){switch(e){case`gate`:return`The invasion`;case`treasure`:return`+${g.treasureGold(t)} Gold · +${g.treasureOre} ore`;case`raid`:return`A short fight`;case`sanctuary`:return`Heal ${Math.round(g.sanctuaryPct*100)}% · revive`;case`mutation`:return`Pick a perk`;case`camp`:return`An ally, or rest`;case`trap`:return`Charges your next fight`;default:return`Nothing here`}}var o5=(e,t,n)=>Math.max(t,Math.min(n,e)),s5=(e,t,n)=>t<=n?t/2:o5(e,n/2,t-n/2),c5=e=>Math.round(e*100)/100,l5=e=>Math.round(e*1e3)/1e3;function u5(e){let t=e.events[0]?.hp??e.units.map(e=>e.maxHp),n=e.events.at(-1)?.hp??t,r=e.units.map((e,t)=>({u:e,i:t})),i=r.filter(e=>e.u.side===`crew`),a=r.filter(e=>e.u.side===`enemy`),o=new Map;i.forEach((e,t)=>o.set(e.i,[`crew`,t])),a.forEach((e,t)=>o.set(e.i,[`foe`,t]));let s=[],c=t;return e.events.forEach((e,t)=>{e.hp?.forEach((e,n)=>{if(e!==c[n]){let[r,i]=o.get(n);s.push({ms:t,side:r,i,hp:Math.max(0,e)})}}),e.hp&&(c=e.hp)}),{enemies:a.map(e=>({kind:e.u.kind,look:e.u.look})),crew:i.map(e=>({id:e.u.id,from:t[e.i]??e.u.maxHp,to:Math.max(0,n[e.i]??0),max:e.u.maxHp})),foes:a.map(e=>({from:t[e.i]??e.u.maxHp,to:Math.max(0,n[e.i]??0),max:e.u.maxHp})),won:e.winner===`crew`,beats:s}}var d5=e=>Math.max(1600,Math.round(2600/Math.max(1,Math.min(2,e))));function f5(e,t){let n=t*.72,r=t*.18;if(e.beats?.length){let t=Math.max(1,...e.beats.map(e=>e.ms));return e.beats.map(e=>({...e,ms:Math.round(r+e.ms/t*n)}))}let i=[];for(let t=1;t<=3;t++){let a=Math.round(r+n*t/3);e.foes.forEach((e,n)=>i.push({ms:a,side:`foe`,i:n,hp:Math.round(e.from+(e.to-e.from)*t/3)})),e.crew.forEach((e,n)=>i.push({ms:a+90,side:`crew`,i:n,hp:Math.round(e.from+(e.to-e.from)*t/3)}))}return i}function p5({at:e,play:t,speed:n=1,foes:r=`heroes`,onDone:i}){let a=px()?600:d5(n),[o,s]=l.useState(()=>({crew:t.crew.map(e=>e.from),foe:t.foes.map(e=>e.from)})),[c,u]=l.useState(!1);l.useEffect(()=>{let e=f5(t,a).map(e=>window.setTimeout(()=>s(t=>({...t,[e.side]:t[e.side].map((t,n)=>n===e.i?e.hp:t)})),e.ms));return e.push(window.setTimeout(()=>u(!0),Math.round(a*.92))),e.push(window.setTimeout(i,a)),()=>e.forEach(e=>window.clearTimeout(e))},[]);let d=(e,t)=>`${Math.max(0,Math.min(100,e/Math.max(1,t)*100))}%`;return V.jsxs(`div`,{className:`sb-skirmish`,"data-skirmish":!0,style:{left:e.x,top:e.y,"--sb-skirmish-ms":`${a}ms`},"aria-hidden":`true`,children:[V.jsx(`div`,{className:`sb-foes`,style:{left:38},children:t.enemies.map((e,n)=>V.jsxs(`span`,{className:`sb-foe${(o.foe[n]??1)<=0?` is-down`:``}`,style:{"--sb-i":n},children:[r===`monsters`?V.jsx(_b,{type:e.kind,look:e.look}):V.jsx(pb,{classId:e.kind,look:e.look}),V.jsx(`i`,{className:`sb-hp is-foe`,children:V.jsx(`i`,{style:{width:d(o.foe[n]??0,t.foes[n]?.max??1)}})})]},n))}),V.jsx(`div`,{className:`sb-crew-hp`,style:{left:-38},children:t.crew.map((e,t)=>V.jsx(`i`,{className:`sb-hp`,children:V.jsx(`i`,{style:{width:d(o.crew[t]??0,e.max)}})},e.id))}),c&&V.jsx(`b`,{className:`sb-result${t.won?` is-won`:``}`,"data-skirmish-result":!0,children:r===`monsters`?t.won?`Cleared`:`Knocked down`:t.won?`Repelled`:`They got away`})]})}function m5({state:e,onChoose:t=()=>{},onDone:n=()=>{},speed:r=1,skirmish:i=null,kit:a=`crypt`}){let o=T(e),s=l.useMemo(()=>Cx(o),[o]),c=l.useMemo(()=>sx(a),[a]),u=e7(),[d,f]=l.useState(()=>e.phase.t===`landed`?b5(e):e.at),[p,m]=l.useState({k:`idle`}),h=l.useRef({seq:e.seq,rolls:e.rolls,phase:e.phase.t}),g=l.useRef(n);g.current=n;let _=l.useRef(px()).current,[v,y]=l.useState(null);l.useEffect(()=>{let t=e.log[e.log.length-1]??``,n=`${e.shiftId}:${e.seq}`;if(e.phase.t!==`ready`||e.lap<1||!t.startsWith(`Invasion repelled`)||g5.has(n))return;g5.add(n);let r=o.lapChanges[e.lap-1]??[];if(!r.length)return;y({lap:e.lap,ids:r.map(e=>e.id),notes:r.map(e=>e.note)});let i=window.setTimeout(()=>y(null),_?1600:h5);return()=>window.clearTimeout(i)},[e.seq]),l.useEffect(()=>{let t=h.current;if(h.current={seq:e.seq,rolls:e.rolls,phase:e.phase.t},e.seq===t.seq)return;let n=e.phase,r=e.rolls>t.rolls;if(n.t===`landed`||n.t===`fork`){let t=n.t===`landed`?n.path:n.pathA[0]??[],i=n.t===`landed`?`move`:null;if(_){f(e.at),m({k:`idle`}),i&&window.setTimeout(()=>g.current(i),0);return}m(r?{k:`die`,value:n.roll,then:t,done:i}:{k:`hop`,path:t,step:0,done:i})}else m({k:`idle`}),f(e.at)},[e.seq]),l.useEffect(()=>{if(p.k!==`die`)return;let e=window.setTimeout(()=>m({k:`hop`,path:p.then,step:0,done:p.done}),mx(r).hopAt);return()=>window.clearTimeout(e)},[p,r]);let b=l.useRef(null);l.useEffect(()=>{if(p.k!==`hop`)return;if(p.step>=p.path.length){m({k:`idle`}),p.done&&g.current(p.done);return}let e=s.at(p.step===0?d:p.path[p.step-1]),t=s.at(p.path[p.step]),n=function(e,t){let n=gx(t||1);return Math.min(Math.round(190/n),Math.round(vx(t)*.92))}(`hop`,r),i=performance.now(),a=0,o=r=>{let s=Math.min(1,(r-i)/n),c=xx(`hop`,s),l=e.x+(t.x-e.x)*c.along,u=e.y+(t.y-e.y)*c.along-c.lift;b.current&&(b.current.style.transform=`translate(${l}px, ${u}px) scale(${c.sx}, ${c.sy})`),s<1?a=requestAnimationFrame(o):(f(p.path[p.step]),m({...p,step:p.step+1}))};return a=requestAnimationFrame(o),()=>cancelAnimationFrame(a)},[p]);let x=p.k!==`idle`,S=!x&&e.phase.t===`fork`?e.phase:null,C=s.at(d),w=[{x:C.x-96,y:C.y-110},{x:C.x+96,y:C.y}],ee=e=>[{x:e.x-110,y:e.y-38-70},{x:e.x+110,y:e.y+38}],D=S?e5(s,u,[...w,...S.landings.flatMap(e=>ee(s.at(e)))],12,{top:64,bottom:0}):v?e5(s,u,[...w,...v.ids.map(s.at)],24,{top:64,bottom:0}):function(e,t,n){let r=o5(t.w/(96*wx),Tx,Ex);return{zoom:r,x:s5(n.x,e.w,t.w/r),y:s5(n.y,e.h,t.h/r)}}(s,u,C),te=p.k===`hop`?p.step:-1,O=p.k===`hop`?p.path:p.k===`die`?p.then:[],ne=e.phase.t===`battle`&&e.phase.kind===`raid`?e.phase:null,re=de(e),ie=re<=6?le(e):[],ae=ue(e);return V.jsxs(`div`,{className:`sb-view`,ref:u.ref,role:`group`,"aria-label":`The board`,"data-moving":x||void 0,style:{"--sb-hi":c?.sky.hi??`#46305a`,"--sb-lo":c?.sky.lo??`#170f1f`,...c?.floor?{"--sb-floor":`url("${c.floor}")`}:{}},children:[V.jsxs(`div`,{className:`sb-plane`,"data-board-plane":!0,style:{width:s.w,height:s.h,transform:t5(D,u),...c?.floor?{backgroundImage:`url("${c.floor}")`}:{}},children:[V.jsxs(`svg`,{className:`sb-stitch`,width:s.w,height:s.h,"aria-hidden":`true`,children:[o.nodes.flatMap(e=>e.next.map(t=>{let n=s.at(e.id),r=s.at(t);return V.jsx(`line`,{x1:n.x,y1:n.y,x2:r.x,y2:r.y},`${e.id}-${t}`)})),S&&S.pathA.slice(1).map((e,t)=>V.jsx(`polyline`,{className:`sb-route is-${`ab`[t]}`,points:[S.at,...e].map(e=>{let t=s.at(e);return`${t.x},${t.y}`}).join(` `)},t))]}),o.nodes.map(n=>{let r=E(e,n.id),i=s.at(n.id),o=c?.stop(r5[r])??(r===`path`?c?.slab.plain:void 0),l=S?S.landings.indexOf(n.id):-1,u=ie.find(e=>e.id===n.id),f=O.indexOf(n.id);return V.jsxs(l>=0?`button`:`div`,{className:`sb-tile is-${r}${l>=0?` is-landing is-${`ab`[l]}`:``}${u?` is-changing`:``}${v?.ids.includes(n.id)?` is-flipped`:``}${!x&&n.id===d?` is-here`:``}`,"data-node":n.id,"data-tile":r,style:{left:i.x-38,top:i.y-38,width:76,height:76,...o?{backgroundImage:`url("${o}")`}:{}},...l>=0?{type:`button`,tabIndex:-1,"aria-hidden":!0,onClick:()=>t(l)}:{"aria-hidden":!0},children:[!o&&V.jsx(yb,{id:r5[r],kit:a,className:`sb-tile-art`}),f>=0&&V.jsx(`b`,{className:`sb-coin${f<te?` is-passed`:``}`,style:c?.coin?{backgroundImage:`url("${c.coin}")`}:void 0,children:f+1}),u&&V.jsxs(`span`,{className:`sb-change`,children:[`→ `,i5[u.set]]})]},n.id)}),!x&&V.jsx(`span`,{className:`sb-here`,"data-here":d,"aria-hidden":`true`,style:{left:C.x,top:C.y}}),V.jsxs(`div`,{ref:b,className:`sb-crew`,"data-crew":!0,style:p.k===`hop`?void 0:{transform:`translate(${C.x}px, ${C.y}px)`},children:[V.jsx(x5,{crew:e.crew}),p.k===`idle`&&!_&&V.jsx(Sx,{size:56},d),p.k===`die`&&V.jsx(C5,{value:p.value,speed:r},e.rolls)]}),ne&&i&&V.jsx(p5,{at:s.at(ne.at),play:`units`in i?u5(i):i,speed:r,onDone:()=>g.current(`skirmish`)},ne.seed)]}),(()=>{let t=n5(D,u,s.at(o.gate)),n=38*D.zoom,r=ie.length?140:66,i=t.y+n+6+r>u.h?{x:y5(t.x<u.w/2?t.x+n+8+v5:t.x-n-8-v5,u.w,v5),y:Math.max(60,Math.min(u.h-r-6,t.y-r/2))}:{x:y5(t.x,u.w,v5),y:t.y+n+6};return e.lap<o.laps&&t.x>-n&&t.x<u.w+n&&t.y>-n&&t.y<u.h+n?V.jsx(T5,{at:i,name:ae?.id??``,heroes:ae?.enemies.length??0,toGate:re,lap:e.lap,laps:o.laps,notes:ie.map(e=>e.note)}):null})(),S&&S.landings.map((n,r)=>{let i=n5(D,u,s.at(n)),a=E(e,n);return V.jsxs(`button`,{type:`button`,className:`sb-tag is-${`ab`[r]}`,"data-choice":r,style:{left:y5(i.x,u.w,_5),top:Math.max(60,i.y-38*D.zoom-6)},onClick:()=>t(r),children:[V.jsx(`b`,{children:`AB`[r]}),` `,V.jsx(`span`,{children:i5[a]}),` `,V.jsx(`small`,{children:a5(a,e.lap)})]},n)}),v&&!S&&V.jsxs(`p`,{className:`sb-decision sb-lapnote`,"data-lap-beat":!0,children:[V.jsxs(`b`,{children:[`Lap `,v.lap+1,`:`]}),` `,v.notes.join(` · `)]}),S&&V.jsxs(`p`,{className:`sb-decision`,"data-fork-banner":!0,children:[V.jsxs(`b`,{children:[S.stepsLeft,` step`,S.stepsLeft===1?``:`s`,` left`]}),` · Pick a landing`]})]})}var h5=2800,g5=new Set,_5=108,v5=118,y5=(e,t,n)=>Math.max(n,Math.min(t-n,e));function b5(e){if(e.phase.t!==`landed`)return e.at;let t=T(e),n=e.phase.path[0];return t.nodes.find(e=>e.next.includes(n??``))?.id??e.at}function x5({crew:e}){let t=e.map((e,t)=>({c:e,i:t})).filter(e=>!e.c.down),n=t.filter(e=>e.i>0);return V.jsxs(`div`,{className:`sb-party`,"aria-hidden":`true`,children:[n.map((e,t)=>V.jsx(`span`,{className:`sb-puppet is-back${e.c.temp?` is-temp`:``}`,style:{"--sb-slot":S5(t,n.length)},children:V.jsx(_b,{type:e.c.kind})},e.c.id)),t[0]?.i===0&&V.jsx(`span`,{className:`sb-puppet is-lead`,children:V.jsx(_b,{type:e[0].kind})})]})}var S5=(e,t)=>t<=1?.6:-1+2*e/(t-1);function C5({value:e,speed:t}){let[n,r]=l.useState(1+e%6);return l.useEffect(()=>{let n=mx(t),i=window.setInterval(()=>r(e=>1+e%6),70),a=window.setTimeout(()=>{window.clearInterval(i),r(e)},n.landAt);return()=>{window.clearInterval(i),window.clearTimeout(a)}},[e,t]),V.jsx(`span`,{className:`sb-die${n===e?` is-landed`:``}`,"data-die":n,"aria-hidden":`true`,children:Array.from({length:9},(e,t)=>V.jsx(`i`,{className:w5[n].includes(t)?`on`:``},t))})}var w5={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};function T5({at:e,name:t,heroes:n,toGate:r,lap:i,laps:a,notes:o}){return V.jsxs(`div`,{className:`sb-gate`,"data-gate-plate":!0,style:{left:e.x,top:e.y},children:[V.jsxs(`small`,{children:[`Invasion `,i+1,` of `,a]}),V.jsxs(`b`,{children:[E5[t]??t,` · `,n,` heroes`]}),V.jsxs(`span`,{children:[r,` to the gate`]}),o.length>0&&V.jsx(`ul`,{className:`sb-notes`,"data-lap-changes":!0,children:o.map(e=>V.jsx(`li`,{children:e},e))})]})}var E5={novices:`Novices`,organized:`An organised party`,veterans:`Veterans`,elites:`Elites`,legends:`Legends`};function e7(){let e=l.useRef(null),[t,n]=l.useState({w:390,h:600});return l.useLayoutEffect(()=>{let t=e.current;if(!t)return;let r=()=>{t.clientWidth&&t.clientHeight&&n(e=>e.w===t.clientWidth&&e.h===t.clientHeight?e:{w:t.clientWidth,h:t.clientHeight})};if(r(),typeof ResizeObserver>`u`)return;let i=new ResizeObserver(r);return i.observe(t),()=>i.disconnect()},[]),{...t,ref:e}}var t7=(e,t,n=`${t}s`)=>`${e} ${e===1?t:n}`,n7=e=>e.length<=1?e.join(``):`${e.slice(0,-1).join(`, `)} and ${e[e.length-1]}`;function r7(e){return(e.log[e.log.length-1]??``).replace(/^Recruited (\S+)/,(e,t)=>`Recruited ${r8(t)}`).replace(/^Mutation: (\w+)/,(e,t)=>`Mutation: ${fe[t]?.name??t}`).replace(/ · /g,`, `)}function i7(e,t){let n=e.phase;switch(n.t){case`ready`:if(t===`landed`){let t=E8[E(e,e.at)],n=r7(e);return n.startsWith(t)?`Landed on ${n}.`:`Landed on ${t}. ${n}.`}return t===void 0?`Lap ${Math.min(e.lap+1,5)} of 5. Roll when ready.`:`${r7(e)}.`;case`landed`:return`Rolled ${n.roll}: moving ${t7(n.path.length,`step`)}.`;case`fork`:{let t=n.landings.map((t,n)=>`${`AB`[n]}, ${E8[E(e,t)]}`);return`Rolled ${n.roll}, ${t7(n.stepsLeft,`step`)} left. Choose path ${t.join(`, or `)}.`}case`offer`:return n.offer.kind===`mutation`?`Mutation: choose one of ${n.offer.options.length}: ${n7(n.offer.options.map(e=>fe[e].name))}.`:n.offer.options.includes(`recruit`)?`Camp: recruit ${r8(n.offer.recruit)}, or rest.`:`Camp: rest.`;case`battle`:{let t=n7(n.enemies.map(e=>r8(e.kind)));return n.kind===`raid`?`Raid: ${t} ${n.enemies.length===1?`attacks`:`attack`}.`:`Invasion, lap ${e.lap+1} of 5: ${t}.`}case`report`:return`Shift ${n.won?`won`:`lost`}. ${e.earned.gold} Gold and ${e.earned.ore} ore banked.`}}var a7={fork:`[data-choice="0"]`,offer:`.sh-offer button`,report:`[data-report] button`},o7=[`[data-roll]:not(:disabled)`,`.sh-stage-end button`,`.sh-stage [data-skip]`,`[data-auto]`],s7=8e3,c7=9e3,l7=typeof window<`u`?window.localStorage:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}},u7=()=>!1;function d7({onHome:e}={}){let[t,n]=l.useState(()=>tf(l7)),[r]=l.useState(()=>function(e){let t=ve(e.getItem(pe));return t.state||!t.failure||t.failure===`empty`?{state:t.state}:{state:null,failure:t.failure}}(l7)),[i,a]=l.useState(r.state),[o,s]=l.useState(!!r.failure);l.useEffect(()=>{r.failure&&ef(l7)},[]);let[c,u]=l.useState(u7),[d,f]=l.useState(!1),[p,m]=l.useState(1),[h,g]=l.useState(t),_=l.useRef(null),v=l.useRef(void 0),y=l.useRef(null),[b,x]=l.useState(``),S=l.useRef(i),C=l.useCallback(e=>{S.current=e,a(e),Ed(l7,e),e.phase.t===`report`&&(g(tf(l7)),n(rf(l7,e)))},[]),w=l.useCallback(e=>{let t=S.current;if(!t)return;let n=xd(t,e,sf());n!==t&&C(n)},[C]);l.useEffect(()=>{i?.phase.t===`report`&&n(rf(l7,i))},[]);let T=i?.phase.t===`battle`&&i.phase.kind===`invasion`,E=i&&!T?Sd(i,d):null,ee=i?i.phase.t===`landed`?Math.round(s7/p):i.phase.t===`battle`?Math.round(c7/p):wd(i,p):0,D=i?.seq;l.useEffect(()=>{if(!E)return;let e=window.setTimeout(()=>w(E),ee);return()=>window.clearTimeout(e)},[D,E?.t,ee,w]);let te=l.useMemo(()=>{if(!i||i.phase.t!==`battle`)return null;let e=i.phase;return yd.fight(i.crew.filter(e=>!e.down),e.enemies,e.seed,i.mutations,i.trapCharges)},[D]);if(l.useEffect(()=>{if(!i){v.current=void 0;return}x(i7(i,v.current)),v.current=i.phase.t;let e=a7[i.phase.t],t=window.requestAnimationFrame(()=>{let t=_.current;if(!t)return;let n=document.activeElement,r=!n||n===document.body||!n.isConnected||!t.contains(n)||n===y.current,i=e&&t.querySelector(e)||(r?o7.map(e=>t.querySelector(e)).find(Boolean)??null:null);y.current=i&&!e?i:null,i&&i!==n&&i.focus({preventScroll:!0})});return()=>window.cancelAnimationFrame(t)},[D,i?.phase.t]),c)return V.jsx(p7,{onPick:e=>{C(e),u(!1)},onClose:()=>u(!1)});if(!i)return V.jsx(f7,{profile:t,onHome:e,note:o?`Couldn't resume your last shift, so this one starts fresh.`:null,onStart:(e,n)=>{s(!1),C(af(function(e,t,n){return[t,...n].map((t,n)=>{let r=T8(e,t);return{id:`c${n}`,kind:t,level:r,maxHp:md(t,r)}})}(t,e,n),`${Date.now().toString(36)}`))}});let O=i.phase;return V.jsxs(`main`,{ref:_,className:`sh-app`,"data-phase":O.t,"data-seq":i.seq,children:[V.jsxs(`header`,{className:`sh-top`,children:[V.jsxs(`b`,{children:[`Lap `,Math.min(i.lap+1,5),` of 5`]}),V.jsxs(`span`,{children:[i.earned.gold,` Gold · `,i.earned.ore,` ore`]}),e&&V.jsx(`button`,{type:`button`,className:`sh-link`,"data-modes":!0,onClick:e,children:`Modes`})]}),!T&&O.t!==`report`&&V.jsx(m5,{state:i,speed:p,skirmish:O.t===`battle`&&O.kind===`raid`?te?.stage??null:null,onChoose:e=>w({t:`choose`,branch:e}),onDone:e=>{e===`move`?w({t:`resolve`}):e===`skirmish`&&w({t:`fight`})}}),!T&&O.t!==`report`&&V.jsx(ex,{crew:i.crew}),V.jsxs(`div`,{className:`sh-slot`,"data-stage":O.t,children:[O.t===`fork`&&V.jsxs(`p`,{className:`sh-line`,"data-fork-hint":!0,children:[`Rolled `,O.roll,` · `,O.stepsLeft,` step`,O.stepsLeft===1?``:`s`,` left: tap path A or B on the board`]}),O.t===`offer`&&V.jsx(_8,{offer:O.offer,crew:i.crew,onPick:e=>w({t:`pick`,option:e})}),T&&te&&V.jsx(g8,{battle:te.stage,kind:`invasion`,title:`Invasion · lap ${i.lap+1} of 5`,speed:p,onSpeed:m,autoContinue:d,onDone:()=>w({t:`fight`})},i.seq),O.t===`battle`&&O.kind===`raid`&&V.jsxs(`p`,{className:`sh-line`,"data-raid-line":!0,children:[`Raid: `,O.enemies.length,` raider`,O.enemies.length===1?``:`s`,` on the board`]}),O.t===`landed`&&V.jsxs(`p`,{className:`sh-line`,children:[`Rolled `,O.roll,` · moving `,O.path.length]}),O.t===`ready`&&V.jsx(tx,{state:i}),O.t===`report`&&V.jsx(`div`,{"data-report":O.won?`won`:`lost`,children:V.jsx(v8,{state:i,before:h,onAnother:()=>{ef(l7),S.current=null,a(null),f(!1)},onPrep:()=>{ef(l7),S.current=null,a(null),f(!1)}})})]}),O.t!==`report`&&!T&&V.jsxs(`footer`,{className:`sh-controls`,children:[V.jsx(`button`,{type:`button`,className:`sh-toggle${d?` is-on`:``}`,"aria-pressed":d,onClick:()=>f(e=>!e),"data-auto":!0,children:`Auto`}),V.jsx(`button`,{type:`button`,className:`sh-primary`,"data-roll":!0,disabled:O.t!==`ready`||d,onClick:()=>w({t:`roll`}),children:`Roll`}),V.jsxs(`button`,{type:`button`,className:`sh-toggle`,onClick:()=>m(e=>e===1?2:1),"data-speed":p,"aria-label":`Speed ${p}×`,children:[p,`×`]})]}),V.jsx(`p`,{className:`sh-log`,children:i.log[i.log.length-1]??``}),V.jsx(`p`,{className:`sh-sr`,role:`status`,"aria-live":`polite`,"data-announce":!0,children:b})]})}function f7({profile:e,note:t=null,onHome:n,onStart:r}){let[i,a]=l.useState(()=>w8.slice(0,3).map(e=>e.kind)),o=e=>a(t=>t.includes(e)?t.filter(t=>t!==e):t.length<3?[...t,e]:t),s=e=>a(t=>[e,...t.filter(t=>t!==e)]),c=l.useRef(null);return l.useEffect(()=>{let e=document.activeElement;e&&e!==document.body||c.current?.focus({preventScroll:!0})},[]),V.jsxs(`main`,{className:`sh-app sh-prep`,"data-screen":`prep`,children:[V.jsxs(`header`,{className:`sh-top`,children:[V.jsx(`b`,{children:`Choose your crew`}),V.jsxs(`span`,{children:[e.gold,` Gold banked`]})]}),t&&V.jsx(`p`,{className:`sh-line sh-note`,role:`status`,"data-resume-note":!0,children:t}),V.jsx(`p`,{className:`sh-line`,children:`A commander and two companions. Tap to choose; the first chosen leads.`}),V.jsx(`ul`,{className:`sh-picks`,children:w8.map(t=>{let n=i.indexOf(t.kind),[r,a]=function(e,t){let n=e.xp[t]??0,r=Se(n),i=10*(r*(r-1))/2,a=10*(r*(r+1))/2;return[n-i,a-i]}(e,t.kind);return V.jsxs(`li`,{children:[V.jsxs(`button`,{type:`button`,className:`sh-card${n>=0?` is-picked`:``}`,"aria-pressed":n>=0,"data-monster":t.kind,onClick:()=>o(t.kind),onDoubleClick:()=>s(t.kind),children:[V.jsxs(`b`,{children:[t.name,n===0?` · Commander`:n>0?` · Companion`:``]}),V.jsxs(`span`,{children:[`Lv `,T8(e,t.kind),` · `,t.role]}),V.jsx(`span`,{className:`sh-hp`,"aria-hidden":`true`,children:V.jsx(`i`,{style:{width:`${Math.round(100*r/a)}%`}})})]}),n>0&&V.jsx(`button`,{type:`button`,className:`sh-link`,onClick:()=>s(t.kind),children:`Make commander`})]},t.kind)})}),V.jsxs(`footer`,{className:`sh-controls`,children:[V.jsx(`button`,{ref:c,type:`button`,className:`sh-primary`,"data-start":!0,disabled:i.length!==3,onClick:()=>r(i[0]??w8[0].kind,i.slice(1)),children:`Start the shift`}),n&&V.jsx(`button`,{type:`button`,className:`sh-link`,"data-modes":!0,onClick:n,children:`Modes`})]})]})}function p7({onPick:e,onClose:t}){let n=l.useMemo(()=>C8,[]),r=l.useRef(null);return l.useEffect(()=>r.current?.focus(),[]),V.jsxs(`main`,{className:`sh-app`,"data-screen":`lab`,children:[V.jsxs(`header`,{className:`sh-top`,children:[V.jsx(`b`,{children:`Test Lab`}),V.jsx(`button`,{type:`button`,className:`sh-link`,onClick:t,children:`Close`})]}),V.jsx(`ul`,{className:`sh-picks`,children:n.map((t,n)=>V.jsx(`li`,{children:V.jsx(`button`,{ref:n===0?r:void 0,type:`button`,className:`sh-card`,"data-scenario":t.id,onClick:()=>e(t.build()),children:V.jsx(`b`,{children:t.name})})},t.id))})]})}var m7={days:30,rescues:1,rescueHpPct:30,campHealPct:.22,treasureGold:(e,t)=>8+t*3+Math.floor(e/3),battleGold:(e,t)=>10+t*2+Math.floor(e/2),bossGold:72,clearGold:150,xpBattle:1,xpBoss:3,xpClear:10},h7={xpPerRank:12,maxRank:5,statPctPerRank:3,signatureAt:3},g7={vanguard:{id:`vanguard`,stats:{hp:26,def:12},start:[],signature:`bubble`},duelist:{id:`duelist`,stats:{atk:16,crit:12},start:[],signature:`frenzy`},stormcaller:{id:`stormcaller`,stats:{},start:[`opening_thunder`],signature:`arc_jump`},warden:{id:`warden`,stats:{hp:5,res:5},start:[`retribution`],signature:`bubble`}},_7={road:{id:`road`,days:30,giftDays:[2,6,9,12,15,18,22,26,29],eventDays:[8,23],discoveryDays:[5,21],battleDays:[1,4,7,17,24,28],eliteDays:[13],bossDays:[10,20,30],pools:[[`slime_intern`,`goblin_grunt`,`imp_marketing`],[`skeleton_clerk`,`spider_hr`,`goblin_shaman`],[`mimic_accountant`,`ogre_bouncer`,`gremlin_it`]],bosses:[`ogre_bouncer`,`cultist_compliance_officer`,`dragon_cfo`],foeLevel:e=>1+Math.floor((e-1)/2),fixedOffers:{12:[`arc_jump`,`vampiric_grip`]},bossScale:[1,1.7,.75],eliteScale:1.5}},v7={lunch:{id:`lunch`,options:[{id:`feast`,heal:.4},{id:`share`,goldPct:50}]},broth:{id:`broth`,options:[{id:`rest`,heal:.3},{id:`spice`,energy:100}]}},y7=[`lunch`,`broth`],b7={opening_thunder:{id:`opening_thunder`,name:`Opening Thunder`,text:`Act first, and call lightning on your first action and every second one after.`,tags:[`lightning`,`tempo`],effects:[{t:`flag`,flag:`ambush`},{t:`skill`,id:`chain_lightning`,level:1,every:2,offset:1}]},arc_jump:{id:`arc_jump`,name:`Arc Jump`,text:`Your lightning strikes every foe. A bounce never bounces again.`,tags:[`lightning`,`group`],requires:[`opening_thunder`],effects:[{t:`skillUp`,id:`chain_lightning`,all:!0}]},overloaded:{id:`overloaded`,name:`Overloaded Storm`,text:`Lightning +2 levels.`,tags:[`lightning`],requires:[`opening_thunder`],effects:[{t:`skillUp`,id:`chain_lightning`,levels:2}]},blade_rhythm:{id:`blade_rhythm`,name:`Blade Rhythm`,text:`Throw a blade every second action.`,tags:[`tempo`,`crit`],effects:[{t:`skill`,id:`throwing_stars`,level:2,every:2}]},iron_resolve:{id:`iron_resolve`,name:`Iron Resolve`,text:`Attack and magic +20% for the trip.`,tags:[`power`],effects:[{t:`stat`,stat:`atk`,pct:20},{t:`stat`,stat:`mag`,pct:20}]},vampiric_grip:{id:`vampiric_grip`,name:`Vampiric Grip`,text:`Heal 15% of the damage you deal.`,tags:[`heal`],effects:[{t:`mod`,mod:`lifesteal`,value:15}]},bubble:{id:`bubble`,name:`Bubble Wrap`,text:`Start each battle with a shield worth 20% of max HP.`,tags:[`shield`],effects:[{t:`mod`,mod:`shieldStart`,value:20}]},ember:{id:`ember`,name:`Scorched`,text:`A fireball every third action sets its target burning.`,tags:[`burn`],effects:[{t:`skill`,id:`fireball`,level:1}]},wildfire:{id:`wildfire`,name:`Wildfire`,text:`Your fireball hits every foe, and its burn stacks three deep.`,tags:[`burn`,`group`],requires:[`ember`],effects:[{t:`skillUp`,id:`fireball`,all:!0,burnStacks:3}]},frost:{id:`frost`,name:`Ice Shard`,text:`An ice shard every third action freezes its target.`,tags:[`freeze`],effects:[{t:`skill`,id:`ice_shard`,level:1}]},frostbite:{id:`frostbite`,name:`Frostbite`,text:`A frozen foe takes 40% more from every hit.`,tags:[`freeze`],requires:[`frost`],effects:[{t:`mod`,mod:`frozenTakenPct`,value:40}]},four_leaves:{id:`four_leaves`,name:`Four Leaves`,text:`Critical chance +20.`,tags:[`crit`],effects:[{t:`stat`,stat:`crit`,add:20}]},paper_trail:{id:`paper_trail`,name:`Paper Trail`,text:`Every critical hit adds a bleed.`,tags:[`crit`,`bleed`],effects:[{t:`mod`,mod:`critBleedPct`,value:30}]},retribution:{id:`retribution`,name:`Retribution`,text:`Attackers take 30% of their damage back.`,tags:[`thorns`],effects:[{t:`mod`,mod:`thorns`,value:30}]},static_charge:{id:`static_charge`,name:`Static Charge`,text:`Retribution also shocks the attacker.`,tags:[`thorns`,`lightning`],requires:[`retribution`],effects:[{t:`flag`,flag:`thornsShock`}]},toxic_cloud:{id:`toxic_cloud`,name:`Toxic Cloud`,text:`A poison cloud every fourth action covers every foe.`,tags:[`poison`,`group`],effects:[{t:`skill`,id:`poison_cloud`,level:1}]},leech:{id:`leech`,name:`Leech`,text:`Each poison tick heals you 3% of max HP.`,tags:[`poison`,`heal`],requires:[`toxic_cloud`],effects:[{t:`mod`,mod:`poisonLeechPct`,value:3}]},frenzy:{id:`frenzy`,name:`Frenzy`,text:`20% chance to strike twice.`,tags:[`tempo`],effects:[{t:`mod`,mod:`doubleStrike`,value:20}]},finisher:{id:`finisher`,name:`Finisher`,text:`Finish off a foe below 15% HP.`,tags:[`power`],effects:[{t:`mod`,mod:`executeBelow`,value:15}]},second_wind:{id:`second_wind`,name:`Second Wind`,text:`Max HP +30% for the trip.`,tags:[`heal`],effects:[{t:`stat`,stat:`hp`,pct:30}]},harvest:{id:`harvest`,name:`Harvest`,text:`50% more Gold from the rest of the trip.`,tags:[`gold`],effects:[{t:`trip`,goldPct:50}]},express:{id:`express`,name:`Express Delivery`,text:`Start every battle with 30 extra energy.`,tags:[`tempo`],effects:[{t:`trip`,startEnergy:30}]}},x7=(e,t)=>!t.includes(e)&&(b7[e]?.requires??[]).every(e=>t.includes(e));function S7(e,t){let n=b7[e];return n?t.filter(e=>n.requires?.includes(e)||(b7[e]?.tags??[]).some(e=>n.tags.includes(e))):[]}function C7(e,t,n=2){let r=Object.keys(b7).filter(e=>x7(e,t)),i=r.filter(e=>S7(e,t).length>0),a=[],o=e,s=e=>{let t=e.filter(e=>!a.includes(e));if(!t.length)return;let[n,r]=m(o,t.length);o=r,a.push(t[n])};for(s(i.length?i:r);a.length<Math.min(n,r.length);)s(r);return[a,o]}var w7=e=>e.flatMap(e=>b7[e]?.effects??[]),T7=(e,t)=>w7(e).reduce((e,n)=>n.t===`trip`?e+(n[t]??0):e,0),E7={travelerBase:1,travelerGrowth:1.08,travelerHpMult:3,foeMult:.35,bossMult:1.8,levelStride:2,energyPerAction:10},e9=[`hp`,`atk`,`def`,`mag`,`res`];function t9(e,t){let n={...un[e.classId in un?e.classId:`knight`].base},r=E7.travelerBase*E7.travelerGrowth**(Math.max(1,e.level)-1);for(let e of e9)n[e]*=r*(e===`hp`?E7.travelerHpMult:1);let i={},a={},o=(e,t,n)=>{let r=n?a:i;r[e]=(r[e]??0)+t};for(let[t,n]of Object.entries(g7[e.job]?.stats??{}))o(t,n,t===`crit`||t===`dodge`);for(let t of e9)o(t,h7.statPctPerRank*Math.max(0,e.rank),!1);for(let e of w7(t))e.t===`stat`&&(e.pct&&o(e.stat,e.pct,!1),e.add&&o(e.stat,e.add,!0));for(let[e,t]of Object.entries(i))n[e]*=1+t/100;for(let[e,t]of Object.entries(a))n[e]+=t;n.crit=Math.min(100,n.crit),n.dodge=Math.min(60,n.dodge);for(let e of Object.keys(n))n[e]=Math.round(n[e]*10)/10;return n}var n9=(e,t)=>Math.max(1,Math.round(t9(e,t).hp));function r9(e,t){let n=e.classId in un?e.classId:`knight`,r=un[n],i=t9(e,t);return{id:e.id,side:`crew`,name:n.charAt(0).toUpperCase()+n.slice(1),kind:n,slot:0,role:r.role,attack:r.attack,special:r.special,taunt:r.taunt,targetsBack:r.targetsBack,stats:i,hp:Math.max(1,Math.min(Math.round(i.hp),e.hp)),resist:wc(n),look:ac(n,e.id)}}var i9=null,a9=()=>i9??={...sd(`expedition-combat`),monsters:[],inventory:[]};function o9(e){let t=e.map((e,t)=>({uid:`m:${t}`,type:e.kind,level:1+(Math.max(1,e.level)-1)*E7.levelStride,xp:0,gear:{},look:ul(e.kind,`foe:${e.kind}:${t}`)}));return yu({...a9(),monsters:t},t.map(e=>e.uid),[],{},1).map((t,n)=>{let r=E7.foeMult*(e[n]?.boss?E7.bossMult:1)*(e[n]?.scale??1),i={...t.stats};for(let e of e9)i[e]*=r;return{...t,side:`enemy`,stats:i,hp:Math.round(i.hp),boss:!!e[n]?.boss}})}function s9(e,t){let n={lifesteal:0,thorns:0,doubleStrike:0,shieldStart:0,executeBelow:0,reviveCharges:+(t>0),reviveHpPct:m7.rescueHpPct},r=new Map;for(let t of w7(e))if(t.t===`mod`)n[t.mod]=(n[t.mod]??0)+t.value;else if(t.t===`flag`)n[t.flag]=!0;else if(t.t===`skill`){let e=r.get(t.id);r.set(t.id,{...e??{},id:t.id,level:Math.min(5,(e?.level??0)+t.level),...t.every?{every:t.every}:{},...t.offset===void 0?{}:{offset:t.offset}})}else if(t.t===`skillUp`){let e=r.get(t.id);if(!e)continue;r.set(t.id,{...e,level:Math.min(5,e.level+(t.levels??0)),...t.all?{all:!0}:{},...t.crit?{crit:!0}:{},...t.burnStacks?{burnStacks:Math.max(e.burnStacks??0,t.burnStacks)}:{},...t.every?{every:t.every}:{}})}return{...n,...r.size?{skills:[...r.values()]}:{}}}function c9(e,t){let n=e=>t.find(e)??null,r=(e,t)=>e?{id:e,text:`${b7[e].name} ${t}`}:null,i=e=>t=>b7[t].effects.some(t=>t.t===`mod`&&t.mod===e);if(e.kind===`heal`&&e.special===`lifesteal`)return r(n(i(`lifesteal`)),`+${e.amount??0}`);if(e.kind===`heal`&&e.special===`revive`)return{id:`rescue`,text:`Back on your feet · ${e.amount??0} HP`};if(e.kind===`damage`&&e.special===`thorns`)return r(n(i(`thorns`)),`−${e.amount??0}`);if(e.kind===`damage`&&e.special===`double_strike_card`)return r(n(i(`doubleStrike`)),`×2`);if(e.kind===`damage`&&e.special){let t=n(t=>b7[t].effects.some(t=>t.t===`skill`&&t.id===e.special));if(t)return r(t,`−${e.amount??0}`)}return null}var l9={fight(e,t,n,r,i){let a=ir({crew:[r9(e,r)],enemies:o9(t),seed:n,mods:s9(r,i)}),o=a.winner===`crew`,s=a.units.findIndex(t=>t.id===e.id),c=a.units.map((t,n)=>n===s?Math.min(100,e.energy+T7(r,`startEnergy`)):0),l=a.events.map(t=>{t.kind===`action`&&t.actor===e.id&&(c[s]=Math.min(100,c[s]+E7.energyPerAction)),t.kind===`heal`&&t.special===`revive`&&t.target===e.id&&(c[s]=0);let n=c9(t,r);return{...t,energy:[...c],...n?{gift:n}:{}}}),u=Math.max(0,Math.min(e.maxHp,Math.round(a.finalHp[e.id]??0))),d=[o?`Won in ${a.actions} actions`:`Fell after ${a.actions} actions`,...a.revivesUsed?[`Back on your feet`]:[]];return{won:o,traveler:{hp:u,energy:c[s]},rescuesUsed:a.revivesUsed,log:d,stage:{units:a.units,events:l,winner:a.winner}}}},u9=`da:expedition:1`,d9=`da:expedition:profile:1`,f9=()=>({v:1,gold:0,mastery:{},finds:[],settled:[],trips:0,clears:0,bestDay:0}),p9=e=>JSON.stringify(e);function m9(e){if(!e)return null;try{let t=JSON.parse(e);return t&&t.v===1&&t.phase&&t.traveler?t:null}catch{return null}}var h9=(e,t)=>`${e}:${t}`,g9=(e,t,n)=>Math.min(h7.maxRank,Math.floor((e.mastery[h9(t,n)]??0)/h7.xpPerRank));function _9(e,t){if(t.phase.t!==`report`||e.settled.includes(t.tripId))return e;let n=h9(t.traveler.id,t.traveler.job);return{...e,gold:e.gold+t.earned.gold,mastery:{...e.mastery,[n]:(e.mastery[n]??0)+t.earned.xp},finds:[...new Set([...e.finds,...t.earned.finds])],settled:[...e.settled,t.tripId].slice(-200),trips:e.trips+1,clears:e.clears+ +(t.phase.result===`clear`),bestDay:Math.max(e.bestDay,t.day)}}var v9={knight:[`Night Shift Guard`,`Parking Warden`,`Lobby Sentinel`],rogue:[`Courier`,`Mailroom Runner`,`Stockroom Scout`],mage:[`Junior Analyst`,`Server Whisperer`,`Intern of Sparks`],cleric:[`First-Aid Officer`,`Break-Room Chaplain`,`Wellness Lead`]},y9=(e,t)=>{let n=v9[e]??[`Recruit`];return n[t%n.length]},b9=[`knight`,`rogue`,`mage`,`cleric`].map((e,t)=>({id:`recruit-${e}`,classId:e,level:1,title:y9(e,t)})),x9=e=>`${r8(e.classId)} · ${e.title}`,S9={vanguard:{name:`Vanguard`,line:`Tough: more HP and defence`},duelist:{name:`Duelist`,line:`Sharp: more attack and critical hits`},stormcaller:{name:`Stormcaller`,line:`Opens with lightning`},warden:{name:`Warden`,line:`Hits back when struck`}},C9=Object.keys(g7),w9=e=>S9[e]?.name??e;function T9(e,t,n){let r=g9(e,t,n),i=e.mastery[`${t}:${n}`]??0;return r>=h7.maxRank?{rank:r,have:0,need:0}:{rank:r,have:i-r*h7.xpPerRank,need:h7.xpPerRank}}var E9={battle:`Battle`,elite:`Elite`,boss:`Guardian`,treasure:`Treasure`,camp:`Camp`,discovery:`Discovery`,gift:`Shrine`,event:`Road event`},eS={lunch:{title:`A traveller shares their lunch`,options:{feast:{name:`Eat well`,line:`Heal 40% of max HP`},share:{name:`Trade stories`,line:`+50% Gold for the rest of the trip`}}},broth:{title:`A pot of broth by the road`,options:{rest:{name:`Rest a while`,line:`Heal 30% of max HP`},spice:{name:`Add the spice`,line:`Start the next fight at full energy`}}}};function tS(e,t){let n=_7[e.destination];return n.bossDays.includes(t)?`boss`:n.eliteDays.includes(t)?`elite`:n.giftDays.includes(t)?`gift`:n.eventDays.includes(t)?`event`:n.discoveryDays.includes(t)?`discovery`:n.battleDays.includes(t)?`battle`:null}function nS({state:e}){let t=Array.from({length:e.days-e.day},(t,n)=>e.day+1+n).find(t=>tS(e,t)===`boss`);return V.jsxs(`section`,{className:`ex-road`,"aria-label":`Day ${e.day} of ${e.days}${t?`, guardian on day ${t}`:``}`,"data-road":!0,"data-day":e.day,children:[V.jsx(`ol`,{className:`ex-days`,"aria-hidden":`true`,children:Array.from({length:e.days},(e,t)=>t+1).map(t=>{let n=tS(e,t);return V.jsx(`li`,{className:`${t<=e.day?`is-past`:``}${t===e.day?` is-here`:``}`,"data-kind":n??`open`,title:`Day ${t}${n?`: ${E9[n]}`:``}`},t)})}),V.jsx(`p`,{className:`ex-road-line`,children:t?`Guardian on day ${t} · ${t-e.day} day${t-e.day===1?``:`s`} away`:`The road home`})]})}function rS({state:e,name:t}){let n=e.traveler;return V.jsxs(`section`,{className:`ex-traveler`,"aria-label":`Traveler`,"data-traveler":!0,children:[V.jsx(`b`,{children:t}),V.jsxs(`small`,{children:[w9(n.job),` · rank `,n.rank]}),V.jsx(`span`,{className:`sh-hp`,role:`meter`,"aria-label":`HP`,"aria-valuemin":0,"aria-valuemax":n.maxHp,"aria-valuenow":n.hp,children:V.jsx(`i`,{style:{width:`${Math.round(100*n.hp/n.maxHp)}%`}})}),V.jsxs(`small`,{children:[n.hp,`/`,n.maxHp,` HP · energy `,n.energy,` · `,e.rescues?`rescue ready`:`rescue used`]}),e.gifts.length>0&&V.jsx(`ul`,{className:`sh-temps`,"aria-label":`Gifts this trip`,children:e.gifts.map(e=>V.jsx(`li`,{"data-gift":e,children:b7[e]?.name??e},e))})]})}function iS({state:e,options:t,onPick:n}){return V.jsxs(`section`,{className:`sh-offer`,"aria-label":`Choose a gift`,"data-offer":`gift`,children:[V.jsx(`h2`,{className:`sh-kicker`,children:`Shrine · choose a gift`}),V.jsx(`div`,{className:`sh-cards`,children:t.map((t,r)=>{let i=b7[t],a=S7(t,e.gifts);return V.jsxs(`button`,{type:`button`,className:`sh-card`,"data-card":t,onClick:()=>n(r),children:[V.jsx(`b`,{children:i?.name??t}),V.jsx(`span`,{children:i?.text}),a.length>0&&V.jsxs(`small`,{className:`sh-card-tag`,children:[`Plays with `,a.map(e=>b7[e]?.name??e).join(`, `)]})]},t)})})]})}function aS({id:e,onPick:t}){let n=eS[e];return V.jsxs(`section`,{className:`sh-offer`,"aria-label":n?.title??`Road event`,"data-offer":`event`,children:[V.jsx(`h2`,{className:`sh-kicker`,children:n?.title??`Someone on the road`}),V.jsx(`div`,{className:`sh-cards`,children:(v7[e]?.options??[]).map((e,r)=>V.jsxs(`button`,{type:`button`,className:`sh-card`,"data-card":e.id,onClick:()=>t(r),children:[V.jsx(`b`,{children:n?.options[e.id]?.name??e.id}),V.jsx(`span`,{children:n?.options[e.id]?.line})]},e.id))})]})}function oS({kind:e,foes:t}){return V.jsxs(`section`,{className:`sh-battle ex-battle`,"aria-label":`Battle`,"data-battle":e,children:[V.jsx(`h2`,{children:e===`boss`?`A guardian blocks the road`:e===`elite`?`An elite ambush`:`Ambush`}),V.jsx(`ul`,{children:t.map((e,t)=>V.jsxs(`li`,{children:[r8(e.kind),` · Lv `,e.level,e.boss?` · guardian`:``]},t))})]})}function sS({state:e,profile:t,onAgain:n,onHome:r}){let i=e.phase.t===`report`?e.phase.result:`loss`,a=T9(t,e.traveler.id,e.traveler.job),o=i===`clear`?`Trip cleared`:i===`leave`?`Home early`:`The road won this time`;return V.jsxs(`section`,{className:`sh-report ex-report`,"aria-labelledby":`ex-report-title`,"data-report":i,children:[V.jsxs(`p`,{className:`sh-kicker`,children:[`Trip report · day `,e.day,` of `,e.days]}),V.jsx(`h2`,{id:`ex-report-title`,children:o}),V.jsxs(`ul`,{className:`sh-xp`,children:[V.jsxs(`li`,{children:[`Gold banked: +`,e.earned.gold,i===`clear`?` (includes the ${m7.clearGold} clear reward)`:i===`leave`?` (no clear reward)`:``]}),V.jsxs(`li`,{children:[`Mastery: +`,e.earned.xp,` XP · `,w9(e.traveler.job),` rank `,a.rank,a.need?` (${a.have}/${a.need})`:` (mastered)`]}),e.earned.finds.length>0&&V.jsxs(`li`,{children:[`Discoveries: `,e.earned.finds.length]}),V.jsxs(`li`,{children:[`Gifts expire: `,e.gifts.map(e=>b7[e]?.name??e).join(`, `)||`none`]})]}),V.jsxs(`div`,{className:`sh-controls`,children:[V.jsx(`button`,{type:`button`,className:`sh-primary`,"data-again":!0,onClick:n,children:`Another trip`}),V.jsx(`button`,{type:`button`,className:`sh-link`,"data-modes":!0,onClick:r,children:`Modes`})]})]})}var cS=e=>e.length<=1?e.join(``):`${e.slice(0,-1).join(`, `)} and ${e[e.length-1]}`,lS=e=>(e.log[e.log.length-1]??``).replace(/ · /g,`, `);function uS(e,t){let n=e.phase;switch(n.t){case`ready`:return t===void 0?e.day===0?`Day 1 of ${e.days}. Roll when ready.`:`Day ${e.day} of ${e.days}. ${e.traveler.hp} of ${e.traveler.maxHp} HP. Roll when ready.`:`${lS(e)}. ${e.traveler.hp} of ${e.traveler.maxHp} HP.`;case`travel`:return`Day ${n.day}: rolled ${n.roll}. ${E9[n.kind]}.`;case`offer`:return n.offer.kind===`gift`?`Shrine: choose a gift: ${cS(n.offer.options.map(e=>b7[e]?.name??e))}.`:`${eS[n.offer.id]?.title??`Road event`}: ${cS(n.offer.options.map(e=>eS[n.offer.kind===`event`?n.offer.id:``]?.options[e]?.name??e))}.`;case`battle`:return`${n.kind===`boss`?`Guardian`:n.kind===`elite`?`Elite ambush`:`Ambush`}: ${cS(n.foes.map(e=>r8(e.kind)))}.`;case`report`:return`${n.result===`clear`?`Trip cleared`:n.result===`leave`?`Home early`:`Trip lost`} on day ${e.day}. ${e.earned.gold} Gold and ${e.earned.xp} mastery XP banked.`}}var dS={offer:`.sh-offer button`,report:`[data-report] button`},fS=[`[data-roll]:not(:disabled)`,`[data-leave]:not(:disabled)`,`[data-auto]`],pS=e=>_7[e.destination];function mS(e,t){let n=g7[e];if(!n)return[];let r=[];for(let e of[...n.start,...t>=h7.signatureAt?[n.signature]:[]])b7[e]&&x7(e,r)&&r.push(e);return r}function hS(e){let t=_7[e.destination],n=Math.max(0,Math.min(h7.maxRank,e.rank??0)),r=mS(e.job,n),i={id:e.traveler.id,classId:e.traveler.classId,job:e.job,level:Math.max(1,e.traveler.level),rank:n},a=Math.max(1,Math.round(e.maxHpOf?e.maxHpOf(i,r):100));return{v:1,tripId:e.tripId??`trip-${e.seed}`,destination:t.id,rng:h(e.seed),day:0,days:t.days,traveler:{...i,hp:a,maxHp:a,energy:0},gifts:r,rescues:m7.rescues,phase:{t:`ready`},earned:{gold:0,xp:0,finds:[]},goldPct:0,seq:0,log:[]}}var gS=(e,t,n)=>({...e,...t,seq:e.seq+1,log:n?[...e.log,n].slice(-40):e.log});function _S(e,t,n){return e.bossDays.includes(t)?`boss`:e.eliteDays.includes(t)?`elite`:e.giftDays.includes(t)?`gift`:e.eventDays.includes(t)?`event`:e.discoveryDays.includes(t)?`discovery`:e.battleDays.includes(t)||n<=3?`battle`:n===4?`camp`:`treasure`}function vS(e,t){if(e.phase.t!==`ready`||e.day>=e.days)return e;let n=e.rng,r=t??0;if(!t){let[e,t]=m(n,6);r=e+1,n=t}let i=e.day+1,a=_S(pS(e),i,r);return gS(e,{rng:n,day:i,phase:{t:`travel`,day:i,roll:r,kind:a}},`Day ${i} · rolled ${r}`)}var yS=(e,t)=>Math.min(e.pools.length-1,Math.floor((t-1)*e.pools.length/e.days)),bS=(e,t)=>Math.round(t*(1+(e.goldPct+T7(e.gifts,`goldPct`))/100)),xS=(e,t)=>({...e,hp:Math.min(e.maxHp,e.hp+Math.round(e.maxHp*t))});function SS(e,t,n,r){let i=pS(e),a=yS(i,e.day),o=i.foeLevel(e.day),s=i.pools[a];if(t===`boss`)return[[{kind:i.bosses[a],level:o+1,boss:!0,scale:i.bossScale[a]??1}],r];let c=t===`elite`?3:n<=2?2:n===3&&e.day>7?3:1,l=[],u=r;for(let e=0;e<c;e++){let[e,n]=m(u,s.length);u=n,l.push({kind:s[e],level:t===`elite`?o+1:o,...t===`elite`?{scale:i.eliteScale}:{}})}return[l,u]}var CS=(e,t,n)=>gS(e,{...t,phase:e.day>=e.days?{t:`report`,result:`clear`}:{t:`ready`}},n);function wS(e){if(e.phase.t!==`travel`)return e;let{day:t,roll:n,kind:r}=e.phase,i=e.rng;switch(r){case`battle`:case`elite`:case`boss`:{let[a,o]=SS(e,r,n,i);return gS(e,{rng:o,phase:{t:`battle`,day:t,kind:r,foes:a,seed:`${e.tripId}:d${t}:${e.seq}`}},r===`boss`?`A guardian blocks the road`:`Ambush!`)}case`treasure`:{let r=bS(e,m7.treasureGold(t,n));return CS(e,{earned:{...e.earned,gold:e.earned.gold+r}},`Treasure · +${r} Gold`)}case`camp`:{let t=xS(e.traveler,m7.campHealPct);return CS(e,{traveler:t},`Camp · +${t.hp-e.traveler.hp} HP`)}case`discovery`:{let r=`${e.destination}:day${t}`,i=bS(e,m7.treasureGold(t,n));return CS(e,{earned:{...e.earned,gold:e.earned.gold+i,finds:[...e.earned.finds,r]}},`Discovery · +${i} Gold`)}case`gift`:{let n=pS(e).fixedOffers?.[t],[r,a]=n&&n.every(t=>x7(t,e.gifts))?[n,i]:C7(i,e.gifts);return i=a,r.length?gS(e,{rng:i,phase:{t:`offer`,day:t,offer:{kind:`gift`,options:r}}},`A shrine offers a gift`):CS(e,{rng:i},`A quiet shrine`)}case`event`:{let n=y7[pS(e).eventDays.indexOf(t)]??y7[0];return gS(e,{phase:{t:`offer`,day:t,offer:{kind:`event`,id:n,options:v7[n].options.map(e=>e.id)}}},`Someone on the road`)}}}function TS(e,t,n={}){if(e.phase.t!==`offer`)return e;let r=e.phase.offer,i=r.options[t];if(i===void 0)return e;if(r.kind===`gift`){let t=[...e.gifts,i],r=e.traveler;if(n.maxHpOf){let e=Math.max(1,Math.round(n.maxHpOf(r,t)));r={...r,maxHp:e,hp:Math.max(1,Math.min(e,r.hp+(e-r.maxHp)))}}return CS(e,{gifts:t,traveler:r},`Gift · ${b7[i]?.name??i}`)}let a=v7[r.id].options[t],o=e.traveler;return a.heal&&(o=xS(o,a.heal)),a.energy&&(o={...o,energy:Math.min(100,o.energy+a.energy)}),CS(e,{traveler:o,goldPct:e.goldPct+(a.goldPct??0)},`Event · ${a.id}`)}function ES(e,t){if(e.phase.t!==`battle`)return e;let n=e.phase,r=t.fight(e.traveler,n.foes,n.seed,e.gifts,e.rescues),i={...e.traveler,hp:Math.max(0,Math.min(e.traveler.maxHp,r.traveler.hp)),energy:Math.max(0,Math.min(100,r.traveler.energy))},a=Math.max(0,e.rescues-r.rescuesUsed),o=[...e.log,...r.log.slice(-4)].slice(-40);if(!r.won||i.hp<=0)return gS(e,{traveler:{...i,hp:0},rescues:a,log:o,phase:{t:`report`,result:`loss`}},`The road got the last word`);let s=n.kind===`boss`,c=bS(e,s?m7.bossGold:m7.battleGold(n.day,1)),l=s?m7.xpBoss:m7.xpBattle,u={...e.earned,gold:e.earned.gold+c,xp:e.earned.xp+l};return e.day>=e.days?gS(e,{traveler:i,rescues:a,log:o,earned:{...u,gold:u.gold+bS(e,m7.clearGold),xp:u.xp+m7.xpClear},phase:{t:`report`,result:`clear`}},`The road is yours · trip cleared`):gS(e,{traveler:i,rescues:a,log:o,earned:u,phase:{t:`ready`}},`${s?`Guardian defeated`:`Battle won`} · +${c} Gold`)}function eC(e){return e.phase.t===`ready`?gS(e,{phase:{t:`report`,result:`leave`}},`Returned with the spoils`):e}function tC(e,t,n){switch(t.t){case`roll`:return vS(e);case`resolve`:return wS(e);case`pick`:return TS(e,t.option,{maxHpOf:n9});case`fight`:return ES(e,n);case`leave`:return eC(e)}}function nC(e){if(e.phase.t!==`offer`||e.phase.offer.kind!==`gift`)return null;let t=e.phase.offer.options.findIndex(t=>S7(t,e.gifts).length>0);return t>=0?t:null}function rC(e,t,n){switch(e.phase.t){case`travel`:return{t:`resolve`};case`battle`:return{t:`fight`};case`ready`:return t?{t:`roll`}:null;case`offer`:{if(!t||!n)return null;let r=nC(e);return r===null?null:{t:`pick`,option:r}}default:return null}}var iC={walk:700,autoRoll:700,autoPick:900},aC=e=>m9(e.getItem(u9)),oC=(e,t)=>e.setItem(u9,p9(t)),sC=e=>e.removeItem(u9),cC=e=>typeof e==`number`&&Number.isFinite(e);function lC(e){try{let t=JSON.parse(e.getItem(`da:expedition:profile:1`)??`null`);if(!t||t.v!==1||!cC(t.gold)||typeof t.mastery!=`object`||!Array.isArray(t.settled))return f9();let n=Object.fromEntries(Object.entries(t.mastery).filter(([,e])=>cC(e)&&e>=0));return{...f9(),...t,mastery:n}}catch{return f9()}}var uC=(e,t)=>e.setItem(d9,JSON.stringify(t));function dC(e,t){let n=lC(e),r=_9(n,t);return r!==n&&uC(e,r),r}var fC=typeof window<`u`?window.localStorage:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}},pC=`da:expedition:policy:1`;function mC({onHome:e}){let[t,n]=l.useState(()=>lC(fC)),[r]=l.useState(()=>function(e){let t=e.getItem(u9),n=m9(t);return n||!t?{state:n}:{state:null,failed:!0}}(fC)),[i,a]=l.useState(r.state),[o,s]=l.useState(!!r.failed);l.useEffect(()=>{r.failed&&sC(fC)},[]);let[c,u]=l.useState(!1),[d,f]=l.useState(()=>fC.getItem(pC)===`build`),[p,m]=l.useState(1),[h,g]=l.useState(!1),_=l.useRef(i),v=l.useCallback(e=>{_.current=e,a(e),oC(fC,e),e.phase.t===`report`&&n(dC(fC,e))},[]),y=l.useCallback(e=>{let t=_.current;if(!t)return;let n=tC(t,e,l9);n!==t&&v(n)},[v]);l.useEffect(()=>{i?.phase.t===`report`&&n(dC(fC,i))},[]);let b=i?rC(i,c,d):null,x=i?function(e,t){let n=e.phase.t===`travel`?iC.walk:e.phase.t===`offer`?iC.autoPick:iC.autoRoll;return Math.round(n/t)}(i,p):0,S=i?.seq;l.useEffect(()=>{if(!b)return;let e=window.setTimeout(()=>y(b),x);return()=>window.clearTimeout(e)},[S,b?.t,x,y,c,d]),l.useEffect(()=>{i?.phase.t!==`ready`&&g(!1)},[S]);let C=l.useRef(null),w=l.useRef(void 0),T=l.useRef(null),[E,ee]=l.useState(``);l.useEffect(()=>{if(!i){w.current=void 0;return}ee(uS(i,w.current)),w.current=i.phase.t;let e=dS[i.phase.t],t=window.requestAnimationFrame(()=>{let t=C.current;if(!t)return;let n=document.activeElement,r=!n||n===document.body||!n.isConnected||!t.contains(n)||n===T.current,i=e&&t.querySelector(e)||(r?fS.map(e=>t.querySelector(e)).find(Boolean)??null:null);T.current=i&&!e?i:null,i&&i!==n&&i.focus({preventScroll:!0})});return()=>window.cancelAnimationFrame(t)},[S,i?.phase.t]);let D=()=>f(e=>{let t=!e;return t?fC.setItem(pC,`build`):fC.removeItem(pC),t}),te=()=>{sC(fC),_.current=null,a(null),u(!1)};if(!i)return V.jsx(hC,{profile:t,note:o?`Couldn't resume your last trip, so this one starts fresh.`:null,onHome:e,onStart:(e,n)=>{s(!1);let r=b9.find(t=>t.id===e);v(function(e,t,n,r){return hS({destination:`road`,traveler:e,job:t,rank:n,seed:r,tripId:`trip-${r}`,maxHpOf:n9})}(r,n,T9(t,r.id,n).rank,`${Date.now().toString(36)}`))}});let O=i.phase,ne=b9.find(e=>e.id===i.traveler.id);return V.jsxs(`main`,{ref:C,className:`sh-app ex-app`,"data-mode":`expedition`,"data-phase":O.t,"data-seq":i.seq,children:[V.jsxs(`header`,{className:`sh-top`,children:[V.jsxs(`b`,{children:[`Day `,Math.max(1,i.day),` of `,i.days]}),V.jsxs(`span`,{children:[i.earned.gold,` Gold · `,i.earned.xp,` XP`]}),V.jsx(`button`,{type:`button`,className:`sh-link`,"data-modes":!0,onClick:()=>{u(!1),e()},children:`Modes`})]}),O.t!==`report`&&V.jsx(nS,{state:i}),O.t!==`report`&&V.jsx(rS,{state:i,name:ne?x9(ne):i.traveler.classId}),V.jsxs(`div`,{className:`sh-slot`,"data-stage":O.t,children:[O.t===`travel`&&V.jsxs(`p`,{className:`sh-line`,"data-travel":!0,children:[`Day `,O.day,`: rolled `,O.roll,` · `,O.kind===`gift`?`a shrine`:O.kind]}),O.t===`offer`&&O.offer.kind===`gift`&&V.jsx(iS,{state:i,options:O.offer.options,onPick:e=>y({t:`pick`,option:e})}),O.t===`offer`&&O.offer.kind===`event`&&V.jsx(aS,{id:O.offer.id,onPick:e=>y({t:`pick`,option:e})}),O.t===`battle`&&V.jsx(oS,{kind:O.kind,foes:O.foes}),O.t===`ready`&&h&&V.jsxs(`div`,{className:`ex-confirm`,role:`group`,"aria-label":`Head home now?`,children:[V.jsxs(`p`,{className:`sh-line`,children:[`Head home now with `,i.earned.gold,` Gold and `,i.earned.xp,` XP? A trip left early pays no clear reward.`]}),V.jsxs(`div`,{className:`sh-controls`,children:[V.jsx(`button`,{type:`button`,className:`sh-primary`,"data-leave-confirm":!0,autoFocus:!0,onClick:()=>y({t:`leave`}),children:`Head home`}),V.jsx(`button`,{type:`button`,className:`sh-toggle`,"data-leave-cancel":!0,onClick:()=>g(!1),children:`Keep going`})]})]}),O.t===`report`&&V.jsx(sS,{state:i,profile:t,onAgain:te,onHome:()=>{te(),e()}})]}),O.t!==`report`&&V.jsxs(`footer`,{className:`sh-controls ex-controls`,children:[V.jsx(`button`,{type:`button`,className:`sh-toggle${c?` is-on`:``}`,"aria-pressed":c,onClick:()=>u(e=>!e),"data-auto":!0,children:`Auto`}),V.jsx(`button`,{type:`button`,className:`sh-primary`,"data-roll":!0,disabled:O.t!==`ready`||c||h,onClick:()=>y({t:`roll`}),children:`Roll`}),V.jsxs(`button`,{type:`button`,className:`sh-toggle`,onClick:()=>m(e=>e===1?2:1),"data-speed":p,"aria-label":`Speed ${p}×`,children:[p,`×`]}),V.jsx(`button`,{type:`button`,className:`sh-toggle`,"data-leave":!0,disabled:O.t!==`ready`||h,onClick:()=>{u(!1),g(!0)},children:`Head home`}),V.jsx(`button`,{type:`button`,className:`sh-toggle ex-policy${d?` is-on`:``}`,"aria-pressed":d,onClick:D,"data-policy":!0,children:`Auto takes the build match`})]}),V.jsx(`p`,{className:`sh-log`,children:i.log[i.log.length-1]??``}),V.jsx(`p`,{className:`sh-sr`,role:`status`,"aria-live":`polite`,"data-announce":!0,children:E})]})}function hC({profile:e,note:t,onHome:n,onStart:r}){let[i,a]=l.useState(b9[0].id),[o,s]=l.useState(C9[0]),c=l.useRef(null);return l.useEffect(()=>{let e=document.activeElement;e&&e!==document.body||c.current?.focus({preventScroll:!0})},[]),V.jsxs(`main`,{className:`sh-app sh-prep ex-prep`,"data-mode":`expedition`,"data-screen":`expedition-prep`,children:[V.jsxs(`header`,{className:`sh-top`,children:[V.jsx(`b`,{children:`Hero Expedition`}),V.jsxs(`span`,{children:[e.gold,` Gold banked`]})]}),t&&V.jsx(`p`,{className:`sh-line sh-note`,role:`status`,"data-resume-note":!0,children:t}),V.jsx(`p`,{className:`sh-line`,children:`Thirty days on the road, one roll a day. Guardians wait on days 10, 20 and 30.`}),V.jsx(`h2`,{className:`ex-h`,children:`Traveler`}),V.jsx(`ul`,{className:`sh-picks`,children:b9.map(e=>V.jsx(`li`,{children:V.jsxs(`button`,{type:`button`,className:`sh-card${e.id===i?` is-picked`:``}`,"aria-pressed":e.id===i,"data-recruit":e.id,onClick:()=>a(e.id),children:[V.jsx(`b`,{children:x9(e)}),V.jsxs(`span`,{children:[`Level `,e.level]})]})},e.id))}),V.jsx(`h2`,{className:`ex-h`,children:`Job`}),V.jsx(`ul`,{className:`sh-picks`,children:C9.map(t=>{let n=T9(e,i,t);return V.jsx(`li`,{children:V.jsxs(`button`,{type:`button`,className:`sh-card${t===o?` is-picked`:``}`,"aria-pressed":t===o,"data-job":t,onClick:()=>s(t),children:[V.jsx(`b`,{children:S9[t]?.name??t}),V.jsxs(`span`,{children:[S9[t]?.line,` · mastery rank `,n.rank,n.need?``:` (mastered)`]}),V.jsx(`span`,{className:`sh-hp`,"aria-hidden":`true`,children:V.jsx(`i`,{style:{width:`${n.need?Math.round(100*n.have/n.need):100}%`}})})]})},t)})}),V.jsxs(`footer`,{className:`sh-controls`,children:[V.jsx(`button`,{ref:c,type:`button`,className:`sh-primary`,"data-set-out":!0,onClick:()=>r(i,o),children:`Set out`}),V.jsx(`button`,{type:`button`,className:`sh-link`,"data-modes":!0,onClick:n,children:`Modes`})]})]})}var gC=`da:shift:mode:1`,_C=typeof window<`u`?window.localStorage:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}},vC=e=>e===`defense`||e===`expedition`;function yC(){if(typeof location>`u`)return null;let e=new URLSearchParams(location.search);if(e.has(`lab`))return`defense`;let t=e.get(`mode`);if(vC(t))return t;let n=_C.getItem(gC);return vC(n)?n:null}function bC({onPick:e}){let t=l.useRef(null);l.useEffect(()=>{t.current?.focus({preventScroll:!0})},[]);let n=Td(_C),r=aC(_C);return V.jsxs(`main`,{className:`sh-app sh-prep mode-picker`,"data-screen":`modes`,children:[V.jsx(`header`,{className:`sh-top`,children:V.jsx(`b`,{children:`Choose a mode`})}),V.jsxs(`ul`,{className:`sh-picks`,children:[V.jsx(`li`,{children:V.jsxs(`button`,{ref:t,type:`button`,className:`sh-card`,"data-mode-pick":`defense`,onClick:()=>e(`defense`),children:[V.jsx(`b`,{children:`Dungeon Defense`}),V.jsx(`span`,{children:n&&n.phase.t!==`report`?`Shift in progress · lap ${Math.min(n.lap+1,5)} of 5`:`Lead a monster crew around the board and hold the gate.`})]})}),V.jsx(`li`,{children:V.jsxs(`button`,{type:`button`,className:`sh-card`,"data-mode-pick":`expedition`,onClick:()=>e(`expedition`),children:[V.jsx(`b`,{children:`Hero Expedition`}),V.jsx(`span`,{children:r&&r.phase.t!==`report`?`Trip in progress · day ${Math.max(1,r.day)} of ${r.days}`:`Send one traveler down the road for thirty days.`})]})})]})]})}u.createRoot(document.getElementById(`root`)).render(V.jsx(l.StrictMode,{children:V.jsx(function(){let[e,t]=l.useState(yC),n=e=>{e?_C.setItem(gC,e):_C.removeItem(gC),t(e)};return l.useEffect(()=>{e&&_C.setItem(gC,e)},[]),e===`defense`?V.jsx(d7,{onHome:()=>n(null)}):e===`expedition`?V.jsx(mC,{onHome:()=>n(null)}):V.jsx(bC,{onPick:n})},{})}));