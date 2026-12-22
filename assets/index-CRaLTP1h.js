var e=(e,t)=>()=>(t||(e((t={exports:{}}).exports,t,t.exports),e=null),t.exports);(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var t=e((e=>{var t=Symbol.for(`react.transitional.element`),n=Symbol.for(`react.portal`),r=Symbol.for(`react.fragment`),i=Symbol.for(`react.strict_mode`),a=Symbol.for(`react.profiler`),o=Symbol.for(`react.consumer`),s=Symbol.for(`react.context`),c=Symbol.for(`react.forward_ref`),l=Symbol.for(`react.suspense`),u=Symbol.for(`react.memo`),d=Symbol.for(`react.lazy`),f=Symbol.for(`react.activity`),p=Symbol.for(`react.view_transition`),m=Symbol.iterator,h={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},g=Object.assign,_={};function v(e,t,n){this.props=e,this.context=t,this.refs=_,this.updater=n||h}v.prototype.isReactComponent={},v.prototype.setState=function(e,t){if(typeof e!=`object`&&typeof e!=`function`&&e!=null)throw Error(`takes an object of state variables to update or a function which returns an object of state variables.`);this.updater.enqueueSetState(this,e,t,`setState`)},v.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,`forceUpdate`)};function y(){}y.prototype=v.prototype;function b(e,t,n){this.props=e,this.context=t,this.refs=_,this.updater=n||h}var x=b.prototype=new y;x.constructor=b,g(x,v.prototype),x.isPureReactComponent=!0;var S=Array.isArray;function C(){}var w={H:null,A:null,T:null,S:null},T=Object.prototype.hasOwnProperty;function E(e,n,r){var i=r.ref;return{$$typeof:t,type:e,key:n,ref:i===void 0?null:i,props:r}}function ee(e){return typeof e==`object`&&!!e&&e.$$typeof===t}var te=/\/+/g;function D(e,t){return typeof e==`object`&&e&&e.key!=null?function(e){var t={"=":`=0`,":":`=2`};return`$`+e.replace(/[=:]/g,function(e){return t[e]})}(``+e.key):t.toString(36)}function ne(e){switch(e.status){case`fulfilled`:return e.value;case`rejected`:throw e.reason;default:switch(typeof e.status==`string`?e.then(C,C):(e.status=`pending`,e.then(function(t){e.status===`pending`&&(e.status=`fulfilled`,e.value=t)},function(t){e.status===`pending`&&(e.status=`rejected`,e.reason=t)})),e.status){case`fulfilled`:return e.value;case`rejected`:throw e.reason}}throw e}function O(e,r,i,a,o){var s=typeof e;(s===`undefined`||s===`boolean`)&&(e=null);var c=!1;if(e===null)c=!0;else switch(s){case`bigint`:case`string`:case`number`:c=!0;break;case`object`:switch(e.$$typeof){case t:case n:c=!0;break;case d:return c=e._init,O(c(e._payload),r,i,a,o)}}if(c)return o=o(e),c=a===``?`.`+D(e,0):a,S(o)?(i=``,c!=null&&(i=c.replace(te,`$&/`)+`/`),O(o,r,i,``,function(e){return e})):o!=null&&(ee(o)&&(o=function(e,t){return E(e.type,t,e.props)}(o,i+(o.key==null||e&&e.key===o.key?``:(``+o.key).replace(te,`$&/`)+`/`)+c)),r.push(o)),1;c=0;var l=a===``?`.`:a+`:`;if(S(e))for(var u=0;u<e.length;u++)a=e[u],s=l+D(a,u),c+=O(a,r,i,s,o);else if(typeof(u=function(e){return typeof e!=`object`||!e?null:typeof(e=m&&e[m]||e[`@@iterator`])==`function`?e:null}(e))==`function`)for(e=u.call(e),u=0;!(a=e.next()).done;)a=a.value,s=l+D(a,u++),c+=O(a,r,i,s,o);else if(s===`object`){if(typeof e.then==`function`)return O(ne(e),r,i,a,o);throw r=String(e),Error(`Objects are not valid as a React child (found: `+(r===`[object Object]`?`object with keys {`+Object.keys(e).join(`, `)+`}`:r)+`). If you meant to render a collection of children, use an array instead.`)}return c}function k(e,t,n){if(e==null)return e;var r=[],i=0;return O(e,r,``,``,function(e){return t.call(n,e,i++)}),r}function re(e){if(e._status===-1){var t=(0,e._result)();t.then(function(n){(e._status===0||e._status===-1)&&(e._status=1,e._result=n,t.status===void 0&&(t.status=`fulfilled`,t.value=n))},function(n){(e._status===0||e._status===-1)&&(e._status=2,e._result=n,t.status===void 0&&(t.status=`rejected`,t.reason=n))}),e._status===-1&&(e._status=0,e._result=t)}if(e._status===1)return e._result.default;throw e._result}var ie=typeof reportError==`function`?reportError:function(e){if(typeof window==`object`&&typeof window.ErrorEvent==`function`){var t=new window.ErrorEvent(`error`,{bubbles:!0,cancelable:!0,message:typeof e==`object`&&e&&typeof e.message==`string`?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process==`object`&&typeof process.emit==`function`){process.emit(`uncaughtException`,e);return}console.error(e)};function ae(e){var t=w.T,n={};n.types=t===null?null:t.types,w.T=n;try{var r=e(),i=w.S;i!==null&&i(n,r),typeof r==`object`&&r&&typeof r.then==`function`&&r.then(C,ie)}catch(e){ie(e)}finally{t!==null&&n.types!==null&&(t.types=n.types),w.T=t}}function oe(e){var t=w.T;if(t!==null){var n=t.types;n===null?t.types=[e]:n.indexOf(e)===-1&&n.push(e)}else ae(oe.bind(null,e))}var se={map:k,forEach:function(e,t,n){k(e,function(){t.apply(this,arguments)},n)},count:function(e){var t=0;return k(e,function(){t++}),t},toArray:function(e){return k(e,function(e){return e})||[]},only:function(e){if(!ee(e))throw Error(`React.Children.only expected to receive a single React element child.`);return e}};e.Activity=f,e.Children=se,e.Component=v,e.Fragment=r,e.Profiler=a,e.PureComponent=b,e.StrictMode=i,e.Suspense=l,e.ViewTransition=p,e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=w,e.__COMPILER_RUNTIME={__proto__:null,c:function(e){return w.H.useMemoCache(e)}},e.addTransitionType=oe,e.cache=function(e){return function(){return e.apply(null,arguments)}},e.cacheSignal=function(){return null},e.cloneElement=function(e,t,n){if(e==null)throw Error(`The argument must be a React element, but you passed `+e+`.`);var r=g({},e.props),i=e.key;if(t!=null)for(a in t.key!==void 0&&(i=``+t.key),t)!T.call(t,a)||a===`key`||a===`__self`||a===`__source`||a===`ref`&&t.ref===void 0||(r[a]=t[a]);var a=arguments.length-2;if(a===1)r.children=n;else if(1<a){for(var o=Array(a),s=0;s<a;s++)o[s]=arguments[s+2];r.children=o}return E(e.type,i,r)},e.createContext=function(e){return e={$$typeof:s,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null},e.Provider=e,e.Consumer={$$typeof:o,_context:e},e},e.createElement=function(e,t,n){var r,i={},a=null;if(t!=null)for(r in t.key!==void 0&&(a=``+t.key),t)T.call(t,r)&&r!==`key`&&r!==`__self`&&r!==`__source`&&(i[r]=t[r]);var o=arguments.length-2;if(o===1)i.children=n;else if(1<o){for(var s=Array(o),c=0;c<o;c++)s[c]=arguments[c+2];i.children=s}if(e&&e.defaultProps)for(r in o=e.defaultProps)i[r]===void 0&&(i[r]=o[r]);return E(e,a,i)},e.createRef=function(){return{current:null}},e.forwardRef=function(e){return{$$typeof:c,render:e}},e.isValidElement=ee,e.lazy=function(e){return{$$typeof:d,_payload:{_status:-1,_result:e},_init:re}},e.memo=function(e,t){return{$$typeof:u,type:e,compare:t===void 0?null:t}},e.startTransition=ae,e.unstable_useCacheRefresh=function(){return w.H.useCacheRefresh()},e.use=function(e){return w.H.use(e)},e.useActionState=function(e,t,n){return w.H.useActionState(e,t,n)},e.useCallback=function(e,t){return w.H.useCallback(e,t)},e.useContext=function(e){return w.H.useContext(e)},e.useDebugValue=function(){},e.useDeferredValue=function(e,t){return w.H.useDeferredValue(e,t)},e.useEffect=function(e,t){return w.H.useEffect(e,t)},e.useEffectEvent=function(e){return w.H.useEffectEvent(e)},e.useId=function(){return w.H.useId()},e.useImperativeHandle=function(e,t,n){return w.H.useImperativeHandle(e,t,n)},e.useInsertionEffect=function(e,t){return w.H.useInsertionEffect(e,t)},e.useLayoutEffect=function(e,t){return w.H.useLayoutEffect(e,t)},e.useMemo=function(e,t){return w.H.useMemo(e,t)},e.useOptimistic=function(e,t){return w.H.useOptimistic(e,t)},e.useReducer=function(e,t,n){return w.H.useReducer(e,t,n)},e.useRef=function(e){return w.H.useRef(e)},e.useState=function(e){return w.H.useState(e)},e.useSyncExternalStore=function(e,t,n){return w.H.useSyncExternalStore(e,t,n)},e.useTransition=function(){return w.H.useTransition()},e.version=`19.3.1`})),n=e(((e,n)=>{n.exports=t()})),r=e((e=>{function t(e,t){var n=e.length;for(e.push(t);0<n;){var r=n-1>>>1,a=e[r];if(0<i(a,t))e[r]=t,e[n]=a,n=r;else break}}function n(e){return e.length===0?null:e[0]}function r(e){if(e.length===0)return null;var t=e[0],n=e.pop();if(n!==t){e[0]=n;for(var r=0,a=e.length,o=a>>>1;r<o;){var s=2*(r+1)-1,c=e[s],l=s+1,u=e[l];if(0>i(c,n))l<a&&0>i(u,c)?(e[r]=u,e[l]=n,r=l):(e[r]=c,e[s]=n,r=s);else if(l<a&&0>i(u,n))e[r]=u,e[l]=n,r=l;else break}}return t}function i(e,t){var n=e.sortIndex-t.sortIndex;return n===0?e.id-t.id:n}if(e.unstable_now=void 0,typeof performance==`object`&&typeof performance.now==`function`){var a=performance;e.unstable_now=function(){return a.now()}}else{var o=Date,s=o.now();e.unstable_now=function(){return o.now()-s}}var c=[],l=[],u=1,d=null,f=3,p=!1,m=!1,h=!1,g=!1,_=typeof setTimeout==`function`?setTimeout:null,v=typeof clearTimeout==`function`?clearTimeout:null,y=typeof setImmediate<`u`?setImmediate:null;function b(e){for(var i=n(l);i!==null;){if(i.callback===null)r(l);else if(i.startTime<=e)r(l),i.sortIndex=i.expirationTime,t(c,i);else break;i=n(l)}}function x(e){if(h=!1,b(e),!m){if(n(c)!==null)m=!0,S||(S=!0,te());else{var t=n(l);t!==null&&O(x,t.startTime-e)}}}var S=!1,C=-1,w=5,T=-1;function E(){return g?!0:!(e.unstable_now()-T<w)}function ee(){if(g=!1,S){var t=e.unstable_now();T=t;var i=!0;try{e:{m=!1,h&&(h=!1,v(C),C=-1),p=!0;var a=f;try{t:{for(b(t),d=n(c);d!==null&&!(d.expirationTime>t&&E());){var o=d.callback;if(typeof o==`function`){d.callback=null,f=d.priorityLevel;var s=o(d.expirationTime<=t);if(t=e.unstable_now(),typeof s==`function`){d.callback=s,b(t),i=!0;break t}d===n(c)&&r(c),b(t)}else r(c);d=n(c)}if(d!==null)i=!0;else{var u=n(l);u!==null&&O(x,u.startTime-t),i=!1}}break e}finally{d=null,f=a,p=!1}i=void 0}}finally{i?te():S=!1}}}var te;if(typeof y==`function`)te=function(){y(ee)};else if(typeof MessageChannel<`u`){var D=new MessageChannel,ne=D.port2;D.port1.onmessage=ee,te=function(){ne.postMessage(null)}}else te=function(){_(ee,0)};function O(t,n){C=_(function(){t(e.unstable_now())},n)}e.unstable_IdlePriority=5,e.unstable_ImmediatePriority=1,e.unstable_LowPriority=4,e.unstable_NormalPriority=3,e.unstable_Profiling=null,e.unstable_UserBlockingPriority=2,e.unstable_cancelCallback=function(e){e.callback=null},e.unstable_forceFrameRate=function(e){0>e||125<e?console.error(`forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported`):w=0<e?Math.floor(1e3/e):5},e.unstable_getCurrentPriorityLevel=function(){return f},e.unstable_next=function(e){switch(f){case 1:case 2:case 3:var t=3;break;default:t=f}var n=f;f=t;try{return e()}finally{f=n}},e.unstable_requestPaint=function(){g=!0},e.unstable_runWithPriority=function(e,t){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var n=f;f=e;try{return t()}finally{f=n}},e.unstable_scheduleCallback=function(r,i,a){var o=e.unstable_now();switch(typeof a==`object`&&a?(a=a.delay,a=typeof a==`number`&&0<a?o+a:o):a=o,r){case 1:var s=-1;break;case 2:s=250;break;case 5:s=0x3fffffff;break;case 4:s=1e4;break;default:s=5e3}return s=a+s,r={id:u++,callback:i,priorityLevel:r,startTime:a,expirationTime:s,sortIndex:-1},a>o?(r.sortIndex=a,t(l,r),n(c)===null&&r===n(l)&&(h?(v(C),C=-1):h=!0,O(x,a-o))):(r.sortIndex=s,t(c,r),m||p||(m=!0,S||(S=!0,te()))),r},e.unstable_shouldYield=E,e.unstable_wrapCallback=function(e){var t=f;return function(){var n=f;f=t;try{return e.apply(this,arguments)}finally{f=n}}}})),i=e(((e,t)=>{t.exports=r()})),a=e((e=>{var t=n();function r(e){var t=`https://react.dev/errors/`+e;if(1<arguments.length){t+=`?args[]=`+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+=`&args[]=`+encodeURIComponent(arguments[n])}return`Minified React error #`+e+`; visit `+t+` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`}function i(){}var a={d:{f:i,r:function(){throw Error(r(522))},D:i,C:i,L:i,m:i,X:i,S:i,M:i},p:0,findDOMNode:null},o=Symbol.for(`react.portal`),s=Symbol.for(`react.recoverable`),c=Symbol.for(`react.optimistic_key`),l=t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function u(e,t){if(e===`font`)return``;if(typeof t==`string`)return t===`use-credentials`?t:``}e.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=a,e.browser=function(e){return{$$typeof:s,_reason:e}},e.createPortal=function(e,t){var n=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)throw Error(r(299));return function(e,t,n){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:o,key:r==null?null:r===c?c:``+r,children:e,containerInfo:t,implementation:n}}(e,t,null,n)},e.flushSync=function(e){var t=l.T,n=a.p;try{if(l.T=null,a.p=2,e)return e()}finally{l.T=t,a.p=n,a.d.f()}},e.preconnect=function(e,t){typeof e==`string`&&(t?(t=t.crossOrigin,t=typeof t==`string`?t===`use-credentials`?t:``:void 0):t=null,a.d.C(e,t))},e.prefetchDNS=function(e){typeof e==`string`&&a.d.D(e)},e.preinit=function(e,t){if(typeof e==`string`&&t&&typeof t.as==`string`){var n=t.as,r=u(n,t.crossOrigin),i=typeof t.integrity==`string`?t.integrity:void 0,o=typeof t.fetchPriority==`string`?t.fetchPriority:void 0;n===`style`?a.d.S(e,typeof t.precedence==`string`?t.precedence:void 0,{crossOrigin:r,integrity:i,fetchPriority:o}):n===`script`&&a.d.X(e,{crossOrigin:r,integrity:i,fetchPriority:o,nonce:typeof t.nonce==`string`?t.nonce:void 0})}},e.preinitModule=function(e,t){if(typeof e==`string`){if(typeof t==`object`&&t){if(t.as==null||t.as===`script`){var n=u(t.as,t.crossOrigin);a.d.M(e,{crossOrigin:n,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0,fetchPriority:typeof t.fetchPriority==`string`?t.fetchPriority:void 0})}}else t??a.d.M(e)}},e.preload=function(e,t){if(typeof e==`string`&&typeof t==`object`&&t&&typeof t.as==`string`){var n=t.as,r=u(n,t.crossOrigin);a.d.L(e,n,{crossOrigin:r,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0,type:typeof t.type==`string`?t.type:void 0,fetchPriority:typeof t.fetchPriority==`string`?t.fetchPriority:void 0,referrerPolicy:typeof t.referrerPolicy==`string`?t.referrerPolicy:void 0,imageSrcSet:typeof t.imageSrcSet==`string`?t.imageSrcSet:void 0,imageSizes:typeof t.imageSizes==`string`?t.imageSizes:void 0,media:typeof t.media==`string`?t.media:void 0})}},e.preloadModule=function(e,t){if(typeof e==`string`){if(t){var n=u(t.as,t.crossOrigin);a.d.m(e,{as:typeof t.as==`string`&&t.as!==`script`?t.as:void 0,crossOrigin:n,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0,fetchPriority:typeof t.fetchPriority==`string`?t.fetchPriority:void 0})}else a.d.m(e)}},e.requestFormReset=function(e){a.d.r(e)},e.unstable_batchedUpdates=function(e,t){return e(t)},e.useFormState=function(e,t,n){return l.H.useFormState(e,t,n)},e.useFormStatus=function(){return l.H.useHostTransitionStatus()},e.version=`19.3.1`})),o=e(((e,t)=>{function n(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE==`function`)try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n)}catch(e){console.error(e)}}n(),t.exports=a()})),s=e((e=>{var t=i(),r=n(),a=o();function s(e){var t=`https://react.dev/errors/`+e;if(1<arguments.length){t+=`?args[]=`+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+=`&args[]=`+encodeURIComponent(arguments[n])}return`Minified React error #`+e+`; visit `+t+` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`}function c(e){for(var t=e,n=t;n&&!n.alternate;)(t=n).flags&4098&&(e=t.return),n=t.return;for(;t.return;)t=t.return;return t.tag===3?e:null}function l(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate)!==null&&(t=e.memoizedState),t!==null)return t.dehydrated}return null}function u(e){if(e.tag===31){var t=e.memoizedState;if(t===null&&(e=e.alternate)!==null&&(t=e.memoizedState),t!==null)return t.dehydrated}return null}function d(e){if(c(e)!==e)throw Error(s(188))}function f(e){var t=e.alternate;if(!t){if((t=c(e))===null)throw Error(s(188));return t===e?e:null}for(var n=e,r=t;;){var i=n.return;if(i===null)break;var a=i.alternate;if(a===null){if((r=i.return)!==null){n=r;continue}break}if(i.child===a.child){for(a=i.child;a;){if(a===n)return d(i),e;if(a===r)return d(i),t;a=a.sibling}throw Error(s(188))}if(n.return!==r.return)n=i,r=a;else{for(var o=!1,l=i.child;l;){if(l===n){o=!0,n=i,r=a;break}if(l===r){o=!0,r=i,n=a;break}l=l.sibling}if(!o){for(l=a.child;l;){if(l===n){o=!0,n=a,r=i;break}if(l===r){o=!0,r=a,n=i;break}l=l.sibling}if(!o)throw Error(s(189))}}if(n.alternate!==r)throw Error(s(190))}if(n.tag!==3)throw Error(s(188));return n.stateNode.current===n?e:t}function p(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e;for(e=e.child;e!==null;){if((t=p(e))!==null)return t;e=e.sibling}return null}function m(e,t,n,r,i,a){for(;e!==null;){if((e.tag===5||e.tag===27||e.tag===6)&&n(e,r,i,a)||(e.tag!==22||e.memoizedState===null)&&(t||e.tag!==5&&e.tag!==27)&&m(e.child,t,n,r,i,a))return!0;e=e.sibling}return!1}function h(e){for(e=e.return;e!==null;){if(e.tag===3||e.tag===5||e.tag===27)return e;e=e.return}return null}function g(e){var t=!1;for(e=e.return;e!==null&&(e.tag===4&&(t=!0),e.tag!==3&&e.tag!==5&&e.tag!==27);)e=e.return;return t}function _(e){var t=[null,null],n=h(e);return n===null||v(t,e,n.child,{foundSelf:!1}),t}function v(e,t,n,r){for(;n!==null;){if(n===t)r.foundSelf=!0;else if(n.tag===5||n.tag===27||n.tag===6){if(r.foundSelf)return e[1]=n,!0;e[0]=n}else if((n.tag!==22||n.memoizedState===null)&&v(e,t,n.child,r))return!0;n=n.sibling}return!1}function y(e){switch(e.tag){case 5:case 27:case 6:return e.stateNode;case 3:return e.stateNode.containerInfo;default:throw Error(s(559))}}var b=null,x=null;function S(e,t,n){return e===n||e===t&&(b=e,!0)}function C(e,t,n){return e===n?(x=e,!1):e===t&&(x!==null&&(b=e),!0)}function w(e){if(e===null)return null;do e=e===null?null:e.return;while(e&&e.tag!==5&&e.tag!==27&&e.tag!==3);return e||null}function T(e,t,n){for(var r=0,i=e;i;i=n(i))r++;i=0;for(var a=t;a;a=n(a))i++;for(;0<r-i;)e=n(e),r--;for(;0<i-r;)t=n(t),i--;for(;r--;){if(e===t||t!==null&&e===t.alternate)return e;e=n(e),t=n(t)}return null}var E=Object.assign,ee=Symbol.for(`react.element`),te=Symbol.for(`react.transitional.element`),D=Symbol.for(`react.portal`),ne=Symbol.for(`react.fragment`),O=Symbol.for(`react.strict_mode`),k=Symbol.for(`react.profiler`),re=Symbol.for(`react.consumer`),ie=Symbol.for(`react.context`),ae=Symbol.for(`react.forward_ref`),oe=Symbol.for(`react.suspense`),se=Symbol.for(`react.suspense_list`),ce=Symbol.for(`react.memo`),le=Symbol.for(`react.lazy`),ue=Symbol.for(`react.activity`),de=Symbol.for(`react.legacy_hidden`),fe=Symbol.for(`react.memo_cache_sentinel`),pe=Symbol.for(`react.view_transition`),me=Symbol.for(`react.recoverable`),he=Symbol.iterator;function A(e){return typeof e!=`object`||!e?null:typeof(e=he&&e[he]||e[`@@iterator`])==`function`?e:null}var ge=Symbol.for(`react.client.reference`);function _e(e){if(e==null)return null;if(typeof e==`function`)return e.$$typeof===ge?null:e.displayName||e.name||null;if(typeof e==`string`)return e;switch(e){case ne:return`Fragment`;case k:return`Profiler`;case O:return`StrictMode`;case oe:return`Suspense`;case se:return`SuspenseList`;case ue:return`Activity`;case pe:return`ViewTransition`}if(typeof e==`object`)switch(e.$$typeof){case D:return`Portal`;case ie:return e.displayName||`Context`;case re:return(e._context.displayName||`Context`)+`.Consumer`;case ae:var t=e.render;return e=e.displayName,e||=(e=t.displayName||t.name||``)===``?`ForwardRef`:`ForwardRef(`+e+`)`;case ce:return(t=e.displayName||null)===null?_e(e.type)||`Memo`:t;case le:t=e._payload,e=e._init;try{return _e(e(t))}catch{}}return null}var ve=Array.isArray,j=r.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,M=a.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,ye={pending:!1,data:null,method:null,action:null},be=[],xe=-1;function Se(e){return{current:e}}function Ce(e){0>xe||(e.current=be[xe],be[xe]=null,xe--)}function N(e,t){xe++,be[xe]=e.current,e.current=t}var we=Se(null),Te=Se(null),Ee=Se(null),et=Se(null);function tt(e,t){switch(N(Ee,t),N(Te,e),N(we,null),t.nodeType){case 9:case 11:e=(e=t.documentElement)&&(e=e.namespaceURI)?ab(e):0;break;default:if(e=t.tagName,t=t.namespaceURI)t=ab(t),e=ob(t,e);else switch(e){case`svg`:e=1;break;case`math`:e=2;break;default:e=0}}Ce(we),N(we,e)}function nt(){Ce(we),Ce(Te),Ce(Ee)}function rt(e){var t=e.memoizedState;t!==null&&(v5._currentValue=t.memoizedState,N(et,e)),t=we.current;var n=ob(t,e.type);t!==n&&(N(Te,e),N(we,n))}function it(e){Te.current===e&&(Ce(we),Ce(Te)),et.current===e&&(Ce(et),v5._currentValue=ye)}var at,ot;function st(e){if(at===void 0)try{throw Error()}catch(e){var t=e.stack.trim().match(/\n( *(at )?)/);at=t&&t[1]||``,ot=-1<e.stack.indexOf(`
    at`)?` (<anonymous>)`:-1<e.stack.indexOf(`@`)?`@unknown:0:0`:``}return`
`+at+e+ot}var ct=!1;function lt(e,t){if(!e||ct)return``;ct=!0;var n=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var r={DetermineComponentFrameRoot:function(){try{if(t){var n=function(){throw Error()};if(Object.defineProperty(n.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==`object`&&Reflect.construct){try{Reflect.construct(n,[])}catch(e){var r=e}Reflect.construct(e,[],n)}else{try{n.call()}catch(e){r=e}n=!1;try{var i=Object.getOwnPropertyDescriptor(e.prototype,`props`);Object.defineProperty(e.prototype,"props",{configurable:!0,set:function(){throw Error()}}),n=!0,new e}finally{n&&(i===void 0?delete e.prototype.props:Object.defineProperty(e.prototype,"props",i))}}}else{try{throw Error()}catch(e){r=e}(n=e())&&typeof n.catch==`function`&&n.catch(function(){})}}catch(e){if(e&&r&&typeof e.stack==`string`)return[e.stack,r.stack]}return[null,null]}};r.DetermineComponentFrameRoot.displayName=`DetermineComponentFrameRoot`;var i=Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot,`name`);i&&i.configurable&&Object.defineProperty(r.DetermineComponentFrameRoot,"name",{value:`DetermineComponentFrameRoot`});var a=r.DetermineComponentFrameRoot(),o=a[0],s=a[1];if(o&&s){var c=o.split(`
`),l=s.split(`
`);for(i=r=0;r<c.length&&!c[r].includes(`DetermineComponentFrameRoot`);)r++;for(;i<l.length&&!l[i].includes(`DetermineComponentFrameRoot`);)i++;if(r===c.length||i===l.length)for(r=c.length-1,i=l.length-1;1<=r&&0<=i&&c[r]!==l[i];)i--;for(;1<=r&&0<=i;r--,i--)if(c[r]!==l[i]){if(r!==1||i!==1)do if(r--,i--,0>i||c[r]!==l[i]){var u=`
`+c[r].replace(` at new `,` at `);return e.displayName&&u.includes(`<anonymous>`)&&(u=u.replace(`<anonymous>`,e.displayName)),u}while(1<=r&&0<=i);break}}}finally{ct=!1,Error.prepareStackTrace=n}return(n=e?e.displayName||e.name:``)?st(n):``}function ut(e,t){switch(e.tag){case 26:case 27:case 5:return st(e.type);case 16:return st(`Lazy`);case 13:return e.child!==t&&t!==null?st(`Suspense Fallback`):st(`Suspense`);case 19:return st(`SuspenseList`);case 0:case 15:return lt(e.type,!1);case 11:return lt(e.type.render,!1);case 1:return lt(e.type,!0);case 31:return st(`Activity`);case 30:return st(`ViewTransition`);default:return``}}function dt(e){try{var t=``,n=null;do t+=ut(e,n),n=e,e=e.return;while(e);return t}catch(e){return`
Error generating stack: `+e.message+`
`+e.stack}}var ft=Object.prototype.hasOwnProperty,pt=t.unstable_scheduleCallback,mt=t.unstable_cancelCallback,ht=t.unstable_shouldYield,gt=t.unstable_requestPaint,_t=t.unstable_now,vt=t.unstable_getCurrentPriorityLevel,yt=t.unstable_ImmediatePriority,bt=t.unstable_UserBlockingPriority,xt=t.unstable_NormalPriority,St=t.unstable_LowPriority,Ct=t.unstable_IdlePriority,wt=t.log,Tt=t.unstable_setDisableYieldValue,Et=null,en=null;function tn(e){if(typeof wt==`function`&&Tt(e),en&&typeof en.setStrictMode==`function`)try{en.setStrictMode(Et,e)}catch{}}var nn=Math.clz32?Math.clz32:function(e){return(e>>>=0)==0?32:31-(rn(e)/an|0)|0},rn=Math.log,an=Math.LN2,on=256,sn=262144,cn=4194304;function ln(e){var t=e&42;if(t!==0)return t;switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return e&-e;case 262144:case 524288:case 1048576:case 2097152:return e&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return e&62914560;case 67108864:return 67108864;case 0x8000000:return 0x8000000;case 268435456:return 268435456;case 536870912:return 536870912;case 0x40000000:return 0;default:return e}}function P(e,t,n){var r=e.pendingLanes;if(r===0)return 0;var i=0,a=e.suspendedLanes,o=e.pingedLanes;e=e.warmLanes;var s=r&0x7ffffff;return s===0?(s=r&~a)===0?o===0?n||(n=r&~e)!==0&&(i=ln(n)):i=ln(o):i=ln(s):(r=s&~a)===0?(o&=s)===0?n||(n=s&~e)!==0&&(i=ln(n)):i=ln(o):i=ln(r),i===0?0:t!==0&&t!==i&&(t&a)===0&&(a=i&-i,n=t&-t,a>=n||a===32&&n&4194048)?t:i}function un(e,t){return(e.pendingLanes&~(e.suspendedLanes&~e.pingedLanes)&t)===0}function dn(e,t){t&8&&(t|=t&32);var n=e.entangledLanes;if(n!==0)for(e=e.entanglements,n&=t;0<n;){var r=31-nn(n),i=1<<r;t|=e[r],n&=~i}return t}function fn(e,t){switch(e){case 1:case 2:case 4:case 8:case 64:return t+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5e3;default:return-1}}function pn(){var e=cn;return!((cn<<=1)&62914560)&&(cn=4194304),e}function mn(e){for(var t=[],n=0;31>n;n++)t.push(e);return t}function hn(e,t){e.pendingLanes|=t,t!==268435456&&(e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0)}function gn(e,t,n,r,i,a){var o=e.pendingLanes;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0,e.expiredLanes&=n,e.entangledLanes&=n,e.errorRecoveryDisabledLanes&=n,e.shellSuspendCounter=0;var s=e.entanglements,c=e.expirationTimes,l=e.hiddenUpdates;for(n=o&~n;0<n;){var u=31-nn(n),d=1<<u;s[u]=0,c[u]=-1;var f=l[u];if(f!==null)for(l[u]=null,u=0;u<f.length;u++){var p=f[u];p!==null&&(p.lane&=-536870913)}n&=~d}r!==0&&_n(e,r,0),a!==0&&i===0&&e.tag!==0&&(e.suspendedLanes|=a&~(o&~t))}function _n(e,t,n){e.pendingLanes|=t,e.suspendedLanes&=~t;var r=31-nn(t);e.entangledLanes|=t,e.entanglements[r]=e.entanglements[r]|0x40000000|n&261930}function vn(e,t){var n=e.entangledLanes|=t;for(e=e.entanglements;n;){var r=31-nn(n),i=1<<r;i&t|e[r]&t&&(e[r]|=t),n&=~i}}function yn(e,t){var n=t&-t;return((n=n&42?1:bn(n))&(e.suspendedLanes|t))===0?n:0}function bn(e){switch(e){case 2:e=1;break;case 8:e=4;break;case 32:e=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:e=128;break;case 268435456:e=0x8000000;break;default:e=0}return e}function xn(e){return e&=-e,2<e?8<e?e&0x7ffffff?32:268435456:8:2}function Sn(){var e=M.p;return e===0?(e=window.event)===void 0?32:o7(e.type):e}function Cn(e,t){var n=M.p;try{return M.p=e,t()}finally{M.p=n}}var wn=Math.random().toString(36).slice(2),Tn=`__reactFiber$`+wn,En=`__reactProps$`+wn,er=`__reactContainer$`+wn,tr=`__reactEvents$`+wn,nr=`__reactListeners$`+wn,rr=`__reactHandles$`+wn,ir=`__reactResources$`+wn,ar=`__reactMarker$`+wn,or=`__reactLoad$`+wn;function sr(e){delete e[Tn],delete e[En],delete e[nr],delete e[rr]}function cr(e){var t;if(t=e[Tn])return t;for(var n=e.parentNode;n;){if(t=n[er]||n[Tn]){if(n=t.alternate,t.child!==null||n!==null&&n.child!==null)for(e=ox(e);e!==null;){if(n=e[Tn])return n;e=ox(e)}return t}e=n,n=e.parentNode}return null}function lr(e){if(e=e[Tn]||e[er]){var t=e.tag;if(t===5||t===6||t===13||t===31||t===26||t===27||t===3)return e}return null}function ur(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e.stateNode;throw Error(s(33))}function dr(e){var t=e[ir];return t||=e[ir]={hoistableStyles:new Map,hoistableScripts:new Map}}function fr(e){e[ar]=!0}function pr(e){e[or]=void 0}var mr=new Set,hr={};function gr(e,t){_r(e,t),_r(e+`Capture`,t)}function _r(e,t){for(hr[e]=t,e=0;e<t.length;e++)mr.add(t[e])}var vr=RegExp(`^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$`),F={},yr={};function br(e){return ft.call(yr,e)?!0:ft.call(F,e)?!1:vr.test(e)?yr[e]=!0:(F[e]=!0,!1)}var I=!1;function xr(){var e=I;return I=!1,e}function Sr(e,t,n){if(br(t)){if(n===null)e.removeAttribute(t);else{switch(typeof n){case`undefined`:case`function`:case`symbol`:e.removeAttribute(t);return;case`boolean`:var r=t.toLowerCase().slice(0,5);if(r!==`data-`&&r!==`aria-`){e.removeAttribute(t);return}}e.setAttribute(t,n)}}}function Cr(e,t,n){if(n===null)e.removeAttribute(t);else{switch(typeof n){case`undefined`:case`function`:case`symbol`:case`boolean`:e.removeAttribute(t);return}e.setAttribute(t,n)}}function wr(e,t,n,r){if(r===null)e.removeAttribute(n);else{switch(typeof r){case`undefined`:case`function`:case`symbol`:case`boolean`:e.removeAttribute(n);return}e.setAttributeNS(t,n,r)}}function Tr(e){switch(typeof e){case`bigint`:case`boolean`:case`number`:case`string`:case`undefined`:case`object`:return e;default:return``}}function Er(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()===`input`&&(t===`checkbox`||t===`radio`)}function ei(e,t,n){var r=Object.getOwnPropertyDescriptor(e.constructor.prototype,t);if(!e.hasOwnProperty(t)&&r!==void 0&&typeof r.get==`function`&&typeof r.set==`function`){var i=r.get,a=r.set;return Object.defineProperty(e,t,{configurable:!0,get:function(){return i.call(this)},set:function(e){n=``+e,a.call(this,e)}}),Object.defineProperty(e,t,{enumerable:r.enumerable}),{getValue:function(){return n},setValue:function(e){n=``+e},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function ti(e){if(!e._valueTracker){var t=Er(e)?`checked`:`value`;e._valueTracker=ei(e,t,``+e[t])}}function ni(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var n=t.getValue(),r=``;return e&&(r=Er(e)?e.checked?`true`:`false`:e.value),(e=r)!==n&&(t.setValue(e),!0)}var ri=/[\n"\\]/g;function ii(e){return e.replace(ri,function(e){return`\\`+e.charCodeAt(0).toString(16)+` `})}function ai(e,t,n,r,i,a,o,s){e.name=``,o!=null&&typeof o!=`function`&&typeof o!=`symbol`&&typeof o!=`boolean`?e.type=o:e.removeAttribute(`type`),t==null?o!==`submit`&&o!==`reset`||e.removeAttribute(`value`):o===`number`?(t===0&&e.value===``||e.value!=t)&&(e.value=``+Tr(t)):e.value!==``+Tr(t)&&(e.value=``+Tr(t)),t==null?n==null?r!=null&&e.removeAttribute(`value`):si(e,Tr(n)):o===`number`&&e.value==t?si(e,Tr(e.value)):si(e,Tr(t)),i==null&&a!=null&&(e.defaultChecked=!!a),i!=null&&(e.checked=i&&typeof i!=`function`&&typeof i!=`symbol`),s!=null&&typeof s!=`function`&&typeof s!=`symbol`&&typeof s!=`boolean`?e.name=``+Tr(s):e.removeAttribute(`name`)}function oi(e,t,n,r,i,a,o,s){if(a!=null&&typeof a!=`function`&&typeof a!=`symbol`&&typeof a!=`boolean`&&(e.type=a),t!=null||n!=null){if(!(a!==`submit`&&a!==`reset`||t!=null)){ti(e);return}n=n==null?``:``+Tr(n),t=t==null?n:``+Tr(t),s||t===e.value||(e.value=t),e.defaultValue=t}r??=i,r=typeof r!=`function`&&typeof r!=`symbol`&&!!r,e.checked=s?e.checked:!!r,e.defaultChecked=!!r,o!=null&&typeof o!=`function`&&typeof o!=`symbol`&&typeof o!=`boolean`&&(e.name=o),ti(e)}function si(e,t){e.defaultValue!==``+t&&(e.defaultValue=``+t)}function ci(e,t,n,r){if(e=e.options,t){t={};for(var i=0;i<n.length;i++)t[`$`+n[i]]=!0;for(n=0;n<e.length;n++)i=t.hasOwnProperty(`$`+e[n].value),e[n].selected!==i&&(e[n].selected=i),i&&r&&(e[n].defaultSelected=!0)}else{for(n=``+Tr(n),t=null,i=0;i<e.length;i++){if(e[i].value===n){e[i].selected=!0,r&&(e[i].defaultSelected=!0);return}t!==null||e[i].disabled||(t=e[i])}t!==null&&(t.selected=!0)}}function li(e,t,n){t!=null&&((t=``+Tr(t))!==e.value&&(e.value=t),n==null)?e.defaultValue!==t&&(e.defaultValue=t):e.defaultValue=n==null?``:``+Tr(n)}function ui(e,t,n,r){if(t==null){if(r!=null){if(n!=null)throw Error(s(92));if(ve(r)){if(1<r.length)throw Error(s(93));r=r[0]}n=r}t=n??=``}n=Tr(t),e.defaultValue=n,(r=e.textContent)===n&&r!==``&&r!==null&&(e.value=r),ti(e)}function di(e,t){if(t){var n=e.firstChild;if(n&&n===e.lastChild&&n.nodeType===3){n.nodeValue=t;return}}e.textContent=t}var fi=new Set(`animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp`.split(` `));function pi(e,t,n){var r=t.indexOf(`--`)===0;n==null||typeof n==`boolean`||n===``?r?e.setProperty(t,``):t===`float`?e.cssFloat=``:e[t]=``:r?e.setProperty(t,n):typeof n!=`number`||n===0||fi.has(t)?t===`float`?e.cssFloat=n:e[t]=(``+n).trim():e[t]=n+`px`}function mi(e,t,n){if(t!=null&&typeof t!=`object`)throw Error(s(62));if(e=e.style,n!=null){for(var r in n)!n.hasOwnProperty(r)||t!=null&&t.hasOwnProperty(r)||(r.indexOf(`--`)===0?e.setProperty(r,``):r===`float`?e.cssFloat=``:e[r]=``,I=!0);for(var i in t)r=t[i],t.hasOwnProperty(i)&&n[i]!==r&&(pi(e,i,r),I=!0)}else for(var a in t)t.hasOwnProperty(a)&&pi(e,a,t[a])}function hi(e){if(e.indexOf(`-`)===-1)return!1;switch(e){case`annotation-xml`:case`color-profile`:case`font-face`:case`font-face-src`:case`font-face-uri`:case`font-face-format`:case`font-face-name`:case`missing-glyph`:return!1;default:return!0}}var gi=new Map([[`acceptCharset`,`accept-charset`],[`htmlFor`,`for`],[`httpEquiv`,`http-equiv`],[`crossOrigin`,`crossorigin`],[`accentHeight`,`accent-height`],[`alignmentBaseline`,`alignment-baseline`],[`arabicForm`,`arabic-form`],[`baselineShift`,`baseline-shift`],[`capHeight`,`cap-height`],[`clipPath`,`clip-path`],[`clipRule`,`clip-rule`],[`colorInterpolation`,`color-interpolation`],[`colorInterpolationFilters`,`color-interpolation-filters`],[`colorProfile`,`color-profile`],[`colorRendering`,`color-rendering`],[`dominantBaseline`,`dominant-baseline`],[`enableBackground`,`enable-background`],[`fillOpacity`,`fill-opacity`],[`fillRule`,`fill-rule`],[`floodColor`,`flood-color`],[`floodOpacity`,`flood-opacity`],[`fontFamily`,`font-family`],[`fontSize`,`font-size`],[`fontSizeAdjust`,`font-size-adjust`],[`fontStretch`,`font-stretch`],[`fontStyle`,`font-style`],[`fontVariant`,`font-variant`],[`fontWeight`,`font-weight`],[`glyphName`,`glyph-name`],[`glyphOrientationHorizontal`,`glyph-orientation-horizontal`],[`glyphOrientationVertical`,`glyph-orientation-vertical`],[`horizAdvX`,`horiz-adv-x`],[`horizOriginX`,`horiz-origin-x`],[`imageRendering`,`image-rendering`],[`letterSpacing`,`letter-spacing`],[`lightingColor`,`lighting-color`],[`markerEnd`,`marker-end`],[`markerMid`,`marker-mid`],[`markerStart`,`marker-start`],[`maskType`,`mask-type`],[`overlinePosition`,`overline-position`],[`overlineThickness`,`overline-thickness`],[`paintOrder`,`paint-order`],[`panose-1`,`panose-1`],[`pointerEvents`,`pointer-events`],[`renderingIntent`,`rendering-intent`],[`shapeRendering`,`shape-rendering`],[`stopColor`,`stop-color`],[`stopOpacity`,`stop-opacity`],[`strikethroughPosition`,`strikethrough-position`],[`strikethroughThickness`,`strikethrough-thickness`],[`strokeDasharray`,`stroke-dasharray`],[`strokeDashoffset`,`stroke-dashoffset`],[`strokeLinecap`,`stroke-linecap`],[`strokeLinejoin`,`stroke-linejoin`],[`strokeMiterlimit`,`stroke-miterlimit`],[`strokeOpacity`,`stroke-opacity`],[`strokeWidth`,`stroke-width`],[`textAnchor`,`text-anchor`],[`textDecoration`,`text-decoration`],[`textRendering`,`text-rendering`],[`transformOrigin`,`transform-origin`],[`underlinePosition`,`underline-position`],[`underlineThickness`,`underline-thickness`],[`unicodeBidi`,`unicode-bidi`],[`unicodeRange`,`unicode-range`],[`unitsPerEm`,`units-per-em`],[`vAlphabetic`,`v-alphabetic`],[`vHanging`,`v-hanging`],[`vIdeographic`,`v-ideographic`],[`vMathematical`,`v-mathematical`],[`vectorEffect`,`vector-effect`],[`vertAdvY`,`vert-adv-y`],[`vertOriginX`,`vert-origin-x`],[`vertOriginY`,`vert-origin-y`],[`wordSpacing`,`word-spacing`],[`writingMode`,`writing-mode`],[`xmlnsXlink`,`xmlns:xlink`],[`xHeight`,`x-height`]]),_i=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function vi(e){return _i.test(``+e)?`javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')`:e}function yi(){}var bi=null;function xi(e){return(e=e.target||e.srcElement||window).correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var Si=null,Ci=null;function wi(e){var t=lr(e);if(t&&(e=t.stateNode)){var n=e[En]||null;switch(e=t.stateNode,t.type){case`input`:if(ai(e,n.value,n.defaultValue,n.defaultValue,n.checked,n.defaultChecked,n.type,n.name),t=n.name,n.type===`radio`&&t!=null){for(n=e;n.parentNode;)n=n.parentNode;for(n=n.querySelectorAll(`input[name="`+ii(``+t)+`"][type="radio"]`),t=0;t<n.length;t++){var r=n[t];if(r!==e&&r.form===e.form){var i=r[En]||null;if(!i)throw Error(s(90));ai(r,i.value,i.defaultValue,i.defaultValue,i.checked,i.defaultChecked,i.type,i.name)}}for(t=0;t<n.length;t++)(r=n[t]).form===e.form&&ni(r)}break;case`textarea`:li(e,n.value,n.defaultValue);break;case`select`:(t=n.value)!=null&&ci(e,!!n.multiple,t,!1)}}}var Ti=!1;function Ei(e,t,n){if(Ti)return e(t,n);Ti=!0;try{return e(t)}finally{if(Ti=!1,(Si!==null||Ci!==null)&&(u4(),Si&&(t=Si,e=Ci,Ci=Si=null,wi(t),e)))for(t=0;t<e.length;t++)wi(e[t])}}function ea(e,t){var n=e.stateNode;if(n===null)return null;var r=n[En]||null;if(r===null)return null;switch(n=r[t],t){case`onClick`:case`onClickCapture`:case`onDoubleClick`:case`onDoubleClickCapture`:case`onMouseDown`:case`onMouseDownCapture`:case`onMouseMove`:case`onMouseMoveCapture`:case`onMouseUp`:case`onMouseUpCapture`:case`onMouseEnter`:(r=!r.disabled)||(e=e.type,r=e!==`button`&&e!==`input`&&e!==`select`&&e!==`textarea`),e=!r;break;default:e=!1}if(e)return null;if(n&&typeof n!=`function`)throw Error(s(231,t,typeof n));return n}var ta=typeof window<`u`&&window.document!==void 0&&window.document.createElement!==void 0,na=!1;if(ta)try{var ra={};Object.defineProperty(ra,"passive",{get:function(){na=!0}}),window.addEventListener(`test`,ra,ra),window.removeEventListener(`test`,ra,ra)}catch{na=!1}var ia=null,aa=null,oa=null;function sa(){if(oa)return oa;var e,t=aa,n=t.length,r,i=`value`in ia?ia.value:ia.textContent,a=i.length;for(e=0;e<n&&t[e]===i[e];e++);var o=n-e;for(r=1;r<=o&&t[n-r]===i[a-r];r++);return oa=i.slice(e,1<r?1-r:void 0)}function ca(e){var t=e.keyCode;return`charCode`in e?(e=e.charCode)===0&&t===13&&(e=13):e=t,e===10&&(e=13),32<=e||e===13?e:0}function la(){return!0}function ua(){return!1}function da(e){function t(t,n,r,i,a){for(var o in this._reactName=t,this._targetInst=r,this.type=n,this.nativeEvent=i,this.target=a,this.currentTarget=null,e)e.hasOwnProperty(o)&&(t=e[o],this[o]=t?t(i):i[o]);return this.isDefaultPrevented=(i.defaultPrevented==null?!1===i.returnValue:i.defaultPrevented)?la:ua,this.isPropagationStopped=ua,this}return E(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var e=this.nativeEvent;e&&(e.preventDefault?e.preventDefault():typeof e.returnValue!=`unknown`&&(e.returnValue=!1),this.isDefaultPrevented=la)},stopPropagation:function(){var e=this.nativeEvent;e&&(e.stopPropagation?e.stopPropagation():typeof e.cancelBubble!=`unknown`&&(e.cancelBubble=!0),this.isPropagationStopped=la)},persist:function(){},isPersistent:la}),t}var fa={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},pa=da(fa),ma=E({},fa,{view:0,detail:0}),ha=da(ma),ga,_a,va,ya=E({},ma,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:ro,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return`movementX`in e?e.movementX:(e!==va&&(va&&e.type===`mousemove`?(ga=e.screenX-va.screenX,_a=e.screenY-va.screenY):_a=ga=0,va=e),ga)},movementY:function(e){return`movementY`in e?e.movementY:_a}}),ba=da(ya),xa=da(E({},ya,{dataTransfer:0})),Sa=da(E({},ma,{relatedTarget:0})),Ca=da(E({},fa,{animationName:0,elapsedTime:0,pseudoElement:0})),wa=da(E({},fa,{clipboardData:function(e){return`clipboardData`in e?e.clipboardData:window.clipboardData}})),Ta=da(E({},fa,{data:0})),Ea={Esc:`Escape`,Spacebar:` `,Left:`ArrowLeft`,Up:`ArrowUp`,Right:`ArrowRight`,Down:`ArrowDown`,Del:`Delete`,Win:`OS`,Menu:`ContextMenu`,Apps:`ContextMenu`,Scroll:`ScrollLock`,MozPrintableKey:`Unidentified`},eo={8:`Backspace`,9:`Tab`,12:`Clear`,13:`Enter`,16:`Shift`,17:`Control`,18:`Alt`,19:`Pause`,20:`CapsLock`,27:`Escape`,32:` `,33:`PageUp`,34:`PageDown`,35:`End`,36:`Home`,37:`ArrowLeft`,38:`ArrowUp`,39:`ArrowRight`,40:`ArrowDown`,45:`Insert`,46:`Delete`,112:`F1`,113:`F2`,114:`F3`,115:`F4`,116:`F5`,117:`F6`,118:`F7`,119:`F8`,120:`F9`,121:`F10`,122:`F11`,123:`F12`,144:`NumLock`,145:`ScrollLock`,224:`Meta`},to={Alt:`altKey`,Control:`ctrlKey`,Meta:`metaKey`,Shift:`shiftKey`};function no(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=to[e])?!!t[e]:!1}function ro(){return no}var io=da(E({},ma,{key:function(e){if(e.key){var t=Ea[e.key]||e.key;if(t!==`Unidentified`)return t}return e.type===`keypress`?(e=ca(e))===13?`Enter`:String.fromCharCode(e):e.type===`keydown`||e.type===`keyup`?eo[e.keyCode]||`Unidentified`:``},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:ro,charCode:function(e){return e.type===`keypress`?ca(e):0},keyCode:function(e){return e.type===`keydown`||e.type===`keyup`?e.keyCode:0},which:function(e){return e.type===`keypress`?ca(e):e.type===`keydown`||e.type===`keyup`?e.keyCode:0}})),ao=da(E({},ya,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0})),oo=da(E({},fa,{submitter:0})),so=da(E({},ma,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:ro})),co=da(E({},fa,{propertyName:0,elapsedTime:0,pseudoElement:0})),lo=da(E({},ya,{deltaX:function(e){return`deltaX`in e?e.deltaX:`wheelDeltaX`in e?-e.wheelDeltaX:0},deltaY:function(e){return`deltaY`in e?e.deltaY:`wheelDeltaY`in e?-e.wheelDeltaY:`wheelDelta`in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0})),uo=da(E({},fa,{newState:0,oldState:0,source:0})),fo=[9,13,27,32],po=ta&&`CompositionEvent`in window,mo=null;ta&&`documentMode`in document&&(mo=document.documentMode);var ho=ta&&`TextEvent`in window&&!mo,go=ta&&(!po||mo&&8<mo&&11>=mo),_o=` `,vo=!1;function L(e,t){switch(e){case`keyup`:return fo.indexOf(t.keyCode)!==-1;case`keydown`:return t.keyCode!==229;case`keypress`:case`mousedown`:case`focusout`:return!0;default:return!1}}function yo(e){return typeof(e=e.detail)==`object`&&`data`in e?e.data:null}var bo=!1;function xo(e,t){switch(e){case`compositionend`:return yo(t);case`keypress`:return t.which===32?(vo=!0,_o):null;case`textInput`:return(e=t.data)===_o&&vo?null:e;default:return null}}function So(e,t){if(bo)return e===`compositionend`||!po&&L(e,t)?(e=sa(),oa=aa=ia=null,bo=!1,e):null;switch(e){case`paste`:return null;case`keypress`:if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case`compositionend`:return go&&t.locale!==`ko`?null:t.data;default:return null}}var Co={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function wo(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t===`input`?!!Co[e.type]:t===`textarea`}function To(e,t,n,r){Si?Ci?Ci.push(r):Ci=[r]:Si=r,t=g6(t,`onChange`),0<t.length&&(n=new pa(`onChange`,`change`,null,n,r),e.push({event:n,listeners:t}))}var Eo=null,es=null;function ts(e){l6(e,0)}function ns(e){if(ni(ur(e)))return e}function rs(e,t){if(e===`change`)return t}var is=!1;if(ta){var as;if(ta){var os=`oninput`in document;if(!os){var ss=document.createElement(`div`);ss.setAttribute(`oninput`,`return;`),os=typeof ss.oninput==`function`}as=os}else as=!1;is=as&&(!document.documentMode||9<document.documentMode)}function cs(){Eo&&(Eo.detachEvent(`onpropertychange`,ls),es=Eo=null)}function ls(e){if(e.propertyName===`value`&&ns(es)){var t=[];To(t,es,e,xi(e)),Ei(ts,t)}}function us(e,t,n){e===`focusin`?(cs(),Eo=t,es=n,Eo.attachEvent(`onpropertychange`,ls)):e===`focusout`&&cs()}function ds(e){if(e===`selectionchange`||e===`keyup`||e===`keydown`)return ns(es)}function fs(e,t){if(e===`click`)return ns(t)}function R(e,t){if(e===`input`||e===`change`)return ns(t)}var ps=typeof Object.is==`function`?Object.is:function(e,t){return e===t&&(e!==0||1/e==1/t)||e!==e&&t!==t};function ms(e,t){if(ps(e,t))return!0;if(typeof e!=`object`||!e||typeof t!=`object`||!t)return!1;var n=Object.keys(e),r=Object.keys(t);if(n.length!==r.length)return!1;for(r=0;r<n.length;r++){var i=n[r];if(!ft.call(t,i)||!ps(e[i],t[i]))return!1}return!0}function hs(e){if((e||=typeof document<`u`?document:void 0)===void 0)return null;try{return e.activeElement||e.body}catch{return e.body}}function gs(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function _s(e,t){var n=gs(e);e=0;for(var r;n;){if(n.nodeType===3){if(r=e+n.textContent.length,e<=t&&r>=t)return{node:n,offset:t-e};e=r}e:{for(;n;){if(n.nextSibling){n=n.nextSibling;break e}n=n.parentNode}n=void 0}n=gs(n)}}function vs(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?vs(e,t.parentNode):`contains`in e?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function ys(e){e=e!=null&&e.ownerDocument!=null&&e.ownerDocument.defaultView!=null?e.ownerDocument.defaultView:window;for(var t=hs(e.document);t instanceof e.HTMLIFrameElement;){try{var n=typeof t.contentWindow.location.href==`string`}catch{n=!1}if(n)e=t.contentWindow;else break;t=hs(e.document)}return t}function bs(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t===`input`&&(e.type===`text`||e.type===`search`||e.type===`tel`||e.type===`url`||e.type===`password`)||t===`textarea`||e.contentEditable===`true`)}var xs=ta&&`documentMode`in document&&11>=document.documentMode,Ss=null,Cs=null,ws=null,Ts=!1;function Es(e,t,n){var r=n.window===n?n.document:n.nodeType===9?n:n.ownerDocument;Ts||Ss==null||Ss!==hs(r)||(r=Ss,`selectionStart`in r&&bs(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),ws&&ms(ws,r)||(ws=r,r=g6(Cs,`onSelect`),0<r.length&&(t=new pa(`onSelect`,`select`,null,t,n),e.push({event:t,listeners:r}),t.target=Ss)))}function ec(e,t){var n={};return n[e.toLowerCase()]=t.toLowerCase(),n[`Webkit`+e]=`webkit`+t,n[`Moz`+e]=`moz`+t,n}var tc={animationend:ec(`Animation`,`AnimationEnd`),animationiteration:ec(`Animation`,`AnimationIteration`),animationstart:ec(`Animation`,`AnimationStart`),transitionrun:ec(`Transition`,`TransitionRun`),transitionstart:ec(`Transition`,`TransitionStart`),transitioncancel:ec(`Transition`,`TransitionCancel`),transitionend:ec(`Transition`,`TransitionEnd`)},nc={},rc={};ta&&(rc=document.createElement(`div`).style,`AnimationEvent`in window||(delete tc.animationend.animation,delete tc.animationiteration.animation,delete tc.animationstart.animation),`TransitionEvent`in window||delete tc.transitionend.transition);function ic(e){if(nc[e])return nc[e];if(!tc[e])return e;var t=tc[e],n;for(n in t)if(t.hasOwnProperty(n)&&n in rc)return nc[e]=t[n];return e}var ac=ic(`animationend`),oc=ic(`animationiteration`),sc=ic(`animationstart`),cc=ic(`transitionrun`),lc=ic(`transitionstart`),uc=ic(`transitioncancel`),dc=ic(`transitionend`),fc=new Map,pc=`abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel`.split(` `);pc.push(`scrollEnd`);function mc(e,t){fc.set(e,t),gr(t,[e])}var hc=0;function gc(e,t){if(e.name!=null&&e.name!==`auto`)return e.name;if(t.autoName!==null)return t.autoName;e=v2.identifierPrefix;var n=hc++;return e=`_`+e+`t_`+n.toString(32)+`_`,t.autoName=e}function _c(e){if(e==null||typeof e==`string`)return e;var t=null,n=E2;if(n!==null)for(var r=0;r<n.length;r++){var i=e[n[r]];if(i!=null){if(i===`none`)return`none`;t=t==null?i:t+(` `+i)}}return t??e.default}function vc(e,t){return e=_c(e),(t=_c(t))==null?e===`auto`?null:e:t===`auto`?null:t}var yc=typeof reportError==`function`?reportError:function(e){if(typeof window==`object`&&typeof window.ErrorEvent==`function`){var t=new window.ErrorEvent(`error`,{bubbles:!0,cancelable:!0,message:typeof e==`object`&&e&&typeof e.message==`string`?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process==`object`&&typeof process.emit==`function`){process.emit(`uncaughtException`,e);return}console.error(e)},bc=[],xc=0,Sc=0;function Cc(){for(var e=xc,t=Sc=xc=0;t<e;){var n=bc[t];bc[t++]=null;var r=bc[t];bc[t++]=null;var i=bc[t];bc[t++]=null;var a=bc[t];if(bc[t++]=null,r!==null&&i!==null){var o=r.pending;o===null?i.next=i:(i.next=o.next,o.next=i),r.pending=i}a!==0&&el(n,i,a)}}function wc(e,t,n,r){bc[xc++]=e,bc[xc++]=t,bc[xc++]=n,bc[xc++]=r,Sc|=r,e.lanes|=r,(e=e.alternate)!==null&&(e.lanes|=r)}function Tc(e,t,n,r){return wc(e,t,n,r),tl(e)}function Ec(e,t){return wc(e,null,null,t),tl(e)}function el(e,t,n){e.lanes|=n;var r=e.alternate;r!==null&&(r.lanes|=n);for(var i=!1,a=e.return;a!==null;)a.childLanes|=n,(r=a.alternate)!==null&&(r.childLanes|=n),a.tag===22&&((e=a.stateNode)===null||e._visibility&1||(i=!0)),e=a,a=a.return;return e.tag===3?(a=e.stateNode,i&&t!==null&&(i=31-nn(n),e=a.hiddenUpdates,(r=e[i])===null?e[i]=[t]:r.push(t),t.lane=n|536870912),a):null}function tl(e){if(50<e4)throw e4=0,t4=null,Error(s(185));for(var t=e.return;t!==null;)e=t,t=e.return;return e.tag===3?e.stateNode:null}var nl={};function rl(e,t,n,r){this.tag=e,this.key=n,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function il(e,t,n,r){return new rl(e,t,n,r)}function al(e){return!(!(e=e.prototype)||!e.isReactComponent)}function ol(e,t){var n=e.alternate;return n===null?(n=il(e.tag,t,e.key,e.mode),n.elementType=e.elementType,n.type=e.type,n.stateNode=e.stateNode,n.alternate=e,e.alternate=n):(n.pendingProps=t,n.type=e.type,n.flags=0,n.subtreeFlags=0,n.deletions=null),n.flags=e.flags&0x47f00000,n.childLanes=e.childLanes,n.lanes=e.lanes,n.child=e.child,n.memoizedProps=e.memoizedProps,n.memoizedState=e.memoizedState,n.updateQueue=e.updateQueue,t=e.dependencies,n.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},n.sibling=e.sibling,n.index=e.index,n.ref=e.ref,n.refCleanup=e.refCleanup,n}function sl(e,t){e.flags&=0x47f00002;var n=e.alternate;return n===null?(e.childLanes=0,e.lanes=t,e.child=null,e.subtreeFlags=0,e.memoizedProps=null,e.memoizedState=null,e.updateQueue=null,e.dependencies=null,e.stateNode=null):(e.childLanes=n.childLanes,e.lanes=n.lanes,e.child=n.child,e.subtreeFlags=0,e.deletions=null,e.memoizedProps=n.memoizedProps,e.memoizedState=n.memoizedState,e.updateQueue=n.updateQueue,e.type=n.type,t=n.dependencies,e.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext}),e}function cl(e,t,n,r,i,a){var o=0;if(typeof(r=e)==`function`)al(r)&&(o=1);else if(typeof r==`string`)o=i5(e,n,we.current)?26:e===`html`||e===`head`||e===`body`?27:5;else e:switch(r){case ue:return e=il(31,n,t,i),e.elementType=ue,e.lanes=a,e;case ne:return ll(n.children,i,a,t);case O:o=8,i|=24;break;case k:return e=il(12,n,t,i|2),e.elementType=k,e.lanes=a,e;case oe:return e=il(13,n,t,i),e.elementType=oe,e.lanes=a,e;case se:return e=il(19,n,t,i),e.elementType=se,e.lanes=a,e;case de:case pe:return e=i|32,e=il(30,n,t,e),e.elementType=pe,e.lanes=a,e.stateNode={autoName:null,paired:null,clones:null,ref:null},e;default:if(typeof r==`object`&&r)switch(r.$$typeof){case ie:o=10;break e;case re:o=9;break e;case ae:o=11;break e;case ce:o=14;break e;case le:o=16,r=null;break e}o=29,n=Error(s(130,e===null?`null`:typeof e,``)),r=null}return t=il(o,n,t,i),t.elementType=e,t.type=r,t.lanes=a,t}function ll(e,t,n,r){return e=il(7,e,r,t),e.lanes=n,e}function ul(e,t,n){return e=il(6,e,null,t),e.lanes=n,e}function dl(e){var t=il(18,null,null,0);return t.stateNode=e,t}function fl(e,t,n){return t=il(4,e.children===null?[]:e.children,e.key,t),t.lanes=n,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}var pl=new WeakMap;function ml(e,t){if(typeof e==`object`&&e){var n=pl.get(e);return n===void 0?(t={value:e,source:t,stack:dt(t)},pl.set(e,t),t):n}return{value:e,source:t,stack:dt(t)}}var hl=[],gl=0,_l=null,vl=0,yl=[],bl=0,xl=null,Sl=1,Cl=``;function wl(e,t){hl[gl++]=vl,hl[gl++]=_l,_l=e,vl=t}function Tl(e,t,n){yl[bl++]=Sl,yl[bl++]=Cl,yl[bl++]=xl,xl=e;var r=Sl;e=Cl;var i=32-nn(r)-1;r&=~(1<<i),n+=1;var a=32-nn(t)+i;if(30<a){var o=i-i%5;a=(r&(1<<o)-1).toString(32),r>>=o,i-=o,Sl=1<<32-nn(t)+i|n<<i|r,Cl=a+e}else Sl=1<<a|n<<i|r,Cl=e}function El(e){e.return!==null&&(wl(e,1),Tl(e,1,0))}function eu(e){for(;e===_l;)_l=hl[--gl],hl[gl]=null,vl=hl[--gl],hl[gl]=null;for(;e===xl;)xl=yl[--bl],yl[bl]=null,Cl=yl[--bl],yl[bl]=null,Sl=yl[--bl],yl[bl]=null}function tu(e,t){yl[bl++]=Sl,yl[bl++]=Cl,yl[bl++]=xl,Sl=t.id,Cl=t.overflow,xl=e}var nu=null,z=null,B=!1,ru=null,iu=!1,au=Error(s(519));function ou(e){throw fu(ml(Error(s(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?`text`:`HTML`,``)),e)),au}function su(e){var t=e.stateNode,n=e.type,r=e.memoizedProps;switch(t[Tn]=e,t[En]=r,n){case`dialog`:Z(`cancel`,t),Z(`close`,t);break;case`iframe`:case`object`:case`embed`:Z(`load`,t);break;case`video`:case`audio`:for(n=0;n<s6.length;n++)Z(s6[n],t);break;case`source`:Z(`error`,t);break;case`img`:case`image`:case`link`:Z(`error`,t),Z(`load`,t);break;case`details`:Z(`toggle`,t);break;case`input`:Z(`invalid`,t),oi(t,r.value,r.defaultValue,r.checked,r.defaultChecked,r.type,r.name,!0);break;case`select`:Z(`invalid`,t);break;case`textarea`:Z(`invalid`,t),ui(t,r.value,r.defaultValue,r.children)}typeof(n=r.children)!=`string`&&typeof n!=`number`&&typeof n!=`bigint`||t.textContent===``+n||!0===r.suppressHydrationWarning||S6(t.textContent,n)?(r.popover!=null&&(Z(`beforetoggle`,t),Z(`toggle`,t)),r.onScroll!=null&&Z(`scroll`,t),r.onScrollEnd!=null&&Z(`scrollend`,t),r.onClick!=null&&(t.onclick=yi),t=!0):t=!1,t||ou(e,!0)}function cu(e){for(nu=e.return;nu;)switch(nu.tag){case 5:case 31:case 13:iu=!1;return;case 27:case 3:iu=!0;return;default:nu=nu.return}}function lu(e){if(e!==nu)return!1;if(!B)return cu(e),B=!0,!1;var t=e.tag,n;if((n=t!==3&&t!==27)&&((n=t===5)&&(n=e.type,n=n===`form`||n===`button`||cb(e.type,e.memoizedProps)),n=!n),n&&z&&ou(e),cu(e),t===13){if(e=e.memoizedState,!(e=e===null?null:e.dehydrated))throw Error(s(317));z=ax(e)}else if(t===31){if(e=e.memoizedState,!(e=e===null?null:e.dehydrated))throw Error(s(317));z=ax(e)}else t===27?(t=z,gb(e.type)?(e=ix,ix=null,z=e):z=t):z=nu?rx(e.stateNode.nextSibling):null;return!0}function uu(){z=nu=null,B=!1}function du(){var e=ru;return e!==null&&(u2===null?u2=e:u2.push.apply(u2,e),ru=null),e}function fu(e){ru===null?ru=[e]:ru.push(e)}var pu=Se(null),mu=null,hu=null;function gu(e,t,n){N(pu,t._currentValue),t._currentValue=n}function _u(e){e._currentValue=pu.current,Ce(pu)}function vu(e,t,n){for(;e!==null;){var r=e.alternate;if((e.childLanes&t)===t?r!==null&&(r.childLanes&t)!==t&&(r.childLanes|=t):(e.childLanes|=t,r!==null&&(r.childLanes|=t)),e===n)break;e=e.return}}function yu(e,t,n,r){var i=e.child;for(i!==null&&(i.return=e);i!==null;){var a=i.dependencies;if(a!==null){var o=i.child;a=a.firstContext;e:for(;a!==null;){var c=a;a=i;for(var l=0;l<t.length;l++)if(c.context===t[l]){a.lanes|=n,(c=a.alternate)!==null&&(c.lanes|=n),vu(a.return,n,e),r||(o=null);break e}a=c.next}}else if(i.tag===18){if((o=i.return)===null)throw Error(s(341));o.lanes|=n,(a=o.alternate)!==null&&(a.lanes|=n),vu(o,n,e),o=null}else i.tag===13&&i.memoizedState!==null&&i.memoizedState.dehydrated===null?(i.lanes|=n,(o=i.alternate)!==null&&(o.lanes|=n),vu(i.return,n,e),o=i.child,o=o===null?null:o.sibling):o=i.child;if(o!==null)o.return=i;else for(o=i;o!==null;){if(o===e){o=null;break}if((i=o.sibling)!==null){i.return=o.return,o=i;break}o=o.return}i=o}}function bu(e,t,n,r){e=null;for(var i=t,a=!1;i!==null;){if(!a){if(i.flags&524288)a=!0;else if(i.flags&262144)break}if(i.tag===10){var o=i.alternate;if(o===null)throw Error(s(387));if((o=o.memoizedProps)!==null){var c=i.type;ps(i.pendingProps.value,o.value)||(e===null?e=[c]:e.push(c))}}else if(i===et.current){if((o=i.alternate)===null)throw Error(s(387));o.memoizedState.memoizedState!==i.memoizedState.memoizedState&&(e===null?e=[v5]:e.push(v5))}i=i.return}return e!==null&&yu(t,e,n,r),t.flags|=262144,e!==null}function xu(e){for(e=e.firstContext;e!==null;){if(!ps(e.context._currentValue,e.memoizedValue))return!0;e=e.next}return!1}function Su(e){mu=e,hu=null,(e=e.dependencies)!==null&&(e.firstContext=null)}function Cu(e){return Tu(mu,e)}function wu(e,t){return mu===null&&Su(e),Tu(e,t)}function Tu(e,t){var n=t._currentValue;if(t={context:t,memoizedValue:n,next:null},hu===null){if(e===null)throw Error(s(308));hu=t,e.dependencies={lanes:0,firstContext:t},e.flags|=524288}else hu=hu.next=t;return n}var Eu=typeof AbortController<`u`?AbortController:function(){var e=[],t=this.signal={aborted:!1,addEventListener:function(t,n){e.push(n)}};this.abort=function(){t.aborted=!0,e.forEach(function(e){return e()})}},ed=t.unstable_scheduleCallback,td=t.unstable_NormalPriority,nd={$$typeof:ie,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function rd(){return{controller:new Eu,data:new Map,refCount:0}}function id(e){e.refCount--,e.refCount===0&&ed(td,function(){e.controller.abort()})}function ad(e,t){if(e.pendingLanes&4194048){var n=e.transitionTypes;for(n===null&&(n=e.transitionTypes=[]),e=0;e<t.length;e++){var r=t[e];n.indexOf(r)===-1&&n.push(r)}}}var od=null,sd=null,cd=0,ld=0,ud=null;function dd(e,t){if(sd===null){var n=sd=[];cd=0,ld=n6(),ud={status:`pending`,value:void 0,then:function(e){n.push(e)}}}return cd++,t.then(fd,fd),t}function fd(){if(--cd===0&&(od=null,sd!==null)){ud!==null&&(ud.status=`fulfilled`);var e=sd;sd=null,ld=0,ud=null;for(var t=0;t<e.length;t++)(0,e[t])()}}function pd(e,t){var n=[],r={status:`pending`,value:null,reason:null,then:function(e){n.push(e)}};return e.then(function(){r.status=`fulfilled`,r.value=t;for(var e=0;e<n.length;e++)(0,n[e])(t)},function(e){for(r.status=`rejected`,r.reason=e,e=0;e<n.length;e++)(0,n[e])(void 0)}),r}var md=j.S;j.S=function(e,t){if(p2=_t(),typeof t==`object`&&t&&typeof t.then==`function`&&dd(e,t),od!==null)for(var n=g3;n!==null;)ad(n,od),n=n.next;if((n=e.types)!==null){for(var r=g3;r!==null;)ad(r,n),r=r.next;if(ld!==0){(r=od)===null&&(r=od=[]);for(var i=0;i<n.length;i++){var a=n[i];r.indexOf(a)===-1&&r.push(a)}}}md!==null&&md(e,t)};var hd=Se(null);function gd(){var e=hd.current;return e===null?K.pooledCache:e}function _d(e,t){t===null?N(hd,hd.current):N(hd,t.pool)}function vd(){var e=gd();return e===null?null:{parent:nd._currentValue,pool:e}}var yd=Error(s(460)),bd=Error(s(474)),xd=Error(s(542)),Sd={then:function(){}};function Cd(e){return(e=e.status)===`fulfilled`||e===`rejected`}function wd(e,t,n){switch((n=e[n])===void 0?e.push(t):n!==t&&(t.then(yi,yi),t=n),t.status){case`fulfilled`:return t.value;case`rejected`:throw e=t.reason,tf(e),e===void 0&&!(`reason`in t)?Error(s(600)):e;default:if(typeof t.status==`string`)t.then(yi,yi);else{if((e=K)!==null&&100<e.shellSuspendCounter)throw Error(s(482));e=t,e.status=`pending`,e.then(function(e){if(t.status===`pending`){var n=t;n.status=`fulfilled`,n.value=e}},function(e){if(t.status===`pending`){var n=t;n.status=`rejected`,n.reason=e}})}switch(t.status){case`fulfilled`:return t.value;case`rejected`:throw e=t.reason,tf(e),e}throw Ed=t,yd}}function Td(e){try{return(0,e._init)(e._payload)}catch(e){throw typeof e==`object`&&e&&typeof e.then==`function`?(Ed=e,yd):e}}var Ed=null;function ef(){if(Ed===null)throw Error(s(459));var e=Ed;return Ed=null,e}function tf(e){if(e===yd||e===xd)throw Error(s(483))}var nf=null,rf=0;function af(e){var t=rf;return rf+=1,nf===null&&(nf=[]),wd(nf,e,t)}function of(e,t){t=t.props.ref,e.ref=t===void 0?null:t}function sf(e,t){throw t.$$typeof===ee?Error(s(525)):(e=Object.prototype.toString.call(t),Error(s(31,e===`[object Object]`?`object with keys {`+Object.keys(t).join(`, `)+`}`:e)))}function cf(e){function t(t,n){if(e){var r=t.deletions;r===null?(t.deletions=[n],t.flags|=16):r.push(n)}}function n(n,r){if(!e)return null;for(;r!==null;)t(n,r),r=r.sibling;return null}function r(e){for(var t=new Map;e!==null;)e.key===null?t.set(e.index,e):t.set(e.key,e),e=e.sibling;return t}function i(e,t){return e=ol(e,t),e.index=0,e.sibling=null,e}function a(t,n,r){return t.index=r,e?(r=t.alternate)===null?(t.flags|=0x8000002,n):(r=r.index)<n?(t.flags|=2,n):r:(t.flags|=1048576,n)}function o(t){return e&&t.alternate===null&&(t.flags|=0x8000002),t}function c(e,t,n,r){return t===null||t.tag!==6?(t=ul(n,e.mode,r),t.return=e,t):(t=i(t,n),t.return=e,t)}function l(e,t,n,r){var a=n.type;return a===ne?(e=d(e,t,n.props.children,r,n.key),of(e,n),e):t!==null&&(t.elementType===a||typeof a==`object`&&a&&a.$$typeof===le&&Td(a)===t.type)?(t=i(t,n.props),of(t,n),t.return=e,t):(t=cl(n.type,n.key,n.props,null,e.mode,r),of(t,n),t.return=e,t)}function u(e,t,n,r){return t===null||t.tag!==4||t.stateNode.containerInfo!==n.containerInfo||t.stateNode.implementation!==n.implementation?(t=fl(n,e.mode,r),t.return=e,t):(t=i(t,n.children||[]),t.return=e,t)}function d(e,t,n,r,a){return t===null||t.tag!==7?(t=ll(n,e.mode,r,a),t.return=e,t):(t=i(t,n),t.return=e,t)}function f(e,t,n){if(typeof t==`string`&&t!==``||typeof t==`number`||typeof t==`bigint`)return t=ul(``+t,e.mode,n),t.return=e,t;if(typeof t==`object`&&t){switch(t.$$typeof){case te:return n=cl(t.type,t.key,t.props,null,e.mode,n),of(n,t),n.return=e,n;case D:return t=fl(t,e.mode,n),t.return=e,t;case le:return t=Td(t),f(e,t,n)}if(ve(t)||A(t))return t=ll(t,e.mode,n,null),t.return=e,t;if(typeof t.then==`function`)return f(e,af(t),n);if(t.$$typeof===ie)return f(e,wu(e,t),n);sf(e,t)}return null}function p(e,t,n,r){var i=t===null?null:t.key;if(typeof n==`string`&&n!==``||typeof n==`number`||typeof n==`bigint`)return i===null?c(e,t,``+n,r):null;if(typeof n==`object`&&n){switch(n.$$typeof){case te:return n.key===i?l(e,t,n,r):null;case D:return n.key===i?u(e,t,n,r):null;case le:return n=Td(n),p(e,t,n,r)}if(ve(n)||A(n))return i===null?d(e,t,n,r,null):null;if(typeof n.then==`function`)return p(e,t,af(n),r);if(n.$$typeof===ie)return p(e,t,wu(e,n),r);sf(e,n)}return null}function m(e,t,n,r,i){if(typeof r==`string`&&r!==``||typeof r==`number`||typeof r==`bigint`)return e=e.get(n)||null,c(t,e,``+r,i);if(typeof r==`object`&&r){switch(r.$$typeof){case te:return e=e.get(r.key===null?n:r.key)||null,l(t,e,r,i);case D:return e=e.get(r.key===null?n:r.key)||null,u(t,e,r,i);case le:return r=Td(r),m(e,t,n,r,i)}if(ve(r)||A(r))return e=e.get(n)||null,d(t,e,r,i,null);if(typeof r.then==`function`)return m(e,t,n,af(r),i);if(r.$$typeof===ie)return m(e,t,n,wu(t,r),i);sf(t,r)}return null}function h(i,o,s,c){for(var l=null,u=null,d=o,h=o=0,g=null;d!==null&&h<s.length;h++){d.index>h?(g=d,d=null):g=d.sibling;var _=p(i,d,s[h],c);if(_===null){d===null&&(d=g);break}e&&d&&_.alternate===null&&t(i,d),o=a(_,o,h),u===null?l=_:u.sibling=_,u=_,d=g}if(h===s.length)return n(i,d),B&&wl(i,h),l;if(d===null){for(;h<s.length;h++)(d=f(i,s[h],c))!==null&&(o=a(d,o,h),u===null?l=d:u.sibling=d,u=d);return B&&wl(i,h),l}for(d=r(d);h<s.length;h++)(g=m(d,i,h,s[h],c))!==null&&(e&&(_=g.alternate)!==null&&d.delete(_.key===null?h:_.key),o=a(g,o,h),u===null?l=g:u.sibling=g,u=g);return e&&d.forEach(function(e){return t(i,e)}),B&&wl(i,h),l}function g(i,o,c,l){if(c==null)throw Error(s(151));for(var u=null,d=null,h=o,g=o=0,_=null,v=c.next();h!==null&&!v.done;g++,v=c.next()){h.index>g?(_=h,h=null):_=h.sibling;var y=p(i,h,v.value,l);if(y===null){h===null&&(h=_);break}e&&h&&y.alternate===null&&t(i,h),o=a(y,o,g),d===null?u=y:d.sibling=y,d=y,h=_}if(v.done)return n(i,h),B&&wl(i,g),u;if(h===null){for(;!v.done;g++,v=c.next())(v=f(i,v.value,l))!==null&&(o=a(v,o,g),d===null?u=v:d.sibling=v,d=v);return B&&wl(i,g),u}for(h=r(h);!v.done;g++,v=c.next())(v=m(h,i,g,v.value,l))!==null&&(e&&(_=v.alternate)!==null&&h.delete(_.key===null?g:_.key),o=a(v,o,g),d===null?u=v:d.sibling=v,d=v);return e&&h.forEach(function(e){return t(i,e)}),B&&wl(i,g),u}function _(e,r,a,c){if(typeof a==`object`&&a&&a.type===ne&&a.key===null&&a.props.ref===void 0&&(a=a.props.children),typeof a==`object`&&a){switch(a.$$typeof){case te:e:{for(var l=a.key;r!==null;){if(r.key===l){if((l=a.type)===ne){if(r.tag===7){n(e,r.sibling),c=i(r,a.props.children),of(c,a),c.return=e,e=c;break e}}else if(r.elementType===l||typeof l==`object`&&l&&l.$$typeof===le&&Td(l)===r.type){n(e,r.sibling),c=i(r,a.props),of(c,a),c.return=e,e=c;break e}n(e,r);break}t(e,r),r=r.sibling}a.type===ne?(c=ll(a.props.children,e.mode,c,a.key),of(c,a),c.return=e,e=c):(c=cl(a.type,a.key,a.props,null,e.mode,c),of(c,a),c.return=e,e=c)}return o(e);case D:e:{for(l=a.key;r!==null;){if(r.key===l){if(r.tag===4&&r.stateNode.containerInfo===a.containerInfo&&r.stateNode.implementation===a.implementation){n(e,r.sibling),c=i(r,a.children||[]),c.return=e,e=c;break e}n(e,r);break}t(e,r),r=r.sibling}c=fl(a,e.mode,c),c.return=e,e=c}return o(e);case le:return a=Td(a),_(e,r,a,c)}if(ve(a))return h(e,r,a,c);if(A(a)){if(typeof(l=A(a))!=`function`)throw Error(s(150));return a=l.call(a),g(e,r,a,c)}if(typeof a.then==`function`)return _(e,r,af(a),c);if(a.$$typeof===ie)return _(e,r,wu(e,a),c);sf(e,a)}return typeof a==`string`&&a!==``||typeof a==`number`||typeof a==`bigint`?(a=``+a,r!==null&&r.tag===6?(n(e,r.sibling),c=i(r,a),c.return=e,e=c):(n(e,r),c=ul(a,e.mode,c),c.return=e,e=c),o(e)):n(e,r)}return function(e,t,n,r){try{rf=0;var i=_(e,t,n,r);return nf=null,i}catch(t){if(t===yd||t===xd)throw t;var a=il(29,t,null,e.mode);return a.lanes=r,a.return=e,a}}}var lf=cf(!0),uf=cf(!1),df=!1;function ff(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function pf(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,callbacks:null})}function mf(e){return{lane:e,tag:0,payload:null,callback:null,next:null}}function hf(e,t,n){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,G&2){var i=r.pending;return i===null?t.next=t:(t.next=i.next,i.next=t),r.pending=t,t=tl(e),el(e,null,n),t}return wc(e,r,t,n),tl(e)}function gf(e,t,n){if((t=t.updateQueue)!==null&&(t=t.shared,n&4194048)){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,vn(e,n)}}function _f(e,t){var n=e.updateQueue,r=e.alternate;if(r!==null&&(r=r.updateQueue,n===r)){var i=null,a=null;if((n=n.firstBaseUpdate)!==null){do{var o={lane:n.lane,tag:n.tag,payload:n.payload,callback:null,next:null};a===null?i=a=o:a=a.next=o,n=n.next}while(n!==null);a===null?i=a=t:a=a.next=t}else i=a=t;n={baseState:r.baseState,firstBaseUpdate:i,lastBaseUpdate:a,shared:r.shared,callbacks:r.callbacks},e.updateQueue=n}else(e=n.lastBaseUpdate)===null?n.firstBaseUpdate=t:e.next=t,n.lastBaseUpdate=t}var vf=!1;function yf(){if(vf){var e=ud;if(e!==null)throw e}}function bf(e,t,n,r){vf=!1;var i=e.updateQueue;df=!1;var a=i.firstBaseUpdate,o=i.lastBaseUpdate,s=i.shared.pending;if(s!==null){i.shared.pending=null;var c=s,l=c.next;c.next=null,o===null?a=l:o.next=l,o=c;var u=e.alternate;u!==null&&(u=u.updateQueue,(s=u.lastBaseUpdate)!==o&&(s===null?u.firstBaseUpdate=l:s.next=l,u.lastBaseUpdate=c))}if(a!==null){var d=i.baseState;o=0,u=l=c=null,s=a;do{var f=s.lane&-536870913,p=f!==s.lane;if(p?(J&f)===f:(r&f)===f){f!==0&&f===ld&&(vf=!0),u!==null&&(u=u.next={lane:0,tag:s.tag,payload:s.payload,callback:null,next:null});e:{var m=e,h=s;f=t;var g=n;switch(h.tag){case 1:if(typeof(m=h.payload)==`function`){d=m.call(g,d,f);break e}d=m;break e;case 3:m.flags=m.flags&-65537|128;case 0:if(m=h.payload,(f=typeof m==`function`?m.call(g,d,f):m)==null)break e;d=E({},d,f);break e;case 2:df=!0}}(f=s.callback)!==null&&(e.flags|=64,p&&(e.flags|=8192),(p=i.callbacks)===null?i.callbacks=[f]:p.push(f))}else p={lane:f,tag:s.tag,payload:s.payload,callback:s.callback,next:null},u===null?(l=u=p,c=d):u=u.next=p,o|=f;if((s=s.next)===null){if((s=i.shared.pending)===null)break;p=s,s=p.next,p.next=null,i.lastBaseUpdate=p,i.shared.pending=null}}while(1);u===null&&(c=d),i.baseState=c,i.firstBaseUpdate=l,i.lastBaseUpdate=u,a===null&&(i.shared.lanes=0),i2|=o,e.lanes=o,e.memoizedState=d}}function xf(e,t){if(typeof e!=`function`)throw Error(s(191,e));e.call(t)}function Sf(e,t){var n=e.callbacks;if(n!==null)for(e.callbacks=null,e=0;e<n.length;e++)xf(n[e],t)}var Cf=Se(null),wf=Se(0);function Tf(e,t){e=n2,N(wf,e),N(Cf,t),n2=e|t.baseLanes}function Ef(){N(wf,n2),N(Cf,Cf.current)}function ep(){n2=wf.current,Ce(Cf),Ce(wf)}var tp=Se(null),np=null;function rp(e){var t=e.alternate;N(cp,cp.current&1),N(tp,e),np===null&&(t===null||Cf.current!==null||t.memoizedState!==null)&&(np=e)}function ip(e){N(cp,cp.current),N(tp,e),np===null&&(np=e)}function ap(e){e.tag===22?(N(cp,cp.current),N(tp,e),np===null&&(np=e)):op()}function op(){N(cp,cp.current),N(tp,tp.current)}function sp(e){Ce(tp),np===e&&(np=null),Ce(cp)}var cp=Se(0);function lp(e,t){N(tp,tp.current),N(cp,t)}function up(e){Ce(cp),Ce(tp),np===e&&(np=null)}function dp(e){for(var t=e;t!==null;){if(t.tag===13){var n=t.memoizedState;if(n!==null&&((n=n.dehydrated)===null||ex(n)||tx(n)))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!==`independent`){if(t.flags&128)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var fp=0,V=null,H=null,pp=null,mp=!1,hp=!1,gp=!1,_p=0,vp=0,yp=null,bp=0;function xp(){throw Error(s(321))}function Sp(e,t){if(t===null)return!1;for(var n=0;n<t.length&&n<e.length;n++)if(!ps(e[n],t[n]))return!1;return!0}function Cp(e,t,n,r,i,a){return fp=a,V=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,j.H=e===null||e.memoizedState===null?pg:mg,gp=!1,a=n(r,i),gp=!1,hp&&(a=Tp(t,n,r,i)),wp(e),a}function wp(e){j.H=fg;var t=H!==null&&H.next!==null;if(fp=0,pp=H=V=null,mp=!1,vp=0,yp=null,t)throw Error(s(300));e===null||i_||(e=e.dependencies)!==null&&xu(e)&&(i_=!0)}function Tp(e,t,n,r){V=e;var i=0;do{if(hp&&(yp=null),vp=0,hp=!1,25<=i)throw Error(s(301));if(i+=1,pp=H=null,e.updateQueue!=null){var a=e.updateQueue;a.lastEffect=null,a.events=null,a.stores=null,a.memoCache!=null&&(a.memoCache.index=0)}j.H=hg,a=t(n,r)}while(hp);return a}function Ep(){var e=j.H,t=e.useState()[0];return t=typeof t.then==`function`?om(t):t,e=e.useState()[0],(H===null?null:H.memoizedState)!==e&&(V.flags|=1024),t}function em(){var e=_p!==0;return _p=0,e}function tm(e,t,n){t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~n}function nm(e){if(mp){for(e=e.memoizedState;e!==null;){var t=e.queue;t!==null&&(t.pending=null),e=e.next}mp=!1}fp=0,pp=H=V=null,hp=!1,vp=_p=0,yp=null}function rm(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return pp===null?V.memoizedState=pp=e:pp=pp.next=e,pp}function im(){if(H===null){var e=V.alternate;e=e===null?null:e.memoizedState}else e=H.next;var t=pp===null?V.memoizedState:pp.next;if(t!==null)pp=t,H=e;else{if(e===null)throw V.alternate===null?Error(s(467)):Error(s(310));H=e,e={memoizedState:H.memoizedState,baseState:H.baseState,baseQueue:H.baseQueue,queue:H.queue,next:null},pp===null?V.memoizedState=pp=e:pp=pp.next=e}return pp}function am(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function om(e){var t=vp;return vp+=1,yp===null&&(yp=[]),e=wd(yp,e,t),t=V,(pp===null?t.memoizedState:pp.next)===null&&(t=t.alternate,j.H=t===null||t.memoizedState===null?pg:mg),e}function sm(e){if(typeof e==`object`&&e){if(typeof e.then==`function`)return om(e);if(e.$$typeof===me)return;if(e.$$typeof===ie)return Cu(e)}throw Error(s(438,String(e)))}function cm(e){var t=null,n=V.updateQueue;if(n!==null&&(t=n.memoCache),t==null){var r=V.alternate;r!==null&&(r=r.updateQueue)!==null&&(r=r.memoCache)!=null&&(t={data:r.data.map(function(e){return e.slice()}),index:0})}if(t??={data:[],index:0},n===null&&(n=am(),V.updateQueue=n),n.memoCache=t,(n=t.data[t.index])===void 0)for(n=t.data[t.index]=Array(e),r=0;r<e;r++)n[r]=fe;return t.index++,n}function lm(e,t){return typeof t==`function`?t(e):t}function um(e){return dm(im(),H,e)}function dm(e,t,n){var r=e.queue;if(r===null)throw Error(s(311));r.lastRenderedReducer=n;var i=e.baseQueue,a=r.pending;if(a!==null){if(i!==null){var o=i.next;i.next=a.next,a.next=o}t.baseQueue=i=a,r.pending=null}if(a=e.baseState,i===null)e.memoizedState=a;else{t=i.next;var c=o=null,l=null,u=t,d=!1;do{var f=u.lane&-536870913;if(f===u.lane?(fp&f)===f:(J&f)===f){var p=u.revertLane;if(p===0)l!==null&&(l=l.next={lane:0,revertLane:0,gesture:null,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null}),f===ld&&(d=!0);else if((fp&p)===p){u=u.next,p===ld&&(d=!0);continue}else f={lane:0,revertLane:u.revertLane,gesture:null,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null},l===null?(c=l=f,o=a):l=l.next=f,V.lanes|=p,i2|=p;f=u.action,gp&&n(a,f),a=u.hasEagerState?u.eagerState:n(a,f)}else p={lane:f,revertLane:u.revertLane,gesture:u.gesture,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null},l===null?(c=l=p,o=a):l=l.next=p,V.lanes|=f,i2|=f;u=u.next}while(u!==null&&u!==t);if(l===null?o=a:l.next=c,!ps(a,e.memoizedState)&&(i_=!0,d&&(n=ud)!==null))throw n;e.memoizedState=a,e.baseState=o,e.baseQueue=l,r.lastRenderedState=a}return i===null&&(r.lanes=0),[e.memoizedState,r.dispatch]}function fm(e){var t=im(),n=t.queue;if(n===null)throw Error(s(311));n.lastRenderedReducer=e;var r=n.dispatch,i=n.pending,a=t.memoizedState;if(i!==null){n.pending=null;var o=i=i.next;do a=e(a,o.action),o=o.next;while(o!==i);ps(a,t.memoizedState)||(i_=!0),t.memoizedState=a,t.baseQueue===null&&(t.baseState=a),n.lastRenderedState=a}return[a,r]}function pm(e,t,n){var r=V,i=im(),a=B;if(a){if(n===void 0)throw Error(s(407));n=n()}else n=t();var o=!ps((H||i).memoizedState,n);if(o&&(i.memoizedState=n,i_=!0),i=i.queue,dh(gm.bind(null,r,i,e),[e]),e=i.getSnapshot!==t||o||pp!==null&&!!(pp.memoizedState.tag&1),oh(e?9:8,{destroy:void 0},hm.bind(null,r,i,n,t),null),e){if(r.flags|=2048,K===null)throw Error(s(349));a||fp&127||mm(r,t,n)}return n}function mm(e,t,n){e.flags|=16384,e={getSnapshot:t,value:n},(t=V.updateQueue)===null?(t=am(),V.updateQueue=t,t.stores=[e]):(n=t.stores)===null?t.stores=[e]:n.push(e)}function hm(e,t,n,r){t.value=n,t.getSnapshot=r,_m(t)&&vm(e)}function gm(e,t,n){return n(function(){_m(t)&&vm(e)})}function _m(e){var t=e.getSnapshot;e=e.value;try{var n=t();return!ps(e,n)}catch{return!0}}function vm(e){var t=Ec(e,2);t!==null&&a4(t,e,2)}function ym(e){var t=rm();if(typeof e==`function`){var n=e;if(e=n(),gp){tn(!0);try{n()}finally{tn(!1)}}}return t.memoizedState=t.baseState=e,t.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:lm,lastRenderedState:e},t}function bm(e,t,n,r){return e.baseState=n,dm(e,H,typeof r==`function`?r:lm)}function xm(e,t,n,r,i){if(lg(e))throw Error(s(485));if((e=t.action)!==null){var a={payload:i,action:e,next:null,isTransition:!0,status:`pending`,value:null,reason:null,listeners:[],then:function(e){a.listeners.push(e)}};j.T===null?a.isTransition=!1:n(!0),r(a),(n=t.pending)===null?(a.next=t.pending=a,Sm(t,a)):(a.next=n.next,t.pending=n.next=a)}}function Sm(e,t){var n=t.action,r=t.payload,i=e.state;if(t.isTransition){var a=j.T,o={};o.types=a===null?null:a.types,j.T=o;try{var s=n(i,r),c=j.S;c!==null&&c(o,s),Cm(e,t,s)}catch(n){Tm(e,t,n)}finally{a!==null&&o.types!==null&&(a.types=o.types),j.T=a}}else try{a=n(i,r),Cm(e,t,a)}catch(n){Tm(e,t,n)}}function Cm(e,t,n){typeof n==`object`&&n&&typeof n.then==`function`?n.then(function(n){wm(e,t,n)},function(n){return Tm(e,t,n)}):wm(e,t,n)}function wm(e,t,n){t.status=`fulfilled`,t.value=n,Em(t),e.state=n,(t=e.pending)!==null&&((n=t.next)===t?e.pending=null:(n=n.next,t.next=n,Sm(e,n)))}function Tm(e,t,n){var r=e.pending;if(e.pending=null,r!==null){r=r.next;do t.status=`rejected`,t.reason=n,Em(t),t=t.next;while(t!==r)}e.action=null}function Em(e){e=e.listeners;for(var t=0;t<e.length;t++)(0,e[t])()}function eh(e,t){return t}function th(e,t){if(B){var n=K.formState;if(n!==null){e:{var r=V;if(B){if(z){t:{for(var i=z,a=iu;i.nodeType!==8;)if(!a||(i=rx(i.nextSibling))===null){i=null;break t}a=i.data,i=a===`F!`||a===`F`?i:null}if(i){z=rx(i.nextSibling),r=i.data===`F!`;break e}}ou(r)}r=!1}r&&(t=n[0])}}return n=rm(),n.memoizedState=n.baseState=t,r={pending:null,lanes:0,dispatch:null,lastRenderedReducer:eh,lastRenderedState:t},n.queue=r,n=og.bind(null,V,r),r.dispatch=n,r=ym(!1),a=cg.bind(null,V,!1,r.queue),r=rm(),i={state:t,dispatch:null,action:e,pending:null},r.queue=i,n=xm.bind(null,V,i,a,n),i.dispatch=n,r.memoizedState=e,[t,n,!1]}function nh(e){return rh(im(),H,e)}function rh(e,t,n){if(t=dm(e,t,eh)[0],e=um(lm)[0],typeof t==`object`&&t&&typeof t.then==`function`)try{var r=om(t)}catch(e){throw e===yd?xd:e}else r=t;t=im();var i=t.queue,a=i.dispatch;return n!==t.memoizedState&&(V.flags|=2048,oh(9,{destroy:void 0},ih.bind(null,i,n),null)),[r,a,e]}function ih(e,t){e.action=t}function ah(e){var t=im(),n=H;if(n!==null)return rh(t,n,e);im(),t=t.memoizedState,n=im();var r=n.queue.dispatch;return n.memoizedState=e,[t,r,!1]}function oh(e,t,n,r){return e={tag:e,create:n,deps:r,inst:t,next:null},(t=V.updateQueue)===null&&(t=am(),V.updateQueue=t),(n=t.lastEffect)===null?t.lastEffect=e.next=e:(r=n.next,n.next=e,e.next=r,t.lastEffect=e),e}function sh(){return im().memoizedState}function ch(e,t,n,r){var i=rm();V.flags|=e,i.memoizedState=oh(1|t,{destroy:void 0},n,r===void 0?null:r)}function lh(e,t,n,r){var i=im();r=r===void 0?null:r;var a=i.memoizedState.inst;H!==null&&r!==null&&Sp(r,H.memoizedState.deps)?i.memoizedState=oh(t,a,n,r):(V.flags|=e,i.memoizedState=oh(1|t,a,n,r))}function uh(e,t){ch(8390656,8,e,t)}function dh(e,t){lh(2048,8,e,t)}function fh(e){V.flags|=4;var t=V.updateQueue;if(t===null)t=am(),V.updateQueue=t,t.events=[e];else{var n=t.events;n===null?t.events=[e]:n.push(e)}}function ph(e){var t=im().memoizedState;return fh({ref:t,nextImpl:e}),function(){if(G&2)throw Error(s(440));return t.impl.apply(void 0,arguments)}}function mh(e,t){return lh(4,2,e,t)}function hh(e,t){return lh(4,4,e,t)}function gh(e,t){if(typeof t==`function`){e=e();var n=t(e);return function(){typeof n==`function`?n():t(null)}}if(t!=null)return e=e(),t.current=e,function(){t.current=null}}function _h(e,t,n){n=n==null?null:n.concat([e]),lh(4,4,gh.bind(null,t,e),n)}function vh(){}function yh(e,t){var n=im();t=t===void 0?null:t;var r=n.memoizedState;return t!==null&&Sp(t,r[1])?r[0]:(n.memoizedState=[e,t],e)}function bh(e,t){var n=im();t=t===void 0?null:t;var r=n.memoizedState;if(t!==null&&Sp(t,r[1]))return r[0];if(r=e(),gp){tn(!0);try{e()}finally{tn(!1)}}return n.memoizedState=[r,t],r}function xh(e,t,n){return n===void 0||fp&0x40000000&&!(J&261930)?e.memoizedState=t:(e.memoizedState=n,e=r4(),V.lanes|=e,i2|=e,n)}function Sh(e,t,n,r){return ps(n,t)?n:Cf.current===null?!(fp&106)||fp&0x40000000&&!(J&261930)?(i_=!0,e.memoizedState=n):(e=r4(),V.lanes|=e,i2|=e,t):(e=xh(e,n,r),ps(e,t)||(i_=!0),e)}function Ch(e,t,n,r,i){var a=M.p;M.p=a!==0&&8>a?a:8;var o=j.T,s={};s.types=o===null?null:o.types,j.T=s,cg(e,!1,t,n);try{var c=i(),l=j.S;l!==null&&l(s,c),typeof c==`object`&&c&&typeof c.then==`function`?sg(e,t,pd(c,r),n4(e)):sg(e,t,r,n4(e))}catch(n){sg(e,t,{then:function(){},status:`rejected`,reason:n},n4())}finally{M.p=a,o!==null&&s.types!==null&&(o.types=s.types),j.T=o}}function wh(){}function Th(e,t,n,r){if(e.tag!==5)throw Error(s(476));Ch(e,Eh(e).queue,t,ye,n===null?wh:function(){return eg(e),n(r)})}function Eh(e){var t=e.memoizedState;if(t!==null)return t;t={memoizedState:ye,baseState:ye,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:lm,lastRenderedState:ye},next:null};var n={};return t.next={memoizedState:n,baseState:n,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:lm,lastRenderedState:n},next:null},e.memoizedState=t,(e=e.alternate)!==null&&(e.memoizedState=t),t}function eg(e){var t=Eh(e);t.next===null&&(t=e.alternate.memoizedState),sg(e,t.next.queue,{},n4())}function tg(){return Cu(v5)}function ng(){return im().memoizedState}function rg(){return im().memoizedState}function ig(e){for(var t=e.return;t!==null;){switch(t.tag){case 24:case 3:var n=n4();e=mf(n);var r=hf(t,e,n);r!==null&&(a4(r,t,n),gf(r,t,n)),t={cache:rd()},e.payload=t;return}t=t.return}}function ag(e,t,n){var r=n4();n={lane:r,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null},lg(e)?ug(t,n):(n=Tc(e,t,n,r))!==null&&(a4(n,e,r),dg(n,t,r))}function og(e,t,n){sg(e,t,n,n4())}function sg(e,t,n,r){var i={lane:r,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null};if(lg(e))ug(t,i);else{var a=e.alternate;if(e.lanes===0&&(a===null||a.lanes===0)&&(a=t.lastRenderedReducer)!==null)try{var o=t.lastRenderedState,s=a(o,n);if(i.hasEagerState=!0,i.eagerState=s,ps(s,o))return wc(e,t,i,0),K===null&&Cc(),!1}catch{}if((n=Tc(e,t,i,r))!==null)return a4(n,e,r),dg(n,t,r),!0}return!1}function cg(e,t,n,r){if(r={lane:2,revertLane:n6(),gesture:null,action:r,hasEagerState:!1,eagerState:null,next:null},lg(e)){if(t)throw Error(s(479))}else(t=Tc(e,n,r,2))!==null&&a4(t,e,2)}function lg(e){var t=e.alternate;return e===V||t!==null&&t===V}function ug(e,t){hp=mp=!0;var n=e.pending;n===null?t.next=t:(t.next=n.next,n.next=t),e.pending=t}function dg(e,t,n){if(n&4194048){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,vn(e,n)}}var fg={readContext:Cu,use:sm,useCallback:xp,useContext:xp,useEffect:xp,useImperativeHandle:xp,useLayoutEffect:xp,useInsertionEffect:xp,useMemo:xp,useReducer:xp,useRef:xp,useState:xp,useDebugValue:xp,useDeferredValue:xp,useTransition:xp,useSyncExternalStore:xp,useId:xp,useHostTransitionStatus:xp,useFormState:xp,useActionState:xp,useOptimistic:xp,useMemoCache:xp,useCacheRefresh:xp,useEffectEvent:xp},pg={readContext:Cu,use:sm,useCallback:function(e,t){return rm().memoizedState=[e,t===void 0?null:t],e},useContext:Cu,useEffect:uh,useImperativeHandle:function(e,t,n){n=n==null?null:n.concat([e]),ch(4194308,4,gh.bind(null,t,e),n)},useLayoutEffect:function(e,t){return ch(4194308,4,e,t)},useInsertionEffect:function(e,t){ch(4,2,e,t)},useMemo:function(e,t){var n=rm();t=t===void 0?null:t;var r=e();if(gp){tn(!0);try{e()}finally{tn(!1)}}return n.memoizedState=[r,t],r},useReducer:function(e,t,n){var r=rm();if(n!==void 0){var i=n(t);if(gp){tn(!0);try{n(t)}finally{tn(!1)}}}else i=t;return r.memoizedState=r.baseState=i,e={pending:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:i},r.queue=e,e=e.dispatch=ag.bind(null,V,e),[r.memoizedState,e]},useRef:function(e){var t=rm();return e={current:e},t.memoizedState=e},useState:function(e){e=ym(e);var t=e.queue,n=og.bind(null,V,t);return t.dispatch=n,[e.memoizedState,n]},useDebugValue:vh,useDeferredValue:function(e,t){return xh(rm(),e,t)},useTransition:function(){var e=ym(!1);return e=Ch.bind(null,V,e.queue,!0,!1),rm().memoizedState=e,[!1,e]},useSyncExternalStore:function(e,t,n){var r=V,i=rm();if(B){if(n===void 0)throw Error(s(407));n=n()}else{if(n=t(),K===null)throw Error(s(349));J&127||mm(r,t,n)}i.memoizedState=n;var a={value:n,getSnapshot:t};return i.queue=a,uh(gm.bind(null,r,a,e),[e]),r.flags|=2048,oh(9,{destroy:void 0},hm.bind(null,r,a,n,t),null),n},useId:function(){var e=rm(),t=K.identifierPrefix;if(B){var n=Cl,r=Sl;n=(r&~(1<<32-nn(r)-1)).toString(32)+n,t=`_`+t+`R_`+n,n=_p++,0<n&&(t+=`H`+n.toString(32)),t+=`_`}else n=bp++,t=`_`+t+`r_`+n.toString(32)+`_`;return e.memoizedState=t},useHostTransitionStatus:tg,useFormState:th,useActionState:th,useOptimistic:function(e){var t=rm();t.memoizedState=t.baseState=e;var n={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return t.queue=n,t=cg.bind(null,V,!0,n),n.dispatch=t,[e,t]},useMemoCache:cm,useCacheRefresh:function(){return rm().memoizedState=ig.bind(null,V)},useEffectEvent:function(e){var t=rm(),n={impl:e};return t.memoizedState=n,function(){if(G&2)throw Error(s(440));return n.impl.apply(void 0,arguments)}}},mg={readContext:Cu,use:sm,useCallback:yh,useContext:Cu,useEffect:dh,useImperativeHandle:_h,useInsertionEffect:mh,useLayoutEffect:hh,useMemo:bh,useReducer:um,useRef:sh,useState:function(){return um(lm)},useDebugValue:vh,useDeferredValue:function(e,t){return Sh(im(),H.memoizedState,e,t)},useTransition:function(){var e=um(lm)[0],t=im().memoizedState;return[typeof e==`boolean`?e:om(e),t]},useSyncExternalStore:pm,useId:ng,useHostTransitionStatus:tg,useFormState:nh,useActionState:nh,useOptimistic:function(e,t){return bm(im(),H,e,t)},useMemoCache:cm,useCacheRefresh:rg,useEffectEvent:ph},hg={readContext:Cu,use:sm,useCallback:yh,useContext:Cu,useEffect:dh,useImperativeHandle:_h,useInsertionEffect:mh,useLayoutEffect:hh,useMemo:bh,useReducer:fm,useRef:sh,useState:function(){return fm(lm)},useDebugValue:vh,useDeferredValue:function(e,t){var n=im();return H===null?xh(n,e,t):Sh(n,H.memoizedState,e,t)},useTransition:function(){var e=fm(lm)[0],t=im().memoizedState;return[typeof e==`boolean`?e:om(e),t]},useSyncExternalStore:pm,useId:ng,useHostTransitionStatus:tg,useFormState:ah,useActionState:ah,useOptimistic:function(e,t){var n=im();return H===null?(n.baseState=e,[e,n.queue.dispatch]):bm(n,H,e,t)},useMemoCache:cm,useCacheRefresh:rg,useEffectEvent:ph};function gg(e,t,n,r){t=e.memoizedState,n=n(r,t),n=n==null?t:E({},t,n),e.memoizedState=n,e.lanes===0&&(e.updateQueue.baseState=n)}var _g={enqueueSetState:function(e,t,n){e=e._reactInternals;var r=n4(),i=mf(r);i.payload=t,n!=null&&(i.callback=n),(t=hf(e,i,r))!==null&&(a4(t,e,r),gf(t,e,r))},enqueueReplaceState:function(e,t,n){e=e._reactInternals;var r=n4(),i=mf(r);i.tag=1,i.payload=t,n!=null&&(i.callback=n),(t=hf(e,i,r))!==null&&(a4(t,e,r),gf(t,e,r))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var n=n4(),r=mf(n);r.tag=2,t!=null&&(r.callback=t),(t=hf(e,r,n))!==null&&(a4(t,e,n),gf(t,e,n))}};function vg(e,t,n,r,i,a,o){return typeof(e=e.stateNode).shouldComponentUpdate==`function`?e.shouldComponentUpdate(r,a,o):t.prototype&&t.prototype.isPureReactComponent?!ms(n,r)||!ms(i,a):!0}function yg(e,t,n,r){e=t.state,typeof t.componentWillReceiveProps==`function`&&t.componentWillReceiveProps(n,r),typeof t.UNSAFE_componentWillReceiveProps==`function`&&t.UNSAFE_componentWillReceiveProps(n,r),t.state!==e&&_g.enqueueReplaceState(t,t.state,null)}function bg(e,t){var n=t;if(`ref`in t)for(var r in n={},t)r!==`ref`&&(n[r]=t[r]);if(e=e.defaultProps)for(var i in n===t&&(n=E({},n)),e)n[i]===void 0&&(n[i]=e[i]);return n}function xg(e){yc(e)}function Sg(e){console.error(e)}function Cg(e){yc(e)}function wg(e,t){try{(0,e.onUncaughtError)(t.value,{componentStack:t.stack})}catch(e){setTimeout(function(){throw e})}}function Tg(e,t,n){try{(0,e.onCaughtError)(n.value,{componentStack:n.stack,errorBoundary:t.tag===1?t.stateNode:null})}catch(e){setTimeout(function(){throw e})}}function Eg(e,t,n){return n=mf(n),n.tag=3,n.payload={element:null},n.callback=function(){wg(e,t)},n}function e_(e){return e=mf(e),e.tag=3,e}function t_(e,t,n,r){var i=n.type.getDerivedStateFromError;if(typeof i==`function`){var a=r.value;e.payload=function(){return i(a)},e.callback=function(){Tg(t,n,r)}}var o=n.stateNode;o!==null&&typeof o.componentDidCatch==`function`&&(e.callback=function(){Tg(t,n,r),typeof i!=`function`&&(g2===null?g2=new Set([this]):g2.add(this));var e=r.stack;this.componentDidCatch(r.value,{componentStack:e===null?``:e})})}function n_(e,t,n,r,i){if(n.flags|=32768,typeof r==`object`&&r&&typeof r.then==`function`){if((t=n.alternate)!==null&&bu(t,n,i,!0),(n=tp.current)!==null){switch(n.tag){case 31:case 13:case 19:return np===null?_4():n.alternate===null&&r2===0&&(r2=3),n.flags&=-257,n.flags|=65536,n.lanes=i,r===Sd?n.flags|=16384:((t=n.updateQueue)===null?n.updateQueue=new Set([r]):t.add(r),d3(e,r,i)),!1;case 22:return n.flags|=65536,r===Sd?n.flags|=16384:((t=n.updateQueue)===null?(t={transitions:null,markerInstances:null,retryQueue:new Set([r])},n.updateQueue=t):(n=t.retryQueue)===null?t.retryQueue=new Set([r]):n.add(r),d3(e,r,i)),!1}throw Error(s(435,n.tag))}return d3(e,r,i),_4(),!1}if(B)return(t=tp.current)===null?(r!==au&&(t=Error(s(423),{cause:r}),fu(ml(t,n))),e=e.current.alternate,e.flags|=65536,i&=-i,e.lanes|=i,r=ml(r,n),i=Eg(e.stateNode,r,i),_f(e,i),r2!==4&&(r2=2)):(!(t.flags&65536)&&(t.flags|=256),t.flags|=65536,t.lanes=i,r!==au&&(e=Error(s(422),{cause:r}),fu(ml(e,n)))),!1;var a=Error(s(520),{cause:r});if(a=ml(a,n),l2===null?l2=[a]:l2.push(a),r2!==4&&(r2=2),t===null)return!0;r=ml(r,n),n=t;do{switch(n.tag){case 3:return n.flags|=65536,e=i&-i,n.lanes|=e,e=Eg(n.stateNode,r,e),_f(n,e),!1;case 1:if(t=n.type,a=n.stateNode,!(n.flags&128)&&(typeof t.getDerivedStateFromError==`function`||a!==null&&typeof a.componentDidCatch==`function`&&(g2===null||!g2.has(a))))return n.flags|=65536,i&=-i,n.lanes|=i,i=e_(i),t_(i,e,n,r),_f(n,i),!1;break;case 22:if(n.memoizedState!==null)return n.flags|=65536,!1}n=n.return}while(n!==null);return!1}var r_=Error(s(461)),i_=!1;function a_(e,t,n,r){t.child=e===null?uf(t,null,n,r):lf(t,e.child,n,r)}function o_(e,t,n,r,i){n=n.render;var a=t.ref;if(`ref`in r){var o={};for(var s in r)s!==`ref`&&(o[s]=r[s])}else o=r;return Su(t),r=Cp(e,t,n,o,a,i),s=em(),e!==null&&!i_?(tm(e,t,i),s1(e,t,i)):(B&&s&&El(t),t.flags|=1,a_(e,t,r,i),t.child)}function s_(e,t,n,r,i){if(e===null){var a=n.type;return typeof a==`function`&&!al(a)&&a.defaultProps===void 0&&n.compare===null?(t.tag=15,t.type=a,c_(e,t,a,r,i)):(e=cl(n.type,null,r,t,t.mode,i),e.ref=t.ref,e.return=t,t.child=e)}if(a=e.child,!c1(e,i)){var o=a.memoizedProps;if(n=n.compare,n=n===null?ms:n,n(o,r)&&e.ref===t.ref)return s1(e,t,i)}return t.flags|=1,e=ol(a,r),e.ref=t.ref,e.return=t,t.child=e}function c_(e,t,n,r,i){if(e!==null){var a=e.memoizedProps;if(ms(a,r)&&e.ref===t.ref){if(i_=!1,t.pendingProps=r=a,c1(e,i))e.flags&131072&&(i_=!0);else return t.lanes=e.lanes,s1(e,t,i)}}return g_(e,t,n,r,i)}function l_(e,t,n,r){var i=r.children,a=e===null?null:e.memoizedState;if(e===null&&t.stateNode===null&&(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),r.mode===`hidden`){if(t.flags&128){if(a=a===null?n:a.baseLanes|n,e!==null){for(r=t.child=e.child,i=0;r!==null;)i=i|r.lanes|r.childLanes,r=r.sibling;r=i&~a}else r=0,t.child=null;return d_(e,t,a,n,r)}if(n&536870912)t.memoizedState={baseLanes:0,cachePool:null},e!==null&&_d(t,a===null?null:a.cachePool),a===null?Ef():Tf(t,a),ap(t);else return r=t.lanes=536870912,d_(e,t,a===null?n:a.baseLanes|n,n,r)}else a===null?(e!==null&&_d(t,null),Ef(),op()):(_d(t,a.cachePool),Tf(t,a),op(),t.memoizedState=null);return a_(e,t,i,n),t.child}function u_(e,t){return e!==null&&e.tag===22||t.stateNode!==null||(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),t.sibling}function d_(e,t,n,r,i){var a=gd();return a=a===null?null:{parent:nd._currentValue,pool:a},t.memoizedState={baseLanes:n,cachePool:a},e!==null&&_d(t,null),Ef(),ap(t),e!==null&&bu(e,t,r,!0),t.childLanes=i,null}function f_(e,t){return t=T_({mode:t.mode,children:t.children},e.mode),t.ref=e.ref,e.child=t,t.return=e,t}function p_(e,t,n){return lf(t,e.child,null,n),e=f_(t,t.pendingProps),e.flags|=2,sp(t),t.memoizedState=null,e}function m_(e,t,n){var r=t.pendingProps,i=!!(t.flags&128);if(t.flags&=-129,e===null){if(B){if(r.mode===`hidden`)return e=f_(t,r),t.lanes=536870912,e.memoizedState={baseLanes:0,cachePool:null},u_(null,e);if(ip(t),(e=z)?(e=E8(e,iu),(e=e!==null&&e.data===`&`?e:null)!==null&&(t.memoizedState={dehydrated:e,treeContext:xl===null?null:{id:Sl,overflow:Cl},retryLane:536870912,hydrationErrors:null},n=dl(e),n.return=t,t.child=n,nu=t,z=null)):e=null,e===null)throw ou(t);return t.lanes=536870912,null}return f_(t,r)}var a=e.memoizedState;if(a!==null){var o=a.dehydrated;if(ip(t),i){if(t.flags&256)t.flags&=-257,t=p_(e,t,n);else if(t.memoizedState!==null)t.child=e.child,t.flags|=128,t=null;else throw Error(s(558))}else if(i_||bu(e,t,n,!1),i=(n&e.childLanes)!==0,i_||i){if(Cf.current===null){if((r=K)!==null&&(o=yn(r,n))!==0&&o!==a.retryLane)throw a.retryLane=o,Ec(e,o),a4(r,e,o),r_;_4()}t=p_(e,t,n)}else e=a.treeContext,z=rx(o.nextSibling),nu=t,B=!0,ru=null,iu=!1,e!==null&&tu(t,e),t=f_(t,r),t.flags|=0x8001000;return t}return e=ol(e.child,{mode:r.mode,children:r.children}),e.ref=t.ref,t.child=e,e.return=t,e}function h_(e,t){var n=t.ref;if(n===null)e!==null&&e.ref!==null&&(t.flags|=4194816);else{if(typeof n!=`function`&&typeof n!=`object`)throw Error(s(284));(e===null||e.ref!==n)&&(t.flags|=4194816)}}function g_(e,t,n,r,i){return Su(t),n=Cp(e,t,n,r,void 0,i),r=em(),e!==null&&!i_?(tm(e,t,i),s1(e,t,i)):(B&&r&&El(t),t.flags|=1,a_(e,t,n,i),t.child)}function __(e,t,n,r,i,a){return Su(t),t.updateQueue=null,n=Tp(t,r,n,i),wp(e),r=em(),e!==null&&!i_?(tm(e,t,a),s1(e,t,a)):(B&&r&&El(t),t.flags|=1,a_(e,t,n,a),t.child)}function v_(e,t,n,r,i){if(Su(t),t.stateNode===null){var a=nl,o=n.contextType;typeof o==`object`&&o&&(a=Cu(o)),a=new n(r,a),t.memoizedState=a.state!==null&&a.state!==void 0?a.state:null,a.updater=_g,t.stateNode=a,a._reactInternals=t,a=t.stateNode,a.props=r,a.state=t.memoizedState,a.refs={},ff(t),o=n.contextType,a.context=typeof o==`object`&&o?Cu(o):nl,a.state=t.memoizedState,typeof(o=n.getDerivedStateFromProps)==`function`&&(gg(t,n,o,r),a.state=t.memoizedState),typeof n.getDerivedStateFromProps==`function`||typeof a.getSnapshotBeforeUpdate==`function`||typeof a.UNSAFE_componentWillMount!=`function`&&typeof a.componentWillMount!=`function`||(o=a.state,typeof a.componentWillMount==`function`&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount==`function`&&a.UNSAFE_componentWillMount(),o!==a.state&&_g.enqueueReplaceState(a,a.state,null),bf(t,r,a,i),yf(),a.state=t.memoizedState),typeof a.componentDidMount==`function`&&(t.flags|=4194308),r=!0}else if(e===null){a=t.stateNode;var s=t.memoizedProps,c=bg(n,s);a.props=c;var l=a.context,u=n.contextType;o=nl,typeof u==`object`&&u&&(o=Cu(u));var d=n.getDerivedStateFromProps;u=typeof d==`function`||typeof a.getSnapshotBeforeUpdate==`function`,s=t.pendingProps!==s,u||typeof a.UNSAFE_componentWillReceiveProps!=`function`&&typeof a.componentWillReceiveProps!=`function`||(s||l!==o)&&yg(t,a,r,o),df=!1;var f=t.memoizedState;a.state=f,bf(t,r,a,i),yf(),l=t.memoizedState,s||f!==l||df?(typeof d==`function`&&(gg(t,n,d,r),l=t.memoizedState),(c=df||vg(t,n,c,r,f,l,o))?(u||typeof a.UNSAFE_componentWillMount!=`function`&&typeof a.componentWillMount!=`function`||(typeof a.componentWillMount==`function`&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount==`function`&&a.UNSAFE_componentWillMount()),typeof a.componentDidMount==`function`&&(t.flags|=4194308)):(typeof a.componentDidMount==`function`&&(t.flags|=4194308),t.memoizedProps=r,t.memoizedState=l),a.props=r,a.state=l,a.context=o,r=c):(typeof a.componentDidMount==`function`&&(t.flags|=4194308),r=!1)}else{a=t.stateNode,pf(e,t),o=t.memoizedProps,u=bg(n,o),a.props=u,d=t.pendingProps,f=a.context,l=n.contextType,c=nl,typeof l==`object`&&l&&(c=Cu(l)),s=n.getDerivedStateFromProps,(l=typeof s==`function`||typeof a.getSnapshotBeforeUpdate==`function`)||typeof a.UNSAFE_componentWillReceiveProps!=`function`&&typeof a.componentWillReceiveProps!=`function`||(o!==d||f!==c)&&yg(t,a,r,c),df=!1,f=t.memoizedState,a.state=f,bf(t,r,a,i),yf();var p=t.memoizedState;o!==d||f!==p||df||e!==null&&e.dependencies!==null&&xu(e.dependencies)?(typeof s==`function`&&(gg(t,n,s,r),p=t.memoizedState),(u=df||vg(t,n,u,r,f,p,c)||e!==null&&e.dependencies!==null&&xu(e.dependencies))?(l||typeof a.UNSAFE_componentWillUpdate!=`function`&&typeof a.componentWillUpdate!=`function`||(typeof a.componentWillUpdate==`function`&&a.componentWillUpdate(r,p,c),typeof a.UNSAFE_componentWillUpdate==`function`&&a.UNSAFE_componentWillUpdate(r,p,c)),typeof a.componentDidUpdate==`function`&&(t.flags|=4),typeof a.getSnapshotBeforeUpdate==`function`&&(t.flags|=1024)):(typeof a.componentDidUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof a.getSnapshotBeforeUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),t.memoizedProps=r,t.memoizedState=p),a.props=r,a.state=p,a.context=c,r=u):(typeof a.componentDidUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof a.getSnapshotBeforeUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),r=!1)}return a=r,h_(e,t),r=!!(t.flags&128),a||r?(a=t.stateNode,n=r&&typeof n.getDerivedStateFromError!=`function`?null:a.render(),t.flags|=1,e!==null&&r?(t.child=lf(t,e.child,null,i),t.child=lf(t,null,n,i)):a_(e,t,n,i),t.memoizedState=a.state,e=t.child):e=s1(e,t,i),e}function y_(e,t,n,r){return uu(),t.flags|=256,a_(e,t,n,r),t.child}var b_={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function x_(e){return{baseLanes:e,cachePool:vd()}}function S_(e,t,n){return e=e===null?0:e.childLanes&~n,t&&(e|=s2),e}function C_(e,t,n){var r=t.pendingProps,i=!1,a=!!(t.flags&128),o;if((o=a)||(o=e!==null&&e.memoizedState===null?!1:!!(cp.current&2)),o&&(i=!0,t.flags&=-129),o=!!(t.flags&32),t.flags&=-33,e===null){if(B){if(i?rp(t):op(),(e=z)?(e=E8(e,iu),(e=e!==null&&e.data!==`&`?e:null)!==null&&(t.memoizedState={dehydrated:e,treeContext:xl===null?null:{id:Sl,overflow:Cl},retryLane:536870912,hydrationErrors:null},n=dl(e),n.return=t,t.child=n,nu=t,z=null)):e=null,e===null)throw ou(t);return t.lanes=tx(e)?32:536870912,null}return a=r.children,r=r.fallback,i?(op(),i=t.mode,a=T_({mode:`hidden`,children:a},i),r=ll(r,i,n,null),a.return=t,r.return=t,a.sibling=r,t.child=a,r=t.child,r.memoizedState=x_(n),r.childLanes=S_(e,o,n),t.memoizedState=b_,u_(null,r)):(rp(t),w_(t,a))}var s=e.memoizedState;if(s!==null){var c=s.dehydrated;if(c!==null)return e1(e,t,a,o,r,c,s,n)}return i?(op(),i=r.fallback,a=t.mode,s=e.child,c=s.sibling,r=ol(s,{mode:`hidden`,children:r.children}),r.subtreeFlags=s.subtreeFlags&0x47f00000,c===null?(i=ll(i,a,n,null),i.flags|=2):i=ol(c,i),i.return=t,r.return=t,r.sibling=i,t.child=r,u_(null,r),r=t.child,(i=e.child.memoizedState)===null?i=x_(n):((a=i.cachePool)===null?a=vd():(s=nd._currentValue,a=a.parent===s?a:{parent:s,pool:s}),i={baseLanes:i.baseLanes|n,cachePool:a}),r.memoizedState=i,r.childLanes=S_(e,o,n),t.memoizedState=b_,u_(e.child,r)):(rp(t),n=e.child,e=n.sibling,n=ol(n,{mode:`visible`,children:r.children}),n.return=t,n.sibling=null,e!==null&&((o=t.deletions)===null?(t.deletions=[e],t.flags|=16):o.push(e)),t.child=n,t.memoizedState=null,n)}function w_(e,t){return t=T_({mode:`visible`,children:t},e.mode),t.return=e,e.child=t}function T_(e,t){return e=il(22,e,null,t),e.lanes=0,e}function E_(e,t,n){return lf(t,e.child,null,n),e=w_(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function e1(e,t,n,r,i,a,o,c){if(n)return t.flags&256?(rp(t),t.flags&=-257,E_(e,t,c)):t.memoizedState===null?(op(),a=i.fallback,o=t.mode,i=T_({mode:`visible`,children:i.children},o),a=ll(a,o,c,null),a.flags|=2,i.return=t,a.return=t,i.sibling=a,t.child=i,lf(t,e.child,null,c),i=t.child,i.memoizedState=x_(c),i.childLanes=S_(e,r,c),t.memoizedState=b_,u_(null,i)):(op(),t.child=e.child,t.flags|=128,null);if(rp(t),tx(a)){if(r=a.nextSibling&&a.nextSibling.dataset)var l=r.dgst;return(r=l)!==``&&(i=Error(s(419)),i.stack=``,i.digest=r,fu({value:i,source:null,stack:null})),E_(e,t,c)}if(i_||bu(e,t,c,!1),r=(c&e.childLanes)!==0,i_||r){if(Cf.current!==null)return E_(e,t,c);if((r=K)!==null&&(i=yn(r,c))!==0&&i!==o.retryLane)throw o.retryLane=i,Ec(e,i),a4(r,e,i),r_;return ex(a)||_4(),E_(e,t,c)}return ex(a)?(t.flags|=192,t.child=e.child,null):(e=o.treeContext,z=rx(a.nextSibling),nu=t,B=!0,ru=null,iu=!1,e!==null&&tu(t,e),t=w_(t,i.children),t.flags|=0x8001000,t)}function t1(e,t,n){e.lanes|=t;var r=e.alternate;r!==null&&(r.lanes|=t),vu(e.return,t,n)}function n1(e){for(var t=null;e!==null;){var n=e.alternate;n!==null&&dp(n)===null&&(t=e),e=e.sibling}return t}function r1(e,t,n,r,i,a){var o=e.memoizedState;o===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:r,tail:n,tailMode:i,treeForkCount:a}:(o.isBackwards=t,o.rendering=null,o.renderingStartTime=0,o.last=r,o.tail=n,o.tailMode=i,o.treeForkCount=a)}function i1(e){var t=e.child;for(e.child=null;t!==null;){var n=t.sibling;t.sibling=e.child,e.child=t,t=n}}function a1(e,t,n){var r=t.pendingProps,i=r.revealOrder,a=r.tail;r=r.children;var o=cp.current;if(t.flags&128)return lp(t,o),null;var s=!!(o&2);if(s?(o=o&1|2,t.flags|=128):o&=1,lp(t,o),i===`backwards`&&e!==null?(i1(e),a_(e,t,r,n),i1(e)):a_(e,t,r,n),r=B?vl:0,!s&&e!==null&&e.flags&128)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&t1(e,n,t);else if(e.tag===19)t1(e,n,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}switch(i){case`backwards`:(n=n1(t.child))===null?(i=t.child,t.child=null):(i=n.sibling,n.sibling=null,i1(t)),r1(t,!0,i,null,a,r);break;case`unstable_legacy-backwards`:for(n=null,i=t.child,t.child=null;i!==null;){if((e=i.alternate)!==null&&dp(e)===null){t.child=i;break}e=i.sibling,i.sibling=n,n=i,i=e}r1(t,!0,n,null,a,r);break;case`together`:r1(t,!1,null,null,void 0,r);break;case`independent`:t.memoizedState=null;break;default:(n=n1(t.child))===null?(i=t.child,t.child=null):(i=n.sibling,n.sibling=null),r1(t,!1,i,n,a,r)}return t.child}function o1(e,t,n){var r=t.pendingProps;return gu(t,t.type,r.value),a_(e,t,r.children,n),t.child}function s1(e,t,n){if(e!==null&&(t.dependencies=e.dependencies),i2|=t.lanes,(n&t.childLanes)===0){if(e!==null){if(bu(e,t,n,!1),(n&t.childLanes)===0)return null}else return null}if(e!==null&&t.child!==e.child)throw Error(s(153));if(t.child!==null){for(e=t.child,n=ol(e,e.pendingProps),t.child=n,n.return=t;e.sibling!==null;)e=e.sibling,n=n.sibling=ol(e,e.pendingProps),n.return=t;n.sibling=null}return t.child}function c1(e,t){return(e.lanes&t)!==0||!!((e=e.dependencies)!==null&&xu(e))}function l1(e,t,n){switch(t.tag){case 3:tt(t,t.stateNode.containerInfo),gu(t,nd,e.memoizedState.cache),uu();break;case 27:case 5:rt(t);break;case 4:tt(t,t.stateNode.containerInfo);break;case 10:gu(t,t.type,t.memoizedProps.value);break;case 31:if(t.memoizedState!==null)return t.flags|=128,ip(t),null;break;case 13:var r=t.memoizedState;if(r!==null){if(r.dehydrated!==null)return rp(t),t.flags|=128,null;r=bu(e,t,n,!1);var i=t.child.childLanes;return r||(n&i)!==0?C_(e,t,n):(rp(t),(e=s1(e,t,n))===null?null:e.sibling)}rp(t);break;case 19:if(t.flags&128)return a1(e,t,n);if(i=!!(e.flags&128),r=(n&t.childLanes)!==0,r||=(bu(e,t,n,!1),(n&t.childLanes)!==0),i){if(r)return a1(e,t,n);t.flags|=128}if((i=t.memoizedState)!==null&&(i.rendering=null,i.tail=null,i.lastEffect=null),lp(t,cp.current),r)break;return null;case 22:return t.lanes=0,l_(e,t,n,t.pendingProps);case 24:gu(t,nd,e.memoizedState.cache)}return s1(e,t,n)}function u1(e,t,n){if(e!==null){if(e.memoizedProps!==t.pendingProps)i_=!0;else{if(!c1(e,n)&&!(t.flags&128))return i_=!1,l1(e,t,n);i_=!!(e.flags&131072)}}else i_=!1,B&&t.flags&1048576&&Tl(t,vl,t.index);switch(t.lanes=0,t.tag){case 16:e:{var r=t.pendingProps;if(e=Td(t.elementType),t.type=e,typeof e==`function`)al(e)?(r=bg(e,r),t.tag=1,t=v_(null,t,e,r,n)):(t.tag=0,t=g_(null,t,e,r,n));else{if(e!=null){var i=e.$$typeof;if(i===ae){t.tag=11,t=o_(null,t,e,r,n);break e}if(i===ce){t.tag=14,t=s_(null,t,e,r,n);break e}if(i===ie){t.tag=10,t.type=e,t=o1(null,t,n);break e}}throw t=_e(e)||e,Error(s(306,t,``))}}return t;case 0:return g_(e,t,t.type,t.pendingProps,n);case 1:return r=t.type,i=bg(r,t.pendingProps),v_(e,t,r,i,n);case 3:e:{if(tt(t,t.stateNode.containerInfo),e===null)throw Error(s(387));r=t.pendingProps;var a=t.memoizedState;i=a.element,pf(e,t),bf(t,r,null,n);var o=t.memoizedState;if(r=o.cache,gu(t,nd,r),r!==a.cache&&yu(t,[nd],n,!0),yf(),r=o.element,a.isDehydrated){if(a={element:r,isDehydrated:!1,cache:o.cache},t.updateQueue.baseState=a,t.memoizedState=a,t.flags&256){t=y_(e,t,r,n);break e}if(r!==i){i=ml(Error(s(424)),t),fu(i),t=y_(e,t,r,n);break e}for(e=(e=t.stateNode.containerInfo).nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e,z=rx(e.firstChild),nu=t,B=!0,ru=null,iu=!0,n=uf(t,null,r,n),t.child=n;n;)n.flags=n.flags&-3|0x8001000,n=n.sibling}else{if(uu(),r===i){t=s1(e,t,n);break e}a_(e,t,r,n)}t=t.child}return t;case 26:return h_(e,t),e===null?(n=_x(t.type,null,t.pendingProps,null))?t.memoizedState=n:B||(t.stateNode=sb(t.type,t.pendingProps,Ee.current,t)):t.memoizedState=_x(t.type,e.memoizedProps,t.pendingProps,e.memoizedState),null;case 27:return rt(t),e===null&&B&&(r=t.stateNode=cx(t.type,t.pendingProps,Ee.current),nu=t,iu=!0,i=z,gb(t.type)?(ix=i,z=rx(r.firstChild)):z=i),a_(e,t,t.pendingProps.children,n),h_(e,t),e===null&&(t.flags|=4194304),t.child;case 5:return e===null&&B&&((i=r=z)&&((r=w8(r,t.type,t.pendingProps,iu))===null?i=!1:(t.stateNode=r,nu=t,z=rx(r.firstChild),iu=!1,i=!0)),i||ou(t)),rt(t),i=t.type,a=t.pendingProps,o=e===null?null:e.memoizedProps,r=a.children,cb(i,a)?r=null:o!==null&&cb(i,o)&&(t.flags|=32),t.memoizedState!==null&&(i=Cp(e,t,Ep,null,null,n),v5._currentValue=i),h_(e,t),a_(e,t,r,n),t.child;case 6:return e===null&&B&&((e=n=z)&&((n=T8(n,t.pendingProps,iu))===null?e=!1:(t.stateNode=n,nu=t,z=null,e=!0)),e||ou(t)),null;case 13:return C_(e,t,n);case 4:return tt(t,t.stateNode.containerInfo),r=t.pendingProps,e===null?t.child=lf(t,null,r,n):a_(e,t,r,n),t.child;case 11:return o_(e,t,t.type,t.pendingProps,n);case 7:return r=t.pendingProps,h_(e,t),a_(e,t,r,n),t.child;case 8:case 12:return a_(e,t,t.pendingProps.children,n),t.child;case 10:return o1(e,t,n);case 9:return i=t.type._context,r=t.pendingProps.children,Su(t),i=Cu(i),r=r(i),t.flags|=1,a_(e,t,r,n),t.child;case 14:return s_(e,t,t.type,t.pendingProps,n);case 15:return c_(e,t,t.type,t.pendingProps,n);case 19:return a1(e,t,n);case 31:return m_(e,t,n);case 22:return l_(e,t,n,t.pendingProps);case 24:return Su(t),r=Cu(nd),e===null?((i=gd())===null&&(i=K,a=rd(),i.pooledCache=a,a.refCount++,a!==null&&(i.pooledCacheLanes|=n),i=a),t.memoizedState={parent:r,cache:i},ff(t),gu(t,nd,i)):((e.lanes&n)!==0&&(pf(e,t),bf(t,null,null,n),yf()),i=e.memoizedState,a=t.memoizedState,i.parent===r?(r=a.cache,gu(t,nd,r),r!==i.cache&&yu(t,[nd],n,!0)):(i={parent:r,cache:r},t.memoizedState=i,t.lanes===0&&(t.memoizedState=t.updateQueue.baseState=i),gu(t,nd,r))),a_(e,t,t.pendingProps.children,n),t.child;case 30:return t.stateNode===null&&(t.stateNode={autoName:null,paired:null,clones:null,ref:null}),(r=t.pendingProps).name!=null&&r.name!==`auto`?t.flags|=e===null?18882560:18874368:B&&El(t),e!==null&&e.memoizedProps.name!==r.name?t.flags|=4194816:h_(e,t),a_(e,t,r.children,n),t.child;case 29:throw t.pendingProps}throw Error(s(156,t.tag))}function d1(e){e.flags|=4}function f1(e,t,n,r,i){var a;if((a=!!(e.mode&32))&&(a=n===null?a5(t,r):a5(t,r)&&(r.src!==n.src||r.srcSet!==n.srcSet)),a){if(e.flags|=16777216,(i&335544128)===i){if(e.stateNode.complete)e.flags|=8192;else if(m4())e.flags|=8192;else throw Ed=Sd,bd}}else e.flags&=-16777217}function p1(e,t){if(t.type!==`stylesheet`||t.state.loading&4)e.flags&=-16777217;else if(e.flags|=16777216,!o5(t)){if(m4())e.flags|=8192;else throw Ed=Sd,bd}}function m1(e,t){t!==null&&(e.flags|=4),e.flags&16384&&(t=e.tag===22?536870912:pn(),e.lanes|=t,c2|=t)}function h1(e,t){if(!B)switch(e.tailMode){case`visible`:break;case`collapsed`:for(var n=e.tail,r=null;n!==null;)n.alternate!==null&&(r=n),n=n.sibling;r===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null;break;default:for(t=e.tail,n=null;t!==null;)t.alternate!==null&&(n=t),t=t.sibling;n===null?e.tail=null:n.sibling=null}}function U(e){var t=e.alternate!==null&&e.alternate.child===e.child,n=0,r=0;if(t)for(var i=e.child;i!==null;)n|=i.lanes|i.childLanes,r|=i.subtreeFlags&0x47f00000,r|=i.flags&0x47f00000,i.return=e,i=i.sibling;else for(i=e.child;i!==null;)n|=i.lanes|i.childLanes,r|=i.subtreeFlags,r|=i.flags,i.return=e,i=i.sibling;return e.subtreeFlags|=r,e.childLanes=n,t}function g1(e,t,n){var r=t.pendingProps;switch(eu(t),t.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:case 1:return U(t),null;case 3:return n=t.stateNode,r=null,e!==null&&(r=e.memoizedState.cache),t.memoizedState.cache!==r&&(t.flags|=2048),_u(nd),nt(),n.pendingContext&&(n.context=n.pendingContext,n.pendingContext=null),(e===null||e.child===null)&&(lu(t)?d1(t):e===null||e.memoizedState.isDehydrated&&!(t.flags&256)||(t.flags|=1024,du())),U(t),null;case 26:var i=t.type,a=t.memoizedState;return e===null?(d1(t),a===null?(U(t),f1(t,i,null,r,n)):(U(t),p1(t,a))):a?a===e.memoizedState?(U(t),t.flags&=-16777217):(d1(t),U(t),p1(t,a)):((e=e.memoizedProps)!==r&&d1(t),U(t),f1(t,i,e,r,n)),null;case 27:if(it(t),n=Ee.current,i=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==r&&d1(t);else{if(!r){if(t.stateNode===null)throw Error(s(166));return U(t),t.subtreeFlags&=-33554433,null}e=we.current,lu(t)?su(t,e):(e=cx(i,r,n),t.stateNode=e,d1(t))}return U(t),t.subtreeFlags&=-33554433,null;case 5:if(it(t),i=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==r&&d1(t);else{if(!r){if(t.stateNode===null)throw Error(s(166));return U(t),t.subtreeFlags&=-33554433,null}if(a=we.current,lu(t))su(t,a);else{var o=ib(Ee.current);switch(a){case 1:a=o.createElementNS(`http://www.w3.org/2000/svg`,i);break;case 2:a=o.createElementNS(`http://www.w3.org/1998/Math/MathML`,i);break;default:switch(i){case`svg`:a=o.createElementNS(`http://www.w3.org/2000/svg`,i);break;case`math`:a=o.createElementNS(`http://www.w3.org/1998/Math/MathML`,i);break;case`script`:a=o.createElement(`div`),a.innerHTML=`<script><\/script>`,a=a.removeChild(a.firstChild);break;case`select`:a=typeof r.is==`string`?o.createElement(`select`,{is:r.is}):o.createElement(`select`),r.multiple?a.multiple=!0:r.size&&(a.size=r.size);break;default:a=typeof r.is==`string`?o.createElement(i,{is:r.is}):o.createElement(i)}}a[Tn]=t,a[En]=r;e:for(o=t.child;o!==null;){if(o.tag===5||o.tag===6)a.appendChild(o.stateNode);else if(o.tag!==4&&o.tag!==27&&o.child!==null){o.child.return=o,o=o.child;continue}if(o===t)break;for(;o.sibling===null;){if(o.return===null||o.return===t)break e;o=o.return}o.sibling.return=o.return,o=o.sibling}switch(t.stateNode=a,w6(a,i,r),i){case`button`:case`input`:case`select`:case`textarea`:r=!!r.autoFocus;break;case`img`:r=!0;break;default:r=!1}r&&d1(t)}}return U(t),t.subtreeFlags&=-33554433,f1(t,t.type,e===null?null:e.memoizedProps,t.pendingProps,n),null;case 6:if(e&&t.stateNode!=null)e.memoizedProps!==r&&d1(t);else{if(typeof r!=`string`&&t.stateNode===null)throw Error(s(166));if(e=Ee.current,lu(t)){if(e=t.stateNode,n=t.memoizedProps,r=null,(i=nu)!==null)switch(i.tag){case 27:case 5:r=i.memoizedProps}e[Tn]=t,(e=!!(e.nodeValue===n||r!==null&&!0===r.suppressHydrationWarning||S6(e.nodeValue,n)))||ou(t,!0)}else e=ib(e).createTextNode(r),e[Tn]=t,t.stateNode=e}return U(t),null;case 31:if(n=t.memoizedState,e===null||e.memoizedState!==null){if(r=lu(t),n!==null){if(e===null){if(!r)throw Error(s(318));if(e=t.memoizedState,!(e=e===null?null:e.dehydrated))throw Error(s(557));e[Tn]=t}else uu(),!(t.flags&128)&&(t.memoizedState=null),t.flags|=4;U(t),e=!1}else n=du(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=n),e=!0;if(!e)return t.flags&256?(sp(t),t):(sp(t),null);if(t.flags&128)throw Error(s(558))}return U(t),null;case 13:if(r=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(i=lu(t),r!==null&&r.dehydrated!==null){if(e===null){if(!i)throw Error(s(318));if(i=t.memoizedState,!(i=i===null?null:i.dehydrated))throw Error(s(317));i[Tn]=t}else uu(),!(t.flags&128)&&(t.memoizedState=null),t.flags|=4;U(t),i=!1}else i=du(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=i),i=!0;if(!i)return t.flags&256?(sp(t),t):(sp(t),null)}return sp(t),t.flags&128?(t.lanes=n,t):(n=r!==null,e=e!==null&&e.memoizedState!==null,n&&(r=t.child,i=null,r.alternate!==null&&r.alternate.memoizedState!==null&&r.alternate.memoizedState.cachePool!==null&&(i=r.alternate.memoizedState.cachePool.pool),a=null,r.memoizedState!==null&&r.memoizedState.cachePool!==null&&(a=r.memoizedState.cachePool.pool),a!==i&&(r.flags|=2048)),n!==e&&n&&(t.child.flags|=8192),m1(t,t.updateQueue),U(t),null);case 4:return nt(),e===null&&f6(t.stateNode.containerInfo),t.flags|=67108864,U(t),null;case 10:return _u(t.type),U(t),null;case 19:if(up(t),(r=t.memoizedState)===null)return U(t),null;if(i=!!(t.flags&128),(a=r.rendering)===null){if(i)h1(r,!1);else{if(r2!==0||e!==null&&e.flags&128)for(e=t.child;e!==null;){if((a=dp(e))!==null){for(t.flags|=128,h1(r,!1),e=a.updateQueue,t.updateQueue=e,m1(t,e),t.subtreeFlags=0,e=n,n=t.child;n!==null;)sl(n,e),n=n.sibling;return lp(t,cp.current&1|2),B&&wl(t,r.treeForkCount),t.child}e=e.sibling}r.tail!==null&&_t()>m2&&(t.flags|=128,i=!0,h1(r,!1),t.lanes=4194304)}}else{if(!i){if((e=dp(a))!==null){if(t.flags|=128,i=!0,e=e.updateQueue,t.updateQueue=e,m1(t,e),h1(r,!0),r.tail===null&&r.tailMode!==`collapsed`&&r.tailMode!==`visible`&&!a.alternate&&!B)return U(t),null}else 2*_t()-r.renderingStartTime>m2&&n!==536870912&&(t.flags|=128,i=!0,h1(r,!1),t.lanes=4194304)}r.isBackwards?(a.sibling=t.child,t.child=a):((e=r.last)===null?t.child=a:e.sibling=a,r.last=a)}if(r.tail!==null){e=r.tail;e:{for(n=e;n!==null;){if(n.alternate!==null){n=!1;break e}n=n.sibling}n=!0}return r.rendering=e,r.tail=e.sibling,r.renderingStartTime=_t(),e.sibling=null,a=cp.current,a=i?a&1|2:a&1,r.tailMode===`visible`||r.tailMode===`collapsed`||!n||B?lp(t,a):(n=a,N(tp,t),N(cp,n),np===null&&(np=t)),B&&wl(t,r.treeForkCount),e}return U(t),null;case 22:case 23:return sp(t),ep(),r=t.memoizedState!==null,e===null?r&&(t.flags|=8192):e.memoizedState!==null!==r&&(t.flags|=8192),r?n&536870912&&!(t.flags&128)&&(U(t),t.subtreeFlags&6&&(t.flags|=8192)):U(t),(n=t.updateQueue)!==null&&m1(t,n.retryQueue),n=null,e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),r=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(r=t.memoizedState.cachePool.pool),r!==n&&(t.flags|=2048),e!==null&&Ce(hd),null;case 24:return n=null,e!==null&&(n=e.memoizedState.cache),t.memoizedState.cache!==n&&(t.flags|=2048),_u(nd),U(t),null;case 25:return null;case 30:return t.flags|=33554432,U(t),null}throw Error(s(156,t.tag))}function _1(e,t){switch(eu(t),t.tag){case 1:return(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 3:return _u(nd),nt(),(e=t.flags)&65536&&!(e&128)?(t.flags=e&-65537|128,t):null;case 26:case 27:case 5:return it(t),null;case 31:if(t.memoizedState!==null){if(sp(t),t.alternate===null)throw Error(s(340));uu()}return(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 13:if(sp(t),(e=t.memoizedState)!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(s(340));uu()}return(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 19:return up(t),(e=t.flags)&65536?(t.flags=e&-65537|128,(e=t.memoizedState)!==null&&(e.rendering=null,e.tail=null),t.flags|=4,t):null;case 4:return nt(),null;case 10:return _u(t.type),null;case 22:case 23:return sp(t),ep(),e!==null&&Ce(hd),(e=t.flags)&65536?(t.flags=e&-65537|128,t):null;case 24:return _u(nd),null;default:return null}}function v1(e,t){switch(eu(t),t.tag){case 3:_u(nd),nt();break;case 26:case 27:case 5:it(t);break;case 4:nt();break;case 31:t.memoizedState!==null&&sp(t);break;case 13:sp(t);break;case 19:up(t);break;case 10:_u(t.type);break;case 22:case 23:sp(t),ep(),e!==null&&Ce(hd);break;case 24:_u(nd)}}function y1(e,t){try{var n=t.updateQueue,r=n===null?null:n.lastEffect;if(r!==null){var i=r.next;n=i;do{if((n.tag&e)===e){r=void 0;var a=n.create,o=n.inst;r=a(),o.destroy=r}n=n.next}while(n!==i)}}catch(e){X(t,t.return,e)}}function b1(e,t,n){try{var r=t.updateQueue,i=r===null?null:r.lastEffect;if(i!==null){var a=i.next;r=a;do{if((r.tag&e)===e){var o=r.inst,s=o.destroy;if(s!==void 0){o.destroy=void 0,i=t;var c=n,l=s;try{l()}catch(e){X(i,c,e)}}}r=r.next}while(r!==a)}}catch(e){X(t,t.return,e)}}function x1(e){var t=e.updateQueue;if(t!==null){var n=e.stateNode;try{Sf(t,n)}catch(t){X(e,e.return,t)}}}function S1(e,t,n){n.props=bg(e.type,e.memoizedProps),n.state=e.memoizedState;try{n.componentWillUnmount()}catch(n){X(e,t,n)}}function C1(e,t){try{var n=e.ref;if(n!==null){switch(e.tag){case 26:case 27:case 5:var r=e.stateNode;break;case 30:var i=e.stateNode,a=gc(e.memoizedProps,i);(i.ref===null||i.ref.name!==a)&&(i.ref=t8(a)),r=i.ref;break;case 7:if(e.stateNode===null){var o=new n8(e);m(e.child,!1,y8,o,void 0,void 0),e.stateNode=o}r=e.stateNode;break;default:r=e.stateNode}typeof n==`function`?e.refCleanup=n(r):n.current=r}}catch(n){X(e,t,n)}}function w1(e,t){var n=e.ref,r=e.refCleanup;if(n!==null){if(typeof r==`function`)try{r()}catch(n){X(e,t,n)}finally{e.refCleanup=null,(e=e.alternate)!=null&&(e.refCleanup=null)}else if(typeof n==`function`)try{n(null)}catch(n){X(e,t,n)}else n.current=null}}function T1(e,t){if((e.tag===5||e.tag===27||e.tag===6)&&e.alternate===null&&t!==null)for(var n=0;n<t.length;n++)x8(e.stateNode,t[n])}function E1(e){for(var t=e.return;t!==null&&(n0(t)&&x8(e.stateNode,t.stateNode),!t0(t));)t=t.return}function e0(e){for(var t=e.return;t!==null&&(n0(t)&&S8(e.stateNode,t.stateNode),!t0(t));)t=t.return}function t0(e){return e.tag===5||e.tag===3||e.tag===27}function n0(e){return e&&e.tag===7&&e.stateNode!==null}function r0(e){var t=e.type,n=e.memoizedProps,r=e.stateNode;try{switch(t){case`button`:case`input`:case`select`:case`textarea`:n.autoFocus&&r.focus();break;case`img`:n.src?r.src=n.src:n.srcSet&&(r.srcset=n.srcSet)}}catch(t){X(e,e.return,t)}}function i0(e,t,n){try{var r=e.stateNode;E6(r,e.type,n,t),r[En]=t}catch(t){X(e,e.return,t)}}function a0(e){return e.tag===5||e.tag===3||e.tag===26||e.tag===27&&gb(e.type)||e.tag===4}function o0(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||a0(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.tag===27&&gb(e.type)||e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function s0(e,t,n,r){var i=e.tag;if(i===5||i===6)i=e.stateNode,t?(n.nodeType===9?n.body:n.nodeName===`HTML`?n.ownerDocument.body:n).insertBefore(i,t):((t=n.nodeType===9?n.body:n.nodeName===`HTML`?n.ownerDocument.body:n).appendChild(i),(n=n._reactRootContainer)!=null||t.onclick!==null||(t.onclick=yi)),T1(e,r),I=!0;else if(i!==4&&(i===27&&(T1(e,r),r=null,gb(e.type)&&(n=e.stateNode,t=null)),(e=e.child)!==null))for(s0(e,t,n,r),e=e.sibling;e!==null;)s0(e,t,n,r),e=e.sibling}function c0(e,t,n,r){var i=e.tag;if(i===5||i===6)i=e.stateNode,t?n.insertBefore(i,t):n.appendChild(i),T1(e,r),I=!0;else if(i!==4&&(i===27&&(T1(e,r),r=null,gb(e.type)&&(n=e.stateNode)),(e=e.child)!==null))for(c0(e,t,n,r),e=e.sibling;e!==null;)c0(e,t,n,r),e=e.sibling}function l0(e){var t=e.stateNode,n=e.memoizedProps;try{for(var r=e.type,i=t.attributes;i.length;)t.removeAttributeNode(i[0]);w6(t,r,n),t[Tn]=e,t[En]=n}catch(t){X(e,e.return,t)}}var u0=!1,d0=null;function f0(e){(e.tag===30||e.subtreeFlags&33554432)&&(u0=!0)}var p0=null;function m0(){var e=p0;return p0=null,e}var h0=0;function g0(e,t,n,r,i){return h0=0,_0(e.child,t,n,r,i)}function _0(e,t,n,r,i){for(var a=!1;e!==null;){if(e.tag===5){var o=e.stateNode;if(r!==null){var s=Sb(o);r.push(s),s.view&&(a=!0)}else a||Sb(o).view&&(a=!0);u0=!0,yb(o,h0===0?t:t+`_`+h0,n),h0++}else e.tag===22&&e.memoizedState!==null||e.tag===30&&i||_0(e.child,t,n,r,i)&&(a=!0);e=e.sibling}return a}function v0(e,t){for(;e!==null;)e.tag===5?bb(e.stateNode,e.memoizedProps):e.tag===22&&e.memoizedState!==null||e.tag===30&&t||v0(e.child,t),e=e.sibling}function y0(e){if(e.subtreeFlags&18874368)for(e=e.child;e!==null;){if((e.tag!==22||e.memoizedState===null)&&(y0(e),e.tag===30&&e.flags&18874368&&e.stateNode.paired)){var t=e.memoizedProps;if(t.name==null||t.name===`auto`)throw Error(s(544));var n=t.name;(t=vc(t.default,t.share))!==`none`&&(g0(e,n,t,null,!1)||v0(e.child,!1))}e=e.sibling}}function b0(e,t){if(e.tag===30){var n=e.stateNode,r=e.memoizedProps,i=gc(r,n),a=vc(r.default,n.paired?r.share:r.enter);a===`none`?y0(e):g0(e,i,a,null,!1)?(y0(e),n.paired||t||i4(e,r.onEnter)):v0(e.child,!1)}else if(e.subtreeFlags&33554432)for(e=e.child;e!==null;)b0(e,t),e=e.sibling;else y0(e)}function x0(e){if(d0!==null&&d0.size!==0){var t=d0;if(e.subtreeFlags&18874368)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&e.flags&18874368){var n=e.memoizedProps,r=n.name;if(r!=null&&r!==`auto`){var i=t.get(r);if(i!==void 0){var a=vc(n.default,n.share);if(a!==`none`&&(g0(e,r,a,null,!1)?(a=e.stateNode,i.paired=a,a.paired=i,i4(e,n.onShare)):v0(e.child,!1)),t.delete(r),t.size===0)break}}}x0(e)}e=e.sibling}}}function S0(e){if(e.tag===30){var t=e.memoizedProps,n=gc(t,e.stateNode),r=d0===null?void 0:d0.get(n),i=vc(t.default,r===void 0?t.exit:t.share);i!==`none`&&(g0(e,n,i,null,!1)?r===void 0?i4(e,t.onExit):(i=e.stateNode,r.paired=i,i.paired=r,d0.delete(n),i4(e,t.onShare)):v0(e.child,!1)),d0!==null&&x0(e)}else if(e.subtreeFlags&33554432)for(e=e.child;e!==null;)S0(e),e=e.sibling;else d0!==null&&x0(e)}function C0(e){for(e=e.child;e!==null;){if(e.tag===30){var t=e.memoizedProps,n=gc(t,e.stateNode);t=vc(t.default,t.update),e.flags&=-5,t!==`none`&&g0(e,n,t,e.memoizedState=[],!1)}else e.subtreeFlags&33554432&&C0(e);e=e.sibling}}function w0(e){if(e.subtreeFlags&18874368)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&e.flags&18874368){var t=e.stateNode;t.paired!==null&&(t.paired=null,v0(e.child,!1))}w0(e)}e=e.sibling}}function T0(e){if(e.tag===30)e.stateNode.paired=null,v0(e.child,!1),w0(e);else if(e.subtreeFlags&33554432)for(e=e.child;e!==null;)T0(e),e=e.sibling;else w0(e)}function E0(e){for(e=e.child;e!==null;)e.tag===30?v0(e.child,!1):e.subtreeFlags&33554432&&E0(e),e=e.sibling}function ev(e,t,n,r,i,a,o){for(var s=!1;t!==null;){if(t.tag===5){var c=t.stateNode;if(a!==null&&h0<a.length){var l=a[h0],u=Sb(c);(l.view||u.view)&&(s=!0);var d;if(d=!(e.flags&4)){if(u.clip)d=!0;else{d=l.rect;var f=u.rect;d=d.y!==f.y||d.x!==f.x||d.height!==f.height||d.width!==f.width}}d&&(e.flags|=4),u.abs?u=!l.abs:(l=l.rect,u=u.rect,u=l.height!==u.height||l.width!==u.width),u&&(e.flags|=32)}else e.flags|=32;e.flags&4&&yb(c,h0===0?n:n+`_`+h0,i),s&&e.flags&4||(p0===null&&(p0=[]),p0.push(c,h0===0?r:r+`_`+h0,t.memoizedProps)),h0++}else(t.tag!==22||t.memoizedState===null)&&(t.tag===30&&o?e.flags|=t.flags&32:ev(e,t.child,n,r,i,a,o)&&(s=!0));t=t.sibling}return s}function tv(e,t){for(e=e.child;e!==null;){if(e.tag===30){var n=e.memoizedProps,r=e.stateNode,i=gc(n,r),a=vc(n.default,n.update);if(t){r=r.clones;var o=r===null?null:r.map(Cb)}else o=e.memoizedState,e.memoizedState=null;r=e;var s=e.child;h0=0,i=ev(r,s,i,i,a,o,!1),e.flags&4&&i&&(t||i4(e,n.onUpdate))}else e.subtreeFlags&33554432&&tv(e,t);e=e.sibling}}var nv=!1,W=!1,rv=!1,iv=!1,av=typeof WeakSet==`function`?WeakSet:Set,ov=null,sv=!1,cv=!1,lv=!1,uv=!1;function dv(e,t,n){if(e=e.containerInfo,nb=E5,e=ys(e),bs(e)){if(`selectionStart`in e)var r={start:e.selectionStart,end:e.selectionEnd};else e:{r=(r=e.ownerDocument)&&r.defaultView||window;var i=r.getSelection&&r.getSelection();if(i&&i.rangeCount!==0){r=i.anchorNode;var a=i.anchorOffset,o=i.focusNode;i=i.focusOffset;try{r.nodeType,o.nodeType}catch{r=null;break e}var s=0,c=-1,l=-1,u=0,d=0,f=e,p=null;t:for(;;){for(var m;f!==r||a!==0&&f.nodeType!==3||(c=s+a),f!==o||i!==0&&f.nodeType!==3||(l=s+i),f.nodeType===3&&(s+=f.nodeValue.length),(m=f.firstChild)!==null;)p=f,f=m;for(;;){if(f===e)break t;if(p===r&&++u===a&&(c=s),p===o&&++d===i&&(l=s),(m=f.nextSibling)!==null)break;f=p,p=f.parentNode}f=m}r=c===-1||l===-1?null:{start:c,end:l}}else r=null}r||={start:0,end:0}}else r=null;for(rb={focusedElem:e,selectionRange:r},E5=!1,n=(n&335544064)===n,ov=t,t=n?9270:1024;ov!==null;){if(e=ov,n&&(r=e.deletions)!==null)for(a=0;a<r.length;a++)n&&S0(r[a]);if(e.alternate===null&&e.flags&2)n&&f0(e),fv(n);else{if(e.tag===22){if(r=e.alternate,e.memoizedState!==null){r!==null&&r.memoizedState===null&&n&&S0(r),fv(n);continue}if(r!==null&&r.memoizedState!==null){n&&f0(e),fv(n);continue}}r=e.child,(e.subtreeFlags&t)!==0&&r!==null?(r.return=e,ov=r):(n&&C0(e),fv(n))}}d0=null}function fv(e){for(;ov!==null;){var t=ov,n=e,r=t.alternate,i=t.flags;switch(t.tag){case 0:case 11:case 15:break;case 1:if(i&1024&&r!==null){n=void 0,i=r.memoizedProps,r=r.memoizedState;var a=t.stateNode;try{var o=bg(t.type,i);n=a.getSnapshotBeforeUpdate(o,r),a.__reactInternalSnapshotBeforeUpdate=n}catch(e){X(t,t.return,e)}}break;case 3:if(i&1024){if(r=t.stateNode.containerInfo,(n=r.nodeType)===9)C8(r);else if(n===1)switch(r.nodeName){case`HEAD`:case`HTML`:case`BODY`:C8(r);break;default:r.textContent=``}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;case 30:n&&r!==null&&(n=gc(r.memoizedProps,r.stateNode),i=t.memoizedProps,(i=vc(i.default,i.update))!==`none`&&g0(r,n,i,r.memoizedState=[],!0));break;default:if(i&1024)throw Error(s(163))}if((r=t.sibling)!==null){r.return=t.return,ov=r;break}ov=t.return}}function pv(e,t,n){var r=n.flags;switch(n.tag){case 0:case 11:case 15:oy(e,n),r&4&&y1(5,n);break;case 1:if(oy(e,n),r&4){if(e=n.stateNode,t===null)try{e.componentDidMount()}catch(e){X(n,n.return,e)}else{var i=bg(n.type,t.memoizedProps);t=t.memoizedState;try{e.componentDidUpdate(i,t,e.__reactInternalSnapshotBeforeUpdate)}catch(e){X(n,n.return,e)}}}r&64&&x1(n),r&512&&C1(n,n.return);break;case 3:if(oy(e,n),r&64&&(e=n.updateQueue)!==null){if(t=null,n.child!==null)switch(n.child.tag){case 27:case 5:case 1:t=n.child.stateNode}try{Sf(e,t)}catch(e){X(n,n.return,e)}}break;case 27:t===null&&r&4&&l0(n);case 26:case 5:oy(e,n),t===null&&r&4&&r0(n),r&512&&C1(n,n.return);break;case 12:oy(e,n);break;case 31:oy(e,n),r&4&&Sv(e,n);break;case 13:oy(e,n),r&4&&Cv(e,n),r&64&&(e=n.memoizedState)!==null&&(e=e.dehydrated)!==null&&(n=m3.bind(null,n),nx(e,n));break;case 22:if(!(r=n.memoizedState!==null||nv)){var a=t!==null&&t.memoizedState!==null||W;t=nv,i=W,nv=r,(W=a)&&!i?(r=2,n.subtreeFlags&8772&&(r|=1),cy(e,n,r)):oy(e,n),nv=t,W=i}break;case 30:oy(e,n),r&512&&C1(n,n.return);break;case 7:r&512&&C1(n,n.return);default:oy(e,n)}}function mv(e,t){for(e=e.child;e!==null;)hv(e,t),e=e.sibling}function hv(e,t){switch(e.tag){case 5:case 26:try{var n=e.stateNode;if(t){var r=n.style;typeof r.setProperty==`function`?r.setProperty(`display`,`none`,`important`):r.display=`none`}else{var i=e.stateNode,a=e.memoizedProps.style,o=a!=null&&a.hasOwnProperty(`display`)?a.display:null;i.style.display=o==null||typeof o==`boolean`?``:(``+o).trim()}}catch(t){X(e,e.return,t)}gv(e,t);break;case 6:try{e.stateNode.nodeValue=t?``:e.memoizedProps,I=!0}catch(t){X(e,e.return,t)}break;case 18:try{var s=e.stateNode;t?vb(s,!0):vb(e.stateNode,!1)}catch(t){X(e,e.return,t)}break;case 22:case 23:e.memoizedState===null&&mv(e,t);break;default:mv(e,t)}}function gv(e,t){if(e.subtreeFlags&67108864)for(e=e.child;e!==null;){e:{var n=e,r=t;switch(n.tag){case 4:hv(n,r);break e;case 22:n.memoizedState===null&&gv(n,r);break e;default:gv(n,r)}}e=e.sibling}}function _v(e){var t=e.alternate;t!==null&&(e.alternate=null,_v(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode)!==null&&sr(t),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}var vv=null,yv=!1;function bv(e,t,n){for(n=n.child;n!==null;)xv(e,t,n),n=n.sibling}function xv(e,t,n){if(en&&typeof en.onCommitFiberUnmount==`function`)try{en.onCommitFiberUnmount(Et,n)}catch{}switch(n.tag){case 26:W||w1(n,t),bv(e,t,n),n.memoizedState?n.memoizedState.count--:n.stateNode&&!W&&(n=n.stateNode).parentNode.removeChild(n);break;case 27:W||w1(n,t),e0(n);var r=vv,i=yv;gb(n.type)&&(vv=n.stateNode,yv=!1),bv(e,t,n),lx(n.stateNode,n.type,n.memoizedProps),vv=r,yv=i;break;case 5:W||w1(n,t),e0(n);case 6:if(n.tag===6&&e0(n),r=vv,i=yv,vv=null,bv(e,t,n),vv=r,yv=i,vv!==null){if(yv)try{(vv.nodeType===9?vv.body:vv.nodeName===`HTML`?vv.ownerDocument.body:vv).removeChild(n.stateNode),I=!0}catch(e){X(n,t,e)}else try{vv.removeChild(n.stateNode),I=!0}catch(e){X(n,t,e)}}break;case 18:vv!==null&&(yv?(e=vv,_b(e.nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e,n.stateNode),T7(e)):_b(vv,n.stateNode));break;case 4:r=vv,i=yv,vv=n.stateNode.containerInfo,yv=!0,bv(e,t,n),vv=r,yv=i;break;case 0:case 11:case 14:case 15:b1(2,n,t),W||b1(4,n,t),bv(e,t,n);break;case 1:W||(w1(n,t),typeof(r=n.stateNode).componentWillUnmount==`function`&&S1(n,t,r)),bv(e,t,n);break;case 21:bv(e,t,n);break;case 22:W=(r=W)||n.memoizedState!==null,bv(e,t,n),W=r;break;case 30:w1(n,t),bv(e,t,n);break;case 7:W||w1(n,t),bv(e,t,n);break;default:bv(e,t,n)}}function Sv(e,t){if(t.memoizedState===null&&(e=t.alternate)!==null&&(e=e.memoizedState)!==null){e=e.dehydrated;try{T7(e)}catch(e){X(t,t.return,e)}}}function Cv(e,t){if(t.memoizedState===null&&(e=t.alternate)!==null&&(e=e.memoizedState)!==null&&(e=e.dehydrated)!==null)try{T7(e)}catch(e){X(t,t.return,e)}}function wv(e){switch(e.tag){case 31:case 13:case 19:var t=e.stateNode;return t===null&&(t=e.stateNode=new av),t;case 22:return e=e.stateNode,(t=e._retryCache)===null&&(t=e._retryCache=new av),t;default:throw Error(s(435,e.tag))}}function Tv(e,t){var n=wv(e);t.forEach(function(t){if(!n.has(t)){n.add(t);var r=h3.bind(null,e,t);t.then(r,r)}})}function Ev(e,t,n){var r=t.deletions;if(r!==null)for(var i=0;i<r.length;i++){var a=r[i],o=e,c=t,l=c;e:for(;l!==null;){switch(l.tag){case 27:if(gb(l.type)){vv=l.stateNode,yv=!1;break e}break;case 5:vv=l.stateNode,yv=!1;break e;case 3:case 4:vv=l.stateNode.containerInfo,yv=!0;break e}l=l.return}if(vv===null)throw Error(s(160));xv(o,c,a),vv=null,yv=!1,(o=a.alternate)!==null&&(o.return=null),a.return=null}if(t.subtreeFlags&13886)for(t=t.child;t!==null;)ty(t,e,n),t=t.sibling}var ey=null;function ty(e,t,n){var r=e.alternate,i=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:if(i&4&&(r=e.updateQueue,(r=r===null?null:r.events)!==null))for(var a=0;a<r.length;a++){var o=r[a];o.ref.impl=o.nextImpl}Ev(t,e,n),ny(e),i&4&&(b1(3,e,e.return),y1(3,e),b1(5,e,e.return));break;case 1:Ev(t,e,n),ny(e),i&512&&(W||r===null||w1(r,r.return)),i&64&&nv&&(e=e.updateQueue)!==null&&(t=e.callbacks)!==null&&(n=e.shared.hiddenCallbacks,e.shared.hiddenCallbacks=n===null?t:n.concat(t));break;case 26:if(a=ey,Ev(t,e,n),ny(e),i&512&&(W||r===null||w1(r,r.return)),i&4){if(i=r===null?null:r.memoizedState,n=e.memoizedState,r===null){if(n===null){if(e.stateNode===null){if(nv)e.stateNode=sb(e.type,e.memoizedProps,t.containerInfo,e);else{e:{t=e.type,n=e.memoizedProps,i=a.ownerDocument||a;t:switch(t){case`title`:(!(r=i.getElementsByTagName(`title`)[0])||r[ar]||r[Tn]||r.namespaceURI===`http://www.w3.org/2000/svg`||r.hasAttribute(`itemprop`))&&(r=i.createElement(t),i.head.insertBefore(r,i.querySelector(`head > title`))),w6(r,t,n),r[Tn]=e,fr(r),t=r;break e;case`link`:if(a=n5(`link`,`href`,i).get(t+(n.href||``))){for(o=0;o<a.length;o++)if((r=a[o]).getAttribute(`href`)===(n.href==null||n.href===``?null:n.href)&&r.getAttribute(`rel`)===(n.rel==null?null:n.rel)&&r.getAttribute(`title`)===(n.title==null?null:n.title)&&r.getAttribute(`crossorigin`)===(n.crossOrigin==null?null:n.crossOrigin)){a.splice(o,1);break t}}r=i.createElement(t),w6(r,t,n),i.head.appendChild(r);break;case`meta`:if(a=n5(`meta`,`content`,i).get(t+(n.content||``))){for(o=0;o<a.length;o++)if((r=a[o]).getAttribute(`content`)===(n.content==null?null:``+n.content)&&r.getAttribute(`name`)===(n.name==null?null:n.name)&&r.getAttribute(`property`)===(n.property==null?null:n.property)&&r.getAttribute(`http-equiv`)===(n.httpEquiv==null?null:n.httpEquiv)&&r.getAttribute(`charset`)===(n.charSet==null?null:n.charSet)){a.splice(o,1);break t}}r=i.createElement(t),w6(r,t,n),i.head.appendChild(r);break;default:throw Error(s(468,t))}r[Tn]=e,fr(r),t=r}e.stateNode=t}}else nv||r5(a,e.type,e.stateNode)}else e.stateNode=wx(a,n,e.memoizedProps)}else i===n?n===null&&e.stateNode!==null&&i0(e,e.memoizedProps,r.memoizedProps):(i===null?(t=r.stateNode)===null||W||t.parentNode.removeChild(t):i.count--,n===null?nv||r5(a,e.type,e.stateNode):wx(a,n,e.memoizedProps))}break;case 27:Ev(t,e,n),ny(e),i&512&&(W||r===null||w1(r,r.return)),r!==null&&i&4&&i0(e,e.memoizedProps,r.memoizedProps);break;case 5:if(a=rv,rv=!1,Ev(t,e,n),rv=a,ny(e),i&512&&(W||r===null||w1(r,r.return)),e.flags&32){t=e.stateNode;try{di(t,``),I=!0}catch(t){X(e,e.return,t)}}i&4&&e.stateNode!=null&&(t=e.memoizedProps,i0(e,t,r===null?t:r.memoizedProps)),i&1024&&(iv=!0);break;case 6:if(Ev(t,e,n),ny(e),i&4){if(e.stateNode===null)throw Error(s(162));t=e.memoizedProps,n=e.stateNode;try{n.nodeValue=t,I=!0}catch(t){X(e,e.return,t)}}break;case 3:if(I=!1,t5=null,a=ey,ey=px(t.containerInfo),Ev(t,e,n),ey=a,ny(e),i&4&&r!==null&&r.memoizedState.isDehydrated)try{T7(t.containerInfo)}catch(t){X(e,e.return,t)}iv&&(iv=!1,ry(e)),I=!1;break;case 4:i=rv,rv=nv,r=xr(),a=ey,ey=px(e.stateNode.containerInfo),Ev(t,e,n),ny(e),ey=a,I&&cv&&(lv=!0),I=r,rv=i;break;case 12:Ev(t,e,n),ny(e);break;case 31:Ev(t,e,n),ny(e),i&4&&(t=e.updateQueue)!==null&&(e.updateQueue=null,Tv(e,t));break;case 13:Ev(t,e,n),ny(e),e.child.flags&8192&&e.memoizedState!==null!=(r!==null&&r.memoizedState!==null)&&(f2=_t()),i&4&&(t=e.updateQueue)!==null&&(e.updateQueue=null,Tv(e,t));break;case 22:a=e.memoizedState!==null,o=r!==null&&r.memoizedState!==null;var c=nv,l=W,u=rv;nv=c||a,rv=u||a,W=l||o,Ev(t,e,n),W=l,rv=u,nv=c,ny(e),i&8192&&(t=e.stateNode,t._visibility=a?t._visibility&-2:t._visibility|1,!a||r===null||o||nv||W||(t=o||W,n=nv,r=W,nv=a||nv,W=t,sy(e,2),nv=n,W=r),!a&&rv||mv(e,a)),i&4&&(t=e.updateQueue)!==null&&(n=t.retryQueue)!==null&&(t.retryQueue=null,Tv(e,n));break;case 19:Ev(t,e,n),ny(e),i&4&&(t=e.updateQueue)!==null&&(e.updateQueue=null,Tv(e,t));break;case 30:i&512&&(W||r===null||w1(r,r.return)),i=xr(),a=cv,o=(n&335544064)===n,c=e.memoizedProps,cv=o&&vc(c.default,c.update)!==`none`,Ev(t,e,n),ny(e),o&&r!==null&&I&&(e.flags|=4),cv=a,I=i;break;case 21:break;case 7:i&512&&(W||r===null||w1(r,r.return)),r&&r.stateNode!==null&&(r.stateNode._fragmentFiber=e);default:Ev(t,e,n),ny(e)}}function ny(e){var t=e.flags;if(t&2){try{for(var n,r=e.return;r!==null;){if(a0(r)){n=r;break}r=r.return}r=null;for(var i=e.return;i!==null;){if(n0(i)){var a=i.stateNode;r===null?r=[a]:r.push(a)}if(t0(i))break;i=i.return}var o=r;if(n==null)throw Error(s(160));switch(n.tag){case 27:var c=n.stateNode;c0(e,o0(e),c,o);break;case 5:var l=n.stateNode;n.flags&32&&(di(l,``),n.flags&=-33),c0(e,o0(e),l,o);break;case 3:case 4:var u=n.stateNode.containerInfo;s0(e,o0(e),u,o);break;default:throw Error(s(161))}}catch(t){X(e,e.return,t)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function ry(e){if(e.subtreeFlags&1024)for(e=e.child;e!==null;){var t=e;ry(t),t.tag===5&&t.flags&1024&&(t=t.stateNode,E5=!0,t.reset(),E5=!1),e=e.sibling}}function iy(e,t){if(t.subtreeFlags&9270)for(t=t.child;t!==null;)ay(t,e),t=t.sibling;else tv(t,!1)}function ay(e,t){var n=e.alternate;if(n===null)b0(e,!1);else switch(e.tag){case 3:if(uv=sv=!1,m0(),iy(t,e),!sv&&!lv){if((e=p0)!==null)for(var r=0;r<e.length;r+=3){n=e[r];var i=e[r+1];bb(n,e[r+2]),(n=n.ownerDocument.documentElement)!==null&&n.animate({opacity:[0,0],pointerEvents:[`none`,`none`]},{duration:0,fill:`forwards`,pseudoElement:`::view-transition-group(`+i+`)`})}e=t.containerInfo,(e=e.nodeType===9?e.documentElement:e.ownerDocument.documentElement)!==null&&e.style.viewTransitionName===``&&(e.style.viewTransitionName=`none`,e.animate({opacity:[0,0],pointerEvents:[`none`,`none`]},{duration:0,fill:`forwards`,pseudoElement:`::view-transition-group(root)`}),e.animate({width:[0,0],height:[0,0]},{duration:0,fill:`forwards`,pseudoElement:`::view-transition`})),uv=!0}p0=null;break;case 5:iy(t,e);break;case 4:r=sv,sv=!1,iy(t,e),sv&&(lv=!0),sv=r;break;case 22:e.memoizedState===null&&(n.memoizedState===null?iy(t,e):b0(e,!1));break;case 30:r=sv,i=m0(),sv=!1,iy(t,e),sv&&(e.flags|=4);var a=e.memoizedProps,o=e.stateNode;t=gc(a,o),o=gc(n.memoizedProps,o);var s=vc(a.default,a.update);s===`none`?t=!1:(a=n.memoizedState,n.memoizedState=null,n=e.child,h0=0,t=ev(e,n,t,o,s,a,!0),h0!==(a===null?0:a.length)&&(e.flags|=32)),e.flags&4&&t?(i4(e,e.memoizedProps.onUpdate),p0=i):i!==null&&(i.push.apply(i,p0),p0=i),sv=e.flags&32?!0:r;break;default:iy(t,e)}}function oy(e,t){if(t.subtreeFlags&8772)for(t=t.child;t!==null;)pv(e,t.alternate,t),t=t.sibling}function sy(e,t){for(e=e.child;e!==null;){var n=e,r=t;switch(n.tag){case 0:case 11:case 14:case 15:b1(4,n,n.return),sy(n,r);break;case 1:w1(n,n.return);var i=n.stateNode;typeof i.componentWillUnmount==`function`&&S1(n,n.return,i),sy(n,r);break;case 27:r&2&&lx(n.stateNode,n.type,n.memoizedProps);case 5:w1(n,n.return),n.tag!==5&&n.tag!==27||e0(n),sy(n,r);break;case 6:e0(n);break;case 26:w1(n,n.return),i=n.stateNode,n.memoizedState!==null||i===null||W||i.parentNode.removeChild(i),sy(n,r);break;case 22:n.memoizedState===null&&sy(n,r);break;case 30:w1(n,n.return),sy(n,r);break;case 7:w1(n,n.return);default:sy(n,r)}e=e.sibling}}function cy(e,t,n){for(n=t.subtreeFlags&8772?n:n&-2,t=t.child;t!==null;){var r=t.alternate,i=e,a=t,o=a.flags,s=!!(n&1);switch(a.tag){case 0:case 11:case 15:cy(i,a,n),y1(4,a);break;case 1:if(cy(i,a,n),r=a,typeof(i=r.stateNode).componentDidMount==`function`)try{i.componentDidMount()}catch(e){X(r,r.return,e)}if(r=a,(i=r.updateQueue)!==null){var c=r.stateNode;try{var l=i.shared.hiddenCallbacks;if(l!==null)for(i.shared.hiddenCallbacks=null,i=0;i<l.length;i++)xf(l[i],c)}catch(e){X(r,r.return,e)}}s&&o&64&&x1(a),C1(a,a.return);break;case 27:n&2&&l0(a);case 5:a.tag!==5&&a.tag!==27||E1(a),cy(i,a,n),s&&r===null&&o&4&&r0(a),C1(a,a.return);break;case 6:E1(a);break;case 26:c=a.stateNode,a.memoizedState!==null||c===null||nv||r5(px(c.ownerDocument),a.type,c),cy(i,a,n),s&&r===null&&o&4&&r0(a),C1(a,a.return);break;case 12:cy(i,a,n);break;case 31:cy(i,a,n),s&&o&4&&Sv(i,a);break;case 13:cy(i,a,n),s&&o&4&&Cv(i,a);break;case 22:a.memoizedState===null&&cy(i,a,n),C1(a,a.return);break;case 30:cy(i,a,n),C1(a,a.return);break;case 7:C1(a,a.return);default:cy(i,a,n)}t=t.sibling}}function ly(e,t){var n=null;e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),e=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(e=t.memoizedState.cachePool.pool),e!==n&&(e!=null&&e.refCount++,n!=null&&id(n))}function uy(e,t){e=null,t.alternate!==null&&(e=t.alternate.memoizedState.cache),(t=t.memoizedState.cache)!==e&&(t.refCount++,e!=null&&id(e))}function dy(e,t,n,r){var i=(n&335544064)===n;if(t.subtreeFlags&(i?10262:10256))for(t=t.child;t!==null;)fy(e,t,n,r),t=t.sibling;else i&&E0(t)}function fy(e,t,n,r){var i=(n&335544064)===n;i&&t.alternate===null&&t.return!==null&&t.return.alternate!==null&&T0(t);var a=t.flags;switch(t.tag){case 0:case 11:case 15:dy(e,t,n,r),a&2048&&y1(9,t);break;case 1:dy(e,t,n,r);break;case 3:dy(e,t,n,r),i&&uv&&(e=e.containerInfo,(e=e.nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e).style.viewTransitionName===`root`&&(e.style.viewTransitionName=``),(e=e.ownerDocument.documentElement)!==null&&e.style.viewTransitionName===`none`&&(e.style.viewTransitionName=``)),a&2048&&(a=null,t.alternate!==null&&(a=t.alternate.memoizedState.cache),(t=t.memoizedState.cache)!==a&&(t.refCount++,a!=null&&id(a)));break;case 12:if(a&2048){dy(e,t,n,r),a=t.stateNode;try{var o=t.memoizedProps,s=o.id,c=o.onPostCommit;typeof c==`function`&&c(s,t.alternate===null?`mount`:`update`,a.passiveEffectDuration,-0)}catch(e){X(t,t.return,e)}}else dy(e,t,n,r);break;case 31:case 13:dy(e,t,n,r);break;case 23:break;case 22:o=t.stateNode,s=t.alternate,t.memoizedState===null?(i&&s!==null&&s.memoizedState!==null&&T0(t),o._visibility&2?dy(e,t,n,r):(o._visibility|=2,py(e,t,n,r,!!(t.subtreeFlags&10256)||!1))):(i&&s!==null&&s.memoizedState===null&&T0(s),o._visibility&2?dy(e,t,n,r):my(e,t)),a&2048&&ly(s,t);break;case 24:dy(e,t,n,r),a&2048&&uy(t.alternate,t);break;case 30:i&&(a=t.alternate)!==null&&(v0(a.child,!0),v0(t.child,!0)),dy(e,t,n,r);break;default:dy(e,t,n,r)}}function py(e,t,n,r,i){for(i&&=!!(t.subtreeFlags&10256)||!1,t=t.child;t!==null;){var a=e,o=t,s=n,c=r,l=o.flags;switch(o.tag){case 0:case 11:case 15:py(a,o,s,c,i),y1(8,o);break;case 23:break;case 22:var u=o.stateNode;o.memoizedState===null?(u._visibility|=2,py(a,o,s,c,i)):u._visibility&2?py(a,o,s,c,i):my(a,o),i&&l&2048&&ly(o.alternate,o);break;case 24:py(a,o,s,c,i),i&&l&2048&&uy(o.alternate,o);break;default:py(a,o,s,c,i)}t=t.sibling}}function my(e,t){if(t.subtreeFlags&10256)for(t=t.child;t!==null;){var n=e,r=t,i=r.flags;switch(r.tag){case 22:my(n,r),i&2048&&ly(r.alternate,r);break;case 24:my(n,r),i&2048&&uy(r.alternate,r);break;default:my(n,r)}t=t.sibling}}var hy=8192;function gy(e,t,n){if(e.subtreeFlags&hy)for(e=e.child;e!==null;)_y(e,t,n),e=e.sibling}function _y(e,t,n){switch(e.tag){case 26:gy(e,t,n),e.flags&hy&&(e.memoizedState===null?(e=e.stateNode,(t&335544128)===t&&c5(n,e)):l5(n,ey,e.memoizedState,e.memoizedProps));break;case 5:gy(e,t,n),e.flags&hy&&(e=e.stateNode,(t&335544128)===t&&c5(n,e));break;case 3:case 4:var r=ey;ey=px(e.stateNode.containerInfo),gy(e,t,n),ey=r;break;case 22:e.memoizedState===null&&((r=e.alternate)!==null&&r.memoizedState!==null?(r=hy,hy=16777216,gy(e,t,n),hy=r):gy(e,t,n));break;case 30:if((e.flags&hy)!==0&&(r=e.memoizedProps.name)!=null&&r!==`auto`){var i=e.stateNode;i.paired=null,d0===null&&(d0=new Map),d0.set(r,i)}gy(e,t,n);break;default:gy(e,t,n)}}function vy(e){var t=e.alternate;if(t!==null&&(e=t.child)!==null){t.child=null;do t=e.sibling,e.sibling=null,e=t;while(e!==null)}}function yy(e){var t=e.deletions;if(e.flags&16){if(t!==null)for(var n=0;n<t.length;n++){var r=t[n];ov=r,Sy(r,e)}vy(e)}if(e.subtreeFlags&10256)for(e=e.child;e!==null;)by(e),e=e.sibling}function by(e){switch(e.tag){case 0:case 11:case 15:yy(e),e.flags&2048&&b1(9,e,e.return);break;case 3:case 12:yy(e);break;case 22:var t=e.stateNode;e.memoizedState!==null&&t._visibility&2&&(e.return===null||e.return.tag!==13)?(t._visibility&=-3,xy(e)):yy(e);break;default:yy(e)}}function xy(e){var t=e.deletions;if(e.flags&16){if(t!==null)for(var n=0;n<t.length;n++){var r=t[n];ov=r,Sy(r,e)}vy(e)}for(e=e.child;e!==null;){switch((t=e).tag){case 0:case 11:case 15:b1(8,t,t.return),xy(t);break;case 22:(n=t.stateNode)._visibility&2&&(n._visibility&=-3,xy(t));break;default:xy(t)}e=e.sibling}}function Sy(e,t){for(;ov!==null;){var n=ov;switch(n.tag){case 0:case 11:case 15:b1(8,n,t);break;case 23:case 22:if(n.memoizedState!==null&&n.memoizedState.cachePool!==null){var r=n.memoizedState.cachePool.pool;r!=null&&r.refCount++}break;case 24:id(n.memoizedState.cache)}if((r=n.child)!==null)r.return=n,ov=r;else for(n=e;ov!==null;){r=ov;var i=r.sibling,a=r.return;if(_v(r),r===n){ov=null;break}if(i!==null){i.return=a,ov=i;break}ov=a}}}var Cy={getCacheForType:function(e){var t=Cu(nd),n=t.data.get(e);return n===void 0&&(n=e(),t.data.set(e,n)),n},cacheSignal:function(){return Cu(nd).controller.signal}},wy=typeof WeakMap==`function`?WeakMap:Map,G=0,K=null,q=null,J=0,Y=0,Ty=null,Ey=!1,e2=!1,t2=!1,n2=0,r2=0,i2=0,a2=0,o2=0,s2=0,c2=0,l2=null,u2=null,d2=!1,f2=0,p2=0,m2=1/0,h2=null,g2=null,_2=0,v2=null,y2=null,b2=0,x2=0,S2=null,C2=null,w2=null,T2=null,E2=null,e4=0,t4=null;function n4(){return G&2&&J!==0?J&-J:j.T===null?Sn():n6()}function r4(){if(s2===0){if(!(J&536870912)||B){var e=sn;!((sn<<=1)&3932160)&&(sn=262144),s2=e}else s2=536870912}return(e=tp.current)!==null&&(e.flags|=32),s2}function i4(e,t){if(t!=null){var n=e.stateNode,r=n.ref;r===null&&(r=n.ref=t8(gc(e.memoizedProps,n))),T2===null&&(T2=[]),T2.push(t.bind(null,r))}}function a4(e,t,n){(e===K&&(Y===2||Y===9)||e.cancelPendingCommit!==null)&&(f4(e,0),l4(e,J,s2,!1)),hn(e,n),G&2&&e===K||(e===K&&(!(G&2)&&(a2|=n),r2===4&&l4(e,J,s2,!1)),S3(e))}function o4(e,t,n){if(G&6)throw Error(s(327));var r=!n&&!(t&127)&&(t&e.expiredLanes)===0||un(e,t),i=r?b4(e,t):v4(e,t,!0),a=r;do{if(i===0){e2&&!r&&l4(e,t,0,!1);break}if(n=e.current.alternate,a&&!c4(n))i=v4(e,t,!1),a=!1;else{if(i===2){if(a=t,e.errorRecoveryDisabledLanes&a)var o=0;else o=e.pendingLanes&-536870913,o=o===0?o&536870912?536870912:0:o;if(o!==0){t=o;e:{var c=e;i=l2;var l=c.current.memoizedState.isDehydrated;if(l&&(f4(c,o).flags|=256),(o=v4(c,o,!1))!==2&&o!==6){if(t2&&!l){c.errorRecoveryDisabledLanes|=a,a2|=a,i=4;break e}a=u2,u2=i,a!==null&&(u2===null?u2=a:u2.push.apply(u2,a))}i=o}if(a=!1,i!==2)continue}}if(i===1){f4(e,0),l4(e,t,0,!0);break}e:{switch(r=e,a=i){case 0:case 1:throw Error(s(345));case 4:if((t&4194048)!==t&&(t&62914560)!==t)break;case 6:l4(r,t,s2,!Ey);break e;case 2:u2=null;break;case 3:case 5:break;default:throw Error(s(329))}if((t&62914560)===t&&(i=f2+300-_t(),10<i)){if(l4(r,t,s2,!Ey),P(r,0,!0)!==0)break e;b2=t,r.timeoutHandle=ub(s4.bind(null,r,n,u2,h2,d2,t,s2,a2,c2,Ey,a,`Throttled`,-0,0),i);break e}s4(r,n,u2,h2,d2,t,s2,a2,c2,Ey,a,null,-0,0)}break}}while(1);S3(e)}function s4(e,t,n,r,i,a,o,s,c,l,u,d,f,p){e.timeoutHandle=-1;var m=t.subtreeFlags,h=(a&335544064)===a;d=null,(h||m&8192||(m&16785408)==16785408)&&(d={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:yi},d0=null,_y(t,a,d),h&&(m=d,h=e.containerInfo,(h=(h.nodeType===9?h:h.ownerDocument).__reactViewTransition)!=null&&(m.count++,m.waitingForViewTransition=!0,m=p5.bind(m),h.finished.then(m,m))),m=(a&62914560)===a?f2-_t():(a&4194048)===a?p2-_t():0,(m=d5(d,m))!==null)?(b2=a,e.cancelPendingCommit=m(e3.bind(null,e,t,a,n,r,i,o,s,c,l,u,d,null,f,p)),l4(e,a,o,!l)):e3(e,t,a,n,r,i,o,s,c,l,u,d)}function c4(e){for(var t=e;;){var n=t.tag;if((n===0||n===11||n===15)&&t.flags&16384&&(n=t.updateQueue)!==null&&(n=n.stores)!==null)for(var r=0;r<n.length;r++){var i=n[r],a=i.getSnapshot;i=i.value;try{if(!ps(a(),i))return!1}catch{return!1}}if(n=t.child,t.subtreeFlags&16384&&n!==null)n.return=t,t=n;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function l4(e,t,n,r){t=dn(e,t),t&=~o2,t&=~a2,e.suspendedLanes|=t,e.pingedLanes&=~t,r&&(e.warmLanes|=t),r=e.expirationTimes;for(var i=t;0<i;){var a=31-nn(i),o=1<<a;r[a]=-1,i&=~o}n!==0&&_n(e,n,t)}function u4(){return G&6?!0:(C3(0,!1),!1)}function d4(){if(q!==null){if(Y===0)var e=q.return;else e=q,hu=mu=null,nm(e),nf=null,rf=0,e=q;for(;e!==null;)v1(e.alternate,e),e=e.return;q=null}}function f4(e,t){var n=e.timeoutHandle;return n!==-1&&(e.timeoutHandle=-1,db(n)),(n=e.cancelPendingCommit)!==null&&(e.cancelPendingCommit=null,n()),b2=0,d4(),K=e,q=n=ol(e.current,null),J=t,Y=0,Ty=null,Ey=!1,e2=un(e,t),t2=!1,c2=s2=o2=a2=i2=r2=0,u2=l2=null,d2=!1,n2=dn(e,t),Cc(),n}function p4(e,t){V=null,j.H=fg,t===yd||t===xd?(t=ef(),Y=3):t===bd?(t=ef(),Y=4):Y=t===r_?8:typeof t==`object`&&t&&typeof t.then==`function`?6:1,Ty=t,q===null&&(r2=1,wg(e,ml(t,e.current)))}function m4(){var e=tp.current;return e===null?!0:(J&4194048)===J?np===null:(J&62914560)===J||J&536870912?e===np:!1}function h4(){var e=j.H;return j.H=fg,e===null?fg:e}function g4(){var e=j.A;return j.A=Cy,e}function _4(){r2=4,Ey||(J&4194048)!==J&&tp.current!==null||(e2=!0),!(i2&0x7ffffff)&&!(a2&0x7ffffff)||K===null||l4(K,J,s2,!1)}function v4(e,t,n){var r=G;G|=2;var i=h4(),a=g4();(K!==e||J!==t)&&(h2=null,f4(e,t)),t=!1;var o=r2;e:do try{if(Y!==0&&q!==null){var s=q,c=Ty;switch(Y){case 8:d4(),o=6;break e;case 3:case 2:case 9:case 6:tp.current===null&&(t=!0);var l=Y;if(Y=0,Ty=null,w4(e,s,c,l),n&&e2){o=0;break e}break;default:l=Y,Y=0,Ty=null,w4(e,s,c,l)}}y4(),o=r2;break}catch(t){p4(e,t)}while(1);return t&&e.shellSuspendCounter++,hu=mu=null,G=r,j.H=i,j.A=a,q===null&&(K=null,J=0,Cc()),o}function y4(){for(;q!==null;)S4(q)}function b4(e,t){var n=G;G|=2;var r=h4(),i=g4();K!==e||J!==t?(h2=null,m2=_t()+500,f4(e,t)):e2=un(e,t);e:do try{if(Y!==0&&q!==null){t=q;var a=Ty;t:switch(Y){case 1:Y=0,Ty=null,w4(e,t,a,1);break;case 2:case 9:if(Cd(a)){Y=0,Ty=null,C4(t);break}t=function(){Y!==2&&Y!==9||K!==e||(Y=7),S3(e)},a.then(t,t);break e;case 3:Y=7;break e;case 4:Y=5;break e;case 7:Cd(a)?(Y=0,Ty=null,C4(t)):(Y=0,Ty=null,w4(e,t,a,7));break;case 5:var o=null;switch(q.tag){case 26:o=q.memoizedState;case 5:case 27:var c=q;if(o?o5(o):c.stateNode.complete){Y=0,Ty=null;var l=c.sibling;if(l!==null)q=l;else{var u=c.return;u===null?q=null:(q=u,T4(u))}break t}}Y=0,Ty=null,w4(e,t,a,5);break;case 6:Y=0,Ty=null,w4(e,t,a,6);break;case 8:d4(),r2=6;break e;default:throw Error(s(462))}}x4();break}catch(t){p4(e,t)}while(1);return hu=mu=null,j.H=r,j.A=i,G=n,q===null?(K=null,J=0,Cc(),r2):0}function x4(){for(;q!==null&&!ht();)S4(q)}function S4(e){var t=u1(e.alternate,e,n2);e.memoizedProps=e.pendingProps,t===null?T4(e):q=t}function C4(e){var t=e,n=t.alternate;switch(t.tag){case 15:case 0:t=__(n,t,t.pendingProps,t.type,void 0,J);break;case 11:t=__(n,t,t.pendingProps,t.type.render,t.ref,J);break;case 5:nm(t);var r=t;r===nu&&(B?(cu(r),r.tag===5&&r.stateNode!=null&&(z=r.stateNode)):(cu(r),B=!0));default:v1(n,t),t=q=sl(t,n2),t=u1(n,t,n2)}e.memoizedProps=e.pendingProps,t===null?T4(e):q=t}function w4(e,t,n,r){hu=mu=null,nm(t),nf=null,rf=0;var i=t.return;try{if(n_(e,i,t,n,J)){r2=1,wg(e,ml(n,e.current)),q=null;return}}catch(t){if(i!==null)throw q=i,t;r2=1,wg(e,ml(n,e.current)),q=null;return}t.flags&32768?(B||r===1?e=!0:e2||J&536870912?e=!1:(Ey=e=!0,(r===2||r===9||r===3||r===6)&&(r=tp.current)!==null&&r.tag===13&&(r.flags|=16384)),E4(t,e)):T4(t)}function T4(e){var t=e;do{if(t.flags&32768){E4(t,Ey);return}e=t.return;var n=g1(t.alternate,t,n2);if(n!==null){q=n;return}if((t=t.sibling)!==null){q=t;return}q=t=e}while(t!==null);r2===0&&(r2=5)}function E4(e,t){do{var n=_1(e.alternate,e);if(n!==null){n.flags&=32767,q=n;return}if((n=e.return)!==null&&(n.flags|=32768,n.subtreeFlags=0,n.deletions=null),!t&&(e=e.sibling)!==null){q=e;return}q=e=n}while(e!==null);r2=6,q=null}function e3(e,t,n,r,i,a,o,c,l,u,d,f){e.cancelPendingCommit=null;do c3();while(_2!==0);if(G&6)throw Error(s(327));if(t!==null){if(t===e.current)throw Error(s(177));e===K&&(q=K=null,J=0),y2=t,v2=e,b2=n,S2=i,C2=r,t3(e,t,n,o,c,l,f)}}function t3(e,t,n,r,i,a,o){var s=t.lanes|t.childLanes;if(x2=s,s|=Sc,gn(e,n,s,r,i,a),T2=null,(n&335544064)===n?(E2=function(e){var t=e.transitionTypes;return e.transitionTypes=null,t}(e),r=10262):(E2=null,r=10256),(t.subtreeFlags&r)!==0||(t.flags&r)!==0?(e.callbackNode=null,e.callbackPriority=0,function(e,t){return pt(e,t)}(xt,function(){return l3(),null})):(e.callbackNode=null,e.callbackPriority=0),u0=!1,r=!!(t.flags&13878),t.subtreeFlags&13878||r){r=j.T,j.T=null,i=M.p,M.p=2,a=G,G|=4;try{dv(e,t,n)}finally{G=a,M.p=i,j.T=r}}_2=1,u0?w2=Eb(o,e.containerInfo,E2,i3,a3,r3,o3,l3,n3,null,null):(i3(),a3(),o3())}function n3(e){_2!==0&&(0,v2.onRecoverableError)(e,{componentStack:null})}function r3(){_2===3&&(_2=0,ay(y2,v2),_2=4)}function i3(){if(_2===1){_2=0;var e=v2,t=y2,n=b2,r=!!(t.flags&13878);if(t.subtreeFlags&13878||r){r=j.T,j.T=null;var i=M.p;M.p=2;var a=G;G|=4;try{cv=lv=!1,ty(t,e,n),n=rb;var o=ys(e.containerInfo),s=n.focusedElem,c=n.selectionRange;if(o!==s&&s&&s.ownerDocument&&vs(s.ownerDocument.documentElement,s)){if(c!==null&&bs(s)){var l=c.start,u=c.end;if(u===void 0&&(u=l),`selectionStart`in s)s.selectionStart=l,s.selectionEnd=Math.min(u,s.value.length);else{var d=s.ownerDocument||document,f=d&&d.defaultView||window;if(f.getSelection){var p=f.getSelection(),m=s.textContent.length,h=Math.min(c.start,m),g=c.end===void 0?h:Math.min(c.end,m);!p.extend&&h>g&&(o=g,g=h,h=o);var _=_s(s,h),v=_s(s,g);if(_&&v&&(p.rangeCount!==1||p.anchorNode!==_.node||p.anchorOffset!==_.offset||p.focusNode!==v.node||p.focusOffset!==v.offset)){var y=d.createRange();y.setStart(_.node,_.offset),p.removeAllRanges(),h>g?(p.addRange(y),p.extend(v.node,v.offset)):(y.setEnd(v.node,v.offset),p.addRange(y))}}}}for(d=[],p=s;p=p.parentNode;)p.nodeType===1&&d.push({element:p,left:p.scrollLeft,top:p.scrollTop});for(typeof s.focus==`function`&&s.focus(),s=0;s<d.length;s++){var b=d[s];b.element.scrollLeft=b.left,b.element.scrollTop=b.top}}E5=!!nb,rb=nb=null}finally{G=a,M.p=i,j.T=r}}e.current=t,_2=2}}function a3(){if(_2===2){_2=0;var e=v2,t=y2,n=!!(t.flags&8772);if(t.subtreeFlags&8772||n){n=j.T,j.T=null;var r=M.p;M.p=2;var i=G;G|=4;try{pv(e,t.alternate,t)}finally{G=i,M.p=r,j.T=n}}_2=3}}function o3(){if(_2===4||_2===3){_2=0;var e=w2;w2=null,gt();var t=v2,n=y2,r=b2,i=C2,a=(r&335544064)===r?10262:10256;if((n.subtreeFlags&a)!==0||(n.flags&a)!==0?_2=5:(_2=0,y2=v2=null,s3(t,t.pendingLanes)),(a=t.pendingLanes)===0&&(g2=null),xn(r),n=n.stateNode,en&&typeof en.onCommitFiberRoot==`function`)try{en.onCommitFiberRoot(Et,n,void 0,(n.current.flags&128)==128)}catch{}if(i!==null){n=j.T,a=M.p,M.p=2,j.T=null;try{for(var o=t.onRecoverableError,s=0;s<i.length;s++){var c=i[s];o(c.value,{componentStack:c.stack})}}finally{j.T=n,M.p=a}}if(i=T2,o=E2,E2=null,i!==null&&(T2=null,o===null&&(o=[]),e!==null))for(c=0;c<i.length;c++)(n=(0,i[c])(o))!==void 0&&e.finished.finally(n);b2&3&&c3(),S3(t),a=t.pendingLanes,r&261930&&a&42?t===t4?e4++:(e4=0,t4=t):(e4=0,t4=null),C3(0,!1)}}function s3(e,t){(e.pooledCacheLanes&=t)===0&&(t=e.pooledCache)!=null&&(e.pooledCache=null,id(t))}function c3(){return w2!==null&&(w2.skipTransition(),w2=null),i3(),a3(),o3(),l3()}function l3(){if(_2!==5)return!1;var e=v2,t=x2;x2=0;var n=xn(b2),r=j.T,i=M.p;try{M.p=32>n?32:n,j.T=null,n=S2,S2=null;var a=v2,o=b2;if(_2=0,y2=v2=null,b2=0,G&6)throw Error(s(331));var c=G;if(G|=4,by(a.current),fy(a,a.current,o,n),G=c,C3(0,!1),en&&typeof en.onPostCommitFiberRoot==`function`)try{en.onPostCommitFiberRoot(Et,a)}catch{}return!0}finally{M.p=i,j.T=r,s3(e,t)}}function u3(e,t,n){t=ml(n,t),t=Eg(e.stateNode,t,2),(e=hf(e,t,2))!==null&&(hn(e,2),S3(e))}function X(e,t,n){if(e.tag===3)u3(e,e,n);else for(;t!==null;){if(t.tag===3){u3(t,e,n);break}if(t.tag===1){var r=t.stateNode;if(typeof t.type.getDerivedStateFromError==`function`||typeof r.componentDidCatch==`function`&&(g2===null||!g2.has(r))){e=ml(n,e),n=e_(2),(r=hf(t,n,2))!==null&&(t_(n,r,t,e),hn(r,2),S3(r));break}}t=t.return}}function d3(e,t,n){var r=e.pingCache;if(r===null){r=e.pingCache=new wy;var i=new Set;r.set(t,i)}else(i=r.get(t))===void 0&&(i=new Set,r.set(t,i));i.has(n)||(t2=!0,i.add(n),e=f3.bind(null,e,t,n),t.then(e,e))}function f3(e,t,n){var r=e.pingCache;r!==null&&r.delete(t),e.pingedLanes|=e.suspendedLanes&n,e.warmLanes&=~n,K===e&&(J&n)===n&&(r2===4||r2===3&&(J&62914560)===J&&300>_t()-f2?G&2?o2|=n:f4(e,0):o2|=n,c2===J&&(c2=0)),S3(e)}function p3(e,t){t===0&&(t=pn()),(e=Ec(e,t))!==null&&(hn(e,t),S3(e))}function m3(e){var t=e.memoizedState,n=0;t!==null&&(n=t.retryLane),p3(e,n)}function h3(e,t){var n=0;switch(e.tag){case 31:case 13:var r=e.stateNode,i=e.memoizedState;i!==null&&(n=i.retryLane);break;case 19:r=e.stateNode;break;case 22:r=e.stateNode._retryCache;break;default:throw Error(s(314))}r!==null&&r.delete(t),p3(e,n)}var g3=null,_3=null,v3=!1,y3=!1,b3=!1,x3=0;function S3(e){e!==_3&&e.next===null&&(_3===null?g3=_3=e:_3=_3.next=e),y3=!0,v3||(v3=!0,mb(function(){G&6?pt(yt,w3):T3()}))}function C3(e,t){if(!b3&&y3){b3=!0;do for(var n=!1,r=g3;r!==null;){if(!t){if(e!==0){var i=r.pendingLanes;if(i===0)var a=0;else{var o=r.suspendedLanes,s=r.pingedLanes;a=(1<<31-nn(42|e)+1)-1,a&=i&~(o&~s),a=a&0xc000095?a&0xc000095|1:a?a|2:0}a!==0&&(n=!0,t6(r,a))}else a=J,!((a=P(r,r===K?a:0,r.cancelPendingCommit!==null||r.timeoutHandle!==-1))&3)||un(r,a)||(n=!0,t6(r,a))}r=r.next}while(n);b3=!1}}function w3(){T3()}function T3(){y3=v3=!1;var e=0;x3!==0&&function(){var e=window.event;return e&&e.type===`popstate`?e!==lb&&(lb=e,!0):(lb=null,!1)}()&&(e=x3);for(var t=_t(),n=null,r=g3;r!==null;){var i=r.next,a=E3(r,t);a===0?(r.next=null,n===null?g3=i:n.next=i,i===null&&(_3=n)):(n=r,(e!==0||a&3)&&(y3=!0)),r=i}_2!==0&&_2!==5||C3(e,!1),x3!==0&&(x3=0)}function E3(e,t){for(var n=e.suspendedLanes,r=e.pingedLanes,i=e.expirationTimes,a=e.pendingLanes&-62914561;0<a;){var o=31-nn(a),s=1<<o,c=i[o];c===-1?((s&n)===0||(s&r)!==0)&&(i[o]=fn(s,t)):c<=t&&(e.expiredLanes|=s),a&=~s}if(t=K,n=J,n=P(e,e===t?n:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),r=e.callbackNode,n===0||e===t&&(Y===2||Y===9)||e.cancelPendingCommit!==null)return r!==null&&r!==null&&mt(r),e.callbackNode=null,e.callbackPriority=0;if(!(n&3)||un(e,n)){if((t=n&-n)===e.callbackPriority)return t;switch(r!==null&&mt(r),xn(n)){case 2:case 8:n=bt;break;case 32:n=xt;break;case 268435456:n=Ct;break;default:n=xt}return r=e6.bind(null,e),n=pt(n,r),e.callbackPriority=t,e.callbackNode=n,t}return r!==null&&r!==null&&mt(r),e.callbackPriority=2,e.callbackNode=null,2}function e6(e,t){if(_2!==0&&_2!==5)return e.callbackNode=null,e.callbackPriority=0,null;var n=e.callbackNode;if(c3()&&e.callbackNode!==n)return null;var r=J;return(r=P(e,e===K?r:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1))===0?null:(o4(e,r,t),E3(e,_t()),e.callbackNode!=null&&e.callbackNode===n?e6.bind(null,e):null)}function t6(e,t){if(c3())return null;o4(e,t,!0)}function n6(){if(x3===0){var e=ld;e===0&&(e=on,!((on<<=1)&261888)&&(on=256)),x3=e}return x3}function r6(e){return e==null||typeof e==`symbol`||typeof e==`boolean`?null:typeof e==`function`?e:vi(e)}function i6(e,t,n,r,i){if(t===`submit`&&n&&n.stateNode===i){var a=r6((i[En]||null).action),o=r.submitter;o&&(t=(t=o[En]||null)?r6(t.formAction):o.getAttribute(`formAction`))!==null&&(a=t,o=null);var s=new pa(`action`,`action`,null,r,i);e.push({event:s,listeners:[{instance:null,listener:function(){if(r.defaultPrevented){if(x3!==0){var e=new FormData(i,o);Th(n,{pending:!0,data:e,method:i.method,action:a},null,e)}}else typeof a==`function`&&(s.preventDefault(),e=new FormData(i,o),Th(n,{pending:!0,data:e,method:i.method,action:a},a,e))},currentTarget:i}]})}}for(var a6=0;a6<pc.length;a6++){var o6=pc[a6];mc(o6.toLowerCase(),`on`+(o6[0].toUpperCase()+o6.slice(1)))}mc(ac,`onAnimationEnd`),mc(oc,`onAnimationIteration`),mc(sc,`onAnimationStart`),mc(`dblclick`,`onDoubleClick`),mc(`focusin`,`onFocus`),mc(`focusout`,`onBlur`),mc(cc,`onTransitionRun`),mc(lc,`onTransitionStart`),mc(uc,`onTransitionCancel`),mc(dc,`onTransitionEnd`),_r(`onMouseEnter`,[`mouseout`,`mouseover`]),_r(`onMouseLeave`,[`mouseout`,`mouseover`]),_r(`onPointerEnter`,[`pointerout`,`pointerover`]),_r(`onPointerLeave`,[`pointerout`,`pointerover`]),gr(`onChange`,`change click focusin focusout input keydown keyup selectionchange`.split(` `)),gr(`onSelect`,`focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange`.split(` `)),gr(`onBeforeInput`,[`compositionend`,`keypress`,`textInput`,`paste`]),gr(`onCompositionEnd`,`compositionend focusout keydown keypress keyup mousedown`.split(` `)),gr(`onCompositionStart`,`compositionstart focusout keydown keypress keyup mousedown`.split(` `)),gr(`onCompositionUpdate`,`compositionupdate focusout keydown keypress keyup mousedown`.split(` `));var s6=`abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting`.split(` `),c6=new Set(`beforetoggle cancel close invalid load scroll scrollend toggle`.split(` `).concat(s6));function l6(e,t){t=!!(t&4);for(var n=0;n<e.length;n++){var r=e[n],i=r.event;r=r.listeners;e:{var a=void 0;if(t)for(var o=r.length-1;0<=o;o--){var s=r[o],c=s.instance,l=s.currentTarget;if(s=s.listener,c!==a&&i.isPropagationStopped())break e;a=s,i.currentTarget=l;try{a(i)}catch(e){yc(e)}i.currentTarget=null,a=c}else for(o=0;o<r.length;o++){if(s=r[o],c=s.instance,l=s.currentTarget,s=s.listener,c!==a&&i.isPropagationStopped())break e;a=s,i.currentTarget=l;try{a(i)}catch(e){yc(e)}i.currentTarget=null,a=c}}}}function Z(e,t){var n=t[tr];n===void 0&&(n=t[tr]=new Set);var r=e+`__bubble`;n.has(r)||(p6(t,e,2,!1),n.add(r))}function u6(e,t,n){var r=0;t&&(r|=4),p6(n,e,r,t)}var d6=`_reactListening`+Math.random().toString(36).slice(2);function f6(e){if(!e[d6]){e[d6]=!0,mr.forEach(function(t){t!==`selectionchange`&&(c6.has(t)||u6(t,!1,e),u6(t,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[d6]||(t[d6]=!0,u6(`selectionchange`,!1,t))}}function p6(e,t,n,r){switch(o7(t)){case 2:var i=e7;break;case 8:i=t7;break;default:i=n7}n=i.bind(null,t,n,e),i=void 0,!na||t!==`touchstart`&&t!==`touchmove`&&t!==`wheel`||(i=!0),r?i===void 0?e.addEventListener(t,n,!0):e.addEventListener(t,n,{capture:!0,passive:i}):i===void 0?e.addEventListener(t,n,!1):e.addEventListener(t,n,{passive:i})}function m6(e,t,n,r,i){var a=r;if(!(t&1)&&!(t&2)&&r!==null)e:for(;;){if(r===null)return;var o=r.tag;if(o===3||o===4){var s=r.stateNode.containerInfo;if(s===i)break;if(o===4)for(o=r.return;o!==null;){var l=o.tag;if((l===3||l===4)&&o.stateNode.containerInfo===i)return;o=o.return}for(;s!==null;){if((o=cr(s))===null)return;if((l=o.tag)===5||l===6||l===26||l===27){r=a=o;continue e}s=s.parentNode}}r=r.return}Ei(function(){var r=a,i=xi(n),o=[];e:{var s=fc.get(e);if(s!==void 0){var l=pa,u=e;switch(e){case`keypress`:if(ca(n)===0)break e;case`keydown`:case`keyup`:l=io;break;case`focusin`:u=`focus`,l=Sa;break;case`focusout`:u=`blur`,l=Sa;break;case`beforeblur`:case`afterblur`:l=Sa;break;case`click`:if(n.button===2)break e;case`auxclick`:case`dblclick`:case`mousedown`:case`mousemove`:case`mouseup`:case`mouseout`:case`mouseover`:case`contextmenu`:l=ba;break;case`drag`:case`dragend`:case`dragenter`:case`dragexit`:case`dragleave`:case`dragover`:case`dragstart`:case`drop`:l=xa;break;case`touchcancel`:case`touchend`:case`touchmove`:case`touchstart`:l=so;break;case ac:case oc:case sc:l=Ca;break;case dc:l=co;break;case`scroll`:case`scrollend`:l=ha;break;case`wheel`:l=lo;break;case`copy`:case`cut`:case`paste`:l=wa;break;case`gotpointercapture`:case`lostpointercapture`:case`pointercancel`:case`pointerdown`:case`pointermove`:case`pointerout`:case`pointerover`:case`pointerup`:l=ao;break;case`submit`:l=oo;break;case`toggle`:case`beforetoggle`:l=uo}var d=!!(t&4),f=!d&&(e===`scroll`||e===`scrollend`),p=d?s===null?null:s+`Capture`:s;d=[];for(var m=r,h;m!==null;){var g=m;if(h=g.stateNode,(g=g.tag)!==5&&g!==26&&g!==27||h===null||p===null||(g=ea(m,p))!=null&&d.push(h6(m,g,h)),f)break;m=m.return}0<d.length&&(s=new l(s,u,null,n,i),o.push({event:s,listeners:d}))}}if(!(t&7)){e:{if(l=e===`mouseover`||e===`pointerover`,s=e===`mouseout`||e===`pointerout`,l&&n!==bi&&(u=n.relatedTarget||n.fromElement)&&(cr(u)||u[er]))break e;(s||l)&&(u=i.window===i?i:(l=i.ownerDocument)?l.defaultView||l.parentWindow:window,s?(l=n.relatedTarget||n.toElement,s=r,(l=l?cr(l):null)!==null&&(f=c(l),d=l.tag,l!==f||d!==5&&d!==27&&d!==6)&&(l=null)):(s=null,l=r),s!==l&&(d=ba,g=`onMouseLeave`,p=`onMouseEnter`,m=`mouse`,(e===`pointerout`||e===`pointerover`)&&(d=ao,g=`onPointerLeave`,p=`onPointerEnter`,m=`pointer`),f=s==null?u:ur(s),h=l==null?u:ur(l),u=new d(g,m+`leave`,s,n,i),u.target=f,u.relatedTarget=h,g=null,cr(i)===r&&(d=new d(p,m+`enter`,l,n,i),d.target=h,d.relatedTarget=f,g=d),f=g,d=s&&l?T(s,l,_6):null,s!==null&&v6(o,u,s,d,!1),l!==null&&f!==null&&v6(o,f,l,d,!0)))}e:{if(s=r?ur(r):window,(l=s.nodeName&&s.nodeName.toLowerCase())===`select`||l===`input`&&s.type===`file`)var _=rs;else if(wo(s)){if(is)_=R;else{_=ds;var v=us}}else!(l=s.nodeName)||l.toLowerCase()!==`input`||s.type!==`checkbox`&&s.type!==`radio`?r&&hi(r.elementType)&&(_=rs):_=fs;if(_&&=_(e,r)){To(o,_,n,i);break e}v&&v(e,s,r)}switch(v=r?ur(r):window,e){case`focusin`:(wo(v)||v.contentEditable===`true`)&&(Ss=v,Cs=r,ws=null);break;case`focusout`:ws=Cs=Ss=null;break;case`mousedown`:Ts=!0;break;case`contextmenu`:case`mouseup`:case`dragend`:Ts=!1,Es(o,n,i);break;case`selectionchange`:if(xs)break;case`keydown`:case`keyup`:Es(o,n,i)}var y;if(po)e:{switch(e){case`compositionstart`:var b=`onCompositionStart`;break e;case`compositionend`:b=`onCompositionEnd`;break e;case`compositionupdate`:b=`onCompositionUpdate`;break e}b=void 0}else bo?L(e,n)&&(b=`onCompositionEnd`):e===`keydown`&&n.keyCode===229&&(b=`onCompositionStart`);b&&(go&&n.locale!==`ko`&&(bo||b!==`onCompositionStart`?b===`onCompositionEnd`&&bo&&(y=sa()):(ia=i,aa=`value`in ia?ia.value:ia.textContent,bo=!0)),v=g6(r,b),0<v.length&&(b=new Ta(b,e,null,n,i),o.push({event:b,listeners:v}),(y||(y=yo(n))!==null)&&(b.data=y))),(y=ho?xo(e,n):So(e,n))&&(b=g6(r,`onBeforeInput`),0<b.length&&(v=new Ta(`onBeforeInput`,`beforeinput`,null,n,i),o.push({event:v,listeners:b}),v.data=y)),i6(o,e,r,n,i)}l6(o,t)})}function h6(e,t,n){return{instance:e,listener:t,currentTarget:n}}function g6(e,t){for(var n=t+`Capture`,r=[];e!==null;){var i=e,a=i.stateNode;if((i=i.tag)!==5&&i!==26&&i!==27||a===null||((i=ea(e,n))!=null&&r.unshift(h6(e,i,a)),(i=ea(e,t))!=null&&r.push(h6(e,i,a))),e.tag===3)return r;e=e.return}return[]}function _6(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5&&e.tag!==27);return e||null}function v6(e,t,n,r,i){for(var a=t._reactName,o=[];n!==null&&n!==r;){var s=n,c=s.alternate,l=s.stateNode;if(s=s.tag,c!==null&&c===r)break;s!==5&&s!==26&&s!==27||l===null||(c=l,i?(l=ea(n,a))!=null&&o.unshift(h6(n,l,c)):i||(l=ea(n,a))!=null&&o.push(h6(n,l,c))),n=n.return}o.length!==0&&e.push({event:t,listeners:o})}var y6=/\r\n?/g,b6=/\u0000|\uFFFD/g;function x6(e){return(typeof e==`string`?e:``+e).replace(y6,`
`).replace(b6,``)}function S6(e,t){return t=x6(t),x6(e)===t}function Q(e,t,n,r,i,a){switch(n){case`children`:if(typeof r==`string`)t===`body`||t===`textarea`&&r===``||di(e,r);else if(typeof r==`number`||typeof r==`bigint`)t!==`body`&&di(e,``+r);else return;break;case`className`:Cr(e,`class`,r);break;case`tabIndex`:Cr(e,`tabindex`,r);break;case`dir`:case`role`:case`viewBox`:case`width`:case`height`:Cr(e,n,r);break;case`style`:mi(e,r,a);return;case`data`:if(t!==`object`){Cr(e,`data`,r);break}case`src`:case`href`:if(r===``&&(t!==`a`||n!==`href`)||r==null||typeof r==`function`||typeof r==`symbol`||typeof r==`boolean`){e.removeAttribute(n);break}r=vi(r),e.setAttribute(n,r);break;case`action`:case`formAction`:if(typeof r==`function`){e.setAttribute(n,`javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')`);break}if(typeof a==`function`&&(n===`formAction`?(t!==`input`&&Q(e,t,`name`,i.name,i,null),Q(e,t,`formEncType`,i.formEncType,i,null),Q(e,t,`formMethod`,i.formMethod,i,null),Q(e,t,`formTarget`,i.formTarget,i,null)):(Q(e,t,`encType`,i.encType,i,null),Q(e,t,`method`,i.method,i,null),Q(e,t,`target`,i.target,i,null))),r==null||typeof r==`symbol`||typeof r==`boolean`){e.removeAttribute(n);break}r=vi(r),e.setAttribute(n,r);break;case`onClick`:r!=null&&(e.onclick=yi);return;case`onScroll`:r!=null&&Z(`scroll`,e);return;case`onScrollEnd`:r!=null&&Z(`scrollend`,e);return;case`dangerouslySetInnerHTML`:if(r!=null){if(typeof r!=`object`||!(`__html`in r))throw Error(s(61));if((n=r.__html)!=null){if(i.children!=null)throw Error(s(60));a?.__html!==n&&(e.innerHTML=n)}}break;case`multiple`:e.multiple=r&&typeof r!=`function`&&typeof r!=`symbol`;break;case`muted`:e.muted=r&&typeof r!=`function`&&typeof r!=`symbol`;break;case`suppressContentEditableWarning`:case`suppressHydrationWarning`:case`defaultValue`:case`defaultChecked`:case`innerHTML`:case`ref`:case`autoFocus`:break;case`xlinkHref`:if(r==null||typeof r==`function`||typeof r==`boolean`||typeof r==`symbol`){e.removeAttribute(`xlink:href`);break}n=vi(r),e.setAttributeNS(`http://www.w3.org/1999/xlink`,`xlink:href`,n);break;case`contentEditable`:case`spellCheck`:case`draggable`:case`value`:case`autoReverse`:case`externalResourcesRequired`:case`focusable`:case`preserveAlpha`:r!=null&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,r):e.removeAttribute(n);break;case`inert`:case`allowFullScreen`:case`async`:case`autoPlay`:case`controls`:case`credentialless`:case`default`:case`defer`:case`disabled`:case`disablePictureInPicture`:case`disableRemotePlayback`:case`formNoValidate`:case`hidden`:case`loop`:case`noModule`:case`noValidate`:case`open`:case`playsInline`:case`readOnly`:case`required`:case`reversed`:case`scoped`:case`seamless`:case`itemScope`:r&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,``):e.removeAttribute(n);break;case`capture`:case`download`:!0===r?e.setAttribute(n,``):!1!==r&&r!=null&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,r):e.removeAttribute(n);break;case`cols`:case`rows`:case`size`:case`span`:r!=null&&typeof r!=`function`&&typeof r!=`symbol`&&!isNaN(r)&&1<=r?e.setAttribute(n,r):e.removeAttribute(n);break;case`rowSpan`:case`start`:r==null||typeof r==`function`||typeof r==`symbol`||isNaN(r)?e.removeAttribute(n):e.setAttribute(n,r);break;case`popover`:Z(`beforetoggle`,e),Z(`toggle`,e),Sr(e,`popover`,r);break;case`xlinkActuate`:wr(e,`http://www.w3.org/1999/xlink`,`xlink:actuate`,r);break;case`xlinkArcrole`:wr(e,`http://www.w3.org/1999/xlink`,`xlink:arcrole`,r);break;case`xlinkRole`:wr(e,`http://www.w3.org/1999/xlink`,`xlink:role`,r);break;case`xlinkShow`:wr(e,`http://www.w3.org/1999/xlink`,`xlink:show`,r);break;case`xlinkTitle`:wr(e,`http://www.w3.org/1999/xlink`,`xlink:title`,r);break;case`xlinkType`:wr(e,`http://www.w3.org/1999/xlink`,`xlink:type`,r);break;case`xmlBase`:wr(e,`http://www.w3.org/XML/1998/namespace`,`xml:base`,r);break;case`xmlLang`:wr(e,`http://www.w3.org/XML/1998/namespace`,`xml:lang`,r);break;case`xmlSpace`:wr(e,`http://www.w3.org/XML/1998/namespace`,`xml:space`,r);break;case`is`:Sr(e,`is`,r);break;case`innerText`:case`textContent`:return;default:if(!(2<n.length)||n[0]!==`o`&&n[0]!==`O`||n[1]!==`n`&&n[1]!==`N`)n=gi.get(n)||n,Sr(e,n,r);else return}I=!0}function C6(e,t,n,r,i,a){switch(n){case`style`:mi(e,r,a);return;case`dangerouslySetInnerHTML`:if(r!=null){if(typeof r!=`object`||!(`__html`in r))throw Error(s(61));if((n=r.__html)!=null){if(i.children!=null)throw Error(s(60));a?.__html!==n&&(e.innerHTML=n)}}break;case`children`:if(typeof r==`string`)di(e,r);else if(typeof r==`number`||typeof r==`bigint`)di(e,``+r);else return;break;case`onScroll`:r!=null&&Z(`scroll`,e);return;case`onScrollEnd`:r!=null&&Z(`scrollend`,e);return;case`onClick`:r!=null&&(e.onclick=yi);return;case`suppressContentEditableWarning`:case`suppressHydrationWarning`:case`innerHTML`:case`ref`:case`innerText`:case`textContent`:return;default:if(!hr.hasOwnProperty(n))e:{if(n[0]===`o`&&n[1]===`n`&&(i=n.endsWith(`Capture`),a=n.slice(2,i?n.length-7:void 0),t=e[En]||null,typeof(t=t==null?null:t[n])==`function`&&e.removeEventListener(a,t,i),typeof r==`function`)){typeof t!=`function`&&t!==null&&(n in e?e[n]=null:e.hasAttribute(n)&&e.removeAttribute(n)),e.addEventListener(a,r,i);break e}I=!0,n in e?e[n]=r:!0===r?e.setAttribute(n,``):Sr(e,n,r)}return}I=!0}function w6(e,t,n){switch(t){case`div`:case`span`:case`svg`:case`path`:case`a`:case`g`:case`p`:case`li`:break;case`img`:Z(`error`,e),Z(`load`,e);var r=!1,i=!1,a;for(a in n)if(n.hasOwnProperty(a)){var o=n[a];if(o!=null)switch(a){case`src`:r=!0;break;case`srcSet`:i=!0;break;case`children`:case`dangerouslySetInnerHTML`:throw Error(s(137,t));default:Q(e,t,a,o,n,null)}}i&&Q(e,t,`srcSet`,n.srcSet,n,null),r&&Q(e,t,`src`,n.src,n,null);return;case`input`:Z(`invalid`,e);var c=a=o=i=null,l=null,u=null;for(r in n)if(n.hasOwnProperty(r)){var d=n[r];if(d!=null)switch(r){case`name`:i=d;break;case`type`:o=d;break;case`checked`:l=d;break;case`defaultChecked`:u=d;break;case`value`:a=d;break;case`defaultValue`:c=d;break;case`children`:case`dangerouslySetInnerHTML`:if(d!=null)throw Error(s(137,t));break;default:Q(e,t,r,d,n,null)}}oi(e,a,c,l,u,o,i,!1);return;case`select`:for(i in Z(`invalid`,e),r=o=a=null,n)if(n.hasOwnProperty(i)&&(c=n[i])!=null)switch(i){case`value`:a=c;break;case`defaultValue`:o=c;break;case`multiple`:r=c;default:Q(e,t,i,c,n,null)}t=a,n=o,e.multiple=!!r,t==null?n!=null&&ci(e,!!r,n,!0):ci(e,!!r,t,!1);return;case`textarea`:for(o in Z(`invalid`,e),a=i=r=null,n)if(n.hasOwnProperty(o)&&(c=n[o])!=null)switch(o){case`value`:r=c;break;case`defaultValue`:i=c;break;case`children`:a=c;break;case`dangerouslySetInnerHTML`:if(c!=null)throw Error(s(91));break;default:Q(e,t,o,c,n,null)}ui(e,r,i,a);return;case`option`:for(l in n)n.hasOwnProperty(l)&&(r=n[l])!=null&&(l===`selected`?e.selected=r&&typeof r!=`function`&&typeof r!=`symbol`:Q(e,t,l,r,n,null));return;case`dialog`:Z(`beforetoggle`,e),Z(`toggle`,e),Z(`cancel`,e),Z(`close`,e);break;case`iframe`:case`object`:Z(`load`,e);break;case`video`:case`audio`:for(r=0;r<s6.length;r++)Z(s6[r],e);break;case`image`:Z(`error`,e),Z(`load`,e);break;case`details`:Z(`toggle`,e);break;case`embed`:case`source`:case`link`:Z(`error`,e),Z(`load`,e);case`area`:case`base`:case`br`:case`col`:case`hr`:case`keygen`:case`meta`:case`param`:case`track`:case`wbr`:case`menuitem`:for(u in n)if(n.hasOwnProperty(u)&&(r=n[u])!=null)switch(u){case`children`:case`dangerouslySetInnerHTML`:throw Error(s(137,t));default:Q(e,t,u,r,n,null)}return;default:if(hi(t)){for(d in n)n.hasOwnProperty(d)&&(r=n[d])!==void 0&&C6(e,t,d,r,n,void 0);return}}for(c in n)n.hasOwnProperty(c)&&(r=n[c])!=null&&Q(e,t,c,r,n,null)}var T6={};function E6(e,t,n,r){switch(t){case`div`:case`span`:case`svg`:case`path`:case`a`:case`g`:case`p`:case`li`:break;case`input`:var i=null,a=null,o=null,c=null,l=null,u=null,d=null;for(m in n){var f=n[m];if(n.hasOwnProperty(m)&&f!=null)switch(m){case`checked`:case`value`:break;case`defaultValue`:l=f;default:r.hasOwnProperty(m)||Q(e,t,m,null,r,f)}}for(var p in r){var m=r[p];if(f=n[p],r.hasOwnProperty(p)&&(m!=null||f!=null))switch(p){case`type`:m!==f&&(I=!0),a=m;break;case`name`:m!==f&&(I=!0),i=m;break;case`checked`:m!==f&&(I=!0),u=m;break;case`defaultChecked`:m!==f&&(I=!0),d=m;break;case`value`:m!==f&&(I=!0),o=m;break;case`defaultValue`:m!==f&&(I=!0),c=m;break;case`children`:case`dangerouslySetInnerHTML`:if(m!=null)throw Error(s(137,t));break;default:m!==f&&Q(e,t,p,m,r,f)}}ai(e,o,c,l,u,d,a,i);return;case`select`:for(a in m=o=c=p=null,n)if(l=n[a],n.hasOwnProperty(a)&&l!=null)switch(a){case`value`:break;case`multiple`:m=l;default:r.hasOwnProperty(a)||Q(e,t,a,null,r,l)}for(i in r)if(a=r[i],l=n[i],r.hasOwnProperty(i)&&(a!=null||l!=null))switch(i){case`value`:a!==l&&(I=!0),p=a;break;case`defaultValue`:a!==l&&(I=!0),c=a;break;case`multiple`:a!==l&&(I=!0),o=a;default:a!==l&&Q(e,t,i,a,r,l)}t=c,n=o,r=m,p==null?!!r!=!!n&&(t==null?ci(e,!!n,n?[]:``,!1):ci(e,!!n,t,!0)):ci(e,!!n,p,!1);return;case`textarea`:for(c in m=p=null,n)if(i=n[c],n.hasOwnProperty(c)&&i!=null&&!r.hasOwnProperty(c))switch(c){case`value`:case`children`:break;default:Q(e,t,c,null,r,i)}for(o in r)if(i=r[o],a=n[o],r.hasOwnProperty(o)&&(i!=null||a!=null))switch(o){case`value`:i!==a&&(I=!0),p=i;break;case`defaultValue`:i!==a&&(I=!0),m=i;break;case`children`:break;case`dangerouslySetInnerHTML`:if(i!=null)throw Error(s(91));break;default:i!==a&&Q(e,t,o,i,r,a)}li(e,p,m);return;case`option`:for(var h in n)p=n[h],n.hasOwnProperty(h)&&p!=null&&!r.hasOwnProperty(h)&&(h===`selected`?e.selected=!1:Q(e,t,h,null,r,p));for(l in r)p=r[l],m=n[l],r.hasOwnProperty(l)&&p!==m&&(p!=null||m!=null)&&(l===`selected`?(p!==m&&(I=!0),e.selected=p&&typeof p!=`function`&&typeof p!=`symbol`):Q(e,t,l,p,r,m));return;case`img`:case`link`:case`area`:case`base`:case`br`:case`col`:case`embed`:case`hr`:case`keygen`:case`meta`:case`param`:case`source`:case`track`:case`wbr`:case`menuitem`:for(var g in n)p=n[g],n.hasOwnProperty(g)&&p!=null&&!r.hasOwnProperty(g)&&Q(e,t,g,null,r,p);for(u in r)if(p=r[u],m=n[u],r.hasOwnProperty(u)&&p!==m&&(p!=null||m!=null))switch(u){case`children`:case`dangerouslySetInnerHTML`:if(p!=null)throw Error(s(137,t));break;default:Q(e,t,u,p,r,m)}return;default:if(hi(t)){for(var _ in n)p=n[_],n.hasOwnProperty(_)&&p!==void 0&&!r.hasOwnProperty(_)&&C6(e,t,_,void 0,r,p);for(d in r)p=r[d],m=n[d],!r.hasOwnProperty(d)||p===m||p===void 0&&m===void 0||C6(e,t,d,p,r,m);return}}for(var v in n)p=n[v],n.hasOwnProperty(v)&&p!=null&&!r.hasOwnProperty(v)&&Q(e,t,v,null,r,p);for(f in r)p=r[f],m=n[f],!r.hasOwnProperty(f)||p===m||p==null&&m==null||Q(e,t,f,p,r,m)}function eb(e){switch(e){case`css`:case`script`:case`font`:case`img`:case`image`:case`input`:case`link`:return!0;default:return!1}}function tb(){if(typeof performance.getEntriesByType==`function`){for(var e=0,t=0,n=performance.getEntriesByType(`resource`),r=0;r<n.length;r++){var i=n[r],a=i.transferSize,o=i.initiatorType,s=i.duration;if(a&&s&&eb(o)){for(o=0,s=i.responseEnd,r+=1;r<n.length;r++){var c=n[r],l=c.startTime;if(l>s)break;var u=c.transferSize,d=c.initiatorType;u&&eb(d)&&(c=c.responseEnd,o+=u*(c<s?1:(s-l)/(c-l)))}if(--r,t+=8*(a+o)/(i.duration/1e3),e++,10<e)break}}if(0<e)return t/e/1e6}return navigator.connection&&typeof(e=navigator.connection.downlink)==`number`?e:5}var nb=null,rb=null;function ib(e){return e.nodeType===9?e:e.ownerDocument}function ab(e){switch(e){case`http://www.w3.org/2000/svg`:return 1;case`http://www.w3.org/1998/Math/MathML`:return 2;default:return 0}}function ob(e,t){if(e===0)switch(t){case`svg`:return 1;case`math`:return 2;default:return 0}return e===1&&t===`foreignObject`?0:e}function sb(e,t,n,r){return n=ib(n).createElement(e),n[Tn]=r,n[En]=t,w6(n,e,t),fr(n),n}function cb(e,t){return e===`textarea`||e===`noscript`||typeof t.children==`string`||typeof t.children==`number`||typeof t.children==`bigint`||typeof t.dangerouslySetInnerHTML==`object`&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var lb=null,ub=typeof setTimeout==`function`?setTimeout:void 0,db=typeof clearTimeout==`function`?clearTimeout:void 0,fb=typeof Promise==`function`?Promise:void 0,pb=typeof requestAnimationFrame==`function`?requestAnimationFrame:ub,mb=typeof queueMicrotask==`function`?queueMicrotask:fb===void 0?ub:function(e){return fb.resolve(null).then(e).catch(hb)};function hb(e){setTimeout(function(){throw e})}function gb(e){return e===`head`}function _b(e,t){var n=t,r=0;do{var i=n.nextSibling;if(e.removeChild(n),i&&i.nodeType===8){if((n=i.data)===`/$`||n===`/&`){if(r===0){e.removeChild(i),T7(t);return}r--}else if(n===`$`||n===`$?`||n===`$~`||n===`$!`||n===`&`)r++;else if(n===`html`)ux(e.ownerDocument.documentElement);else if(n===`head`){n=e.ownerDocument.head,ux(n);for(var a=n.firstChild;a;){var o=a.nextSibling,s=a.nodeName;a[ar]||s===`SCRIPT`||s===`STYLE`||s===`LINK`&&a.rel.toLowerCase()===`stylesheet`||n.removeChild(a),a=o}}else n===`body`&&ux(e.ownerDocument.body)}n=i}while(n);T7(t)}function vb(e,t){var n=e;e=0;do{var r=n.nextSibling;if(n.nodeType===1?t?(n._stashedDisplay=n.style.display,n.style.display=`none`):(n.style.display=n._stashedDisplay||``,n.getAttribute(`style`)===``&&n.removeAttribute(`style`)):n.nodeType===3&&(t?(n._stashedText=n.nodeValue,n.nodeValue=``):n.nodeValue=n._stashedText||``),r&&r.nodeType===8){if((n=r.data)===`/$`){if(e===0)break;e--}else n!==`$`&&n!==`$?`&&n!==`$~`&&n!==`$!`||e++}n=r}while(n)}function yb(e,t,n){if(t=CSS.escape(t)===t?t:`r-`+btoa(t).replace(/=/g,``),e.style.viewTransitionName=t,n!=null&&(e.style.viewTransitionClass=n),(n=getComputedStyle(e)).display===`inline`){if((t=e.getClientRects()).length===1)var r=1;else for(var i=r=0;i<t.length;i++){var a=t[i];0<a.width&&0<a.height&&r++}r===1&&(e=e.style,e.display=t.length===1?`inline-block`:`block`,e.marginTop=`-`+n.paddingTop,e.marginBottom=`-`+n.paddingBottom)}}function bb(e,t){e=e.style,t=t.style;var n=t==null?null:t.hasOwnProperty(`viewTransitionName`)?t.viewTransitionName:t.hasOwnProperty(`view-transition-name`)?t[`view-transition-name`]:null;e.viewTransitionName=n==null||typeof n==`boolean`?``:(``+n).trim(),n=t==null?null:t.hasOwnProperty(`viewTransitionClass`)?t.viewTransitionClass:t.hasOwnProperty(`view-transition-class`)?t[`view-transition-class`]:null,e.viewTransitionClass=n==null||typeof n==`boolean`?``:(``+n).trim(),e.display===`inline-block`&&(t==null?e.display=e.margin=``:(n=t.display,e.display=n==null||typeof n==`boolean`?``:n,(n=t.margin)==null?(n=t.hasOwnProperty(`marginTop`)?t.marginTop:t[`margin-top`],e.marginTop=n==null||typeof n==`boolean`?``:n,t=t.hasOwnProperty(`marginBottom`)?t.marginBottom:t[`margin-bottom`],e.marginBottom=t==null||typeof t==`boolean`?``:t):e.margin=n))}function xb(e,t,n){return n=n.ownerDocument.defaultView,{rect:e,abs:t.position===`absolute`||t.position===`fixed`,clip:t.clipPath!==`none`||t.overflow!==`visible`||t.filter!==`none`||t.mask!==`none`||t.mask!==`none`||t.borderRadius!==`0px`,view:0<=e.bottom&&0<=e.right&&e.top<=n.innerHeight&&e.left<=n.innerWidth}}function Sb(e){return xb(e.getBoundingClientRect(),getComputedStyle(e),e)}function Cb(e){var t=e.getBoundingClientRect();t=new DOMRect(t.x+2e4,t.y+2e4,t.width,t.height);var n=getComputedStyle(e);return xb(t,n,e)}function wb(e){return e.documentElement.clientHeight}function Tb(e){this.addEventListener(`load`,e),this.addEventListener(`error`,e)}function Eb(e,t,n,r,i,a,o,s,c){var l=t.nodeType===9?t:t.ownerDocument;try{var u=l.startViewTransition({update:function(){var t=l.defaultView,n=t.navigation&&t.navigation.transition,o=l.fonts.status;r();var s=[];if(o===`loaded`&&(wb(l),l.fonts.status===`loading`&&s.push(l.fonts.ready)),o=s.length,e!==null)for(var c=e.suspenseyImages,u=0,d=0;d<c.length;d++){var f=c[d];if(!f.complete){var p=f.getBoundingClientRect();if(0<p.bottom&&0<p.right&&p.top<t.innerHeight&&p.left<t.innerWidth){if((u+=s5(f))>u5){s.length=o;break}f=new Promise(Tb.bind(f)),s.push(f)}}}if(0<s.length)return t=Promise.race([Promise.all(s),new Promise(function(e){return setTimeout(e,500)})]).then(i,i),(n?Promise.allSettled([n.finished,t]):t).then(a,a);if(i(),n)return n.finished.then(a,a);a()},types:n});l.__reactViewTransition=u;var d=[];return u.ready.then(function(){for(var e=l.documentElement.getAnimations({subtree:!0}),t=0;t<e.length;t++){var n=e[t],r=n.effect,i=r.pseudoElement;if(i!=null&&i.startsWith(`::view-transition`)){d.push(n),n=r.getKeyframes();for(var a=i=void 0,s=!0,c=0;c<n.length;c++){var u=n[c],f=u.width;if(i===void 0)i=f;else if(i!==f){s=!1;break}if(f=u.height,a===void 0)a=f;else if(a!==f){s=!1;break}delete u.width,delete u.height,u.transform===`none`&&delete u.transform}s&&i!==void 0&&a!==void 0&&(r.setKeyframes(n),(s=getComputedStyle(r.target,r.pseudoElement)).width!==i||s.height!==a)&&(s=n[0],s.width=i,s.height=a,s=n[n.length-1],s.width=i,s.height=a,r.setKeyframes(n))}}o()},function(e){l.__reactViewTransition===u&&(l.__reactViewTransition=null);try{if(typeof e==`object`&&e)switch(e.name){case`InvalidStateError`:(e.message===`View transition was skipped because document visibility state is hidden.`||e.message===`Skipping view transition because document visibility state has become hidden.`||e.message===`Skipping view transition because viewport size changed.`||e.message===`Transition was aborted because of invalid state`)&&(e=null)}e!==null&&c(e)}finally{r(),i(),o()}}),u.finished.finally(function(){for(var e=0;e<d.length;e++)d[e].cancel();l.__reactViewTransition===u&&(l.__reactViewTransition=null),s()}),u}catch{return r(),i(),o(),null}}function e8(e,t){this._scope=document.documentElement,this._selector=`::view-transition-`+e+`(`+t+`)`}e8.prototype.animate=function(e,t){return t=typeof t==`number`?{duration:t}:E({},t),t.pseudoElement=this._selector,this._scope.animate(e,t)},e8.prototype.getAnimations=function(){for(var e=this._scope,t=this._selector,n=e.getAnimations({subtree:!0}),r=[],i=0;i<n.length;i++){var a=n[i].effect;a!==null&&a.target===e&&a.pseudoElement===t&&r.push(n[i])}return r},e8.prototype.getComputedStyle=function(){return getComputedStyle(this._scope,this._selector)};function t8(e){return{name:e,group:new e8(`group`,e),imagePair:new e8(`image-pair`,e),old:new e8(`old`,e),new:new e8(`new`,e)}}function n8(e){this._fragmentFiber=e,this._observers=this._eventListeners=null}n8.prototype.addEventListener=function(e,t,n){var r=null,i=null;if(!(n!=null&&typeof n!=`boolean`&&(r=n.signal||null)!==null&&r.aborted)){this._eventListeners===null&&(this._eventListeners=[]);var a=this._eventListeners;if(s8(a,e,t,n)===-1){var o=this,s=t;n!=null&&typeof n!=`boolean`&&!0===n.once&&(s=function(r){o.removeEventListener(e,t,n),typeof t==`function`?t.call(this,r):t.handleEvent(r)}),r!==null&&(i=o.removeEventListener.bind(o,e,t,n),r.addEventListener(`abort`,i,{once:!0}),i=r.removeEventListener.bind(r,`abort`,i)),r=a8(n),a.push({type:e,listener:t,optionsOrUseCapture:n,attachedListener:s,cleanup:i}),m(this._fragmentFiber.child,!1,r8,e,s,r)}this._eventListeners=a}};function r8(e,t,n,r){return y(e).addEventListener(t,n,r),!1}n8.prototype.removeEventListener=function(e,t,n){var r=this._eventListeners;if(r!==null&&(t=s8(r,e,t,n))!==-1){var i=r[t];n=i.attachedListener;var a=i.cleanup;i=a8(i.optionsOrUseCapture),m(this._fragmentFiber.child,!1,i8,e,n,i),r.splice(t,1),a!==null&&a()}};function i8(e,t,n,r){return y(e).removeEventListener(t,n,r),!1}function a8(e){return e!=null&&typeof e!=`boolean`&&(!0===e.once||e.signal instanceof AbortSignal)?{capture:e.capture,passive:e.passive}:e}function o8(e){return e==null?`c=0`:typeof e==`boolean`?`c=`+(e?`1`:`0`):`c=`+(e.capture?`1`:`0`)}function s8(e,t,n,r){if(e.length===0)return-1;r=o8(r);for(var i=0;i<e.length;i++){var a=e[i];if(a.type===t&&a.listener===n&&o8(a.optionsOrUseCapture)===r)return i}return-1}n8.prototype.dispatchEvent=function(e){var t=h(this._fragmentFiber);if(t===null)return!0;t=y(t);var n=this._eventListeners;if(n!==null&&0<n.length||!e.bubbles){var r=t.nodeType===9?t.createComment(``):document.createTextNode(``);if(n)for(var i=0;i<n.length;i++){var a=n[i];r.addEventListener(a.type,a.attachedListener,a8(a.optionsOrUseCapture))}if(t.appendChild(r),e=r.dispatchEvent(e),n)for(i=0;i<n.length;i++)a=n[i],r.removeEventListener(a.type,a.attachedListener,a8(a.optionsOrUseCapture));return t.removeChild(r),e}return t.dispatchEvent(e)},n8.prototype.focus=function(e){m(this._fragmentFiber.child,!0,c8,e,void 0,void 0)};function c8(e,t){return e.tag!==6&&(e=y(e),sx(e,t))}n8.prototype.focusLast=function(e){var t=[];m(this._fragmentFiber.child,!0,l8,t,void 0,void 0);for(var n=t.length-1;0<=n&&!c8(t[n],e);n--);};function l8(e,t){return t.push(e),!1}n8.prototype.blur=function(){var e=h(this._fragmentFiber);e!==null&&(e=y(e),(e=ib(e).activeElement)!==null&&m(this._fragmentFiber.child,!1,u8,e,void 0,void 0))};function u8(e,t){return e.tag===6?!1:(e=y(e))===t||e.contains(t)?(t.blur(),!0):!1}n8.prototype.observeUsing=function(e){this._observers===null&&(this._observers=new Set),this._observers.add(e),m(this._fragmentFiber.child,!1,d8,e,void 0,void 0)};function d8(e,t){return e.tag===6||(e=y(e),t.observe(e)),!1}n8.prototype.unobserveUsing=function(e){var t=this._observers;if(t!==null&&t.has(e)){t.delete(e),m(this._fragmentFiber.child,!1,f8,e,void 0,void 0);for(var n=t=0;n<p8.length;n++){var r=p8[n];r.fragmentInstance===this&&r.observer===e?e.unobserve(r.instance):p8[t++]=r}p8.length=t}};function f8(e,t){return e.tag===6||(e=y(e),t.unobserve(e)),!1}var p8=[],m8=!1;function h8(e,t,n){p8.push({fragmentInstance:e,observer:t,instance:n}),m8||(m8=!0,function(e){pb(function(){pb(function(t){return e(t)})})}(function(){m8=!1;var e=p8;p8=[];for(var t=0;t<e.length;t++){var n=e[t];n.observer.unobserve(n.instance)}}))}n8.prototype.getClientRects=function(){var e=[];return m(this._fragmentFiber.child,!1,g8,e,void 0,void 0),e};function g8(e,t){if(e.tag===6){e=e.stateNode;var n=e.ownerDocument.createRange();n.selectNodeContents(e),t.push.apply(t,n.getClientRects())}else e=y(e),t.push.apply(t,e.getClientRects());return!1}n8.prototype.getRootNode=function(e){var t=h(this._fragmentFiber);return t===null?this:y(t).getRootNode(e)},n8.prototype.compareDocumentPosition=function(e){var t=h(this._fragmentFiber);if(t===null)return Node.DOCUMENT_POSITION_DISCONNECTED;var n=[];m(this._fragmentFiber.child,!1,l8,n,void 0,void 0);var r=y(t);if(n.length===0){if(n=r,g(this._fragmentFiber)){e:{for(t=this._fragmentFiber.return;t!==null;){if(t.tag===4){t=t.stateNode.containerInfo;break e}if(t.tag===3||t.tag===5||t.tag===27)break;t=t.return}t=null}t!=null&&(n=t)}t=this._fragmentFiber;var i=r=n.compareDocumentPosition(e);return n===e?i=Node.DOCUMENT_POSITION_CONTAINS:r&Node.DOCUMENT_POSITION_CONTAINED_BY&&((n=_(t)[1])===null?i=Node.DOCUMENT_POSITION_PRECEDING:(e=y(n).compareDocumentPosition(e),i=e===0||e&Node.DOCUMENT_POSITION_FOLLOWING?Node.DOCUMENT_POSITION_FOLLOWING:Node.DOCUMENT_POSITION_PRECEDING)),i|=Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC}t=y(n[0]),i=y(n[n.length-1]);var a=g(this._fragmentFiber)?t.parentElement:r;if(a==null)return Node.DOCUMENT_POSITION_DISCONNECTED;r=a.compareDocumentPosition(t)&Node.DOCUMENT_POSITION_CONTAINED_BY,a=a.compareDocumentPosition(i)&Node.DOCUMENT_POSITION_CONTAINED_BY;var o=t.compareDocumentPosition(e),s=i.compareDocumentPosition(e),c=o&Node.DOCUMENT_POSITION_CONTAINED_BY||s&Node.DOCUMENT_POSITION_CONTAINED_BY;return s=r&&a&&o&Node.DOCUMENT_POSITION_FOLLOWING&&s&Node.DOCUMENT_POSITION_PRECEDING,(t=r&&t===e||a&&i===e||c||s?Node.DOCUMENT_POSITION_CONTAINED_BY:!r&&t===e||!a&&i===e?Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC:o)&Node.DOCUMENT_POSITION_DISCONNECTED||t&Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC||_8(t,this._fragmentFiber,n[0],n[n.length-1],e)?t:Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC};function _8(e,t,n,r,i){var a=cr(i);if(e&Node.DOCUMENT_POSITION_CONTAINED_BY){if(n=!!a)e:{for(;a!==null;){if(a.tag===7&&(a===t||a.alternate===t)){n=!0;break e}a=a.return}n=!1}return n}if(e&Node.DOCUMENT_POSITION_CONTAINS){if(a===null)return a=i.ownerDocument,i===a||i===a.documentElement||i===a.body;e:{for(a=t,t=h(t);a!==null;){if(!(a.tag!==5&&a.tag!==3&&a.tag!==27||a!==t&&a.alternate!==t)){a=!0;break e}a=a.return}a=!1}return a}return e&Node.DOCUMENT_POSITION_PRECEDING?((t=!!a)&&!(t=a===n)&&((t=T(n,a,w))===null?t=!1:(m(t,!0,S,a,n),a=b,b=null,t=a!==null)),t):e&Node.DOCUMENT_POSITION_FOLLOWING?((t=!!a)&&!(t=a===r)&&((t=T(r,a,w))===null?t=!1:(m(t,!0,C,a,r),a=b,x=b=null,t=a!==null)),t):!1}function v8(e,t){var n=e.ownerDocument.createRange();n.selectNodeContents(e),e=n.getBoundingClientRect(),window.scrollTo(window.scrollX+e.left,t?window.scrollY+e.top:window.scrollY+e.bottom-window.innerHeight)}n8.prototype.scrollIntoView=function(e){if(typeof e==`object`)throw Error(s(566));var t=[];m(this._fragmentFiber.child,!1,l8,t,void 0,void 0);var n=!1!==e;if(t.length===0){var r=_(this._fragmentFiber);if((r=n?r[1]||r[0]||h(this._fragmentFiber):r[0]||r[1])===null)return;if(r.tag===6){e=y(r),v8(e,n);return}if((r=y(r)).nodeType!==9){if(r.nodeType===11){(n=`host`in r?r.host:null)!==null&&n.scrollIntoView(e);return}r.scrollIntoView(e)}}for(r=n?t.length-1:0;r!==(n?-1:t.length);){var i=t[r];i.tag===6?(i=y(i),v8(i,n)):y(i).scrollIntoView(e),r+=n?-1:1}};function y8(e,t){return e=y(e),b8(e,t),!1}function b8(e,t){e.reactFragments??=new Set,e.reactFragments.add(t)}function x8(e,t){var n=t._eventListeners;if(n!==null)for(var r=0;r<n.length;r++){var i=n[r];e.addEventListener(i.type,i.attachedListener,a8(i.optionsOrUseCapture))}e.nodeType!==3&&((n=t._observers)!==null&&n.forEach(function(n){for(var r=0,i=0;i<p8.length;i++){var a=p8[i];(a.fragmentInstance!==t||a.observer!==n||a.instance!==e)&&(p8[r++]=a)}p8.length=r,n.observe(e)}),b8(e,t))}function S8(e,t){var n=t._eventListeners;if(n!==null)for(var r=0;r<n.length;r++){var i=n[r];e.removeEventListener(i.type,i.attachedListener,a8(i.optionsOrUseCapture))}e.nodeType!==3&&((n=t._observers)!==null&&n.forEach(function(n){typeof n.rootMargin==`string`?h8(t,n,e):n.unobserve(e)}),e.reactFragments!=null&&e.reactFragments.delete(t))}function C8(e){var t=e.firstChild;for(t&&t.nodeType===10&&(t=t.nextSibling);t;){var n=t;switch(t=t.nextSibling,n.nodeName){case`HTML`:case`HEAD`:case`BODY`:C8(n),sr(n);continue;case`SCRIPT`:case`STYLE`:continue;case`LINK`:if(n.rel.toLowerCase()===`stylesheet`)continue}e.removeChild(n)}}function w8(e,t,n,r){for(;e.nodeType===1;){var i=n;if(e.nodeName.toLowerCase()!==t.toLowerCase()){if(!r&&(e.nodeName!==`INPUT`||e.type!==`hidden`))break}else if(!r){if(t===`input`&&e.type===`hidden`){var a=i.name==null?null:``+i.name;if(i.type===`hidden`&&e.getAttribute(`name`)===a)return e}else return e}else if(!e[ar])switch(t){case`meta`:if(!e.hasAttribute(`itemprop`))break;return e;case`link`:if((a=e.getAttribute(`rel`))===`stylesheet`&&e.hasAttribute(`data-precedence`)||a!==i.rel||e.getAttribute(`href`)!==(i.href==null||i.href===``?null:i.href)||e.getAttribute(`crossorigin`)!==(i.crossOrigin==null?null:i.crossOrigin)||e.getAttribute(`title`)!==(i.title==null?null:i.title))break;return e;case`style`:if(e.hasAttribute(`data-precedence`))break;return e;case`script`:if(((a=e.getAttribute(`src`))!==(i.src==null?null:i.src)||e.getAttribute(`type`)!==(i.type==null?null:i.type)||e.getAttribute(`crossorigin`)!==(i.crossOrigin==null?null:i.crossOrigin))&&a&&e.hasAttribute(`async`)&&!e.hasAttribute(`itemprop`))break;return e;default:return e}if((e=rx(e.nextSibling))===null)break}return null}function T8(e,t,n){if(t===``)return null;for(;e.nodeType!==3;)if((e.nodeType!==1||e.nodeName!==`INPUT`||e.type!==`hidden`)&&!n||(e=rx(e.nextSibling))===null)return null;return e}function E8(e,t){for(;e.nodeType!==8;)if((e.nodeType!==1||e.nodeName!==`INPUT`||e.type!==`hidden`)&&!t||(e=rx(e.nextSibling))===null)return null;return e}function ex(e){return e.data===`$?`||e.data===`$~`}function tx(e){return e.data===`$!`||e.data===`$?`&&e.ownerDocument.readyState!==`loading`}function nx(e,t){var n=e.ownerDocument;if(e.data===`$~`)e._reactRetry=t;else if(e.data!==`$?`||n.readyState!==`loading`)t();else{var r=function(){t(),n.removeEventListener(`DOMContentLoaded`,r)};n.addEventListener(`DOMContentLoaded`,r),e._reactRetry=r}}function rx(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if((t=e.data)===`$`||t===`$!`||t===`$?`||t===`$~`||t===`&`||t===`F!`||t===`F`)break;if(t===`/$`||t===`/&`)return null}}return e}var ix=null;function ax(e){e=e.nextSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n===`/$`||n===`/&`){if(t===0)return rx(e.nextSibling);t--}else n!==`$`&&n!==`$!`&&n!==`$?`&&n!==`$~`&&n!==`&`||t++}e=e.nextSibling}return null}function ox(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n===`$`||n===`$!`||n===`$?`||n===`$~`||n===`&`){if(t===0)return e;t--}else n!==`/$`&&n!==`/&`||t++}e=e.previousSibling}return null}function sx(e,t){function n(){r=!0}if(e.ownerDocument.activeElement===e)return!0;var r=!1;try{e.ownerDocument.addEventListener(`focus`,n,!0),(e.focus||HTMLElement.prototype.focus).call(e,t)}finally{e.ownerDocument.removeEventListener(`focus`,n,!0)}return r}function cx(e,t,n){switch(t=ib(n),e){case`html`:if(!(e=t.documentElement))throw Error(s(452));return e;case`head`:if(!(e=t.head))throw Error(s(453));return e;case`body`:if(!(e=t.body))throw Error(s(454));return e;default:throw Error(s(451))}}function lx(e,t,n){for(var r in n){var i=n[r];n.hasOwnProperty(r)&&i!=null&&Q(e,t,r,null,T6,i)}n.dangerouslySetInnerHTML!=null&&(e.textContent=``),e.onclick===yi&&(e.onclick=null),sr(e)}function ux(e){for(var t=e.attributes;t.length;)e.removeAttributeNode(t[0]);sr(e)}var dx=new Map,fx=new Set;function px(e){if(typeof e.getRootNode==`function`){var t=e.getRootNode();if(t.nodeType===9||t.nodeType===11)return t}return e.nodeType===9?e:e.ownerDocument}var mx=M.d;M.d={f:function(){var e=mx.f(),t=u4();return e||t},r:function(e){var t=lr(e);t!==null&&t.tag===5&&t.type===`form`?eg(t):mx.r(e)},D:function(e){mx.D(e),gx(`dns-prefetch`,e,null)},C:function(e,t){mx.C(e,t),gx(`preconnect`,e,t)},L:function(e,t,n){mx.L(e,t,n);var r=hx;if(r&&e&&t){var i=`link[rel="preload"][as="`+ii(t)+`"]`;t===`image`&&n&&n.imageSrcSet?(i+=`[imagesrcset="`+ii(n.imageSrcSet)+`"]`,typeof n.imageSizes==`string`&&(i+=`[imagesizes="`+ii(n.imageSizes)+`"]`)):i+=`[href="`+ii(e)+`"]`;var a=i;switch(t){case`style`:a=vx(e);break;case`script`:a=Sx(e)}if(!(dx.has(a)||(e=E({rel:`preload`,href:t===`image`&&n&&n.imageSrcSet?void 0:e,as:t},n),dx.set(a,e),r.querySelector(i)!==null||t===`style`&&r.querySelector(yx(a))||t===`script`&&r.querySelector(Cx(a))))){var o=r.createElement(`link`);w6(o,`link`,e),t===`style`&&(o[or]=!0,o.onload=o.onerror=function(){pr(o)}),fr(o),r.head.appendChild(o)}}},m:function(e,t){mx.m(e,t);var n=hx;if(n&&e){var r=t&&typeof t.as==`string`?t.as:`script`,i=`link[rel="modulepreload"][as="`+ii(r)+`"][href="`+ii(e)+`"]`,a=i;switch(r){case`audioworklet`:case`paintworklet`:case`serviceworker`:case`sharedworker`:case`worker`:case`script`:a=Sx(e)}if(!dx.has(a)&&(e=E({rel:`modulepreload`,href:e},t),dx.set(a,e),n.querySelector(i)===null)){switch(r){case`audioworklet`:case`paintworklet`:case`serviceworker`:case`sharedworker`:case`worker`:case`script`:if(n.querySelector(Cx(a)))return}r=n.createElement(`link`),w6(r,`link`,e),fr(r),n.head.appendChild(r)}}},X:function(e,t){mx.X(e,t);var n=hx;if(n&&e){var r=dr(n).hoistableScripts,i=Sx(e),a=r.get(i);a||((a=n.querySelector(Cx(i)))||(e=E({src:e,async:!0},t),(t=dx.get(i))&&e5(e,t),a=n.createElement(`script`),fr(a),w6(a,`link`,e),n.head.appendChild(a)),a={type:`script`,instance:a,count:1,state:null},r.set(i,a))}},S:function(e,t,n){mx.S(e,t,n);var r=hx;if(r&&e){var i=dr(r).hoistableStyles,a=vx(e);t||=`default`;var o=i.get(a);if(!o){var s={loading:0,preload:null};if(o=r.querySelector(yx(a)))s.loading=5;else{e=E({rel:`stylesheet`,href:e,"data-precedence":t},n),(n=dx.get(a))&&Ex(e,n);var c=o=r.createElement(`link`);fr(c),w6(c,`link`,e),c._p=new Promise(function(e,t){c.onload=e,c.onerror=t}),c.addEventListener(`load`,function(){s.loading|=1}),c.addEventListener(`error`,function(){s.loading|=2}),s.loading|=4,Tx(o,t,r)}o={type:`stylesheet`,instance:o,count:1,state:s},i.set(a,o)}}},M:function(e,t){mx.M(e,t);var n=hx;if(n&&e){var r=dr(n).hoistableScripts,i=Sx(e),a=r.get(i);a||((a=n.querySelector(Cx(i)))||(e=E({src:e,async:!0,type:`module`},t),(t=dx.get(i))&&e5(e,t),a=n.createElement(`script`),fr(a),w6(a,`link`,e),n.head.appendChild(a)),a={type:`script`,instance:a,count:1,state:null},r.set(i,a))}}};var hx=typeof document>`u`?null:document;function gx(e,t,n){var r=hx;if(r&&typeof t==`string`&&t){var i=ii(t);i=`link[rel="`+e+`"][href="`+i+`"]`,typeof n==`string`&&(i+=`[crossorigin="`+n+`"]`),fx.has(i)||(fx.add(i),e={rel:e,crossOrigin:n,href:t},r.querySelector(i)===null&&(t=r.createElement(`link`),w6(t,`link`,e),fr(t),r.head.appendChild(t)))}}function _x(e,t,n,r){var i=(i=Ee.current)?px(i):null;if(!i)throw Error(s(446));switch(e){case`meta`:case`title`:return null;case`style`:return typeof n.precedence==`string`&&typeof n.href==`string`?(n=vx(n.href),t=dr(i).hoistableStyles,(r=t.get(n))||(r={type:`style`,instance:null,count:0,state:null},t.set(n,r)),r):{type:`void`,instance:null,count:0,state:null};case`link`:if(n.rel===`stylesheet`&&typeof n.href==`string`&&typeof n.precedence==`string`){e=vx(n.href);var a=dr(i).hoistableStyles,o=a.get(e);if(o||(i=i.ownerDocument||i,o={type:`stylesheet`,instance:null,count:0,state:{loading:0,preload:null}},a.set(e,o),(a=i.querySelector(yx(e)))?a._p||(o.instance=a,o.state.loading=5):((a=dx.get(e))||(a={rel:`preload`,as:`style`,href:n.href,crossOrigin:n.crossOrigin,integrity:n.integrity,media:n.media,hrefLang:n.hrefLang,referrerPolicy:n.referrerPolicy},dx.set(e,a)),xx(i,e,a,o.state))),t&&r===null)throw Error(s(528,``));return o}if(t&&r!==null)throw Error(s(529,``));return null;case`script`:return t=n.async,typeof(n=n.src)==`string`&&t&&typeof t!=`function`&&typeof t!=`symbol`?(n=Sx(n),t=dr(i).hoistableScripts,(r=t.get(n))||(r={type:`script`,instance:null,count:0,state:null},t.set(n,r)),r):{type:`void`,instance:null,count:0,state:null};default:throw Error(s(444,e))}}function vx(e){return`href="`+ii(e)+`"`}function yx(e){return`link[rel="stylesheet"][`+e+`]`}function bx(e){return E({},e,{"data-precedence":e.precedence,precedence:null})}function xx(e,t,n,r){if(t=e.querySelector(`link[rel="preload"][as="style"][`+t+`]`)){if(!0!==t[or]){r.loading=1;return}}else t=e.createElement(`link`),t[or]=!0,t.onload=t.onerror=pr.bind(null,t),w6(t,`link`,n),fr(t),e.head.appendChild(t);r.preload=t,t.addEventListener(`load`,function(){return r.loading|=1}),t.addEventListener(`error`,function(){return r.loading|=2})}function Sx(e){return`[src="`+ii(e)+`"]`}function Cx(e){return`script[async]`+e}function wx(e,t,n){if(t.count++,t.instance===null)switch(t.type){case`style`:var r=e.querySelector(`style[data-href~="`+ii(n.href)+`"]`);if(r)return t.instance=r,fr(r),r;var i=E({},n,{"data-href":n.href,"data-precedence":n.precedence,href:null,precedence:null});return r=(e.ownerDocument||e).createElement(`style`),fr(r),w6(r,`style`,i),Tx(r,n.precedence,e),t.instance=r;case`stylesheet`:i=vx(n.href);var a=e.querySelector(yx(i));if(a)return t.state.loading|=4,t.instance=a,fr(a),a;r=bx(n),(i=dx.get(i))&&Ex(r,i),a=(e.ownerDocument||e).createElement(`link`),fr(a);var o=a;return o._p=new Promise(function(e,t){o.onload=e,o.onerror=t}),w6(a,`link`,r),t.state.loading|=4,Tx(a,n.precedence,e),t.instance=a;case`script`:return a=Sx(n.src),(i=e.querySelector(Cx(a)))?(t.instance=i,fr(i),i):(r=n,(i=dx.get(a))&&(r=E({},n),e5(r,i)),e=e.ownerDocument||e,i=e.createElement(`script`),fr(i),w6(i,`link`,r),e.head.appendChild(i),t.instance=i);case`void`:return null;default:throw Error(s(443,t.type))}else t.type===`stylesheet`&&!(t.state.loading&4)&&(r=t.instance,t.state.loading|=4,Tx(r,n.precedence,e));return t.instance}function Tx(e,t,n){for(var r=n.querySelectorAll(`link[rel="stylesheet"][data-precedence],style[data-precedence]`),i=r.length?r[r.length-1]:null,a=i,o=0;o<r.length;o++){var s=r[o];if(s.dataset.precedence===t)a=s;else if(a!==i)break}a?a.parentNode.insertBefore(e,a.nextSibling):(t=n.nodeType===9?n.head:n).insertBefore(e,t.firstChild)}function Ex(e,t){e.crossOrigin??=t.crossOrigin,e.referrerPolicy??=t.referrerPolicy,e.title??=t.title}function e5(e,t){e.crossOrigin??=t.crossOrigin,e.referrerPolicy??=t.referrerPolicy,e.integrity??=t.integrity}var t5=null;function n5(e,t,n){if(t5===null){var r=new Map,i=t5=new Map;i.set(n,r)}else i=t5,(r=i.get(n))||(r=new Map,i.set(n,r));if(r.has(e))return r;for(r.set(e,null),n=n.getElementsByTagName(e),i=0;i<n.length;i++){var a=n[i];if(!(a[ar]||a[Tn]||e===`link`&&a.getAttribute(`rel`)===`stylesheet`)&&a.namespaceURI!==`http://www.w3.org/2000/svg`){var o=a.getAttribute(t)||``;o=e+o;var s=r.get(o);s?s.push(a):r.set(o,[a])}}return r}function r5(e,t,n){(e=e.ownerDocument||e).head.insertBefore(n,t===`title`?e.querySelector(`head > title`):null)}function i5(e,t,n){if(n===1||t.itemProp!=null)return!1;switch(e){case`meta`:case`title`:return!0;case`style`:if(typeof t.precedence!=`string`||typeof t.href!=`string`||t.href===``)break;return!0;case`link`:if(typeof t.rel!=`string`||typeof t.href!=`string`||t.href===``||t.onLoad||t.onError)break;return t.rel!==`stylesheet`||(e=t.disabled,typeof t.precedence==`string`&&e==null);case`script`:if(t.async&&typeof t.async!=`function`&&typeof t.async!=`symbol`&&!t.onLoad&&!t.onError&&t.src&&typeof t.src==`string`)return!0}return!1}function a5(e,t){return e===`img`&&t.src!=null&&t.src!==``&&t.onLoad==null&&t.loading!==`lazy`}function o5(e){return!(e.type===`stylesheet`&&!(e.state.loading&3))}function s5(e){return(e.width||100)*(e.height||100)*(typeof devicePixelRatio==`number`?devicePixelRatio:1)*.25}function c5(e,t){typeof t.decode==`function`&&(e.imgCount++,t.complete||(e.imgBytes+=s5(t),e.suspenseyImages.push(t)),e=m5.bind(e),t.decode().then(e,e))}function l5(e,t,n,r){if(n.type===`stylesheet`&&(typeof r.media!=`string`||!1!==matchMedia(r.media).matches)&&!(n.state.loading&4)){if(n.instance===null){var i=vx(r.href),a=t.querySelector(yx(i));if(a){typeof(t=a._p)==`object`&&t&&typeof t.then==`function`&&(e.count++,e=p5.bind(e),t.then(e,e)),n.state.loading|=4,n.instance=a,fr(a);return}a=t.ownerDocument||t,r=bx(r),(i=dx.get(i))&&Ex(r,i),a=a.createElement(`link`),fr(a);var o=a;o._p=new Promise(function(e,t){o.onload=e,o.onerror=t}),w6(a,`link`,r),n.instance=a}e.stylesheets===null&&(e.stylesheets=new Map),e.stylesheets.set(n,t),(t=n.state.preload)&&!(n.state.loading&3)&&(e.count++,n=p5.bind(e),t.addEventListener(`load`,n),t.addEventListener(`error`,n))}}var u5=0;function d5(e,t){return e.stylesheets&&e.count===0&&g5(e,e.stylesheets),0<e.count||0<e.imgCount?function(n){var r=setTimeout(function(){if(e.stylesheets&&g5(e,e.stylesheets),e.unsuspend){var t=e.unsuspend;e.unsuspend=null,t()}},6e4+t);0<e.imgBytes&&u5===0&&(u5=62500*tb());var i=setTimeout(function(){if(e.waitingForImages=!1,e.count===0&&(e.stylesheets&&g5(e,e.stylesheets),e.unsuspend)){var t=e.unsuspend;e.unsuspend=null,t()}},(e.imgBytes>u5?50:800)+t);return e.unsuspend=n,function(){e.unsuspend=null,clearTimeout(r),clearTimeout(i)}}:null}function f5(e){if(e.count===0&&(e.imgCount===0||!e.waitingForImages)){if(e.stylesheets)g5(e,e.stylesheets);else if(e.unsuspend){var t=e.unsuspend;e.unsuspend=null,t()}}}function p5(){this.count--,f5(this)}function m5(){this.imgCount--,f5(this)}var h5=null;function g5(e,t){e.stylesheets=null,e.unsuspend!==null&&(e.count++,h5=new Map,t.forEach(_5,e),h5=null,p5.call(e))}function _5(e,t){if(!(t.state.loading&4)){var n=h5.get(e);if(n)var r=n.get(null);else{n=new Map,h5.set(e,n);for(var i=e.querySelectorAll(`link[data-precedence],style[data-precedence]`),a=0;a<i.length;a++){var o=i[a];(o.nodeName===`LINK`||o.getAttribute(`media`)!==`not all`)&&(n.set(o.dataset.precedence,o),r=o)}r&&n.set(null,r)}i=t.instance,o=i.getAttribute(`data-precedence`),(a=n.get(o)||r)===r&&n.set(null,i),n.set(o,i),this.count++,r=p5.bind(this),i.addEventListener(`load`,r),i.addEventListener(`error`,r),a?a.parentNode.insertBefore(i,a.nextSibling):(e=e.nodeType===9?e.head:e).insertBefore(i,e.firstChild),t.state.loading|=4}}var v5={$$typeof:ie,Provider:null,Consumer:null,_currentValue:ye,_currentValue2:ye,_threadCount:0};function y5(e,t,n,r,i,a,o,s,c){this.tag=1,this.containerInfo=e,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=mn(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=mn(0),this.hiddenUpdates=mn(null),this.identifierPrefix=r,this.onUncaughtError=i,this.onCaughtError=a,this.onRecoverableError=o,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=c,this.transitionTypes=null,this.incompleteTransitions=new Map}function b5(e,t,n,r,i,a,o,s,c,l,u,d){return e=new y5(e,t,n,o,c,l,u,d,s),t=1,!0===a&&(t|=24),a=il(3,null,null,t),e.current=a,a.stateNode=e,t=rd(),t.refCount++,e.pooledCache=t,t.refCount++,a.memoizedState={element:r,isDehydrated:n,cache:t},ff(a),e}function x5(e,t,n,r,i,a){i=function(e){return e?e=nl:nl}(i),r.context===null?r.context=i:r.pendingContext=i,r=mf(t),r.payload={element:n},(a=a===void 0?null:a)!==null&&(r.callback=a),(n=hf(e,r,t))!==null&&(a4(n,e,t),gf(n,e,t))}function S5(e,t){if((e=e.memoizedState)!==null&&e.dehydrated!==null){var n=e.retryLane;e.retryLane=n!==0&&n<t?n:t}}function C5(e,t){S5(e,t),(e=e.alternate)&&S5(e,t)}function w5(e){if(e.tag===13||e.tag===31){var t=Ec(e,67108864);t!==null&&a4(t,e,67108864),C5(e,67108864)}}function T5(e){if(e.tag===13||e.tag===31){var t=n4();t=bn(t);var n=Ec(e,t);n!==null&&a4(n,e,t),C5(e,t)}}var E5=!0;function e7(e,t,n,r){var i=j.T;j.T=null;var a=M.p;try{M.p=2,n7(e,t,n,r)}finally{M.p=a,j.T=i}}function t7(e,t,n,r){var i=j.T;j.T=null;var a=M.p;try{M.p=8,n7(e,t,n,r)}finally{M.p=a,j.T=i}}function n7(e,t,n,r){if(E5){var i=r7(r);if(i===null)m6(e,t,r,i7,n),h7(e,r);else if(_7(i,e,t,n,r))r.stopPropagation();else if(h7(e,r),t&4&&-1<m7.indexOf(e)){for(;i!==null;){var a=lr(i);if(a!==null)switch(a.tag){case 3:if((a=a.stateNode).current.memoizedState.isDehydrated){var o=ln(a.pendingLanes);if(o!==0){var s=a;for(s.pendingLanes|=2,s.entangledLanes|=2;o;){var c=1<<31-nn(o);s.entanglements[1]|=c,o&=~c}S3(a),!(G&6)&&(m2=_t()+500,C3(0,!1))}}break;case 31:case 13:(s=Ec(a,2))!==null&&a4(s,a,2),u4(),C5(a,2)}if((a=r7(r))===null&&m6(e,t,r,i7,n),a===i)break;i=a}i!==null&&r.stopPropagation()}else m6(e,t,r,null,n)}}function r7(e){return e=xi(e),a7(e)}var i7=null;function a7(e){if(i7=null,(e=cr(e))!==null){var t=c(e);if(t===null)e=null;else{var n=t.tag;if(n===13){if((e=l(t))!==null)return e;e=null}else if(n===31){if((e=u(t))!==null)return e;e=null}else if(n===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null)}}return i7=e,null}function o7(e){switch(e){case`beforetoggle`:case`cancel`:case`click`:case`close`:case`contextmenu`:case`copy`:case`cut`:case`auxclick`:case`dblclick`:case`dragend`:case`dragstart`:case`drop`:case`focusin`:case`focusout`:case`input`:case`invalid`:case`keydown`:case`keypress`:case`keyup`:case`mousedown`:case`mouseup`:case`paste`:case`pause`:case`play`:case`pointercancel`:case`pointerdown`:case`pointerup`:case`ratechange`:case`reset`:case`seeked`:case`submit`:case`toggle`:case`touchcancel`:case`touchend`:case`touchstart`:case`volumechange`:case`change`:case`selectionchange`:case`textInput`:case`compositionstart`:case`compositionend`:case`compositionupdate`:case`beforeblur`:case`afterblur`:case`beforeinput`:case`blur`:case`fullscreenchange`:case`fullscreenerror`:case`focus`:case`hashchange`:case`popstate`:case`select`:case`selectstart`:return 2;case`drag`:case`dragenter`:case`dragexit`:case`dragleave`:case`dragover`:case`mousemove`:case`mouseout`:case`mouseover`:case`pointermove`:case`pointerout`:case`pointerover`:case`resize`:case`scroll`:case`touchmove`:case`wheel`:case`mouseenter`:case`mouseleave`:case`pointerenter`:case`pointerleave`:return 8;case`message`:switch(vt()){case yt:return 2;case bt:return 8;case xt:case St:return 32;case Ct:return 268435456;default:return 32}default:return 32}}var s7=!1,c7=null,l7=null,u7=null,d7=new Map,f7=new Map,p7=[],m7=`mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset`.split(` `);function h7(e,t){switch(e){case`focusin`:case`focusout`:c7=null;break;case`dragenter`:case`dragleave`:l7=null;break;case`mouseover`:case`mouseout`:u7=null;break;case`pointerover`:case`pointerout`:d7.delete(t.pointerId);break;case`gotpointercapture`:case`lostpointercapture`:f7.delete(t.pointerId)}}function g7(e,t,n,r,i,a){return e===null||e.nativeEvent!==a?(e={blockedOn:t,domEventName:n,eventSystemFlags:r,nativeEvent:a,targetContainers:[i]},t!==null&&(t=lr(t))!==null&&w5(t),e):(e.eventSystemFlags|=r,t=e.targetContainers,i!==null&&t.indexOf(i)===-1&&t.push(i),e)}function _7(e,t,n,r,i){switch(t){case`focusin`:return c7=g7(c7,e,t,n,r,i),!0;case`dragenter`:return l7=g7(l7,e,t,n,r,i),!0;case`mouseover`:return u7=g7(u7,e,t,n,r,i),!0;case`pointerover`:var a=i.pointerId;return d7.set(a,g7(d7.get(a)||null,e,t,n,r,i)),!0;case`gotpointercapture`:return a=i.pointerId,f7.set(a,g7(f7.get(a)||null,e,t,n,r,i)),!0}return!1}function v7(e){var t=cr(e.target);if(t!==null){var n=c(t);if(n!==null){if((t=n.tag)===13){if((t=l(n))!==null){e.blockedOn=t,Cn(e.priority,function(){T5(n)});return}}else if(t===31){if((t=u(n))!==null){e.blockedOn=t,Cn(e.priority,function(){T5(n)});return}}else if(t===3&&n.stateNode.current.memoizedState.isDehydrated){e.blockedOn=n.tag===3?n.stateNode.containerInfo:null;return}}}e.blockedOn=null}function y7(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var n=r7(e.nativeEvent);if(n===null){n=e.nativeEvent;var r=new n.constructor(n.type,n);bi=r,n.target.dispatchEvent(r),bi=null}else return(t=lr(n))!==null&&w5(t),e.blockedOn=n,!1;t.shift()}return!0}function b7(e,t,n){y7(e)&&n.delete(t)}function x7(){s7=!1,c7!==null&&y7(c7)&&(c7=null),l7!==null&&y7(l7)&&(l7=null),u7!==null&&y7(u7)&&(u7=null),d7.forEach(b7),f7.forEach(b7)}function S7(e,n){e.blockedOn===n&&(e.blockedOn=null,s7||(s7=!0,t.unstable_scheduleCallback(t.unstable_NormalPriority,x7)))}var C7=null;function w7(e){C7!==e&&(C7=e,t.unstable_scheduleCallback(t.unstable_NormalPriority,function(){C7===e&&(C7=null);for(var t=0;t<e.length;t+=3){var n=e[t],r=e[t+1],i=e[t+2];if(typeof r!=`function`){if(a7(r||n)===null)continue;break}var a=lr(n);a!==null&&(e.splice(t,3),t-=3,Th(a,{pending:!0,data:i,method:n.method,action:r},r,i))}}))}function T7(e){function t(t){return S7(t,e)}c7!==null&&S7(c7,e),l7!==null&&S7(l7,e),u7!==null&&S7(u7,e),d7.forEach(t),f7.forEach(t);for(var n=0;n<p7.length;n++){var r=p7[n];r.blockedOn===e&&(r.blockedOn=null)}for(;0<p7.length&&(n=p7[0]).blockedOn===null;)v7(n),n.blockedOn===null&&p7.shift();if((n=(e.ownerDocument||e).$$reactFormReplay)!=null)for(r=0;r<n.length;r+=3){var i=n[r],a=n[r+1],o=i[En]||null;if(typeof a==`function`)o||w7(n);else if(o){var s=null;if(a&&a.hasAttribute(`formAction`)){if(i=a,o=a[En]||null)s=o.formAction;else if(a7(i)!==null)continue}else s=o.action;typeof s==`function`?n[r+1]=s:(n.splice(r,3),r-=3),w7(n)}}}function E7(){function e(e){e.canIntercept&&e.info===`react-transition`&&e.intercept({handler:function(){return new Promise(function(e){return i=e})},focusReset:`manual`,scroll:`manual`})}function t(){i!==null&&(i(),i=null),r||setTimeout(n,20)}function n(){if(!r&&!navigation.transition){var e=navigation.currentEntry;e&&e.url!=null&&navigation.navigate(e.url,{state:e.getState(),info:`react-transition`,history:`replace`})}}if(typeof navigation==`object`){var r=!1,i=null;return navigation.addEventListener(`navigate`,e),navigation.addEventListener(`navigatesuccess`,t),navigation.addEventListener(`navigateerror`,t),setTimeout(n,100),function(){r=!0,navigation.removeEventListener(`navigate`,e),navigation.removeEventListener(`navigatesuccess`,t),navigation.removeEventListener(`navigateerror`,t),i!==null&&(i(),i=null)}}}function e9(e){this._internalRoot=e}t9.prototype.render=e9.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(s(409));x5(t.current,n4(),e,t,null,null)},t9.prototype.unmount=e9.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;x5(e.current,2,null,e,null,null),u4(),t[er]=null}};function t9(e){this._internalRoot=e}t9.prototype.unstable_scheduleHydration=function(e){if(e){var t=Sn();e={blockedOn:null,target:e,priority:t};for(var n=0;n<p7.length&&t!==0&&t<p7[n].priority;n++);p7.splice(n,0,e),n===0&&v7(e)}};var n9=r.version;if(n9!==`19.3.1`)throw Error(s(527,n9,`19.3.1`));M.findDOMNode=function(e){var t=e._reactInternals;if(t===void 0)throw typeof e.render==`function`?Error(s(188)):(e=Object.keys(e).join(`,`),Error(s(268,e)));return e=f(t),e=e===null?null:p(e),e=e===null?null:e.stateNode};var r9={bundleType:0,version:`19.3.1`,rendererPackageName:`react-dom`,currentDispatcherRef:j,reconcilerVersion:`19.3.1`};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`){var i9=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!i9.isDisabled&&i9.supportsFiber)try{Et=i9.inject(r9),en=i9}catch{}}e.createRoot=function(e,t){if(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)throw Error(s(299));var n=!1,r=``,i=xg,a=Sg,o=Cg;return t!=null&&(!0===t.unstable_strictMode&&(n=!0),t.identifierPrefix!==void 0&&(r=t.identifierPrefix),t.onUncaughtError!==void 0&&(i=t.onUncaughtError),t.onCaughtError!==void 0&&(a=t.onCaughtError),t.onRecoverableError!==void 0&&(o=t.onRecoverableError)),t=b5(e,1,!1,null,null,n,r,null,i,a,o,E7),e[er]=t.current,f6(e),new e9(t)}})),c=e(((e,t)=>{function n(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`&&typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE==`function`)try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n)}catch(e){console.error(e)}}n(),t.exports=s()})),l=n(),u=c(),d=[`hp`,`atk`,`def`,`mag`,`res`,`spd`,`crit`,`critdmg`,`dodge`],f=[`might`,`grit`,`hustle`,`luck`,`sorcery`],p=[`atk`,`critdmg`,`hp`,`def`,`spd`,`dodge`,`crit`,`goldfind`,`mag`,`res`],m=[`common`,`uncommon`,`rare`,`epic`,`legendary`,`mythic`,`absurd`],h=[`weapon`,`armor`,`trinket`],g=[`ATK`,`DEF`,`HP`,`MAG`,`RES`,`SPD`,`CRIT`,`CRITDMG`,`DODGE`,`ATK_SPD`,`HP_DEF`,`MAG_RES`,`GOLDFIND`],_=[`goblin_grunt`,`slime_intern`,`goblin_shaman`,`skeleton_clerk`,`mimic_accountant`,`imp_marketing`,`ogre_bouncer`,`spider_hr`],v=[`knight`,`mage`,`cleric`,`rogue`,`ranger`,`barbarian`,`bard`,`paladin`],y=[`champion_paladin`,`champion_archmage`,`champion_bard`],b=[`stat_pct`,`heal_after_wave`,`revive_once`,`lifesteal`,`thorns`,`gold_pct`,`souls_pct`,`double_strike_chance`,`shield_start`,`execute_below`],x=[`start`,`minion_room`,`trap`,`vault`,`campfire`,`shrine`,`build`,`card_shrine`,`memo`,`corridor`],S=[`spikes`,`fire_jet`,`ice_floor`,`lightning_rod`,`poison_gas`,`net`],C=[`throwing_stars`,`fireball`,`chain_lightning`,`ice_shard`,`poison_cloud`,`meteor`,`paper_cut`,`arcane_memo`],w=[`burn`,`freeze`,`shock`,`poison`,`bleed`],T=[`basement`,`crypt`,`vault`,`sewer`,`foundry`,`tower`],E=[`gold_gain`,`gold_loss`,`party_heal`,`party_damage`,`party_buff`,`monster_heal`,`trap_upgrade`,`card_draw`,`soul_gain`,`nothing`],ee=[`mini`,`mid`,`final`],te=m,D={common:1,uncommon:1.5,rare:2.2,epic:3.2,legendary:4.6,mythic:6.6,absurd:9.5},ne={common:1,uncommon:1.3,rare:1.7,epic:2.2,legendary:2.9,mythic:3.8,absurd:5},O={common:60,uncommon:25,rare:10,epic:4,legendary:.9,mythic:.1,absurd:0},k={attributeBase:36,attributeGrowth:1.1,rankCostStep:1.6,soulBase:3,soulGrowth:1.15,gearBase:6,gearGrowth:1.07,hireBase:30,hireGrowth:1.45,freeHires:5,monsterLevelGrowth:.03,rankStatMult:1.15,gearLevelGrowth:.1,gearPointGrowth:.02,enemyFloorGrowth:1.07,enemyWaveGrowth:.03,eliteMult:1.5,championMult:2.4,goldPerWave:10,goldFloorGrowth:1.065,soulsPerKill:1,xpPerWave:12,xpFloorGrowth:1.08,dropChance:.35,eliteDropChance:.7,waveHealPct:25,reviveHpPct:25,maxActions:120,specialEvery:3,overtimeAt:60,overtimeDamage:1.5,overtimeHeal:.5},re={might:{atk:4,critdmg:1},grit:{hp:4,def:3},hustle:{spd:1,dodge:.25},luck:{crit:.25,goldfind:3},sorcery:{mag:4,res:3}},ie={atk:2,hp:2,def:2,mag:2,res:2,spd:1,goldfind:2,crit:.5,critdmg:1,dodge:.3},ae=new Set([`crit`,`critdmg`,`dodge`]),oe={crit:100,dodge:60},se=(e,t,n,r,i,a,o,s)=>({hp:e,atk:t,def:n,mag:r,res:i,spd:a,crit:o,critdmg:0,dodge:s}),ce={goblin_grunt:{role:`bruiser`,attack:`physical`,base:se(120,22,10,0,8,100,8,4),special:`double_strike`,unlockRank:1},slime_intern:{role:`tank`,attack:`physical`,base:se(200,12,18,0,14,80,3,2),special:`shield_self`,unlockRank:1,taunt:!0},goblin_shaman:{role:`caster`,attack:`magic`,base:se(90,6,6,24,14,95,5,4),special:`aoe_magic`,unlockRank:1},skeleton_clerk:{role:`support`,attack:`magic`,base:se(100,8,8,18,16,90,3,3),special:`heal_ally`,unlockRank:1},mimic_accountant:{role:`bruiser`,attack:`physical`,base:se(140,26,14,0,8,85,10,2),special:`opening_crit`,unlockRank:2},imp_marketing:{role:`caster`,attack:`magic`,base:se(85,8,6,22,12,115,6,10),special:`weaken`,unlockRank:3},ogre_bouncer:{role:`tank`,attack:`physical`,base:se(260,20,22,0,10,70,4,0),special:`stun_attacker`,unlockRank:4,taunt:!0},spider_hr:{role:`caster`,attack:`physical`,base:se(95,20,8,0,10,110,8,8),special:`poison`,unlockRank:5}},le=[`goblin_grunt`,`slime_intern`,`goblin_shaman`],ue={knight:{role:`tank`,attack:`physical`,base:se(150,14,18,0,10,80,4,2),special:`shield_self`,taunt:!0},mage:{role:`caster`,attack:`magic`,base:se(80,4,5,22,14,95,5,3),special:`aoe_magic`},cleric:{role:`support`,attack:`magic`,base:se(90,8,8,14,14,90,3,3),special:`heal_ally`},rogue:{role:`bruiser`,attack:`physical`,base:se(85,18,6,0,8,125,20,10),special:`double_strike`},ranger:{role:`bruiser`,attack:`physical`,base:se(90,17,7,0,8,105,10,6),special:`pierce`,targetsBack:!0},barbarian:{role:`bruiser`,attack:`physical`,base:se(140,26,4,0,4,85,8,2),special:`rage`},bard:{role:`support`,attack:`magic`,base:se(85,10,6,10,10,100,5,5),special:`haste_party`},paladin:{role:`tank`,attack:`physical`,base:se(150,14,16,0,14,85,4,2),special:`self_heal`,taunt:!0}},de={ATK:{atk:8},DEF:{def:6},HP:{hp:40},MAG:{mag:8},RES:{res:6},SPD:{spd:4},CRIT:{crit:2},CRITDMG:{critdmg:6},DODGE:{dodge:1.5},ATK_SPD:{atk:5,spd:2.5},HP_DEF:{hp:25,def:4},MAG_RES:{mag:5,res:4},GOLDFIND:{goldfind:6}},fe={soulTuning:2,blacksmith:3,overtime:4,businesses:6,board:7,prestige:8,absurdMerge:9},pe=e=>20*e;function me(e,t){let n=`${e.length}:${e}${t.length}:${t}`,r=0x811c9dc5;for(let e=0;e<n.length;e+=1)r^=n.charCodeAt(e),r=Math.imul(r,16777619);return r>>>0}function he(e,t=`default`){let n=me(e,t),r=()=>{n=n+0x6d2b79f5>>>0;let e=n;return e=Math.imul(e^e>>>15,e|1),((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0};return{nextUint32:r,nextFloat:()=>r()/4294967296}}var A={partiesBase:5,partiesGrowth:1.25,partiesCap:10,boardBase:24,boardStep:2,boardMax:40,alarmBase:[8,16,24],alarmMax:[12,24,36],heroBase:1.6,heroHpMult:2.2,tutorialMult:.45,dungeonPower:2,dungeonEscalation:1.15,raidPower:.08,championMult:1.15,lapPower:.05,sizeMult:[0,2.3,1.45,1.15,1],potBase:250,potDungeonGrowth:1.42,potRaidGrowth:.08,championPot:2.5,ticketBase:12,heroGoldPct:8,vaultGrabPct:15,vaultInterestPct:50,vaultHealPct:10,campfireHealPct:25,campfireRevivePct:30,shrineBuffPct:10,theftPct:15,theftCapPots:1,consolationPct:12,replayDifficulty:.7,soulsPerHero:1,soulsDungeonGrowth:1.25,xpPerRaid:30,xpDungeonGrowth:1.25,xpLossMult:.5,heroGearChance:.8,roomLevelBonusPct:4,fortifyPct:25},ge=e=>Math.min(A.partiesCap,Math.round(A.partiesBase*A.partiesGrowth**(Math.min(e,60)-1))),_e=e=>Math.min(A.boardMax,A.boardBase+A.boardStep*(e-1)),ve=e=>T[(e-1)%T.length],j=(e,t)=>e>T.length?`${t} ${`I`.repeat(Math.min(3,Math.ceil(e/T.length)))}`:t,M=(e,t)=>A.heroBase*A.dungeonPower**(e-1)*A.dungeonEscalation**((e-1)*(e-2)/2)*(1+A.raidPower*(t-1)),ye=(e,t,n)=>Math.round(A.potBase*A.potDungeonGrowth**(e-1)*(1+A.potRaidGrowth*(t-1))*(n?A.championPot:1)),be=e=>Math.round(A.ticketBase*A.potDungeonGrowth**(e-1)),xe=(e,t)=>1+4*(e-1)+(t-1),Se={mini:2,mid:3,final:3},Ce=(e,t)=>Math.min(5,Se[e]+[2,5,8].filter(e=>t>=e).length),N=e=>e>=15?3:e>=5?2:1,we=(e,t,n)=>Math.round((e===`minion_room`?30:24)*1.16**(t-1)*1.45**(n-1)),Te=(e,t)=>Math.round(60*1.45**(e-1)*1.25**t),Ee={spikes:{damagePct:9},fire_jet:{damagePct:5,status:`burn`},ice_floor:{damagePct:3,status:`freeze`},lightning_rod:{damagePct:4,status:`shock`},poison_gas:{damagePct:3,status:`poison`},net:{damagePct:2}},et=(e,t)=>Math.min(30,Ee[e].damagePct+.8*(t-1)),tt=e=>Math.round(400*2.4**(e-1)),nt=e=>e>=4?12:8;function rt(e,t,n,r=10,i=1){let a=t/Math.max(1,r),o=200*A.potDungeonGrowth**(e-1)*(1+.05*t)*2**Math.floor(a/25)*(1+.1*n)*st(i);return Number.isFinite(o)?o:2**53-1}var it=(e,t=1)=>3*A.soulsDungeonGrowth**(e-1)*st(t),at=.125,ot=(e,t)=>Math.round(tt(e)*.5*1.32**(t-1)),st=e=>{let t=Math.max(1,Math.floor(e));return(1+.25*(t-1))*2**Math.floor(t/10)},ct=e=>Math.round(2*1.25**(e-1)),lt={trapHit:1,battle:3,heroDowned:5},ut={firstClearBase:25,firstClearPerDungeon:5,champion:10,promotion:20},dt=e=>ut.firstClearBase+ut.firstClearPerDungeon*e,ft=e=>20*A.xpDungeonGrowth**(e-1),pt=[1,3,6,10,15,22,30,40,52,66,82],mt=e=>pt[e-1]??82+18*(e-11),ht=`{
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
`,gt=`{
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
`,_t=`[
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
`,vt=`{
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
`,yt=`{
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
`,bt=`{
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
`,xt=`[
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
`,St=`{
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
`,Ct=`[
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
`,wt=`[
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
`,Tt=`{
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
`,Et=`{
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
`,en=`[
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
`,tn=`{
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
`,nn=[`ATK_UP`,`DEF_UP`,`HP_UP`,`SPD_UP`,`CRIT_UP`,`DODGE_UP`,`MAG_UP`,`RES_UP`,`ATK_DOWN_HP_UP`,`SPD_DOWN_DEF_UP`,`GLASS_CANNON`,`LUCKY`],rn=(e,t,n)=>({enter:[e],crit:[t],hit:[t],ko:[n]}),an={monsters:[{id:`goblin_grunt`,name:`Goblin Grunt`,description:`Entry-level muscle. Paid in snacks, motivated by spite.`,specialName:`Double Shift`,specialFlavor:`Every third swing, swings twice. Overtime not approved.`,hireLines:[`I can start yesterday.`],barks:rn(`Clocking in!`,`Performance review THIS!`,`Calling in sick…`)},{id:`slime_intern`,name:`Slime Intern`,description:`Absorbs blows, coffee orders and blame.`,specialName:`Absorb Responsibility`,specialFlavor:`Draws attacks and wraps itself in a gooey shield.`,hireLines:[`Is this paid? It’s not paid, is it.`],barks:rn(`Reporting for… whatever.`,`Ooze you gonna call?`,`I’ll put it in my exit survey.`)},{id:`goblin_shaman`,name:`Goblin Shaman`,description:`Holds a certificate in Applied Hexing (online).`,specialName:`Team-Wide Memo`,specialFlavor:`Every third cast hits the whole adventuring party.`,hireLines:[`My aura is very professional.`],barks:rn(`Spirits, assemble!`,`Reply-all to the face!`,`The spirits have muted me.`)},{id:`skeleton_clerk`,name:`Skeleton Clerk`,description:`Files paperwork and patches up coworkers. No organs, no excuses.`,specialName:`Workers’ Comp`,specialFlavor:`Every third action, heals the most injured coworker.`,hireLines:[`I have a bone to pick with adventurers.`],barks:rn(`Forms in triplicate, please.`,`Claim denied!`,`I’ll be back… in pieces.`)},{id:`mimic_accountant`,name:`Mimic Accountant`,description:`Looks like a treasure chest. Bills like a lawyer.`,specialName:`Surprise Audit`,specialFlavor:`Its first bite each wave always crits. Kills pay a fee.`,hireLines:[`Let’s discuss my retainer.`],barks:rn(`Open for business.`,`That’ll be extra.`,`Chapter 11…`)},{id:`imp_marketing`,name:`Marketing Imp`,description:`Turns morale into a measurable KPI, then lowers yours.`,specialName:`Negative Campaign`,specialFlavor:`Every third action, lowers an enemy’s attack.`,hireLines:[`Let’s circle back to your weaknesses.`],barks:rn(`Synergy time!`,`Viral!`,`This is fine. Brand-wise.`)},{id:`ogre_bouncer`,name:`Ogre Bouncer`,description:`You’re not on the list.`,specialName:`Strict Door Policy`,specialFlavor:`Draws attacks; sometimes stuns whoever hits it.`,hireLines:[`Name?`],barks:rn(`Not on the list.`,`Out!`,`Taking my break.`)},{id:`spider_hr`,name:`HR Spider`,description:`Eight hands for paperwork, two fangs for disputes.`,specialName:`Toxic Workplace`,specialFlavor:`Every third action, poisons an enemy over time.`,hireLines:[`Let’s schedule a quick chat.`],barks:rn(`Per my last email…`,`This will go on your record.`,`I’m escalating this.`)}],adventurers:{classes:[{id:`knight`,name:`Knight`,description:`Big shield, bigger sense of duty.`,specialName:`Shield Wall`,titles:[`Sir`,`Dame`,`Squire`]},{id:`mage`,name:`Mage`,description:`Fireballs first, questions never.`,specialName:`Fireball`,titles:[`Professor`,`Magister`,`Adept`]},{id:`cleric`,name:`Cleric`,description:`Heals friends, judges everyone.`,specialName:`Prayer`,titles:[`Brother`,`Sister`,`Father`]},{id:`rogue`,name:`Rogue`,description:`Fast hands, faster exits.`,specialName:`Twin Stab`,titles:[`Shadow`,`Fingers`,`Sly`]},{id:`ranger`,name:`Ranger`,description:`Shoots the back row. Rude.`,specialName:`Piercing Arrow`,titles:[`Scout`,`Hawkeye`,`Tracker`]},{id:`barbarian`,name:`Barbarian`,description:`Hits very hard. Thinks very little.`,specialName:`Rage`,titles:[`Big`,`Mighty`,`Unga`]},{id:`bard`,name:`Bard`,description:`Plays the party into a frenzy.`,specialName:`Power Ballad`,titles:[`Maestro`,`Minstrel`,`Diva`]},{id:`paladin`,name:`Paladin`,description:`Righteous, armoured, self-healing, insufferable.`,specialName:`Lay on Hands`,titles:[`Sir`,`Dame`,`Holy`]}],personalities:[{id:`RECKLESS`,name:`Reckless`,description:`Charges first, reads the warning signs later.`,statEffect:`GLASS_CANNON`,surnames:[`Headfirst`,`Breakneck`,`Crash`],barks:rn(`CHARGE!`,`Ha!`,`Worth it.`)},{id:`CAUTIOUS`,name:`Cautious`,description:`Checks every tile twice.`,statEffect:`DEF_UP`,surnames:[`Watchstep`,`Careful`,`Lookout`],barks:rn(`Is it safe?`,`Got one!`,`I knew it.`)},{id:`GREEDY`,name:`Greedy`,description:`Here for the treasure, not the friendship.`,statEffect:`CRIT_UP`,surnames:[`Coinpurse`,`Goldhand`,`Moneybags`],barks:rn(`Smell that loot?`,`Mine!`,`My coins…`)},{id:`LAZY`,name:`Lazy`,description:`Technically present.`,statEffect:`SPD_DOWN_DEF_UP`,surnames:[`Eventually`,`Snooze`,`Later`],barks:rn(`Do we have to?`,`Oh, that worked?`,`Finally, a nap.`)},{id:`ARROGANT`,name:`Arrogant`,description:`Has never lost. Will lose today.`,statEffect:`ATK_UP`,surnames:[`Magnificent`,`Supreme`,`Obviously`],barks:rn(`Behold me.`,`As expected.`,`Impossible!`)},{id:`LUCKY`,name:`Lucky`,description:`Trips into success. Often.`,statEffect:`LUCKY`,surnames:[`Fortune`,`Clover`,`Jackpot`],barks:rn(`Feeling lucky!`,`Whoops, crit!`,`Luck ran out.`)}],firstNames:[`Reginald`,`Gloria`,`Kevin`,`Beatrice`,`Sven`,`Lupe`,`Dorian`,`Taylor`,`Charlie`,`Pierre`,`Kip`,`Ari`,`Mal`,`Dave`,`Agnes`,`Bjorn`,`Priya`,`Tomas`,`Yuki`,`Olu`],champions:[{id:`champion_paladin`,name:`Dame Terribly Professional`,classId:`paladin`,intro:`I have scheduled your defeat for 3 p.m.`,defeat:`I will be filing a complaint.`},{id:`champion_archmage`,name:`Archmage Overdue Invoice`,classId:`mage`,intro:`Your dungeon is overdue for demolition.`,defeat:`Payment… declined…`},{id:`champion_bard`,name:`Lute Legend Encore`,classId:`bard`,intro:`One more song — your funeral march!`,defeat:`No… encore…`}]},gear:[...[`weapon`,`armor`,`trinket`].flatMap((e,t)=>[[`placeholder_wooden_sword`,`Discount Wooden Sword`,`ATK`,`Made from a real tree. Allegedly.`],[`placeholder_spork`,`Spork of Destiny`,`ATK_SPD`,`Prophesied to stab soup.`],[`placeholder_wand`,`Wand of Mild Sparks`,`MAG`,`Static electricity, weaponised.`],[`placeholder_stapler`,`Heavy Stapler`,`CRITDMG`,`Binds documents and kneecaps.`],[`placeholder_helm`,`Helm of Mild Concern`,`DEF`,`Protects the head and the feelings.`],[`placeholder_cardigan`,`Fortified Cardigan`,`HP_DEF`,`Knitted by a very angry grandmother.`],[`placeholder_robe`,`Robe of Fine Print`,`MAG_RES`,`Terms and conditions apply.`],[`placeholder_sneakers`,`Hi-Vis Sneakers`,`SPD`,`Fast, bright, deeply unfashionable.`],[`placeholder_lanyard`,`Lucky Lanyard`,`CRIT`,`Badge photo taken on a good day.`],[`placeholder_mug`,`World’s Okayest Mug`,`HP`,`Coffee-powered resilience.`],[`placeholder_shades`,`Dodgy Sunglasses`,`DODGE`,`Can’t hit what you can’t see judging you.`],[`placeholder_piggybank`,`Piggy Bank of Greed`,`GOLDFIND`,`Oinks when you loot.`]].slice(t*4,t*4+4).map(([t,n,r,i],a)=>({id:t,name:n,slot:e,statProfile:r,description:i,icon:{sheet:`gear-${e===`armor`?`armor`:e+`s`}`,cell:a}})))],cards:[{id:`pizza_friday`,name:`Free Pizza Friday`,flavor:`Morale up, standards down.`,rarity:`common`,effect:{type:`heal_after_wave`,value:15}},{id:`hazard_pay`,name:`Hazard Pay`,flavor:`Danger, but make it billable.`,rarity:`common`,effect:{type:`stat_pct`,stat:`atk`,value:15}},{id:`standing_desks`,name:`Standing Desks`,flavor:`Nobody sits. Nobody rests.`,rarity:`common`,effect:{type:`stat_pct`,stat:`spd`,value:10}},{id:`safety_training`,name:`Safety Training`,flavor:`Mandatory slideshow, 3 hours.`,rarity:`common`,effect:{type:`stat_pct`,stat:`def`,value:15}},{id:`gym_membership`,name:`Gym Membership`,flavor:`Used once. Very effective.`,rarity:`common`,effect:{type:`stat_pct`,stat:`hp`,value:15}},{id:`mana_coffee`,name:`Mana Coffee`,flavor:`Four shots of arcane espresso.`,rarity:`common`,effect:{type:`stat_pct`,stat:`mag`,value:15}},{id:`expense_account`,name:`Expense Account`,flavor:`Everything is a business expense.`,rarity:`common`,effect:{type:`gold_pct`,value:20}},{id:`soul_quota`,name:`Soul Quota`,flavor:`Hit your numbers.`,rarity:`common`,effect:{type:`souls_pct`,value:20}},{id:`lucky_tie`,name:`Lucky Tie`,flavor:`Worn to every promotion.`,rarity:`common`,effect:{type:`stat_pct`,stat:`crit`,value:8}},{id:`bubble_wrap`,name:`Bubble Wrap`,flavor:`Pop pop, no damage.`,rarity:`common`,effect:{type:`shield_start`,value:15}},{id:`office_politics`,name:`Office Politics`,flavor:`Damage reflects on the sender.`,rarity:`common`,effect:{type:`thorns`,value:15}},{id:`expense_fraud`,name:`Creative Accounting`,flavor:`Crits count double, legally.`,rarity:`rare`,effect:{type:`stat_pct`,stat:`critdmg`,value:30}},{id:`vampire_brunch`,name:`Vampire Brunch`,flavor:`Bottomless mimosas, bottomless blood.`,rarity:`rare`,effect:{type:`lifesteal`,value:12}},{id:`double_booking`,name:`Double Booking`,flavor:`Two meetings, two hits.`,rarity:`rare`,effect:{type:`double_strike_chance`,value:15}},{id:`layoffs`,name:`Layoffs`,flavor:`Anyone below 12% is let go.`,rarity:`rare`,effect:{type:`execute_below`,value:12}},{id:`second_chance`,name:`Second Interview`,flavor:`One KO gets a second chance.`,rarity:`epic`,effect:{type:`revive_once`,value:50}}],company:{ranks:[`Intern`,`Associate`,`Manager`,`Senior Manager`,`Director`,`Vice President`,`Senior VP`,`Chief Operating Overlord`,`CEO`,`Chairman of the Board`,`Dark Overlord`,`Dark Overlord Emeritus`].map((e,t)=>({rank:t+1,title:e,description:`Rank ${t+1} of the corporate ladder.`,promotionSpeech:`Congratulations on your promotion to ${e}. Your office is now slightly less damp.`})),attributes:[{id:`might`,name:`Might`,description:`Hit harder. Crit harder. Invoice harder.`},{id:`grit`,name:`Grit`,description:`More health, thicker skin, better union.`},{id:`hustle`,name:`Hustle`,description:`Act sooner, dodge more, nap less.`},{id:`luck`,name:`Luck`,description:`More crits, more coins, more four-leaf clovers.`},{id:`sorcery`,name:`Sorcery`,description:`Stronger spells and sturdier wards.`}],buildings:{tavern:`The Rusty Contract: where monsters look for work.`,blacksmith:`Levels and merges your looted gear.`,company:`Corporate HQ: train the whole company and climb the ladder.`,blacksmithLocked:`Opens when you reach Manager.`}},floors:{themes:[{id:`basement`,name:`The Basement`,description:`Damp, cheap, and full of potential.`},{id:`crypt`,name:`The Crypt Annex`,description:`Coffins repurposed as filing cabinets.`},{id:`vault`,name:`The Vault Level`,description:`Where adventurers come for the gold.`}],tavern:{boardTitle:`Now Hiring`,postings:[`Goblins wanted. No experience necessary.`,`Slimes welcome. Must bring own bucket.`],barkeepLines:[`Looking for help? Everybody is.`,`Hire one, the second one’s also full price.`]},loading:[`Tip: Tanks draw the adventurers’ attention.`,`Tip: The first level of every attribute is free.`]}},on=Object.assign({"../content/adventurers.json":ht,"../content/board.json":gt,"../content/cards.json":_t,"../content/company.json":vt,"../content/dungeons.json":yt,"../content/floors.json":bt,"../content/gear.json":xt,"../content/heroEvents.json":St,"../content/memos.json":Ct,"../content/monsters.json":wt,"../content/names.json":Tt,"../content/parties.json":Et,"../content/skills.json":en,"../content/staff.json":tn});function sn(e){if(typeof e==`string`)try{return JSON.parse(e)}catch{}}var cn=e=>sn(on[`../content/${e}.json`]);function ln(e,t){let n=[],r=(t,r)=>{t||n.push(`${e}: ${r}`)},i=(e,t,n)=>{if(r(Array.isArray(e),`${n} must be an array`),!Array.isArray(e))return;let i=e.map(e=>e?.id);for(let e of t)r(i.filter(t=>t===e).length===1,`${n} must contain id "${e}" exactly once`)},a=(e,t,n)=>r(typeof e==`string`&&e.length>0&&e.length<=t*1.5,`${n} must be a string up to ~${t} chars`),o=(e,t)=>r(Array.isArray(e)&&e.length>0&&e.every(e=>typeof e==`string`&&e.length>0),`${t} must be a non-empty list of strings`);try{if(e===`monsters`){i(t,_,`monsters`);for(let e of t??[])a(e.name,22,`${e.id}.name`),a(e.description,140,`${e.id}.description`),a(e.specialName,24,`${e.id}.specialName`),a(e.specialFlavor,80,`${e.id}.specialFlavor`),o(e.hireLines,`${e.id}.hireLines`),o(e.barks?.enter,`${e.id}.barks.enter`),o(e.barks?.ko,`${e.id}.barks.ko`)}if(e===`adventurers`){let e=t;i(e?.classes,v,`classes`),i(e?.champions,y,`champions`);for(let t of e?.classes??[])a(t.name,16,`${t.id}.name`),o(t.titles,`${t.id}.titles`);r(Array.isArray(e?.personalities)&&e.personalities.length>=4,`personalities needs at least 4 entries`);for(let t of e?.personalities??[])r(nn.includes(t.statEffect),`personality ${t.id} needs a valid statEffect`),o(t.surnames,`personality ${t.id}.surnames`);r(Array.isArray(e?.firstNames)&&e.firstNames.length>=10&&e.firstNames.every(e=>typeof e==`string`&&e),`firstNames needs at least 10 names`);for(let t of e?.champions??[])r(v.includes(t.classId),`champion ${t.id} has unknown classId`),a(t.name,28,`${t.id}.name`)}if(e===`gear`){let e=t;r(Array.isArray(e)&&h.every(t=>e.some(e=>e.slot===t)),`gear needs at least one item for every slot`);let n=new Set;for(let t of Array.isArray(e)?e:[])r(!n.has(t.id),`duplicate gear id ${t.id}`),n.add(t.id),r(h.includes(t.slot),`${t.id} has unknown slot`),r(g.includes(t.statProfile),`${t.id} has unknown statProfile`),r(!!t.icon&&typeof t.icon.sheet==`string`&&Number.isInteger(t.icon.cell),`${t.id} needs icon.sheet and icon.cell`),a(t.name,28,`${t.id}.name`),a(t.description,110,`${t.id}.description`)}if(e===`cards`){let e=t;r(Array.isArray(e)&&e.length>=3,`cards needs at least 3 cards`),r(Array.isArray(e)&&new Set(e.map(e=>e.id)).size===e.length,`card ids must be unique`);for(let t of Array.isArray(e)?e:[])a(t.name,22,`card ${t.id}.name`),a(t.flavor,80,`card ${t.id}.flavor`),r(b.includes(t.effect?.type),`card ${t.id} has unknown effect type`),r(t.effect?.type!==`stat_pct`||d.includes(t.effect.stat??``),`card ${t.id} stat_pct needs a valid stat`),r(Number.isInteger(t.effect?.value)&&t.effect.value>0&&t.effect.value<=100,`card ${t.id} needs an integer value 1-100`),r([`common`,`rare`,`epic`].includes(t.rarity),`card ${t.id} has unknown rarity`)}if(e===`company`){let e=t;r(Array.isArray(e?.ranks)&&e.ranks.length===12&&e.ranks.every((e,t)=>e.rank===t+1&&typeof e.title==`string`&&e.title&&typeof e.promotionSpeech==`string`),`ranks must be 12 entries numbered 1-12 with titles and speeches`),i(e?.attributes,f,`attributes`);for(let t of[`tavern`,`blacksmith`,`company`,`blacksmithLocked`])a(e?.buildings?.[t],120,`buildings.${t}`)}if(e===`floors`){let e=t;i(e?.themes,[`basement`,`crypt`,`vault`],`themes`);for(let t of e?.themes??[])a(t.name,24,`theme ${t.id}.name`),a(t.description,100,`theme ${t.id}.description`);a(e?.tavern?.boardTitle,28,`tavern.boardTitle`),o(e?.tavern?.postings,`tavern.postings`),o(e?.tavern?.barkeepLines,`tavern.barkeepLines`),o(e?.loading,`loading`)}}catch(t){n.push(`${e}: unreadable (${t.message})`)}return n}var P=function(){let e={},t=t=>{let n=cn(t);if(n!==void 0){if(ln(t,n).length===0)return e[t]=`chatgpt`,n}else on[`../content/${t}.json`];return e[t]=`placeholder`,an[t]};return{monsters:t(`monsters`),adventurers:t(`adventurers`),gear:t(`gear`),cards:t(`cards`),company:t(`company`),floors:t(`floors`),source:e}}(),un=new Map(an.gear.map(e=>[e.id,e])),dn=new Map(P.gear.map(e=>[e.id,e]));function fn(e,t=`weapon`){return dn.get(e)??un.get(e)??P.gear.find(e=>e.slot===t)??an.gear[0]}var pn=e=>P.monsters.find(t=>t.id===e)??an.monsters.find(t=>t.id===e),mn=e=>P.adventurers.classes.find(t=>t.id===e)??an.adventurers.classes.find(t=>t.id===e),hn=e=>P.company.ranks.find(t=>t.rank===e)?.title??`Rank ${e}`,gn=(e,t,n,r)=>({name:e,classId:t,personalityId:n,line:r}),_n=(e,t,n,r,i)=>({dungeon:e,slot:t,name:n,goal:r,intro:`${n} kicks the door in. ${r}`,midLine:`Is it just me, or are these rooms getting meaner?`,heroesWin:`Thanks for the loot! Five stars, would raid again.`,heroesLose:`Tell my guild… I want a refund…`,members:i}),vn={dungeons:{themes:[{id:`basement`,name:`The Basement`,description:`Damp, cheap and full of potential.`,lordName:`Grumbles the Goblin King`,managerName:`Pip Ledgerworth`,managerTitle:`Floor Manager`,managerLine:`I’ll keep the lights on. Mostly.`},{id:`crypt`,name:`The Crypt Annex`,description:`Coffins repurposed as filing cabinets.`,lordName:`Countess Overdue`,managerName:`Mortimer Filewright`,managerTitle:`Records Keeper`,managerLine:`Everything here is permanent. Especially me.`},{id:`vault`,name:`The Vault Level`,description:`Where adventurers come for the gold.`,lordName:`Baron Compound Interest`,managerName:`Chesterfield Lid`,managerTitle:`Vault Supervisor`,managerLine:`Nothing leaves without a receipt.`},{id:`sewer`,name:`Sewer Services`,description:`Unexpectedly profitable drainage.`,lordName:`The Grand Clog`,managerName:`Ooze McAllister`,managerTitle:`Flow Coordinator`,managerLine:`It all goes downhill from here.`},{id:`foundry`,name:`Infernal Foundry`,description:`Industrial-scale unfortunate surprises.`,lordName:`Forgemaster Overtime`,managerName:`Clank Ironfingers`,managerTitle:`Shift Lead`,managerLine:`Hard hats are optional. Hard heads are not.`},{id:`tower`,name:`Anomalous Tower`,description:`Magical research, questionable paperwork.`,lordName:`Archmage Red Tape`,managerName:`Professor Bindery`,managerTitle:`Head of Research`,managerLine:`Please do not touch the floating stairs.`}]},parties:{story:[_n(1,`first`,`The Lost Receipt Society`,`We’re here for a stolen holy expense report.`,[gn(`Sir Reginald`,`paladin`,`CAUTIOUS`,`Receipts are sacred.`),gn(`Fingers McGee`,`rogue`,`GREEDY`,`I’ll hold the gold.`),gn(`Professor Ink`,`mage`,`LAZY`,`Can we hurry?`)]),_n(1,`mid`,`Grog, Alone`,`A barbarian who refuses to work with anyone.`,[gn(`Grog`,`barbarian`,`RECKLESS`,`GROG NEEDS NO TEAM.`)]),_n(1,`champion`,`The Bardic Collective`,`Four bards looking for a dungeon with good acoustics.`,[gn(`Lute Legend`,`bard`,`GREEDY`,`Check, one, two.`),gn(`Viola Volume`,`bard`,`RECKLESS`,`LOUDER!`),gn(`Harp Harmony`,`bard`,`CAUTIOUS`,`Mind the echo.`),gn(`Drum Dave`,`bard`,`LAZY`,`Do I have to carry the drum?`)]),_n(2,`first`,`Three Clerics, No Fighting`,`They came to talk you into a peaceful resolution.`,[gn(`Brother Calm`,`cleric`,`CAUTIOUS`,`Violence is never the answer.`),gn(`Sister Serene`,`cleric`,`LAZY`,`Prayer break?`),gn(`Father Finesse`,`cleric`,`GREEDY`,`Donations welcome.`)]),_n(2,`champion`,`The Rival Interns`,`Interns from a rival dungeon, here to steal your best ideas.`,[gn(`Intern Kevin`,`rogue`,`RECKLESS`,`Taking notes!`),gn(`Intern Mei`,`ranger`,`CAUTIOUS`,`Mapping the traps.`),gn(`Intern Hugo`,`knight`,`GREEDY`,`Ooh, a stapler.`)]),_n(3,`first`,`The Treasure Accountants`,`An audit team that thinks your vault is under-taxed.`,[gn(`Auditor Asha`,`mage`,`CAUTIOUS`,`Show me the ledger.`),gn(`Clerk Omar`,`knight`,`LAZY`,`Is it five o’clock?`)]),_n(3,`champion`,`Dame Terribly Professional’s Elite`,`The most famous raiding party in the realm, on a scheduled visit.`,[gn(`Dame Terribly Professional`,`paladin`,`RECKLESS`,`Your defeat is at 3 p.m.`),gn(`Nia Swift`,`rogue`,`GREEDY`,`Mine. Also mine.`),gn(`Leon Sparks`,`mage`,`CAUTIOUS`,`Calculating.`),gn(`Imani Song`,`bard`,`LAZY`,`Encore later.`)])],who:[{text:`A disgraced knight and her accountant`,classes:[`knight`,`mage`]},{text:`Two rogues who swear they’re just tourists`,classes:[`rogue`,`rogue`]},{text:`A ranger with a very large dog (it’s a bard)`,classes:[`ranger`,`bard`]},{text:`A barbarian and his emotional-support cleric`,classes:[`barbarian`,`cleric`]},{text:`A full-service adventuring firm`,classes:[`knight`,`mage`,`cleric`,`rogue`]},{text:`A paladin on a gap year`,classes:[`paladin`]}],why:[`…seeking the Lost Stapler of Destiny.`,`…on a team-building retreat.`,`…because the brochure said “all you can loot”.`,`…to collect an overdue library book.`,`…looking for the bathroom.`,`…to prove a point on the internet.`]},skills:[{id:`throwing_stars`,name:`Throwing Stars`,flavor:`Paper shuriken, sharpened with spite.`,evolvedName:`Hazard Pay Stars`,evolvedFlavor:`Now with bleeding and a pension plan.`},{id:`fireball`,name:`Fireball`,flavor:`Hot take, delivered in person.`,evolvedName:`Inferno`,evolvedFlavor:`Splashes the whole meeting.`},{id:`chain_lightning`,name:`Chain Lightning`,flavor:`Forwarded to everyone on the thread.`,evolvedName:`Storm Front`,evolvedFlavor:`Ignores all firewalls and armour.`},{id:`ice_shard`,name:`Ice Shard`,flavor:`A frosty reception.`,evolvedName:`Glacier`,evolvedFlavor:`Freezes the whole party once per fight.`},{id:`poison_cloud`,name:`Poison Cloud`,flavor:`Someone microwaved fish.`,evolvedName:`Toxic Workplace`,evolvedFlavor:`Poison stacks. HR is aware.`},{id:`meteor`,name:`Meteor`,flavor:`Rare, expensive, devastating.`,evolvedName:`Extinction Event`,evolvedFlavor:`Also stuns the survivors.`},{id:`paper_cut`,name:`Paper Cut`,flavor:`Death by a thousand memos.`,evolvedName:`Thousand Cuts`,evolvedFlavor:`More paper, more bleeding.`},{id:`arcane_memo`,name:`Arcane Memo`,flavor:`Mandatory reading that ignores resistance.`,evolvedName:`Mandatory Reading`,evolvedFlavor:`Also lowers hero attack.`}],board:{tiles:[{id:`start`,name:`Ticket Booth`,description:`Each lap pays you admission. Heroes get a little stronger.`},{id:`minion_room`,name:`Minion Room`,description:`Your stationed monsters fight here.`},{id:`trap`,name:`Trap`,description:`Fires at whoever lands here.`},{id:`vault`,name:`Treasure Vault`,description:`Heroes stuff raid loot into their sack.`},{id:`campfire`,name:`Campfire`,description:`Heroes heal and revive a fallen friend.`},{id:`shrine`,name:`Shrine`,description:`Heroes gain a blessing for the raid.`},{id:`build`,name:`Build Site`,description:`You build or upgrade something.`},{id:`card_shrine`,name:`Card Shrine`,description:`Your monsters learn a new trick.`},{id:`memo`,name:`Memo`,description:`A corporate event with a choice.`},{id:`corridor`,name:`Corridor`,description:`Nothing here. Yet.`}],traps:[{id:`spikes`,name:`Spike Pit`,description:`Pointy and to the point.`},{id:`fire_jet`,name:`Fire Jet`,description:`Burns over time.`},{id:`ice_floor`,name:`Ice Floor`,description:`May freeze a hero in place.`},{id:`lightning_rod`,name:`Lightning Rod`,description:`Shocked heroes take more damage.`},{id:`poison_gas`,name:`Poison Gas`,description:`Poisons the whole party.`},{id:`net`,name:`Net`,description:`The party loses a turn.`}],statuses:[{id:`burn`,name:`Burn`,description:`Takes fire damage each turn.`},{id:`freeze`,name:`Freeze`,description:`Skips the next action.`},{id:`shock`,name:`Shock`,description:`Takes extra damage.`},{id:`poison`,name:`Poison`,description:`Takes poison damage each turn.`},{id:`bleed`,name:`Bleed`,description:`Takes damage; crits make it worse.`}],bosses:{mini:`Guard Captain’s Office`,mid:`Vault Antechamber`,final:`The Dungeon Heart`}},memos:[{id:`union_break`,title:`Union Break`,text:`The minions demand a coffee break right now.`,choices:[{label:`Approve it`,effect:`monster_heal`,value:30},{label:`Deny it`,effect:`gold_gain`,value:10}]},{id:`safety_inspection`,title:`Safety Inspection`,text:`An inspector is measuring your spike pits.`,choices:[{label:`Bribe them`,effect:`gold_loss`,value:15},{label:`Hide the traps`,effect:`party_buff`,value:10}]},{id:`lost_and_found`,title:`Lost & Found`,text:`Someone left a glowing card in the break room.`,choices:[{label:`Keep it`,effect:`card_draw`,value:1},{label:`Sell it`,effect:`gold_gain`,value:20}]},{id:`pizza_party`,title:`Pizza Party`,text:`The heroes smell pizza. So do your monsters.`,choices:[{label:`Share with heroes`,effect:`party_heal`,value:15},{label:`Monsters only`,effect:`monster_heal`,value:20}]},{id:`trap_rnd`,title:`R&D Budget`,text:`Engineering wants to tinker with a trap.`,choices:[{label:`Fund it`,effect:`trap_upgrade`,value:1},{label:`Pocket it`,effect:`gold_gain`,value:15}]},{id:`ghost_audit`,title:`Ghost Audit`,text:`A ghost offers to haunt the heroes for a fee.`,choices:[{label:`Hire the ghost`,effect:`party_damage`,value:12},{label:`Collect souls`,effect:`soul_gain`,value:5}]}],heroEvents:{campfire:[`The party roasts marshmallows and their wounds close.`,`Someone tells a ghost story. It is about you.`,`They share snacks and feel much better.`],shrines:[{id:`attack`,name:`Shrine of Fury`,line:`The heroes feel suddenly stabby.`},{id:`defence`,name:`Shrine of Paperwork`,line:`The heroes are now very well documented.`},{id:`speed`,name:`Shrine of Haste`,line:`The heroes walk with purpose.`},{id:`luck`,name:`Shrine of Fortune`,line:`The heroes find a lucky penny.`}],vault:[`“Ooh, shiny!”`,`“Into the sack it goes.”`,`“Finders keepers!”`],lap:[`“Didn’t we just pass this?”`,`“Another ticket? Seriously?”`,`“We are definitely going in circles.”`]}},yn=()=>new Set(P.adventurers.personalities.map(e=>e.id));function bn(e,t){let n=[],r=(t,r)=>{t||n.push(`${e}: ${r}`)},i=(e,t,n)=>r(typeof e==`string`&&e.length>0&&e.length<=t*1.5,`${n} must be a string up to ~${t} chars`),a=(e,t,n)=>r(Array.isArray(e)&&e.length>=t&&e.every(e=>typeof e==`string`&&e.length>0),`${n} needs at least ${t} strings`),o=(e,t,n)=>{if(r(Array.isArray(e),`${n} must be an array`),Array.isArray(e))for(let i of t)r(e.filter(e=>e?.id===i).length===1,`${n} must contain "${i}" exactly once`)};try{if(e===`dungeons`){let e=t;o(e?.themes,T,`themes`);for(let t of e?.themes??[])for(let e of[`name`,`description`,`lordName`,`managerName`,`managerTitle`,`managerLine`])i(t[e],e===`description`?110:e===`managerLine`?90:28,`${t.id}.${e}`)}if(e===`parties`){let e=t;r(Array.isArray(e?.story),`story must be an array`);let n=yn();for(let t of[1,2,3])for(let n of[`first`,`champion`])r((e?.story??[]).filter(e=>e.dungeon===t&&e.slot===n).length===1,`dungeon ${t} needs exactly one ${n} story party`);for(let t of e?.story??[]){for(let e of[`name`,`goal`,`intro`,`midLine`,`heroesWin`,`heroesLose`])i(t[e],e===`name`?32:120,`story "${t.name}".${e}`);r(Array.isArray(t.members)&&t.members.length>=1&&t.members.length<=4,`story "${t.name}" needs 1-4 members`);for(let e of t.members??[])r(v.includes(e.classId),`story "${t.name}" member ${e.name} has unknown classId`),r(n.has(e.personalityId),`story "${t.name}" member ${e.name} has unknown personalityId`),i(e.name,28,`member name`)}r(Array.isArray(e?.who)&&e.who.length>=3&&e.who.every(e=>typeof e.text==`string`&&Array.isArray(e.classes)&&e.classes.length>=1&&e.classes.length<=4&&e.classes.every(e=>v.includes(e))),`who needs templates with 1-4 valid classes`),a(e?.why,3,`why`)}if(e===`skills`){o(t,C,`skills`);for(let e of t??[])for(let t of[`name`,`flavor`,`evolvedName`,`evolvedFlavor`])i(e[t],t.endsWith(`lavor`)?80:24,`${e.id}.${t}`)}if(e===`board`){let e=t;o(e?.tiles,x,`tiles`),o(e?.traps,S,`traps`),o(e?.statuses,w,`statuses`);for(let t of[`mini`,`mid`,`final`])i(e?.bosses?.[t],24,`bosses.${t}`)}if(e===`memos`){let e=t;r(Array.isArray(e)&&e.length>=3&&new Set(e.map(e=>e.id)).size===e.length,`memos needs at least 3 with unique ids`);for(let t of Array.isArray(e)?e:[]){i(t.title,28,`${t.id}.title`),i(t.text,140,`${t.id}.text`),r(Array.isArray(t.choices)&&t.choices.length===2,`${t.id} needs exactly 2 choices`);for(let e of t.choices??[])r(E.includes(e.effect),`${t.id} has unknown effect ${e.effect}`),r(Number.isInteger(e.value)&&e.value>=1&&e.value<=50,`${t.id} choice value must be 1-50`),i(e.label,24,`${t.id} choice label`)}}if(e===`heroEvents`){let e=t;a(e?.campfire,3,`campfire`),a(e?.vault,3,`vault`),a(e?.lap,3,`lap`),o(e?.shrines,[`attack`,`defence`,`speed`,`luck`],`shrines`)}}catch(t){n.push(`${e}: unreadable (${t.message})`)}return n}var xn=Object.assign({"../content/adventurers.json":ht,"../content/board.json":gt,"../content/cards.json":_t,"../content/company.json":vt,"../content/dungeons.json":yt,"../content/floors.json":bt,"../content/gear.json":xt,"../content/heroEvents.json":St,"../content/memos.json":Ct,"../content/monsters.json":wt,"../content/names.json":Tt,"../content/parties.json":Et,"../content/skills.json":en,"../content/staff.json":tn}),Sn=function(){let e={},t=t=>{let n=sn(xn[`../content/${t}.json`]);return n!==void 0&&!bn(t,n).length?(e[t]=`chatgpt`,n):(e[t]=`placeholder`,vn[t])};return{dungeons:t(`dungeons`),parties:t(`parties`),skills:t(`skills`),board:t(`board`),memos:t(`memos`),heroEvents:t(`heroEvents`),source:e}}(),Cn=e=>Sn.dungeons.themes.find(t=>t.id===e)??vn.dungeons.themes.find(t=>t.id===e),wn=e=>Sn.skills.find(t=>t.id===e)??vn.skills.find(t=>t.id===e),Tn=e=>Sn.board.tiles.find(t=>t.id===e)??vn.board.tiles.find(t=>t.id===e),En=e=>Sn.board.traps.find(t=>t.id===e)??vn.board.traps.find(t=>t.id===e);function er(e,t){let n=(t,n)=>{e[t]=e[t]*(1+n/100)};switch(t){case`ATK_UP`:n(`atk`,10);break;case`DEF_UP`:n(`def`,15);break;case`HP_UP`:n(`hp`,15);break;case`SPD_UP`:n(`spd`,10);break;case`CRIT_UP`:e.crit+=8;break;case`DODGE_UP`:e.dodge+=6;break;case`MAG_UP`:n(`mag`,15);break;case`RES_UP`:n(`res`,15);break;case`ATK_DOWN_HP_UP`:n(`atk`,-10),n(`hp`,20);break;case`SPD_DOWN_DEF_UP`:n(`spd`,-10),n(`def`,15);break;case`GLASS_CANNON`:n(`atk`,20),n(`hp`,-20);break;case`LUCKY`:e.crit+=5,e.dodge+=5}}function tr(e,t){return e<=1?0:Math.round(k.attributeBase*k.attributeGrowth**(e-2)*k.rankCostStep**(t-1))}var nr=e=>10*e;function rr(e,t){return f.every(n=>e[n]>=nr(t))}var ir=e=>Math.ceil(k.soulBase*k.soulGrowth**(e-1)),ar=e=>e<k.freeHires?0:Math.round(k.hireBase*k.hireGrowth**(e-k.freeHires));function or(e,t,n){let r={};for(let[i,a]of Object.entries(de[e])){let e=ae.has(i)?k.gearPointGrowth:k.gearLevelGrowth;r[i]=a*D[t]*(1+e*(n-1))}return r}var sr={monsters:{goblin_grunt:[`goblin_grunt_a_01`,`goblin_grunt_a_02`,`goblin_grunt_a_03`,`goblin_grunt_a_04`,`goblin_grunt_a_05`,`goblin_grunt_a_06`,`goblin_grunt_a_07`,`goblin_grunt_a_08`,`goblin_grunt_a_09`,`goblin_grunt_a_10`,`goblin_grunt_a_11`,`goblin_grunt_a_12`,`goblin_grunt_b_01`,`goblin_grunt_b_02`,`goblin_grunt_b_03`,`goblin_grunt_b_04`,`goblin_grunt_b_05`,`goblin_grunt_b_06`,`goblin_grunt_b_07`,`goblin_grunt_b_08`,`goblin_grunt_b_09`,`goblin_grunt_b_10`,`goblin_grunt_b_11`,`goblin_grunt_b_12`],slime_intern:[`slime_intern_a_01`,`slime_intern_a_02`,`slime_intern_a_03`,`slime_intern_a_04`,`slime_intern_a_05`,`slime_intern_a_06`,`slime_intern_a_07`,`slime_intern_a_08`,`slime_intern_a_09`,`slime_intern_a_10`,`slime_intern_a_11`,`slime_intern_a_12`,`slime_intern_b_01`,`slime_intern_b_02`,`slime_intern_b_03`,`slime_intern_b_04`,`slime_intern_b_05`,`slime_intern_b_06`,`slime_intern_b_07`,`slime_intern_b_08`,`slime_intern_b_09`,`slime_intern_b_10`,`slime_intern_b_11`,`slime_intern_b_12`],goblin_shaman:[`goblin_shaman_a_01`,`goblin_shaman_a_02`,`goblin_shaman_a_03`,`goblin_shaman_a_04`,`goblin_shaman_a_05`,`goblin_shaman_a_06`,`goblin_shaman_a_07`,`goblin_shaman_a_08`,`goblin_shaman_a_09`,`goblin_shaman_a_10`,`goblin_shaman_a_11`,`goblin_shaman_a_12`,`goblin_shaman_b_01`,`goblin_shaman_b_02`,`goblin_shaman_b_03`,`goblin_shaman_b_04`,`goblin_shaman_b_05`,`goblin_shaman_b_06`,`goblin_shaman_b_07`,`goblin_shaman_b_08`,`goblin_shaman_b_09`,`goblin_shaman_b_10`,`goblin_shaman_b_11`,`goblin_shaman_b_12`],skeleton_clerk:[`skeleton_clerk_a_01`,`skeleton_clerk_a_02`,`skeleton_clerk_a_03`,`skeleton_clerk_a_04`,`skeleton_clerk_a_05`,`skeleton_clerk_a_06`,`skeleton_clerk_a_07`,`skeleton_clerk_a_08`,`skeleton_clerk_a_09`,`skeleton_clerk_a_10`,`skeleton_clerk_a_11`,`skeleton_clerk_a_12`,`skeleton_clerk_b_01`,`skeleton_clerk_b_02`,`skeleton_clerk_b_03`,`skeleton_clerk_b_04`,`skeleton_clerk_b_05`,`skeleton_clerk_b_06`,`skeleton_clerk_b_07`,`skeleton_clerk_b_08`,`skeleton_clerk_b_09`,`skeleton_clerk_b_10`,`skeleton_clerk_b_11`,`skeleton_clerk_b_12`],mimic_accountant:[`mimic_accountant_a_01`,`mimic_accountant_a_02`,`mimic_accountant_a_03`,`mimic_accountant_a_04`,`mimic_accountant_a_05`,`mimic_accountant_a_06`,`mimic_accountant_a_07`,`mimic_accountant_a_08`,`mimic_accountant_a_09`,`mimic_accountant_a_10`,`mimic_accountant_a_11`,`mimic_accountant_a_12`,`mimic_accountant_b_01`,`mimic_accountant_b_02`,`mimic_accountant_b_03`,`mimic_accountant_b_04`,`mimic_accountant_b_05`,`mimic_accountant_b_06`,`mimic_accountant_b_07`,`mimic_accountant_b_08`,`mimic_accountant_b_09`,`mimic_accountant_b_10`,`mimic_accountant_b_11`,`mimic_accountant_b_12`],imp_marketing:[`imp_marketing_a_01`,`imp_marketing_a_02`,`imp_marketing_a_03`,`imp_marketing_a_04`,`imp_marketing_a_05`,`imp_marketing_a_06`,`imp_marketing_a_07`,`imp_marketing_a_08`,`imp_marketing_a_09`,`imp_marketing_a_10`,`imp_marketing_a_11`,`imp_marketing_a_12`,`imp_marketing_b_01`,`imp_marketing_b_02`,`imp_marketing_b_03`,`imp_marketing_b_04`,`imp_marketing_b_05`,`imp_marketing_b_06`,`imp_marketing_b_07`,`imp_marketing_b_08`,`imp_marketing_b_09`,`imp_marketing_b_10`,`imp_marketing_b_11`,`imp_marketing_b_12`],ogre_bouncer:[`ogre_bouncer_a_01`,`ogre_bouncer_a_02`,`ogre_bouncer_a_03`,`ogre_bouncer_a_04`,`ogre_bouncer_a_05`,`ogre_bouncer_a_06`,`ogre_bouncer_a_07`,`ogre_bouncer_a_08`,`ogre_bouncer_a_09`,`ogre_bouncer_a_10`,`ogre_bouncer_a_11`,`ogre_bouncer_a_12`,`ogre_bouncer_b_01`,`ogre_bouncer_b_02`,`ogre_bouncer_b_03`,`ogre_bouncer_b_04`,`ogre_bouncer_b_05`,`ogre_bouncer_b_06`,`ogre_bouncer_b_07`,`ogre_bouncer_b_08`,`ogre_bouncer_b_09`,`ogre_bouncer_b_10`,`ogre_bouncer_b_11`,`ogre_bouncer_b_12`],spider_hr:[`spider_hr_a_01`,`spider_hr_a_02`,`spider_hr_a_03`,`spider_hr_a_04`,`spider_hr_a_05`,`spider_hr_a_06`,`spider_hr_a_07`,`spider_hr_a_08`,`spider_hr_a_09`,`spider_hr_a_10`,`spider_hr_a_11`,`spider_hr_a_12`,`spider_hr_b_01`,`spider_hr_b_02`,`spider_hr_b_03`,`spider_hr_b_04`,`spider_hr_b_05`,`spider_hr_b_06`,`spider_hr_b_07`,`spider_hr_b_08`,`spider_hr_b_09`,`spider_hr_b_10`,`spider_hr_b_11`,`spider_hr_b_12`]},staff:[{id:`office_staff_a_01`,role:`Maintenance technician`},{id:`office_staff_a_02`,role:`Payroll clerk`},{id:`office_staff_a_03`,role:`Mailroom courier`},{id:`office_staff_a_04`,role:`Marketing caller`},{id:`office_staff_a_05`,role:`Facilities security`},{id:`office_staff_a_06`,role:`HR recruiter`},{id:`office_staff_a_07`,role:`Forge worker`},{id:`office_staff_a_08`,role:`Janitor`},{id:`office_staff_a_09`,role:`Stockroom assistant`},{id:`office_staff_a_10`,role:`Cafeteria chef`},{id:`office_staff_a_11`,role:`Medic`},{id:`office_staff_a_12`,role:`Parcel courier`},{id:`office_staff_b_01`,role:`Records archivist`},{id:`office_staff_b_02`,role:`IT shaman`},{id:`office_staff_b_03`,role:`Hospitality attendant`},{id:`office_staff_b_04`,role:`Finance manager`},{id:`office_staff_b_05`,role:`Benefits specialist`},{id:`office_staff_b_06`,role:`PR executive`},{id:`office_staff_b_07`,role:`Cafeteria cook`},{id:`office_staff_b_08`,role:`Building inspector`},{id:`office_staff_b_09`,role:`Treasure appraiser`},{id:`office_staff_b_10`,role:`Alchemist`},{id:`office_staff_b_11`,role:`Armor mail carrier`},{id:`office_staff_b_12`,role:`Executive assistant`}],hints:{goblin_grunt_a_01:`Club or tool swing`,goblin_grunt_a_02:`Club or tool swing`,goblin_grunt_a_03:`Club or tool swing`,goblin_grunt_a_04:`Club or tool swing`,goblin_grunt_a_05:`Club or tool swing`,goblin_grunt_a_06:`Club or tool swing`,goblin_grunt_a_07:`Club or tool swing`,goblin_grunt_a_08:`Club or tool swing`,goblin_grunt_a_09:`Club or tool swing`,goblin_grunt_a_10:`Club or tool swing`,goblin_grunt_a_11:`Club or tool swing`,goblin_grunt_a_12:`Club or tool swing`,goblin_grunt_b_01:`Club or tool swing`,goblin_grunt_b_02:`Club or tool swing`,goblin_grunt_b_03:`Club or tool swing`,goblin_grunt_b_04:`Club or tool swing`,goblin_grunt_b_05:`Club or tool swing`,goblin_grunt_b_06:`Club or tool swing`,goblin_grunt_b_07:`Club or tool swing`,goblin_grunt_b_08:`Club or tool swing`,goblin_grunt_b_09:`Club or tool swing`,goblin_grunt_b_10:`Club or tool swing`,goblin_grunt_b_11:`Club or tool swing`,goblin_grunt_b_12:`Club or tool swing`,slime_intern_a_01:`Shield-forming squash/stretch`,slime_intern_a_02:`Shield-forming squash/stretch`,slime_intern_a_03:`Shield-forming squash/stretch`,slime_intern_a_04:`Shield-forming squash/stretch`,slime_intern_a_05:`Shield-forming squash/stretch`,slime_intern_a_06:`Shield-forming squash/stretch`,slime_intern_a_07:`Shield-forming squash/stretch`,slime_intern_a_08:`Shield-forming squash/stretch`,slime_intern_a_09:`Shield-forming squash/stretch`,slime_intern_a_10:`Shield-forming squash/stretch`,slime_intern_a_11:`Shield-forming squash/stretch`,slime_intern_a_12:`Shield-forming squash/stretch`,slime_intern_b_01:`Shield-forming squash/stretch`,slime_intern_b_02:`Shield-forming squash/stretch`,slime_intern_b_03:`Shield-forming squash/stretch`,slime_intern_b_04:`Shield-forming squash/stretch`,slime_intern_b_05:`Shield-forming squash/stretch`,slime_intern_b_06:`Shield-forming squash/stretch`,slime_intern_b_07:`Shield-forming squash/stretch`,slime_intern_b_08:`Shield-forming squash/stretch`,slime_intern_b_09:`Shield-forming squash/stretch`,slime_intern_b_10:`Shield-forming squash/stretch`,slime_intern_b_11:`Shield-forming squash/stretch`,slime_intern_b_12:`Shield-forming squash/stretch`,goblin_shaman_a_01:`Staff cast`,goblin_shaman_a_02:`Staff cast`,goblin_shaman_a_03:`Staff cast`,goblin_shaman_a_04:`Staff cast`,goblin_shaman_a_05:`Staff cast`,goblin_shaman_a_06:`Staff cast`,goblin_shaman_a_07:`Staff cast`,goblin_shaman_a_08:`Staff cast`,goblin_shaman_a_09:`Staff cast`,goblin_shaman_a_10:`Staff cast`,goblin_shaman_a_11:`Staff cast`,goblin_shaman_a_12:`Staff cast`,goblin_shaman_b_01:`Staff cast`,goblin_shaman_b_02:`Staff cast`,goblin_shaman_b_03:`Staff cast`,goblin_shaman_b_04:`Staff cast`,goblin_shaman_b_05:`Staff cast`,goblin_shaman_b_06:`Staff cast`,goblin_shaman_b_07:`Staff cast`,goblin_shaman_b_08:`Staff cast`,goblin_shaman_b_09:`Staff cast`,goblin_shaman_b_10:`Staff cast`,goblin_shaman_b_11:`Staff cast`,goblin_shaman_b_12:`Staff cast`,skeleton_clerk_a_01:`Ledger/form-based healing gesture`,skeleton_clerk_a_02:`Ledger/form-based healing gesture`,skeleton_clerk_a_03:`Ledger/form-based healing gesture`,skeleton_clerk_a_04:`Ledger/form-based healing gesture`,skeleton_clerk_a_05:`Ledger/form-based healing gesture`,skeleton_clerk_a_06:`Ledger/form-based healing gesture`,skeleton_clerk_a_07:`Ledger/form-based healing gesture`,skeleton_clerk_a_08:`Ledger/form-based healing gesture`,skeleton_clerk_a_09:`Ledger/form-based healing gesture`,skeleton_clerk_a_10:`Ledger/form-based healing gesture`,skeleton_clerk_a_11:`Ledger/form-based healing gesture`,skeleton_clerk_a_12:`Ledger/form-based healing gesture`,skeleton_clerk_b_01:`Ledger/form-based healing gesture`,skeleton_clerk_b_02:`Ledger/form-based healing gesture`,skeleton_clerk_b_03:`Ledger/form-based healing gesture`,skeleton_clerk_b_04:`Ledger/form-based healing gesture`,skeleton_clerk_b_05:`Ledger/form-based healing gesture`,skeleton_clerk_b_06:`Ledger/form-based healing gesture`,skeleton_clerk_b_07:`Ledger/form-based healing gesture`,skeleton_clerk_b_08:`Ledger/form-based healing gesture`,skeleton_clerk_b_09:`Ledger/form-based healing gesture`,skeleton_clerk_b_10:`Ledger/form-based healing gesture`,skeleton_clerk_b_11:`Ledger/form-based healing gesture`,skeleton_clerk_b_12:`Ledger/form-based healing gesture`,mimic_accountant_a_01:`Lid snap or ledger lunge`,mimic_accountant_a_02:`Lid snap or ledger lunge`,mimic_accountant_a_03:`Lid snap or ledger lunge`,mimic_accountant_a_04:`Lid snap or ledger lunge`,mimic_accountant_a_05:`Lid snap or ledger lunge`,mimic_accountant_a_06:`Lid snap or ledger lunge`,mimic_accountant_a_07:`Lid snap or ledger lunge`,mimic_accountant_a_08:`Lid snap or ledger lunge`,mimic_accountant_a_09:`Lid snap or ledger lunge`,mimic_accountant_a_10:`Lid snap or ledger lunge`,mimic_accountant_a_11:`Lid snap or ledger lunge`,mimic_accountant_a_12:`Lid snap or ledger lunge`,mimic_accountant_b_01:`Lid snap or ledger lunge`,mimic_accountant_b_02:`Lid snap or ledger lunge`,mimic_accountant_b_03:`Lid snap or ledger lunge`,mimic_accountant_b_04:`Lid snap or ledger lunge`,mimic_accountant_b_05:`Lid snap or ledger lunge`,mimic_accountant_b_06:`Lid snap or ledger lunge`,mimic_accountant_b_07:`Lid snap or ledger lunge`,mimic_accountant_b_08:`Lid snap or ledger lunge`,mimic_accountant_b_09:`Lid snap or ledger lunge`,mimic_accountant_b_10:`Lid snap or ledger lunge`,mimic_accountant_b_11:`Lid snap or ledger lunge`,mimic_accountant_b_12:`Lid snap or ledger lunge`,imp_marketing_a_01:`Megaphone projection`,imp_marketing_a_02:`Megaphone projection`,imp_marketing_a_03:`Megaphone projection`,imp_marketing_a_04:`Megaphone projection`,imp_marketing_a_05:`Megaphone projection`,imp_marketing_a_06:`Megaphone projection`,imp_marketing_a_07:`Megaphone projection`,imp_marketing_a_08:`Megaphone projection`,imp_marketing_a_09:`Megaphone projection`,imp_marketing_a_10:`Megaphone projection`,imp_marketing_a_11:`Megaphone projection`,imp_marketing_a_12:`Megaphone projection`,imp_marketing_b_01:`Megaphone projection`,imp_marketing_b_02:`Megaphone projection`,imp_marketing_b_03:`Megaphone projection`,imp_marketing_b_04:`Megaphone projection`,imp_marketing_b_05:`Megaphone projection`,imp_marketing_b_06:`Megaphone projection`,imp_marketing_b_07:`Megaphone projection`,imp_marketing_b_08:`Megaphone projection`,imp_marketing_b_09:`Megaphone projection`,imp_marketing_b_10:`Megaphone projection`,imp_marketing_b_11:`Megaphone projection`,imp_marketing_b_12:`Megaphone projection`,ogre_bouncer_a_01:`Blocking or shoving stance`,ogre_bouncer_a_02:`Blocking or shoving stance`,ogre_bouncer_a_03:`Blocking or shoving stance`,ogre_bouncer_a_04:`Blocking or shoving stance`,ogre_bouncer_a_05:`Blocking or shoving stance`,ogre_bouncer_a_06:`Blocking or shoving stance`,ogre_bouncer_a_07:`Blocking or shoving stance`,ogre_bouncer_a_08:`Blocking or shoving stance`,ogre_bouncer_a_09:`Blocking or shoving stance`,ogre_bouncer_a_10:`Blocking or shoving stance`,ogre_bouncer_a_11:`Blocking or shoving stance`,ogre_bouncer_a_12:`Blocking or shoving stance`,ogre_bouncer_b_01:`Blocking or shoving stance`,ogre_bouncer_b_02:`Blocking or shoving stance`,ogre_bouncer_b_03:`Blocking or shoving stance`,ogre_bouncer_b_04:`Blocking or shoving stance`,ogre_bouncer_b_05:`Blocking or shoving stance`,ogre_bouncer_b_06:`Blocking or shoving stance`,ogre_bouncer_b_07:`Blocking or shoving stance`,ogre_bouncer_b_08:`Blocking or shoving stance`,ogre_bouncer_b_09:`Blocking or shoving stance`,ogre_bouncer_b_10:`Blocking or shoving stance`,ogre_bouncer_b_11:`Blocking or shoving stance`,ogre_bouncer_b_12:`Blocking or shoving stance`,spider_hr_a_01:`Clipboard gesture`,spider_hr_a_02:`Clipboard gesture`,spider_hr_a_03:`Clipboard gesture`,spider_hr_a_04:`Clipboard gesture`,spider_hr_a_05:`Clipboard gesture`,spider_hr_a_06:`Clipboard gesture`,spider_hr_a_07:`Clipboard gesture`,spider_hr_a_08:`Clipboard gesture`,spider_hr_a_09:`Clipboard gesture`,spider_hr_a_10:`Clipboard gesture`,spider_hr_a_11:`Clipboard gesture`,spider_hr_a_12:`Clipboard gesture`,spider_hr_b_01:`Clipboard gesture`,spider_hr_b_02:`Clipboard gesture`,spider_hr_b_03:`Clipboard gesture`,spider_hr_b_04:`Clipboard gesture`,spider_hr_b_05:`Clipboard gesture`,spider_hr_b_06:`Clipboard gesture`,spider_hr_b_07:`Clipboard gesture`,spider_hr_b_08:`Clipboard gesture`,spider_hr_b_09:`Clipboard gesture`,spider_hr_b_10:`Clipboard gesture`,spider_hr_b_11:`Clipboard gesture`,spider_hr_b_12:`Clipboard gesture`}},cr=Object.fromEntries(_.map(e=>[e,[...sr.monsters[e]??[]]])),lr=sr.staff.map(e=>({id:e.id,role:e.role})),ur=new Map;for(let e of _)for(let t of cr[e])ur.set(t,e);function dr(e,t){let n=cr[e]??[];if(n.length===0)return e;let r=Math.floor(he(t,`monster-look`).nextFloat()*n.length);return n[Math.min(r,n.length-1)]}function fr(e,t){let n=e.map(e=>e.toLowerCase()).filter(Boolean),r=lr.filter(e=>n.some(t=>e.role.toLowerCase().includes(t))),i=r.length>0?r:lr;if(i.length===0)return{id:`staff`,role:`Office staff`};let a=Math.floor(he(`${n.join(`|`)}:${t}`,`staff`).nextFloat()*i.length);return i[Math.min(a,i.length-1)]}var pr=`Grubnik.Sludgeworth.Mabel.Thornton.Pip.Gristle.Dorothy.Krag.Wobbles.Bartholomew.Nettle.Snivel.Agatha.Clunk.Fennimore.Gloop.Hortense.Ichabod.Jinx.Klaus.Lurch.Marjorie.Nubbin.Ogden.Prudence.Quibble.Rumbold.Sprocket.Tibbs.Ursula.Velma.Wendell.Yorrick.Zelda.Bogsworth.Crumpet.Dregs.Edna.Fizzwick.Gordo.Hilda.Igor.Juniper.Knuckles.Lettuce.Mortimer.Noodle.Olga.Percival.Rusty.Spud.Trudy.Umbridge.Vex.Wilma.Yarnell.Zog.Brenda.Cuthbert.Doris`.split(`.`),mr=Object.assign({"../content/names.json":Tt,"../content/staff.json":tn}),hr=(e,t)=>typeof e==`string`&&e.trim().length>0&&e.length<=t,gr=(()=>{let e=sn(mr[`../content/names.json`]),t=Array.isArray(e?.monsterFirstNames)?e.monsterFirstNames.filter(e=>hr(e,16)):[];return t.length>=20?[...new Set(t)]:pr})(),_r=(()=>{let e=sn(mr[`../content/staff.json`]),t={};if(e&&typeof e==`object`)for(let[n,r]of Object.entries(e)){let e=Array.isArray(r?.lines)?r.lines.filter(e=>hr(e,90)):[];e.length&&(t[n]=e)}return t})();function vr(e,t){let n=he(t,`monster-identity`),r=gr[Math.floor(n.nextFloat()*gr.length)],i=P.adventurers.personalities,a=i.length?i[Math.floor(n.nextFloat()*i.length)].id:``;return{name:r,look:dr(e,t),personality:a}}var F=e=>{throw Error(e)},yr=(e,t)=>e.gold<t?F(`Not enough gold (${t} needed).`):{...e,gold:e.gold-t};function br(e,t){let n=e.attributes[t]+1;return n>nr(e.rank)&&F(`At the rank cap. File for promotion to raise it.`),{...yr(e,tr(n,e.rank)),attributes:{...e.attributes,[t]:n}}}function I(e){return e.rank>=12&&F(`Already at the top of the ladder.`),rr(e.attributes,e.rank)||F(`Every core attribute must reach the rank cap first.`),e.counters.raidsWon<mt(e.rank)&&F(`Performance review: win ${mt(e.rank)} raids first (${e.counters.raidsWon} so far).`),{...e,rank:e.rank+1,gems:(e.gems??0)+ut.promotion,counters:{...e.counters,promotions:e.counters.promotions+1}}}function xr(e){return e===`crit`?Math.ceil(oe.crit/ie.crit):e===`dodge`?Math.ceil(oe.dodge/ie.dodge):null}function Sr(e,t){e.rank<fe.soulTuning&&F(`Souls fine-tuning opens at rank ${fe.soulTuning}.`);let n=xr(t);n!==null&&e.soulLevels[t]>=n&&F(`That stat is already at its cap.`);let r=ir(e.soulLevels[t]+1);return e.souls<r&&F(`Not enough souls (${r} needed).`),{...e,souls:e.souls-r,soulLevels:{...e.soulLevels,[t]:e.soulLevels[t]+1}}}function Cr(e,t=e.tavern.refresh){let n=he(e.seed,`v04-tavern:${t}`),r=_.filter(t=>ce[t].unlockRank<=e.rank);return[0,1,2].map(()=>r[Math.floor(n.nextFloat()*r.length)])}function wr(e){let t=e.tavern.offers;return e.tavern.candidates.map((n,r)=>t?.[r]??vr(n,`${e.seed}:tavern:${e.tavern.refresh}:${r}`))}function Tr(e,t=e.tavern.refresh+1){let n=Cr(e,t);return{candidates:n,refresh:t,offers:n.map((n,r)=>vr(n,`${e.seed}:tavern:${t}:${r}`))}}function Er(e,t){let n=e.tavern.candidates[t];n||F(`No candidate in that spot.`);let r=yr(e,ar(e.monsters.length)),i=`m:${e.nextUid}`,a=wr(e)[t],o=[...e.monsters,{uid:i,type:n,level:1,xp:0,gear:{},...a}],s=he(e.seed,`v04-hire:${e.nextUid}`),c=_.filter(t=>ce[t].unlockRank<=e.rank),l=e.tavern.candidates.map((e,n)=>n===t?c[Math.floor(s.nextFloat()*c.length)]:e),u=wr(e).map((n,r)=>r===t?vr(l[r],`${e.seed}:hire:${e.nextUid}`):n);return us({...r,monsters:o,nextUid:e.nextUid+1,tavern:{...e.tavern,candidates:l,offers:u}},i)}var ei=e=>Math.round(20*1.15**(e-1));function ti(e,t,n){let r=pe(e.rank);return{...e,monsters:e.monsters.map(e=>{if(!t.includes(e.uid))return e;let{level:i,xp:a}=e;for(a+=n;i<r&&a>=ei(i);)a-=ei(i),i+=1;return{...e,level:i,xp:i>=r?0:a}})}}var ni=e=>Math.round(8*D[e.rarity]**1.6*(1+.05*(e.level-1))),ri=(e,t)=>e.monsters.find(e=>Object.values(e.gear).includes(t)),ii=(e,t)=>({...e,inventory:e.inventory.filter(e=>!t.includes(e.uid)),monsters:e.monsters.map(e=>({...e,gear:Object.fromEntries(Object.entries(e.gear).filter(([,e])=>!t.includes(e)))}))});function ai(e,t,n,r=1,i){let a={uid:`i:${e.nextUid}`,defId:t,rarity:n,level:r,...i?{affix:i}:{}},o={...e,inventory:[...e.inventory,a],nextUid:e.nextUid+1};if(o.inventory.length>200){let e=o.inventory.find(e=>(e.rarity===`common`||e.rarity===`uncommon`)&&!e.locked&&!ri(o,e.uid)&&e.uid!==a.uid);e&&(o={...ii(o,[e.uid]),gold:o.gold+ni(e)})}return o}function oi(e,t,n){let r=e.inventory.find(e=>e.uid===n)??F(`No such item.`);e.monsters.some(e=>e.uid===t)||F(`No such monster.`);let i=fn(r.defId).slot;return{...e,monsters:e.monsters.map(e=>{let r=Object.fromEntries(Object.entries(e.gear).filter(([,e])=>e!==n));return e.uid===t?{...e,gear:{...r,[i]:n}}:{...e,gear:r}})}}function si(e,t,n){return{...e,monsters:e.monsters.map(e=>{if(e.uid!==t)return e;let r={...e.gear};return delete r[n],{...e,gear:r}})}}var ci=e=>{e.rank<fe.blacksmith&&F(`The Blacksmith opens at rank ${fe.blacksmith} (Manager).`)};function li(e,t){ci(e);let n=e.inventory.find(e=>e.uid===t)??F(`No such item.`);n.level>=100&&F(`Already at level 100.`);let{gold:r,bones:i}=ui(n);(e.bones??0)<i&&F(`Not enough bones (${i} needed).`);let a=yr(e,r);return{...a,bones:(e.bones??0)-i,inventory:a.inventory.map(e=>e.uid===t?Ti({...e,level:e.level+1}):e)}}function ui(e){return{gold:Math.round(function(e,t){return Math.round(k.gearBase*k.gearGrowth**(Math.min(e,100)-1)*ne[t])}(e.level,e.rarity)/2),bones:bi(e.level,e.rarity)}}function di(e,t){let n=e.inventory.find(e=>e.uid===t);return n?e.inventory.filter(r=>r.uid!==t&&r.defId===n.defId&&r.rarity===n.rarity&&!r.locked&&!ri(e,r.uid)).sort((e,t)=>e.level-t.level).slice(0,2):[]}function fi(e,t){ci(e);let n=e.inventory.find(e=>e.uid===t)??F(`No such item.`),r=m.indexOf(n.rarity);r===m.length-1&&F(`Absurd is as absurd as it gets.`);let i=m[r+1];i===`absurd`&&e.rank<fe.absurdMerge&&F(`Absurd merges unlock at rank ${fe.absurdMerge}.`);let a=di(e,t);a.length<2&&F(`Merging needs three copies of the same item and rarity that are unlocked and not worn by another monster.`);let o=Math.max(n.level,...a.map(e=>e.level)),s=n.affix??a.find(e=>e.affix)?.affix??wi(`${e.seed}:merge:${t}:${i}`,i,o),c=ii(e,a.map(e=>e.uid));return{...c,inventory:c.inventory.map(e=>e.uid===t?Ti({...e,rarity:i,level:o,...s?{affix:s}:{}}):e)}}var pi=(e,t)=>({...e,inventory:e.inventory.map(e=>e.uid===t?{...e,locked:!e.locked}:e)}),mi=e=>Math.round(150*1.6**(e.rank-1));function hi(e,t,n){let r=n.replace(/[\u0000-\u001f\u007f]/g,``).replace(/\s+/g,` `).trim();r||F(`A name needs at least one character.`),r.length>24&&F(`Names are at most 24 characters.`),e.monsters.some(e=>e.uid===t)||F(`No such monster.`);let i=mi(e);return e.gold<i&&F(`The name-change form costs ${i} gold.`),{...e,gold:e.gold-i,monsters:e.monsters.map(e=>e.uid===t?{...e,name:r}:e)}}var gi=e=>{throw Error(e)},_i=e=>{e.rank<fe.blacksmith&&gi(`The Blacksmith opens at rank ${fe.blacksmith} (Manager).`)},vi=e=>1+.05*(e-1),yi=(e,t)=>e.monsters.some(e=>Object.values(e.gear).includes(t)),bi=(e,t)=>Math.round(3*1.06**(e-1)*ne[t]),xi={atk:3,def:3,hp:12,mag:3,res:3,spd:1.5,crit:1,critdmg:3,dodge:.6,goldfind:2},Si=(e,t,n)=>Math.round(xi[e]*D[t]*vi(n)*100)/100,Ci=e=>e===`common`?0:e===`uncommon`?.5:1;function wi(e,t,n){let r=he(e,`v06-affix`);if(r.nextFloat()>=Ci(t))return;let i=p[Math.floor(r.nextFloat()*p.length)];return{stat:i,value:Si(i,t,n)}}function Ti(e){return e.affix?{...e,affix:{stat:e.affix.stat,value:Si(e.affix.stat,e.rarity,e.level)}}:e}function Ei(e,t){let n=or(fn(e.defId,t).statProfile,e.rarity,e.level);return e.affix&&Number.isFinite(e.affix.value)&&(n[e.affix.stat]=(n[e.affix.stat]??0)+e.affix.value),n}function ea(e){_i(e);let t=[],n=m.indexOf(e.rank>=fe.absurdMerge?`mythic`:`legendary`);for(let r=0;r<1e4;r++){let r;for(let t=n;t>=0&&!r;t--){let n=m[t],i=e.inventory.filter(t=>t.rarity===n&&!t.locked&&!yi(e,t.uid)),a=new Map;for(let e of i)a.set(e.defId,(a.get(e.defId)??0)+1);r=i.filter(e=>(a.get(e.defId)??0)>=3).sort((e,t)=>t.level-e.level||e.uid.localeCompare(t.uid))[0]}if(!r||di(e,r.uid).length<2)break;let i=r.rarity;e=fi(e,r.uid),t.push({defId:r.defId,from:i,to:m[m.indexOf(i)+1]})}return{company:e,merges:t}}var ta=e=>Math.round(25*ne[e.rarity]*vi(e.level));function na(e,t){_i(e);let n=e.inventory.find(e=>e.uid===t)??gi(`No such item.`);n.rarity===`common`&&gi(`Common items have no bonus stat to reforge.`);let r=ta(n);e.bones<r&&gi(`Not enough bones (${r} needed).`);let i=(n.reforges??0)+1,a=he(`${e.seed}:reforge:${t}`,String(i)),o=p.filter(e=>e!==n.affix?.stat),s=o[Math.floor(a.nextFloat()*o.length)],c={stat:s,value:Si(s,n.rarity,n.level)};return{...e,bones:e.bones-r,inventory:e.inventory.map(e=>e.uid===t?{...e,affix:c,reforges:i}:e)}}var ra=e=>Math.round(10*D[e.rarity]**1.3*vi(e.level));function ia(e,t){let n=m.indexOf(t);return e.inventory.filter(t=>!t.locked&&!yi(e,t.uid)&&m.indexOf(t.rarity)<=n).sort((e,t)=>m.indexOf(e.rarity)-m.indexOf(t.rarity)||e.level-t.level)}var aa={throwing_stars:{element:`physical`,every:2,scale:.35},fireball:{element:`fire`,every:3,scale:1.1,status:`burn`},chain_lightning:{element:`shock`,every:3,scale:.6,status:`shock`},ice_shard:{element:`ice`,every:3,scale:.8,status:`freeze`},poison_cloud:{element:`poison`,every:4,scale:.25,status:`poison`,aoe:!0},meteor:{element:`fire`,every:6,scale:1.2,aoe:!0},paper_cut:{element:`physical`,every:2,scale:.15,status:`bleed`},arcane_memo:{element:`magic`,every:3,scale:1}},oa=e=>e>=5,sa=e=>1+.25*(Math.min(e,5)-1),ca={knight:{physical:15},mage:{fire:30,magic:15},cleric:{poison:30},rogue:{poison:15},ranger:{ice:20},barbarian:{ice:30},bard:{magic:20},paladin:{shock:30,magic:10}},la={burn:{ticks:3,pctMaxHp:4},poison:{ticks:4,pctMaxHp:3},bleed:{ticks:3,pctMaxHp:3},shock:{ticks:2,damageTakenPct:25},freeze:{skips:1}},ua={knight:`knight_a_01.knight_a_02.knight_a_03.knight_a_04.knight_a_05.knight_a_06.knight_a_07.knight_a_08.knight_a_09.knight_a_10.knight_a_11.knight_a_12.knight_b_01.knight_b_02.knight_b_03.knight_b_04.knight_b_05.knight_b_06.knight_b_07.knight_b_08.knight_b_09.knight_b_10.knight_b_11.knight_b_12.special_a_01.special_a_08.special_b_04.special_b_10.special_b_12`.split(`.`),mage:`mage_a_01.mage_a_02.mage_a_03.mage_a_04.mage_a_05.mage_a_06.mage_a_07.mage_a_08.mage_a_09.mage_a_10.mage_a_11.mage_a_12.mage_b_01.mage_b_02.mage_b_03.mage_b_04.mage_b_05.mage_b_06.mage_b_07.mage_b_08.mage_b_09.mage_b_10.mage_b_11.mage_b_12.special_a_02.special_a_09.special_a_12.special_b_02.special_b_09`.split(`.`),cleric:`cleric_a_01.cleric_a_02.cleric_a_03.cleric_a_04.cleric_a_05.cleric_a_06.cleric_a_07.cleric_a_08.cleric_a_09.cleric_a_10.cleric_a_11.cleric_a_12.cleric_b_01.cleric_b_02.cleric_b_03.cleric_b_04.cleric_b_05.cleric_b_06.cleric_b_07.cleric_b_08.cleric_b_09.cleric_b_10.cleric_b_11.cleric_b_12.special_a_07.special_b_07`.split(`.`),rogue:`rogue_a_01.rogue_a_02.rogue_a_03.rogue_a_04.rogue_a_05.rogue_a_06.rogue_a_07.rogue_a_08.rogue_a_09.rogue_a_10.rogue_a_11.rogue_a_12.rogue_b_01.rogue_b_02.rogue_b_03.rogue_b_04.rogue_b_05.rogue_b_06.rogue_b_07.rogue_b_08.rogue_b_09.rogue_b_10.rogue_b_11.rogue_b_12.special_a_03.special_b_11`.split(`.`),ranger:`ranger_a_01.ranger_a_02.ranger_a_03.ranger_a_04.ranger_a_05.ranger_a_06.ranger_a_07.ranger_a_08.ranger_a_09.ranger_a_10.ranger_a_11.ranger_a_12.ranger_b_01.ranger_b_02.ranger_b_03.ranger_b_04.ranger_b_05.ranger_b_06.ranger_b_07.ranger_b_08.ranger_b_09.ranger_b_10.ranger_b_11.ranger_b_12.special_a_05.special_a_11.special_b_01.special_b_06`.split(`.`),barbarian:`barbarian_a_01.barbarian_a_02.barbarian_a_03.barbarian_a_04.barbarian_a_05.barbarian_a_06.barbarian_a_07.barbarian_a_08.barbarian_a_09.barbarian_a_10.barbarian_a_11.barbarian_a_12.barbarian_b_01.barbarian_b_02.barbarian_b_03.barbarian_b_04.barbarian_b_05.barbarian_b_06.barbarian_b_07.barbarian_b_08.barbarian_b_09.barbarian_b_10.barbarian_b_11.barbarian_b_12.special_a_04.special_a_10.special_b_03.special_b_08`.split(`.`),bard:`bard_a_01.bard_a_02.bard_a_03.bard_a_04.bard_a_05.bard_a_06.bard_a_07.bard_a_08.bard_a_09.bard_a_10.bard_a_11.bard_a_12.bard_b_01.bard_b_02.bard_b_03.bard_b_04.bard_b_05.bard_b_06.bard_b_07.bard_b_08.bard_b_09.bard_b_10.bard_b_11.bard_b_12.special_a_06.special_b_05`.split(`.`),paladin:[`paladin_a_01`,`paladin_a_02`,`paladin_a_03`,`paladin_a_04`,`paladin_a_05`,`paladin_a_06`,`paladin_a_07`,`paladin_a_08`,`paladin_a_09`,`paladin_a_10`,`paladin_a_11`,`paladin_a_12`,`paladin_b_01`,`paladin_b_02`,`paladin_b_03`,`paladin_b_04`,`paladin_b_05`,`paladin_b_06`,`paladin_b_07`,`paladin_b_08`,`paladin_b_09`,`paladin_b_10`,`paladin_b_11`,`paladin_b_12`]},da=Object.fromEntries(v.map(e=>[e,[...ua[e]??[]]])),fa=new Map;for(let e of v)for(let t of da[e])fa.set(t,e);function pa(e,t){let n=da[e]??[];if(n.length===0)return e;let r=Math.floor(he(t,`appearance`).nextFloat()*n.length);return n[Math.min(r,n.length-1)]}var ma=[`hp`,`atk`,`def`,`mag`,`res`],ha={tank:0,bruiser:1,caster:2,support:3};function ga(e){let t=he(`v05-drop-pool`,ve(e)),n=[];for(let e of h){let r=P.gear.filter(t=>t.slot===e).map(e=>e.id);for(let e=r.length-1;e>0;e--){let n=Math.floor(t.nextFloat()*(e+1));[r[e],r[n]]=[r[n],r[e]]}r.slice(0,20).forEach((e,t)=>n.push({id:e,weight:t<8?3:1}))}return n.length?n:P.gear.map(e=>({id:e.id,weight:1}))}function _a(e,t){let n=e.nextFloat()*t.reduce((e,t)=>e+t.weight,0);for(let e of t)if((n-=e.weight)<0)return e.id;return t[t.length-1].id}function va(e,t,n){let r=Sn.parties.story.filter(t=>t.dungeon===e);if(!r.length)return null;if(t===1)return r.find(e=>e.slot===`first`)??null;if(t===n)return r.find(e=>e.slot===`champion`)??null;let i=r.filter(e=>e.slot===`mid`);for(let e=0;e<i.length;e++)if(Math.min(n-1,Math.max(2,Math.round((e+1)*n/(i.length+1))))===t)return i[e];return null}function ya(e,t,n){let r=1+.35*(t-1)+(n?1.5:0),i=m.map(e=>O[e]*(e===`common`?1:r)),a=e.nextFloat()*i.reduce((e,t)=>e+t,0);for(let e=0;e<i.length;e++)if((a-=i[e])<0)return m[e];return`common`}function ba(e,t,n,r,i=!1){let a=he(e,`v05-party:${t}:${n}:${i?`r`:`s`}`),o=e=>e[Math.floor(a.nextFloat()*e.length)],s=i?null:va(t,n,r),c=!i&&n===r,{personalities:l,firstNames:u,classes:d,champions:f}=P.adventurers,p,m;if(s)p=s.members.map(e=>({...e,key:`story:${t}:${s.name}:${e.name}`})),m={name:s.name,goal:s.goal,intro:s.intro,midLine:s.midLine,heroesWin:s.heroesWin,heroesLose:s.heroesLose,story:s.slot,champion:c};else{let e=o(Sn.parties.who),n=o(Sn.parties.why),r=c?f[(t-1)%f.length]:void 0;p=(r?[r.classId,...e.classes.slice(0,2)]:[...e.classes]).map((e,t)=>{let n=o(l),i=o(d.find(t=>t.id===e)?.titles??[``]);return{name:t===0&&r?r.name:`${i} ${o(u)}`.trim(),classId:e,personalityId:n.id,line:o(n.barks.enter),key:t===0&&r?`champion:${r.name}`:void 0}}),m={name:r?`${r.name}’s Elite`:e.text,goal:`${e.text} ${n}`,intro:r?.intro??`${e.text} ${n}`,midLine:`Is it just me, or are these rooms getting meaner?`,heroesWin:`Thanks for the loot! Five stars, would raid again.`,heroesLose:r?.defeat??`We demand a refund…`,story:null,champion:c}}let h=Math.max(1,Math.min(4,p.length)),g=t===1&&!i?[A.tutorialMult,.6,.7,.8,.85][n-1]??1:1,_=M(t,n)*(c?A.championMult:1)*g,y=_*A.heroHpMult*A.sizeMult[h],b=_*Math.sqrt(A.sizeMult[h]),x=ye(t,n,c),S=p.slice(0,4).map((r,o)=>{let s=v.includes(r.classId)?r.classId:`knight`,u=ue[s],d=l.find(e=>e.id===r.personalityId)??l[0],f={...u.base};for(let e of ma)f[e]*=e===`atk`||e===`mag`?b:y;f.spd*=Math.min(2,1+.04*(t-1)),er(f,d?.statEffect);let p=[],m=c?2:1,g=ga(t);for(let r=0;r<m;r++){let s=fn(_a(a,g)),l=ya(a,t,c),u=Math.max(1,Math.round(xe(t,n)/2)),d=wi(`${e}:${t}:${n}:${i?`r`:`s`}:${o}:${r}`,l,u);p.push({defId:s.id,rarity:l,level:u,...d?{affix:d}:{}})}for(let e of p)for(let[t,n]of Object.entries(or(fn(e.defId).statProfile,e.rarity,e.level)))t in f&&(f[t]+=n??0);for(let e of Object.keys(f))f[e]=Math.round(f[e]*10)/10;let _=Math.max(1,Math.round(f.hp));return{id:`h:${o}`,name:r.name,classId:s,personality:d?.id??``,look:pa(s,r.key??`${e}:${t}:${n}:${i?`r`:`s`}:${o}:${r.name}`),level:xe(t,n),stats:f,maxHp:_,hp:_,gear:p,gold:Math.round(x*A.heroGoldPct/100/h),pending:[],line:r.line}});return S.sort((e,t)=>ha[ue[e.classId].role]-ha[ue[t.classId].role]),{info:m,heroes:S.map((e,t)=>({...e,id:`h:${t}`})),pot:x}}var xa=e=>ca[e],Sa=[{id:`supply`,name:`Supply Crate`,items:2,currency:`gold`,boost:1,guarantee:null,pity:null},{id:`rare`,name:`Rare Chest`,items:3,currency:`gems`,boost:3,guarantee:`rare`,pity:null},{id:`legendary`,name:`Legendary Chest`,items:4,currency:`gems`,boost:6,guarantee:`epic`,pity:10}],Ca={rare:40,legendary:120},wa=e=>{throw Error(e)},Ta=e=>Sa.find(t=>t.id===e)??wa(`Unknown chest.`),Ea=e=>e.dungeons.reduce((e,t)=>Math.max(e,t.n),1),eo=e=>Math.max(1,Math.round(xe(Ea(e),1)/2));function to(e,t){return t===`supply`?Math.round(400*A.potDungeonGrowth**(Ea(e)-1)):(Ta(t),Ca[t])}var no=e=>m.indexOf(e);function ro(e,t,n=`common`){let r=m.map(e=>no(e)<no(n)?0:O[e]*(e===`common`?1:t)),i=e.nextFloat()*r.reduce((e,t)=>e+t,0);for(let e=0;e<r.length;e++)if(!(r[e]<=0)&&(i-=r[e])<0)return m[e];for(let e=r.length-1;e>=0;e--)if(r[e]>0)return m[e];return n}function io(e,t){let n=e.nextFloat()*t.reduce((e,t)=>e+t.weight,0);for(let e of t)if((n-=e.weight)<0)return e.id;return t[t.length-1].id}function ao(e,t){let n=Ta(t),r=to(e,t);n.currency===`gold`&&e.gold<r&&wa(`Not enough gold (${r} needed).`),n.currency===`gems`&&(e.gems??0)<r&&wa(`Not enough gems (${r} needed).`);let i=e.chestsOpened??0,a=e.chestPity??0,o=he(e.seed,`v06-chest:${i}`),s=ga(Ea(e)),c=eo(e),l=Array.from({length:n.items},()=>({defId:io(o,s),rarity:ro(o,n.boost)})),u=()=>Math.max(...l.map(e=>no(e.rarity)));n.guarantee&&u()<no(n.guarantee)&&(l[l.length-1].rarity=ro(o,n.boost,n.guarantee)),n.pity&&a>=n.pity-1&&u()<no(`legendary`)&&(l[l.length-1].rarity=ro(o,n.boost,`legendary`));let d=n.currency===`gold`?{...e,gold:e.gold-r}:{...e,gems:(e.gems??0)-r},f=[];l.forEach((t,n)=>{f.push(`i:${d.nextUid}`),d=ai(d,t.defId,t.rarity,c,wi(`${e.seed}:chest:${i}:${n}`,t.rarity,c))});let p=n.pity?u()>=no(`legendary`)?0:a+1:a;d={...d,chestsOpened:i+1,chestPity:p};let m=f.map(e=>d.inventory.find(t=>t.uid===e)).filter(e=>!!e);return{company:d,items:m}}var oo=e=>.5*(1+.1*(Math.max(1,Math.floor(e))-1));function so(e,t,n,r){if(n<=0)return e;let i=he(e.seed,`v061-mgr:${t}:${r}`),a=ga(t),o=Math.max(1,Math.round(xe(t,1)/2)),s=e;for(let c=0;c<n;c++){let n=io(i,a),l=ro(i,1);s=ai(s,n,l,o,wi(`${e.seed}:mgr:${t}:${r}:${c}`,l,o))}return s}var co=1.7,lo=.11;function uo(e){let t=1-2*lo,n=co-2*lo,r=4.52,i=(e%r+r)%r;return i<n?{x:lo,y:1.5899999999999999-i}:(i-=n)<t?{x:lo+i,y:lo}:(i-=t)<n?{x:.89,y:lo+i}:(i-=n,{x:.89-i,y:1.5899999999999999})}function fo(e,t=0){let n=t>0&&e>=12+2*t?2:0,r=e-n*t,i=1-2*lo,a=co-2*lo,o=Array.from({length:r},(e,t)=>uo(t/r*4.52)),s=Array.from({length:r},(e,t)=>[(t+1)%r]),c=[];for(let[e,r]of[[0,.68],[1,.34]]){if(e>=n)break;let l=lo+r*a,u=e=>o.map((e,t)=>({i:t,p:e})).filter(({i:t,p:n})=>t!==0&&(e===`left`?n.x<.12:n.x>.88)).sort((e,t)=>Math.abs(e.p.y-l)-Math.abs(t.p.y-l))[0].i,d=u(`left`),f=u(`right`),p=o[d].y,m=o[f].y,h=[];for(let n=0;n<t;n++){let r=(n+1)/(t+1);h.push(o.length),o.push({x:lo+r*i,y:p+(m-p)*r+Math.sin(r*Math.PI)*(e===0?.07:-.07)}),s.push([])}s[d]=[...s[d],h[0]],h.forEach((e,t)=>{s[e]=[t+1<h.length?h[t+1]:f]}),c.push({fork:d,join:f,nodes:h,y:(p+m)/2})}return{pos:o,links:s,ring:r,chords:c}}function po(e,t,n,r){let i=[],a=t,o=n,s=r;for(;o>0;){let t=e.links[a]??[(a+1)%e.pos.length],n=t[0];if(t.length>1){if(s===void 0||!t.includes(s))return{path:i,stop:{at:a,options:t,steps:o}};n=s,s=void 0}i.push(n),a=n,--o}return{path:i,stop:null}}function mo(e,t,n=6){let r=new Map,i=[t];for(let t=1;t<=n;t++){i=i.flatMap(t=>e.links[t]??[]);for(let e of i)r.has(e)||r.set(e,t)}return r}var ho=e=>{throw Error(e)};function go(e,t,n=0){let r=_e(t),i=r-24,a=he(e,`v05-board:${t}`),o=[[`minion_room`,5+Math.ceil(i/4)],[`trap`,3+Math.floor(i/6)],[`vault`,2],[`campfire`,2],[`shrine`,2],[`build`,3],[`card_shrine`,3],[`memo`,2]].flatMap(([e,t])=>Array(t).fill(e));for(;o.length<r-1;)o.push(`corridor`);for(let e=o.length-1;e>0;e--){let t=Math.floor(a.nextFloat()*(e+1));[o[e],o[t]]=[o[t],o[e]]}for(let e=0;e<2;e++)if(o[e]===`campfire`||o[e]===`shrine`){let t=o.findIndex((e,t)=>t>3&&(e===`minion_room`||e===`trap`));t>0&&([o[e],o[t]]=[o[t],o[e]])}let s=[{kind:`start`,level:1},...o.map(e=>({kind:e,level:1,...e===`trap`?{trap:S[Math.floor(a.nextFloat()*S.length)]}:{}}))],c={};return s.forEach((e,t)=>{e.kind===`minion_room`&&(c[String(t)]=[])}),{n:t,theme:ve(t),tiles:s,rooms:c,bosses:{mini:[],mid:[],final:[]},raidsWon:0,raidsLost:0,cleared:!1,manager:null,lastClaim:n,chords:3}}var _o=new Map;function vo(e){let t=`${e.tiles.length}:${e.chords??0}`,n=_o.get(t);return n||(n=fo(e.tiles.length,e.chords??0),_o.set(t,n)),n}var L=(e,t)=>e.dungeons.find(e=>e.n===t)??ho(`Dungeon ${t} is not open yet.`),yo=e=>function(e){let t=Math.floor((e-1)/2);return[0,1,2].map(e=>Math.min(A.alarmMax[e],A.alarmBase[e]+t*(e+1)))}(e.n),bo=e=>e.tiles.reduce((e,t)=>e+(t.kind===`minion_room`||t.kind===`trap`?t.level:0),0);function xo(e){return[...Object.values(e.rooms).flat(),...ee.flatMap(t=>e.bosses[t])]}var So=(e,t)=>{for(let n of e.dungeons){for(let[e,r]of Object.entries(n.rooms))if(r.includes(t))return{n:n.n,post:{kind:`room`,tile:Number(e)}};for(let e of ee)if(n.bosses[e].includes(t))return{n:n.n,post:{kind:`boss`,gate:e}}}return null};function Co(e,t,n){if(t.kind===`boss`)return Ce(t.gate,n);let r=e.tiles[t.tile];return r&&r.kind===`minion_room`||ho(`That tile is not a minion room.`),N(r.level)}var wo=(e,t)=>({...e,rooms:Object.fromEntries(Object.entries(e.rooms).map(([e,n])=>[e,n.filter(e=>!t.includes(e))])),bosses:{mini:e.bosses.mini.filter(e=>!t.includes(e)),mid:e.bosses.mid.filter(e=>!t.includes(e)),final:e.bosses.final.filter(e=>!t.includes(e))}}),To=(e,t)=>({...e,dungeons:e.dungeons.map(e=>e.n===t.n?t:e)}),Eo=(e,t)=>e.raid!==null&&e.raid.dungeon===t,es=(e,t)=>Eo(e,t)&&e.raid.stage===`battle`,ts=`Stations are locked during a fight.`;function ns(e,t,n,r){let i=L(e,t);(new Set(r).size!==r.length||r.some(t=>!e.monsters.some(e=>e.uid===t)))&&ho(`Unknown or repeated monster.`),r.length>Co(i,n,e.rank)&&ho(`Only ${Co(i,n,e.rank)} slot(s) at that post.`);let a=e.raid?[e.raid.dungeon]:[];for(let n of r){let r=So(e,n);r&&r.n!==t&&a.includes(r.n)&&ho(`That monster is defending a raid in progress.`)}es(e,t)&&ho(ts);let o={...e,dungeons:e.dungeons.map(e=>wo(e,r))},s=L(o,t),c=n.kind===`boss`?{...s,bosses:{...s.bosses,[n.gate]:[...r]}}:{...s,rooms:{...s.rooms,[String(n.tile)]:[...r]}};return o=To(o,c)}function rs(e,t,n){let r=L(e,t),i=r.tiles[n];(!i||i.kind!==`minion_room`&&i.kind!==`trap`)&&ho(`Only rooms and traps can be upgraded.`);let a=we(i.kind,i.level,t);return e.gold<a&&ho(`Not enough gold (${a} needed).`),To({...e,gold:e.gold-a},{...r,tiles:r.tiles.map((e,t)=>t===n?{...e,level:e.level+1}:e)})}var is=e=>e.tiles.filter(e=>e.kind===`trap`).length;function as(e,t,n,r){let i=L(e,t),a=i.tiles[n];a&&a.kind===`corridor`||ho(`Traps can only be built on empty corridors.`),S.includes(r)||ho(`Unknown trap.`);let o=Te(t,is(i));return e.gold<o&&ho(`Not enough gold (${o} needed).`),To({...e,gold:e.gold-o},{...i,tiles:i.tiles.map((e,t)=>t===n?{kind:`trap`,trap:r,level:1}:e)})}function os(e,t,n){let r=L(e,t);r.cleared||ho(`Clear this dungeon before hiring its manager.`),r.manager&&ho(`This dungeon already has a manager.`);let i=tt(t);return e.gold<i&&ho(`Not enough gold (${i} needed).`),To({...e,gold:e.gold-i},{...r,manager:{level:1},lastClaim:n})}function ss(e,t){let n=L(e,t);n.manager||ho(`Hire a manager for this dungeon first.`);let r=ot(t,n.manager.level);return(!Number.isFinite(r)||e.gold<r)&&ho(`Not enough gold (${r} needed).`),To({...e,gold:e.gold-r},{...n,manager:{...n.manager,level:n.manager.level+1}})}function cs(e,t,n){if(!t.manager||!Number.isFinite(n))return{hours:0,gold:0,souls:0,xp:0,gems:0,gemDust:0,items:0,itemDust:0};let r=Math.min(nt(e.rank),Math.max(0,(n-t.lastClaim)/36e5)),i=xo(t).filter(t=>e.monsters.some(e=>e.uid===t)).length,a=t.manager.level??1,o=at*r;return{hours:r,gold:Math.floor(rt(t.n,bo(t),i,t.tiles.filter(e=>e.kind===`minion_room`||e.kind===`trap`).length,a)*r),souls:Math.floor(it(t.n,a)*r),xp:Math.floor(ft(t.n)*r),gems:Math.floor((e.gemDust??0)+o+1e-9),gemDust:o,items:Math.floor((t.itemDust??0)+oo(a)*r+1e-9),itemDust:oo(a)*r}}function ls(e,t,n,r){let i=L(e,t),a=cs(e,i,n),o=(i.itemDust??0)+a.itemDust,s=To(e,{...i,lastClaim:Number.isFinite(n)?Math.max(n,0):i.lastClaim,itemDust:Math.max(0,o-a.items)});if(!a.hours)return To(e,{...i,lastClaim:Number.isFinite(n)?Math.max(n,0):i.lastClaim});let c=so(s,t,a.items,String(i.lastClaim)),l=(e.gemDust??0)+a.gemDust,u=Math.floor(l+1e-9);return r({...c,gold:c.gold+a.gold,souls:c.souls+a.souls,gems:(e.gems??0)+u,gemDust:Math.max(0,l-u)},xo(i),a.xp)}function us(e,t){if(So(e,t))return e;let n=e.dungeons[e.dungeons.length-1];if(!n||es(e,n.n))return e;let r=[{kind:`boss`,gate:`final`},{kind:`boss`,gate:`mid`},{kind:`boss`,gate:`mini`},...Object.keys(n.rooms).map(e=>({kind:`room`,tile:Number(e)})).sort((e,t)=>e.tile-t.tile)];for(let i of r){let r=i.kind===`boss`?n.bosses[i.gate]:n.rooms[String(i.tile)]??[];if(r.length<Co(n,i,e.rank))return ns(e,n.n,i,[...r,t])}return e}function ds(e,t=0){let n=le.map((t,n)=>({uid:`m:${n+1}`,type:t,level:1,xp:0,gear:{},...vr(t,`${e}:starter:${n}`)})),r=[`skeleton_clerk`,`goblin_grunt`,`slime_intern`],i=go(e,1,t);return i.bosses.final=n.map(e=>e.uid),{version:2,seed:e,gold:0,souls:0,rank:1,attributes:{might:0,grit:0,hustle:0,luck:0,sorcery:0},soulLevels:{atk:0,critdmg:0,hp:0,def:0,spd:0,dodge:0,crit:0,goldfind:0,mag:0,res:0},monsters:n,inventory:[],tavern:{candidates:r,refresh:0,offers:r.map((t,n)=>vr(t,`${e}:tavern:0:${n}`))},nextUid:n.length+1,counters:{raids:0,raidsWon:0,raidsLost:0,kills:0,promotions:0,laps:0},dungeons:[i],raid:null,lastOutcome:null,prefs:{autoEquip:!0},bones:0,gems:0,gemDust:0,chestPity:0,chestsOpened:0,seen:[]}}var fs=[``,`K`,`M`,`B`,`T`];function R(e){if(!Number.isFinite(e))return e>0?`∞`:`0`;let t=e<0?`-`:``,n=Math.abs(e);if(n<1e3)return t+String(Math.floor(n));let r=Math.floor(Math.log10(n)/3),i=n/10**(r*3),a;if(i>=999.95&&(r+=1,i/=1e3),r<fs.length)a=fs[r];else{let e=r-fs.length;a=String.fromCharCode(97+Math.floor(e/26)%26)+String.fromCharCode(97+e%26)}return`${t}${i.toFixed(1)}${a}`}function ps({crew:e,enemies:t,seed:n,mods:r}){let i=he(n,`v04-battle`),a=e=>e>0&&i.nextFloat()*100<e,o=[...e,...t].map(e=>({...e,stats:{...e.stats},gauge:0,actions:0,shield:0,stunned:0,poison:null,weakened:0,openedCrit:!1,maxHp:Math.max(1,Math.round(e.stats.hp)),hp:Math.max(0,Math.round(e.hp)),burn:null,bleed:null,shock:0,frozen:0,glacier:!1})),s=[],c=r.reviveCharges,l=0,u=0,d=0,f=(e,t,n={})=>s.push({i:s.length,kind:e,text:t,...n,hp:o.map(e=>e.hp)}),p=e=>o.filter(t=>t.side===e&&t.hp>0),m=e=>p(e.side===`crew`?`enemy`:`crew`);if(r.shieldStart>0)for(let e of o)e.side===`crew`&&e.hp>0&&(e.shield=Math.round(e.maxHp*r.shieldStart/100));for(let e of o)for(let t of e.statuses??[])e.hp>0&&b(e,e,t,Math.round(e.maxHp*(la[t]?.pctMaxHp??0)/100),!0);f(`start`,`${t.length>1?`A party of adventurers`:`An adventurer`} barges in!`);function h(e){let t=m(e);return t.length?t.find(e=>e.taunt)||(e.targetsBack?t[t.length-1]:e.role===`caster`?t.reduce((e,t)=>t.hp<e.hp?t:e):t[0]):void 0}function g(e,t){e.side===`crew`&&c>0?(--c,l+=1,e.hp=Math.max(1,Math.round(e.maxHp*r.reviveHpPct/100)),f(`heal`,`${e.name} refuses to be fired and gets back up!`,{actor:e.id,target:e.id,amount:e.hp,special:`revive`})):(f(`ko`,`${e.name} is knocked out!`,{actor:t.id,target:e.id}),e.side===`enemy`&&(u+=1,t.special===`opening_crit`&&(d+=1)))}function _(e,t,n,i){let a=e.shock>0?Math.round(t*(1+la.shock.damageTakenPct/100)):t,o=ee>=k.overtimeAt?Math.round(a*k.overtimeDamage):a,s=o;if(e.shield>0){let t=Math.min(e.shield,s);e.shield-=t,s-=t}e.hp=Math.max(0,e.hp-s),f(`damage`,`${n.name} hits ${e.name} for ${o}${i.crit?` — CRITICAL!`:``}`,{actor:n.id,target:e.id,amount:o,...i}),e.hp===0?g(e,n):e.side===`enemy`&&n.side===`crew`&&r.executeBelow>0&&e.hp/e.maxHp*100<r.executeBelow&&(e.hp=0,f(`status`,`${e.name} is let go (Layoffs).`,{actor:n.id,target:e.id,special:`execute`}),g(e,n))}function v(e,t,n=1,i,o=!1,s=0){if(e.hp<=0||t.hp<=0)return;if(a(t.stats.dodge)){f(`miss`,`${t.name} dodges!`,{actor:e.id,target:t.id,special:i});return}let c=e.attack===`magic`,l=(c?e.stats.mag:e.stats.atk)*n;e.weakened>0&&(l*=.8);let u=(c?t.stats.res:t.stats.def)*(1-s/100),d=y(t,c?`magic`:`physical`,Math.max(1,Math.round(l*100/(100+Math.max(0,u))))),p=o||a(e.stats.crit);if(p&&(d=Math.round(d*(1.5+e.stats.critdmg/100))),_(t,d,e,{crit:p,special:i}),e.side===`crew`&&r.lifesteal>0&&e.hp>0&&C(e,e,Math.round(d*r.lifesteal/100),`lifesteal`,!0),t.side===`crew`&&r.thorns>0&&t.hp>0&&e.hp>0){let n=Math.max(1,Math.round(d*r.thorns/100));e.hp=Math.max(0,e.hp-n),f(`damage`,`${e.name} takes ${n} in office-politics blowback.`,{actor:t.id,target:e.id,amount:n,special:`thorns`}),e.hp===0&&g(e,t)}t.special===`stun_attacker`&&t.hp>0&&e.hp>0&&a(25)&&(e.stunned=1,f(`status`,`${t.name} stuns ${e.name}!`,{actor:t.id,target:e.id,special:`stun`}))}function y(e,t,n){let r=e.resist?.[t]??0;return r?Math.max(1,Math.round(n*(1-r/100))):n}function b(e,t,n,r,i=!1,a=!1){if(t.hp<=0)return;let o=(n,i,a=!1)=>{let o=Math.max(1,r),s=t[n];t[n]=a&&s?{ticks:Math.max(s.ticks,i),damage:s.damage+o,from:e.id}:{ticks:i,damage:Math.max(o,s?.damage??0),from:e.id}};n===`burn`&&o(`burn`,la.burn.ticks),n===`poison`&&o(`poison`,la.poison.ticks,a),n===`bleed`&&o(`bleed`,la.bleed.ticks),n===`shock`&&(t.shock=la.shock.ticks),n===`freeze`&&(t.frozen=Math.max(t.frozen,la.freeze.skips)),i?f(`status`,`${t.name} arrives with ${n}.`,{target:t.id,special:n}):f(`status`,`${t.name} is afflicted: ${n}!`,{actor:e.id,target:t.id,special:n})}function x(e,t,n,r,i,o={}){if(t.hp<=0||e.hp<=0)return 0;let s=Math.max(e.stats.atk,e.stats.mag)*n*(e.weakened>0?.8:1),c=(r===`physical`?t.stats.def:t.stats.res)*(1-(o.ignoreDefPct??0)/100),l=Math.max(1,Math.round(s*100/(100+Math.max(0,c))));o.ignoreResist||(l=y(t,r,l));let u=a(e.stats.crit);return u&&(l=Math.round(l*(1.5+e.stats.critdmg/100)),t.bleed&&(t.bleed.damage*=2)),_(t,l,e,{crit:u,special:i}),l}function S(e,t,n){let r=aa[t],o=sa(n),s=oa(n),c=Math.max(e.stats.atk,e.stats.mag),l=()=>m(e),u=()=>h(e),d=()=>{let e=l();return e[Math.floor(i.nextFloat()*e.length)]};if(l().length)switch(t){case`throwing_stars`:for(let i=0;i<2+(Math.min(n,5)-1);i++){let n=d();if(!n)break;x(e,n,r.scale*(s?1.2:1),r.element,t),s&&b(e,n,`bleed`,Math.round(c*.1))}break;case`fireball`:{let n=u();if(!n)break;if(x(e,n,r.scale*o,r.element,t),b(e,n,`burn`,Math.round(c*.2*o)),s)for(let i of l())i!==n&&x(e,i,r.scale*o*.4,r.element,t);break}case`chain_lightning`:{let i=u();if(!i)break;let a=2+(Math.min(n,5)-1)+(i.poison||i.frozen?1:0),c=l(),d=Math.max(0,c.indexOf(i));for(let n=0;n<a;n++){let i=l();if(!i.length)break;let a=i[(d+n)%i.length];x(e,a,r.scale*o,r.element,t,{ignoreDefPct:s?100:0}),b(e,a,`shock`,0)}break}case`ice_shard`:{if(s&&!e.glacier){e.glacier=!0;for(let t of l())b(e,t,`freeze`,0);f(`status`,`${e.name} unleashes a Glacier!`,{actor:e.id,special:`glacier`})}let i=u();if(!i)break;let c=!!i.burn,d=x(e,i,r.scale*o,r.element,t);c&&i.hp>0&&(i.burn=null,f(`status`,`Shatter! Fire and ice collide on ${i.name}.`,{actor:e.id,target:i.id,special:`shatter`}),_(i,Math.max(1,Math.round(d*.5)),e,{special:`shatter`})),i.hp>0&&a(25+8*(Math.min(n,5)-1))&&b(e,i,`freeze`,0);break}case`poison_cloud`:for(let t of l())b(e,t,`poison`,Math.round(c*r.scale*o),!1,s);break;case`meteor`:for(let n of l())x(e,n,r.scale*o,r.element,t),s&&b(e,n,`freeze`,0);break;case`paper_cut`:for(let n=0;n<4+(s?3:0);n++){let n=d();if(!n)break;x(e,n,r.scale*o,r.element,t),b(e,n,`bleed`,Math.round(c*.08*o))}break;case`arcane_memo`:{let n=u();if(!n)break;x(e,n,r.scale*o,r.element,t,{ignoreDefPct:30,ignoreResist:!0}),s&&n.hp>0&&(n.weakened=3,f(`status`,`${n.name} must read the memo (attack down).`,{actor:e.id,target:n.id,special:`weaken`}))}}}function C(e,t,n,r,i=!1){let a=t.hp;t.hp=Math.min(t.maxHp,t.hp+Math.max(0,Math.round(n*(ee>=k.overtimeAt?k.overtimeHeal:1)))),(!i||t.hp>a)&&f(`heal`,`${t.name} recovers ${t.hp-a} HP.`,{actor:e.id,target:t.id,amount:t.hp-a,special:r})}function w(e,t,n){let r=e[t];return r?(e.hp=Math.max(0,e.hp-r.damage),--r.ticks,f(`damage`,`${e.name} suffers ${r.damage} ${n} damage.`,{actor:r.from,target:e.id,amount:r.damage,special:t}),r.ticks<=0&&(e[t]=null),e.hp===0&&(g(e,o.find(e=>e.id===r.from)??e),!0)):!1}function T(e){if(e.actions+=1,w(e,`poison`,`poison`)||w(e,`burn`,`burn`)||w(e,`bleed`,`bleed`))return;if(e.shock>0&&--e.shock,e.frozen>0){--e.frozen,f(`status`,`${e.name} is frozen solid and loses a turn.`,{actor:e.id,target:e.id,special:`frozen`});return}if(e.stunned>0){--e.stunned,f(`status`,`${e.name} is stunned and loses a turn.`,{actor:e.id,target:e.id,special:`stunned`});return}e.weakened>0&&--e.weakened;let t=e.actions%k.specialEvery===0,n=h(e);if(n){f(`action`,t?`${e.name} uses a special!`:`${e.name} attacks.`,{actor:e.id,target:n.id,special:t?e.special:void 0});try{E(e,n,t)}finally{if(e.side===`crew`&&e.hp>0)for(let t of r.skills??[])e.actions%aa[t.id].every===0&&S(e,t.id,t.level)}}}function E(e,t,n){if(e.special===`opening_crit`&&!e.openedCrit)e.openedCrit=!0,v(e,t,1,`opening_crit`,!0);else if(!n)v(e,t),e.side===`crew`&&a(r.doubleStrike)&&v(e,h(e)??t,1,`double_strike_card`);else switch(e.special){case`double_strike`:v(e,t,1,`double_strike`),v(e,h(e)??t,1,`double_strike`);break;case`shield_self`:e.shield+=Math.round(e.maxHp*.2),f(`shield`,`${e.name} braces behind a shield.`,{actor:e.id,target:e.id,amount:Math.round(e.maxHp*.2),special:`shield_self`}),v(e,t);break;case`aoe_magic`:for(let t of m(e))v(e,t,.6,`aoe_magic`);break;case`heal_ally`:{let n=p(e.side).reduce((e,t)=>t.hp/t.maxHp<e.hp/e.maxHp?t:e);n.hp<n.maxHp?C(e,n,e.stats.mag*2.2,`heal_ally`):v(e,t);break}case`weaken`:v(e,t,1,`weaken`),t.hp>0&&(t.weakened=3,f(`status`,`${t.name} feels less motivated (attack down).`,{actor:e.id,target:t.id,special:`weaken`}));break;case`poison`:v(e,t,1,`poison`),t.hp>0&&(t.poison={ticks:3,damage:Math.max(1,Math.round(e.stats.atk*.25)),from:e.id});break;case`pierce`:v(e,t,1,`pierce`,!1,50);break;case`rage`:v(e,t,1.8,`rage`);break;case`haste_party`:{let t=Math.max(1,p(e.side).filter(e=>e.special===`haste_party`).length);for(let n of p(e.side))n!==e&&(n.gauge+=Math.round(300/t))}f(`status`,`${e.name} plays a power ballad. The party speeds up!`,{actor:e.id,special:`haste_party`});break;case`self_heal`:C(e,e,e.maxHp*.2,`self_heal`),v(e,t);break;default:v(e,t)}}let ee=0;for(;p(`crew`).length&&p(`enemy`).length&&ee<k.maxActions;){let e=o.filter(e=>e.hp>0),t=e[0],n=1/0;for(let r of e){let e=Math.max(0,1e3-r.gauge)/Math.max(1,r.stats.spd);e<n-1e-9&&(n=e,t=r)}for(let t of e)t.gauge+=n*Math.max(1,t.stats.spd);t.gauge-=1e3,T(t),(ee+=1)===k.overtimeAt&&p(`crew`).length&&p(`enemy`).length&&f(`status`,`OVERTIME! Everyone hits harder and heals less.`,{special:`overtime`})}let te=p(`crew`).length>0,D=p(`enemy`).length>0,ne=te&&D,O=te&&!D?`crew`:`enemy`;return f(`end`,ne?`Overtime! Your exhausted crew clocks out and the adventurers push through.`:O===`crew`?`Shift saved! The adventurers are out.`:`Your crew has been cleared out.`),{units:o.map(e=>({id:e.id,side:e.side,name:e.name,kind:e.kind,maxHp:e.maxHp,boss:e.boss,slot:e.slot,...e.look?{look:e.look}:{}})),events:s,winner:O,retreat:ne,actions:ee,crewHp:Object.fromEntries(o.filter(e=>e.side===`crew`).map(e=>[e.id,e.hp])),kills:u,revivesUsed:l,bonusGold:d,finalHp:Object.fromEntries(o.map(e=>[e.id,e.hp]))}}var ms=new Set([`hp`,`atk`,`def`,`mag`,`res`]);function hs(e){let t={atk:0,critdmg:0,hp:0,def:0,spd:0,dodge:0,crit:0,goldfind:0,mag:0,res:0};for(let n of f)for(let[r,i]of Object.entries(re[n]))(ae.has(r)||r===`goldfind`)&&(t[r]+=i*e.attributes[n]);for(let[n,r]of Object.entries(e.soulLevels))t[n]+=ie[n]*r;return t}function gs(e){let t={atk:1,critdmg:1,hp:1,def:1,spd:1,dodge:1,crit:1,goldfind:1,mag:1,res:1};for(let n of f)for(let[r,i]of Object.entries(re[n]))!ae.has(r)&&r!==`goldfind`&&(t[r]*=(1+i/100)**e.attributes[n]);return t}function _s(e,t){let n=ce[t.type].base,r=(1+k.monsterLevelGrowth)**(t.level-1),i={};for(let n of h){let r=t.gear[n],a=r?e.inventory.find(e=>e.uid===r):void 0;if(a)for(let[e,t]of Object.entries(Ei(a,n)))i[e]=(i[e]??0)+t}let a=hs(e),o=gs(e),s=k.rankStatMult**(e.rank-1),c={goldfind:i.goldfind??0};for(let e of d)c[e]=ae.has(e)?n[e]+(i[e]??0)+a[e]:((e===`spd`?n[e]:n[e]*r)+(i[e]??0))*o[e]*(1+a[e]/100)*(ms.has(e)?s:1);t.personality&&er(c,P.adventurers.personalities.find(e=>e.id===t.personality)?.statEffect),c.crit=Math.min(oe.crit,c.crit),c.dodge=Math.min(oe.dodge,c.dodge);for(let e of d)c[e]=Math.round(c[e]*10)/10;return c}var vs=new Set([`hp`,`atk`,`def`,`mag`,`res`]);function ys(e,t,n,r,i=1){let a=Object.fromEntries(d.map(e=>[e,0]));for(let e of n)e.type===`stat_pct`&&e.stat&&(a[e.stat]+=e.value);return t.flatMap((t,n)=>{let o=e.monsters.find(e=>e.uid===t);if(!o)return[];let s=_s(e,o),c={...s};for(let e of d)c[e]=e===`crit`||e===`dodge`||e===`critdmg`?s[e]+a[e]:s[e]*(1+a[e]/100),vs.has(e)&&(c[e]*=i);c.crit=Math.min(100,c.crit),c.dodge=Math.min(60,c.dodge);let l=ce[o.type],u=Math.round(c.hp),f=r[t]===void 0?u:Math.min(u,r[t]);return f<=0?[]:[{id:t,side:`crew`,name:o.name??pn(o.type).name,kind:o.type,slot:n,role:l.role,attack:l.attack,special:l.special,taunt:l.taunt,stats:c,hp:f,...o.look?{look:o.look}:{}}]}).map((e,t)=>({...e,slot:t}))}function bs(e,t,n,r){let i=e.inventory.find(e=>e.uid===n);if(!i)return 0;let a=Ei(i),o=ce[t.type].attack===`magic`,s=_s(e,{...t,gear:{}}),c=Math.max(1,o?s.mag:s.atk),l=(a.crit??0)+(a.critdmg??0)+(a.dodge??0);return(a.hp??0)/4+(o?a.mag??0:a.atk??0)+(a.def??0)/2+(a.res??0)/2+(a.spd??0)/2+l*c/20+(a.goldfind??0)*c/(r?25:2500)}function xs(e){let t=e.dungeons.filter(e=>!e.cleared).at(-1)??e.dungeons.at(-1),n=t?[t,...e.dungeons.filter(e=>e!==t).sort((e,t)=>t.n-e.n)]:[],r=new Set,i=[];for(let e of n){let n=Object.keys(e.rooms).map(Number).sort((e,t)=>e-t).flatMap(t=>e.rooms[String(t)]??[]);for(let a of[...e.bosses.final,...e.bosses.mid,...e.bosses.mini,...n])r.has(a)||(r.add(a),i.push({uid:a,frontier:e===t}))}let a=t=>{let n=_s(e,t);return n.hp/4+n.atk+n.mag+n.def+n.res};for(let t of[...e.monsters].sort((e,t)=>a(t)-a(e)))r.has(t.uid)||i.push({uid:t.uid,frontier:!1});return i}function Ss(e){if(e.raid)throw Error(`Auto-equip is paused while a raid is in progress.`);let t=new Set(e.monsters.filter(e=>e.keepLoadout).map(e=>e.uid)),n=new Set(e.monsters.filter(e=>t.has(e.uid)).flatMap(e=>Object.values(e.gear)).filter(e=>!!e)),r=new Set,i=new Map;for(let{uid:a,frontier:o}of xs(e)){let s=e.monsters.find(e=>e.uid===a);if(!s||t.has(a))continue;let c={};for(let t of h){let i,a=0;for(let c of e.inventory){if(r.has(c.uid)||n.has(c.uid)||fn(c.defId).slot!==t)continue;let l=bs(e,s,c.uid,o);l>a&&(i=c.uid,a=l)}let l=s.gear[t];l&&i!==l&&!r.has(l)&&!n.has(l)&&e.inventory.some(e=>e.uid===l)&&a<=bs(e,s,l,o)*1.02&&(i=l),i&&(c[t]=i,r.add(i))}i.set(a,c)}let a=[],o=e.monsters.map(e=>{let t=i.get(e.uid);if(!t)return e;for(let n of h)t[n]&&t[n]!==e.gear[n]&&a.push({uid:e.uid,slot:n,from:e.gear[n],to:t[n]});return{...e,gear:t}});return{company:{...e,monsters:o},changes:a}}function Cs(e){if(e.raid)return!1;let t=new Set(e.monsters.flatMap(e=>Object.values(e.gear)).filter(e=>!!e)),n=new Set;for(let r of e.inventory)t.has(r.uid)||n.add(fn(r.defId).slot);return n.size?e.monsters.some(e=>!e.keepLoadout&&h.some(t=>!e.gear[t]&&n.has(t))):!1}var ws=e=>{throw Error(e)},Ts=`skill:`,Es=(e,t)=>({...e,dungeons:e.dungeons.map(e=>e.n===t.n?t:e)}),ec=(e,t)=>{let n=e.raid??ws(`No raid in progress.`);return t&&n.stage!==t&&ws(`The raid is not waiting for that (${n.stage}).`),n},tc=(e,t)=>({...e,log:[...e.log,t].slice(-8)}),nc=e=>e.heroes.filter(e=>e.hp>0),rc=(e,t,n)=>{let r=Math.round(n*ct(t.dungeon));return r<=0?[e,t]:[{...e,bones:(e.bones??0)+r},{...t,bones:(t.bones??0)+r}]},ic=(e,t)=>t[Math.floor(e.nextFloat()*t.length)];function ac(e,t){e.raid&&ws(`A raid is already in progress.`);let n=L(e,t);xo(n).some(t=>e.monsters.some(e=>e.uid===t))||ws(`Nobody is stationed in this dungeon yet. Assign monsters on its Stations screen first.`);let r=ge(t),i=n.cleared,a=i?Math.max(1,Math.ceil(r*A.replayDifficulty)):Math.min(r,n.raidsWon+1),o=`${e.seed}:raid:${e.counters.raids}`,{info:s,heroes:c,pot:l}=ba(i?o:`${e.seed}:d${t}`,t,a,r,i),u={seed:o,dungeon:t,raidNo:a,replay:i,info:s,heroes:c,pos:0,turn:0,laps:0,gatesDone:0,netted:!1,stage:`roll`,battle:null,context:null,offer:null,build:null,memo:null,cardIds:[],cards:[],skills:{},monsterHp:{},fought:[],revivesLeft:0,pot:l,sack:0,buffs:{attack:0,defence:0,speed:0,luck:0},fortify:{},log:[{turn:0,roll:null,tile:0,kind:`start`,text:s.intro}],paid:0};return{...e,raid:u,lastOutcome:null,counters:{...e.counters,raids:e.counters.raids+1}}}var oc=e=>1+Math.floor(he(e.seed,`v05-roll:${e.turn+1}`).nextFloat()*6);function sc(e){let t=A.lapPower*e.laps;return e.heroes.flatMap((n,r)=>{if(n.hp<=0)return[];let i=ue[n.classId],a={...n.stats};return a.atk*=1+t+e.buffs.attack/100,a.mag*=1+t+e.buffs.attack/100,a.def*=1+t+e.buffs.defence/100,a.res*=1+t+e.buffs.defence/100,a.spd*=1+e.buffs.speed/100,a.crit+=e.buffs.luck/2,a.dodge=Math.min(60,a.dodge+e.buffs.luck/2),a.hp=n.maxHp,[{id:n.id,side:`enemy`,name:n.name,kind:n.classId,slot:r,role:i.role,attack:i.attack,special:i.special,taunt:i.taunt,targetsBack:i.targetsBack,stats:a,hp:n.hp,boss:e.info.champion&&r===0,personality:n.personality,statuses:n.pending,resist:xa(n.classId),look:n.look}]}).map((e,t)=>({...e,slot:t}))}function cc(e){let t=t=>e.cards.filter(e=>e.type===t).reduce((e,t)=>e+t.value,0),n=e.cards.filter(e=>e.type===`revive_once`).reduce((e,t)=>Math.max(e,t.value),0);return{lifesteal:t(`lifesteal`),thorns:t(`thorns`),doubleStrike:t(`double_strike_chance`),shieldStart:t(`shield_start`),executeBelow:e.cards.filter(e=>e.type===`execute_below`).reduce((e,t)=>Math.max(e,t.value),0),reviveCharges:e.revivesLeft,reviveHpPct:n||k.reviveHpPct,skills:Object.entries(e.skills).map(([e,t])=>({id:e,level:t}))}}function lc(e,t,n){let r=L(e,t.dungeon),i=n.kind===`room`?r.tiles[n.tile]:void 0,a=n.kind===`boss`?1+(t.fortify[n.gate]??0)/100:1+A.roomLevelBonusPct*((i?.level??1)-1)/100,o=ys(e,function(e,t){return t.kind===`boss`?e.bosses[t.gate]:e.rooms[String(t.tile)]??[]}(r,n),t.cards,t.monsterHp,a);if(!o.length)return null;let s=ps({crew:o,enemies:sc(t),seed:`${t.seed}:b:${t.turn}:${t.gatesDone}`,mods:cc(t)});return{...t,stage:`battle`,battle:s,context:n}}function uc(e){let t=ec(e,`battle`),n=t.battle??ws(`No battle to resolve.`),r=t.heroes.filter(e=>e.hp>0&&(n.finalHp[e.id]??e.hp)<=0),i=t.heroes.map(e=>n.finalHp[e.id]===void 0?e:{...e,hp:n.finalHp[e.id],pending:[],...n.finalHp[e.id]<=0?{gear:[]}:{}}),a={...t.monsterHp},o=n.units.filter(e=>e.side===`crew`).map(e=>e.id);for(let e of o)a[e]=n.finalHp[e]??0;let s=t.cards.filter(e=>e.type===`heal_after_wave`).reduce((e,t)=>e+t.value,0);if(s>0)for(let e of n.units.filter(e=>e.side===`crew`))(a[e.id]??0)>0&&(a[e.id]=Math.min(e.maxHp,Math.round(a[e.id]+e.maxHp*s/100)));let c=[...new Set([...t.fought,...o])],l={...t,heroes:i,monsterHp:a,fought:c,dropped:[...t.dropped??[],...r.flatMap(e=>e.gear)],battle:null,revivesLeft:Math.max(0,t.revivesLeft-n.revivesUsed),stage:`roll`},u=n.kills,d={...e,counters:{...e.counters,kills:e.counters.kills+u}};if([d,l]=rc(d,l,lt.battle+lt.heroDowned*r.length),!nc(l).length)return wc({...d,raid:l},!0);let f=t.context;return l={...l,context:null},f.kind===`boss`?f.gate===`final`?wc({...d,raid:l},!1):(l=tc({...l,gatesDone:l.gatesDone+1},{turn:t.turn,roll:null,tile:t.pos,kind:`boss`,gate:f.gate,text:f.gate===`mid`?t.info.midLine:`The party fights its way past the boss.`}),{...d,raid:{...l,stage:`pick`,offer:hc(l)}}):{...d,raid:l}}function dc(e){let t=ec(e,`roll`),n=L(e,t.dungeon),r=t.turn+1,i={...t,turn:r},a=function(e,t,n){let r=yo(e);return t<3&&n>=r[t]?[`mini`,`mid`,`final`][t]:null}(n,i.gatesDone,r);if(a){let t=lc(e,i,{kind:`boss`,gate:a}),n=Sn.board.bosses[a];return t?{...e,raid:tc(t,{turn:r,roll:null,tile:i.pos,kind:`boss`,gate:a,text:`The boss alarm rings! The party is pulled into ${n}.`})}:a===`final`?wc({...e,raid:tc(i,{turn:r,roll:null,tile:i.pos,kind:`boss`,gate:a,text:`${n} is empty. The heroes walk right in.`})},!1):{...e,raid:tc({...i,gatesDone:i.gatesDone+1},{turn:r,roll:null,tile:i.pos,kind:`boss`,gate:a,text:`${n} is unstaffed. The party strolls past.`})}}if(i.netted)return{...e,raid:tc({...i,netted:!1},{turn:r,roll:null,tile:i.pos,kind:`net`,text:`The party is still untangling itself from the net.`})};let o=oc(t);return fc(e,i,o,o)}function fc(e,t,n,r,i){let a=L(e,t.dungeon),o=po(vo(a),t.pos,r,i),s={...t,moves:(t.moves??0)+1},c=e;[c,s]=rc(c,s,o.path.length);let l=``,u=0;return o.path.includes(0)&&(u=Math.round(be(s.dungeon)*(1+Sc(e,a)/100)),c={...c,gold:c.gold+u,counters:{...c.counters,laps:c.counters.laps+1}},s={...s,laps:s.laps+1,paid:s.paid+u},l=`${ic(he(s.seed,`lap:${s.turn}`),Sn.heroEvents.lap)} (+${u} ticket gold) `),s={...s,pos:o.path.at(-1)??s.pos},o.stop?{...c,raid:tc({...s,stage:`fork`,fork:{...o.stop,die:n}},{turn:s.turn,roll:n,tile:s.pos,kind:`fork`,text:`${l}The corridor forks. Which way do you herd them?`,path:o.path,move:s.moves,lap:!!l,gold:u||void 0})}:pc(c,{...s,fork:null},n,l,u,o.path)}function pc(e,t,n,r,i,a=[]){let o=L(e,t.dungeon),s=o.tiles[t.pos],c=he(t.seed,`v05-land:${t.turn}`),l=(e,o={})=>({turn:t.turn,roll:n,tile:t.pos,kind:s.kind,text:r+e,lap:!!r,gold:i||void 0,path:a,move:t.moves,...o}),u=t;switch(s.kind){case`minion_room`:{let t=lc(e,u,{kind:`room`,tile:u.pos});return t?{...e,raid:tc(t,l(`Your minions spring out of the room!`))}:{...e,raid:tc(u,l(`An empty minion room. Nobody was on shift.`))}}case`trap`:{let n=s.trap??`spikes`,r=et(n,s.level),i=Ee[n].status,a=50+3*s.level;u={...u,heroes:u.heroes.map(e=>{if(e.hp<=0)return e;let t=Math.max(0,e.hp-Math.max(1,Math.round(e.maxHp*r/100))),n=i&&(i!==`freeze`||c.nextFloat()*100<a);return{...e,hp:t,pending:n&&!e.pending.includes(i)?[...e.pending,i]:e.pending}}),netted:n===`net`||u.netted};let o=t.heroes.filter((e,t)=>e.hp>0&&u.heroes[t].hp<=0);o.length&&(u={...u,heroes:u.heroes.map(e=>o.some(t=>t.id===e.id)?{...e,gear:[]}:e),dropped:[...u.dropped??[],...o.flatMap(e=>e.gear)]});let d=`${En(n).name} (lv ${s.level})! ${En(n).description}`,f=e;return nc(t).length&&([f,u]=rc(f,u,lt.trapHit+lt.heroDowned*o.length)),nc(u).length?{...f,raid:tc(u,l(d))}:wc({...f,raid:tc(u,l(d))},!0)}case`vault`:{let t=Math.round(u.pot*A.vaultGrabPct/100);return u={...u,pot:u.pot-t,sack:u.sack+t,heroes:mc(u.heroes,A.vaultHealPct,!1)},{...e,raid:tc(u,l(`${ic(c,Sn.heroEvents.vault)} They stuff ${t} gold into their loot sack.`))}}case`campfire`:return u={...u,heroes:mc(u.heroes,A.campfireHealPct,!0)},{...e,raid:tc(u,l(ic(c,Sn.heroEvents.campfire)))};case`shrine`:{let t=ic(c,Sn.heroEvents.shrines);return u={...u,buffs:{...u.buffs,[t.id]:u.buffs[t.id]+A.shrineBuffPct}},{...e,raid:tc(u,l(`${t.name}: ${t.line}`))}}case`build`:{let t=yc(o,u);return t.length?{...e,raid:tc({...u,stage:`build`,build:t},l(`Build site! Pick an upgrade for your dungeon.`))}:{...e,raid:tc(u,l(`The build site is already fully kitted out.`))}}case`card_shrine`:return{...e,raid:tc({...u,stage:`pick`,offer:hc(u)},l(`Card shrine! Your monsters learn a new trick.`))};case`memo`:{let t=ic(c,Sn.memos);return{...e,raid:tc({...u,stage:`memo`,memo:t.id},l(`Memo: ${t.title}`))}}case`start`:return{...e,raid:tc(u,l(`The party lands on the ticket booth and pays full price.`))};default:return{...e,raid:tc(u,l(`An empty corridor. The party walks on, nervously.`))}}}function mc(e,t,n){let r=!n;return e.map(e=>e.hp>0?{...e,hp:Math.min(e.maxHp,e.hp+Math.round(e.maxHp*t/100))}:r?e:(r=!0,{...e,hp:Math.round(e.maxHp*A.campfireRevivePct/100)}))}function hc(e){let t=he(e.seed,`v05-offer:${e.turn}:${e.gatesDone}`),n=[];for(let r=0;n.length<3&&r<200;r++){if(t.nextFloat()<.55){let r=C.filter(t=>(e.skills[t]??0)<5&&!n.includes(Ts+t));if(r.length){n.push(Ts+ic(t,r));continue}}let r=t.nextFloat()*100,i=r<5?`epic`:r<30?`rare`:`common`,a=P.cards.filter(e=>e.rarity===i&&!n.includes(e.id)),o=a.length?a:P.cards.filter(e=>!n.includes(e.id));o.length&&n.push(ic(t,o).id)}return n}var gc=e=>e.startsWith(Ts),_c=e=>e.slice(6);function vc(e,t){let n=ec(e,`pick`);if(n.offer?.includes(t)||ws(`That card is not on offer.`),gc(t)){let r=_c(t);return C.includes(r)||ws(`Unknown skill.`),{...e,raid:{...n,stage:`roll`,offer:null,skills:{...n.skills,[r]:Math.min(5,(n.skills[r]??0)+1)}}}}let r=P.cards.find(e=>e.id===t)??ws(`Unknown card.`);return{...e,raid:{...n,stage:`roll`,offer:null,cardIds:[...n.cardIds,t],cards:[...n.cards,r.effect],revivesLeft:n.revivesLeft+ +(r.effect.type===`revive_once`)}}}function yc(e,t){let n=he(t.seed,`v05-build:${t.turn}`),r=e.tiles.map((e,t)=>e.kind===`corridor`?t:-1).filter(e=>e>=0),i=e.tiles.map((e,t)=>e.kind===`minion_room`?t:-1).filter(e=>e>=0),a=e.tiles.map((e,t)=>e.kind===`trap`?t:-1).filter(e=>e>=0),o=[];r.length&&o.push({kind:`add_trap`,tile:ic(n,r),trap:ic(n,S)}),i.length&&o.push({kind:`upgrade`,tile:ic(n,i)}),a.length&&o.push({kind:`upgrade`,tile:ic(n,a)});let s=[`mini`,`mid`,`final`][t.gatesDone];return s&&o.length<3&&o.push({kind:`fortify`,gate:s}),o.length<3&&i.length>1&&o.push({kind:`upgrade`,tile:ic(n,i.filter(e=>!o.some(t=>t.kind===`upgrade`&&t.tile===e)))??i[0]}),o.slice(0,3)}function bc(e,t){let n=ec(e,`build`),r=n.build?.[t]??ws(`No such build option.`),i=L(e,n.dungeon),a={...n,stage:`roll`,build:null};if(r.kind===`fortify`)return{...e,raid:{...a,fortify:{...n.fortify,[r.gate]:(n.fortify[r.gate]??0)+A.fortifyPct}}};let o=i.tiles.map((e,t)=>t===r.tile?r.kind===`add_trap`?e.kind===`corridor`?{kind:`trap`,trap:r.trap,level:1}:e:e.kind===`minion_room`||e.kind===`trap`?{...e,level:e.level+1}:e:e);return{...Es(e,{...i,tiles:o}),raid:a}}function xc(e,t){let n=ec(e,`memo`),r=Sn.memos.find(e=>e.id===n.memo)??Sn.memos[0],i=r.choices[t]??ws(`No such choice.`),a=i.value,o={...n,stage:`roll`,memo:null},s=e;switch(i.effect){case`gold_gain`:{let e=Math.round(n.pot*a/100);s={...s,gold:s.gold+e},o={...o,paid:o.paid+e};break}case`gold_loss`:s={...s,gold:Math.max(0,s.gold-Math.round(n.pot*a/100))};break;case`party_heal`:o={...o,heroes:mc(o.heroes,a,!1)};break;case`party_damage`:o={...o,heroes:o.heroes.map(e=>e.hp>0?{...e,hp:Math.max(1,e.hp-Math.round(e.maxHp*a/100))}:e)};break;case`party_buff`:o={...o,buffs:{...o.buffs,attack:o.buffs.attack+a}};break;case`monster_heal`:{let t={};for(let[n,r]of Object.entries(o.monsterHp)){let i=e.monsters.find(e=>e.uid===n);t[n]=r>0&&i?Math.max(r,Math.min(Math.round(_s(e,i).hp),Math.round(r+_s(e,i).hp*a/100))):r}o={...o,monsterHp:t};break}case`trap_upgrade`:{let e=L(s,n.dungeon),t=Math.min(3,a),r=e.tiles.map(e=>e.kind===`trap`&&t-->0?{...e,level:e.level+1}:e);s=Es(s,{...e,tiles:r});break}case`card_draw`:o={...o,stage:`pick`,offer:hc({...o,turn:o.turn+1e3})};break;case`soul_gain`:s={...s,souls:s.souls+a}}return{...s,raid:tc(o,{turn:n.turn,roll:null,tile:n.pos,kind:`memo`,text:`${r.title}: ${i.label}.`})}}function Sc(e,t){let n=new Set([...Object.values(t.rooms).flat(),...t.bosses.mini,...t.bosses.mid,...t.bosses.final]);return hs(e).goldfind+e.monsters.filter(e=>n.has(e.uid)).reduce((t,n)=>t+_s(e,n).goldfind,0)}var Cc=(e,t)=>({common:1,uncommon:1.5,rare:2.2,epic:3.2,legendary:4.6,mythic:6.6,absurd:9.5})[e]*(1+.05*(t-1));function wc(e,t,n=!1){let r=ec(e),i=L(e,r.dungeon),a=r.dungeon,o=e=>r.cards.filter(t=>t.type===e).reduce((e,t)=>e+t.value,0),s=Math.round(A.xpPerRaid*A.xpDungeonGrowth**(a-1)*(t?1:A.xpLossMult)*(r.info.champion?2:1)),c=ti(e,r.fought.filter(t=>e.monsters.some(e=>e.uid===t)),s),l=0,u=0,d=0,f=null,p=[],m=t?r.heroes.length:r.heroes.filter(e=>e.hp<=0).length,h=new Set,g=t?[]:r.heroes.filter(e=>e.hp>0&&e.gear.length).map(e=>e.gear[0]);for(let e of[...r.dropped??[],...t?r.heroes.flatMap(e=>e.gear):g])p.push(e),h.add(`i:${c.nextUid}`),c={...c,inventory:[...c.inventory,{uid:`i:${c.nextUid}`,defId:e.defId,rarity:e.rarity,level:e.level,...e.affix?{affix:{...e.affix}}:{}}],nextUid:c.nextUid+1};if(u=Math.round(m*A.soulsPerHero*A.soulsDungeonGrowth**(a-1)*(t&&r.info.champion?3:1)*(1+o(`souls_pct`)/100)),t&&(u=Math.max(1,u)),c={...c,souls:c.souls+u},t){let t=r.heroes.reduce((e,t)=>e+t.gold,0);l=Math.round((r.pot+r.sack*(1+A.vaultInterestPct/100)+t)*(1+Sc(e,i)/100)*(1+o(`gold_pct`)/100)),c={...c,gold:c.gold+l}}else{let e=r.heroes.filter(e=>e.hp<=0).length;l=Math.round(r.pot*A.consolationPct/100*e),c={...c,gold:c.gold+l}}if(!t&&!n){d=Math.min(Math.floor(c.gold*A.theftPct/100),r.pot*A.theftCapPots);let e=new Set(c.monsters.flatMap(e=>Object.values(e.gear))),t=c.inventory.filter(t=>!t.locked&&!e.has(t.uid)&&!h.has(t.uid)).sort((e,t)=>Cc(t.rarity,t.level)-Cc(e.rarity,e.level))[0];t&&(f={defId:t.defId,rarity:t.rarity,level:t.level,...t.affix?{affix:t.affix}:{}}),c={...c,gold:c.gold-d,inventory:t?c.inventory.filter(e=>e.uid!==t.uid):c.inventory}}let _=ge(a),v=i.raidsWon+ +!!t,y=t&&!i.cleared&&v>=_;c=Es(c,{...i,raidsWon:v,raidsLost:i.raidsLost+ +!t,cleared:i.cleared||y});let b=(y?dt(a):0)+(t&&r.info.champion?ut.champion:0);b&&(c={...c,gems:(c.gems??0)+b});let x=null;y&&!c.dungeons.some(e=>e.n===a+1)&&(c={...c,dungeons:[...c.dungeons,go(c.seed,a+1,i.lastClaim)]},x=a+1);let S={dungeon:a,raidNo:r.raidNo,won:t,abandoned:n,partyName:r.info.name,line:t?r.info.heroesLose:r.info.heroesWin,gold:l,souls:u,xp:s,items:p,stolenGold:d,stolenItem:f,cleared:y,newDungeon:x,bones:r.bones??0,gems:b},C={...c,raid:null,lastOutcome:S,counters:{...c.counters,raidsWon:c.counters.raidsWon+ +!!t,raidsLost:c.counters.raidsLost+ +!t},tavern:Tr(c)};if(!C.prefs?.autoEquip)return C;let w=Ss(C);return{...w.company,lastOutcome:{...S,issued:w.changes.length}}}var Tc=e=>wc(e,!1,!0),Ec=e=>({...e,lastOutcome:null}),el=`dungeon-architect:v04:company`,tl=`dungeon-architect-v04`,nl=e=>typeof e==`number`&&Number.isFinite(e)&&e>=0;function rl(e){let t;try{t=JSON.parse(e)}catch{throw Error(`Save is not valid JSON.`)}let n=t;if(n?.format!==tl||!n.company||n.version!==1&&n.version!==2)throw Error(`Not a Dungeon Architect save.`);let r=n.company;if(typeof r.seed!=`string`||!nl(r.gold)||!nl(r.souls)||!Number.isInteger(r.rank)||r.rank<1||!Array.isArray(r.monsters)||!Array.isArray(r.inventory)||!r.attributes||!r.soulLevels)throw Error(`Save is missing company data.`);if(n.version===1)return il(r);if(!Array.isArray(r.dungeons)||!r.dungeons.length||!r.counters)throw Error(`Save is missing dungeon data.`);return al(r)}function il(e){let t=go(e.seed,1),n=(e.lineup??[]).filter(t=>e.monsters.some(e=>e.uid===t)),r={version:2,seed:e.seed,gold:e.gold,souls:e.souls,rank:e.rank,attributes:e.attributes,soulLevels:e.soulLevels,monsters:e.monsters,inventory:e.inventory,tavern:e.tavern??{candidates:[`goblin_grunt`,`slime_intern`,`skeleton_clerk`],refresh:0},nextUid:e.nextUid??e.monsters.length+e.inventory.length+1,counters:{raids:e.counters?.shifts??0,raidsWon:0,raidsLost:0,kills:e.counters?.kills??0,promotions:e.counters?.promotions??0,laps:0},dungeons:[t],raid:null,lastOutcome:null,prefs:{autoEquip:!0},bones:0,gems:0,gemDust:0,chestPity:0,chestsOpened:0,seen:[]};for(let t of[...n,...e.monsters.map(e=>e.uid).filter(e=>!n.includes(e))])r=us(r,t);return al(r)}function al(e){let t=new Set(e.monsters.map(e=>e.uid)),n=new Set(e.inventory.map(e=>e.uid)),r=new Set,i=e=>(Array.isArray(e)?e:[]).filter(e=>typeof e==`string`&&t.has(e)&&!r.has(e)&&(r.add(e),!0)),a=e.dungeons.map(t=>{let n={...t,bosses:{mini:[],mid:[],final:[]},rooms:{}};for(let r of ee)n.bosses[r]=i(t.bosses?.[r]).slice(0,Co(n,{kind:`boss`,gate:r},e.rank));return t.tiles.forEach((r,a)=>{if(r.kind!==`minion_room`)return;let o={kind:`room`,tile:a};n.rooms[String(a)]=i(t.rooms?.[String(a)]).slice(0,Co(n,o,e.rank))}),nl(n.lastClaim)||(n.lastClaim=0),n.itemDust!==void 0&&!(nl(n.itemDust)&&n.itemDust>=0)&&(n.itemDust=0),n}),o=e.monsters.map(t=>({...t.name&&t.look&&t.personality!==void 0?{}:vr(t.type,`${e.seed}:${t.uid}`),...t,gear:Object.fromEntries(Object.entries(t.gear??{}).filter(([,e])=>e&&n.has(e)))})),s=e.raid;s&&!a.some(e=>e.n===s.dungeon)&&(s=null),s&&(s.stage===`battle`&&!s.battle&&(s={...s,stage:`roll`}),s.stage!==`pick`||s.offer?.length&&s.offer.every(e=>gc(e)?C.includes(_c(e)):P.cards.some(t=>t.id===e))||(s={...s,offer:hc(s)}),s.stage===`memo`&&!Sn.memos.some(e=>e.id===s.memo)&&(s={...s,memo:Sn.memos[0].id}),s.stage===`build`&&!s.build?.length&&(s={...s,stage:`roll`,build:null}),s.stage===`fork`&&!s.fork?.options?.length&&(s={...s,stage:`roll`,fork:null}));let c={...e.tavern,offers:wr(e)},l=e=>nl(e)?e:0,u=e.inventory.map(e=>{let{affix:t,reforges:n,...r}=e,i=t&&p.includes(t.stat)&&nl(t.value);return{...r,...i?{affix:{stat:t.stat,value:t.value}}:{},...nl(n)&&Number.isInteger(n)?{reforges:n}:{}}});return{...e,dungeons:a,monsters:o,inventory:u,raid:s,tavern:c,lastOutcome:e.lastOutcome??null,prefs:{autoEquip:e.prefs?.autoEquip??!0},bones:l(e.bones),gems:Math.floor(l(e.gems)),gemDust:Math.min(.999999,l(e.gemDust)),chestPity:Math.floor(l(e.chestPity)),chestsOpened:Math.floor(l(e.chestsOpened)),seen:Array.isArray(e.seen)?[...new Set(e.seen.filter(e=>typeof e==`string`))]:[]}}function ol(e){let t;try{t=e.getItem(el)}catch(e){return{status:`error`,message:e.message}}if(t===null)return{status:`empty`};try{return{status:`ok`,company:rl(t)}}catch(e){return{status:`error`,message:e.message}}}function sl(e,t){e.setItem(el,function(e){return JSON.stringify({format:tl,version:2,company:e})}(t))}var cl=new URL(`barbarian-C4eoi_fc.webp`,import.meta.url).href,ll=new URL(`bard-DyXsKYnv.webp`,import.meta.url).href,ul=new URL(`champion_archmage-DmOvW4JC.webp`,import.meta.url).href,dl=new URL(`champion_bard-Clq6EEPN.webp`,import.meta.url).href,fl=new URL(`champion_paladin-CYjDBM1a.webp`,import.meta.url).href,pl=new URL(`cleric-Db6jl0PZ.webp`,import.meta.url).href,ml=new URL(`knight-CN7NktmR.webp`,import.meta.url).href,hl=new URL(`mage-Duo8T0fi.webp`,import.meta.url).href,gl=new URL(`paladin-DTButjod.webp`,import.meta.url).href,_l=new URL(`ranger-BW5H-_0D.webp`,import.meta.url).href,vl=new URL(`rogue-BVHj_-1D.webp`,import.meta.url).href,yl=new URL(`battle_basement-_NxWadVl.webp`,import.meta.url).href,bl=new URL(`battle_crypt-ByFlGzjX.webp`,import.meta.url).href,xl=new URL(`battle_vault-DeXBh02J.webp`,import.meta.url).href,Sl=new URL(`bg_blacksmith-inOQXM-A.webp`,import.meta.url).href,Cl=new URL(`bg_company-C4R3zyJk.webp`,import.meta.url).href,wl=new URL(`bg_tavern-Gq9I54ml.webp`,import.meta.url).href,Tl=new URL(`gear-armor-0-mbeLoD2N.webp`,import.meta.url).href,El=new URL(`gear-armor-1-GTvXMjVf.webp`,import.meta.url).href,eu=new URL(`gear-armor-10-CanJQrTA.webp`,import.meta.url).href,tu=new URL(`gear-armor-11-C4tH1fsh.webp`,import.meta.url).href,nu=new URL(`gear-armor-12-CpRi-BJp.webp`,import.meta.url).href,z=new URL(`gear-armor-13-DI4b-p2M.webp`,import.meta.url).href,B=new URL(`gear-armor-14-BCtmszp6.webp`,import.meta.url).href,ru=new URL(`gear-armor-15-Co9s_Z1A.webp`,import.meta.url).href,iu=new URL(`gear-armor-16-Dw95Rxwd.webp`,import.meta.url).href,au=new URL(`gear-armor-17-DBB46DYX.webp`,import.meta.url).href,ou=new URL(`gear-armor-18-Csx_4L8M.webp`,import.meta.url).href,su=new URL(`gear-armor-19-jJr0iYjU.webp`,import.meta.url).href,cu=new URL(`gear-armor-2-D8Zgv6Es.webp`,import.meta.url).href,lu=new URL(`gear-armor-3-B7mu_JIV.webp`,import.meta.url).href,uu=new URL(`gear-armor-4-CExnFxRP.webp`,import.meta.url).href,du=new URL(`gear-armor-5-bfsuqwE8.webp`,import.meta.url).href,fu=new URL(`gear-armor-6-03IhmvaQ.webp`,import.meta.url).href,pu=new URL(`gear-armor-8-CAtGxv7t.webp`,import.meta.url).href,mu=new URL(`gear-armor-9-De3jDQs8.webp`,import.meta.url).href,hu=new URL(`gear-trinkets-0-DsXF0G-2.webp`,import.meta.url).href,gu=new URL(`gear-trinkets-1-WPo5i6Ru.webp`,import.meta.url).href,_u=new URL(`gear-trinkets-10-DixCctQ1.webp`,import.meta.url).href,vu=new URL(`gear-trinkets-11-C2B5KZj4.webp`,import.meta.url).href,yu=new URL(`gear-trinkets-12-ketTORJV.webp`,import.meta.url).href,bu=new URL(`gear-trinkets-14-Ce0qJ0QY.webp`,import.meta.url).href,xu=new URL(`gear-trinkets-15-D-bSjBRy.webp`,import.meta.url).href,Su=new URL(`gear-trinkets-16-B8a-SGPD.webp`,import.meta.url).href,Cu=new URL(`gear-trinkets-17-B9UFnxe3.webp`,import.meta.url).href,wu=new URL(`gear-trinkets-18-Byc6VXed.webp`,import.meta.url).href,Tu=new URL(`gear-trinkets-19-CkFxV7eL.webp`,import.meta.url).href,Eu=new URL(`gear-trinkets-2-Dnn6oD-H.webp`,import.meta.url).href,ed=new URL(`gear-trinkets-3-BziRDbAa.webp`,import.meta.url).href,td=new URL(`gear-trinkets-4-C6UbXdwp.webp`,import.meta.url).href,nd=new URL(`gear-trinkets-5-CgpZKyIP.webp`,import.meta.url).href,rd=new URL(`gear-trinkets-6-OIebGSq5.webp`,import.meta.url).href,id=new URL(`gear-trinkets-7-B31mie1B.webp`,import.meta.url).href,ad=new URL(`gear-trinkets-8-CGu4pKlB.webp`,import.meta.url).href,od=new URL(`gear-trinkets-9-CIixLxZo.webp`,import.meta.url).href,sd=new URL(`gear-weapons-0-eCzyitWS.webp`,import.meta.url).href,cd=new URL(`gear-weapons-11-CTY-Zx6j.webp`,import.meta.url).href,ld=new URL(`gear-weapons-12-CzJ3TpL6.webp`,import.meta.url).href,ud=new URL(`gear-weapons-14-0pMtIQ1k.webp`,import.meta.url).href,dd=new URL(`gear-weapons-15-CAts5Mzs.webp`,import.meta.url).href,fd=new URL(`gear-weapons-16-Cfd1QbBE.webp`,import.meta.url).href,pd=new URL(`gear-weapons-19-B32OEmiH.webp`,import.meta.url).href,md=new URL(`gear-weapons-4-zfu84_-G.webp`,import.meta.url).href,hd=new URL(`gear-weapons-5-IXFaU2aH.webp`,import.meta.url).href,gd=new URL(`gear-weapons-7-BhbcmCDM.webp`,import.meta.url).href,_d=new URL(`ranks-0-Cz4dKBl7.webp`,import.meta.url).href,vd=new URL(`ranks-1-CmMnz4u8.webp`,import.meta.url).href,yd=new URL(`ranks-10-m16oQ-LA.webp`,import.meta.url).href,bd=new URL(`ranks-11-ZJefavBg.webp`,import.meta.url).href,xd=new URL(`ranks-2-22mApSWf.webp`,import.meta.url).href,Sd=new URL(`ranks-3-GVCnXatN.webp`,import.meta.url).href,Cd=new URL(`ranks-4-qVwsML1r.webp`,import.meta.url).href,wd=new URL(`ranks-5-BcEIFPtQ.webp`,import.meta.url).href,Td=new URL(`ranks-6-bCMD-mn_.webp`,import.meta.url).href,Ed=new URL(`ranks-7-B2RsYo6t.webp`,import.meta.url).href,ef=new URL(`ranks-8-P5tm4sLR.webp`,import.meta.url).href,tf=new URL(`ranks-9-CriVSct0.webp`,import.meta.url).href,nf=new URL(`ui-0-C8BGjKFk.webp`,import.meta.url).href,rf=new URL(`ui-1-CFNzuSO3.webp`,import.meta.url).href,af=new URL(`ui-10-RGvhdZFx.webp`,import.meta.url).href,of=new URL(`ui-11-BQ6xxBsi.webp`,import.meta.url).href,sf=new URL(`ui-12-DDtjoBvz.webp`,import.meta.url).href,cf=new URL(`ui-13-ChE4bDDd.webp`,import.meta.url).href,lf=new URL(`ui-14-C1tgpc32.webp`,import.meta.url).href,uf=new URL(`ui-15-CHSNOpCk.webp`,import.meta.url).href,df=new URL(`ui-2-HBp-H86c.webp`,import.meta.url).href,ff=new URL(`ui-4-BA7_m4yY.webp`,import.meta.url).href,pf=new URL(`ui-5-CaPD_heM.webp`,import.meta.url).href,mf=new URL(`ui-6-B63O2SAw.webp`,import.meta.url).href,hf=new URL(`ui-7-BcVNrhrm.webp`,import.meta.url).href,gf=new URL(`ui-8-Cxj1XwMl.webp`,import.meta.url).href,_f=new URL(`ui-9-DLP5ZtDi.webp`,import.meta.url).href,vf=new URL(`goblin_grunt-D99fchzt.webp`,import.meta.url).href,yf=new URL(`goblin_shaman-Cps0Ue7o.webp`,import.meta.url).href,bf=new URL(`imp_marketing-BtTOM9bg.webp`,import.meta.url).href,xf=new URL(`mimic_accountant-BGUL1f6V.webp`,import.meta.url).href,Sf=new URL(`ogre_bouncer-DnoZZWoR.webp`,import.meta.url).href,Cf=new URL(`skeleton_clerk-BWQpMqmO.webp`,import.meta.url).href,wf=new URL(`slime_intern-DWnVjyNe.webp`,import.meta.url).href,Tf=new URL(`spider_hr-DwRbEIB5.webp`,import.meta.url).href,Ef=new URL(`barbarian_2-Dm9SAyUD.webp`,import.meta.url).href,ep=new URL(`bard_2-C3TpF_Q9.webp`,import.meta.url).href,tp=new URL(`cleric_2-BgkNqF_a.webp`,import.meta.url).href,np=new URL(`knight_2-BWZe15sN.webp`,import.meta.url).href,rp=new URL(`mage_2-DaJAycnO.webp`,import.meta.url).href,ip=new URL(`paladin_2-e3FQ4nqf.webp`,import.meta.url).href,ap=new URL(`ranger_2-DRpoS9u7.webp`,import.meta.url).href,op=new URL(`rogue_2-CMliYE2M.webp`,import.meta.url).href,sp=new URL(`boss_final-Dtn0-pPn.webp`,import.meta.url).href,cp=new URL(`boss_mid-K5WcmXME.webp`,import.meta.url).href,lp=new URL(`boss_mini-CCX08sO4.webp`,import.meta.url).href,up=new URL(`company_map-D8HN41dF.webp`,import.meta.url).href,dp=new URL(`basement-DD7Hkijf.webp`,import.meta.url).href,fp=new URL(`crypt-BkIQ5OVy.webp`,import.meta.url).href,V=new URL(`foundry-CFslRygZ.webp`,import.meta.url).href,H=new URL(`sewer-CN5LmrYb.webp`,import.meta.url).href,pp=new URL(`tower-Bnh3gVTG.webp`,import.meta.url).href,mp=new URL(`vault-i2nqWy5L.webp`,import.meta.url).href,hp=new URL(`barbarian_a_01-570djN6O.webp`,import.meta.url).href,gp=new URL(`barbarian_a_02-DFvKkIh1.webp`,import.meta.url).href,_p=new URL(`barbarian_a_03-CNEvizff.webp`,import.meta.url).href,vp=new URL(`barbarian_a_04-B57zrznn.webp`,import.meta.url).href,yp=new URL(`barbarian_a_05-BsXhMShb.webp`,import.meta.url).href,bp=new URL(`barbarian_a_06-pa1mywvo.webp`,import.meta.url).href,xp=new URL(`barbarian_a_07-HwI4TQjm.webp`,import.meta.url).href,Sp=new URL(`barbarian_a_08-rBA509Ce.webp`,import.meta.url).href,Cp=new URL(`barbarian_a_09-CqhfaGJ6.webp`,import.meta.url).href,wp=new URL(`barbarian_a_10-CJmTYNSi.webp`,import.meta.url).href,Tp=new URL(`barbarian_a_11-BMSygyMF.webp`,import.meta.url).href,Ep=new URL(`barbarian_a_12-DE4GbEr3.webp`,import.meta.url).href,em=new URL(`barbarian_b_01-CuKI17Dn.webp`,import.meta.url).href,tm=new URL(`barbarian_b_02-Cqff1Vng.webp`,import.meta.url).href,nm=new URL(`barbarian_b_03-DLBEQLTj.webp`,import.meta.url).href,rm=new URL(`barbarian_b_04-Cp-7G9pW.webp`,import.meta.url).href,im=new URL(`barbarian_b_05-BYGKp31l.webp`,import.meta.url).href,am=new URL(`barbarian_b_06-DPQffxtI.webp`,import.meta.url).href,om=new URL(`barbarian_b_07-DwiApymF.webp`,import.meta.url).href,sm=new URL(`barbarian_b_08-D5g0N0q2.webp`,import.meta.url).href,cm=new URL(`barbarian_b_09-Dt3W60_P.webp`,import.meta.url).href,lm=new URL(`barbarian_b_10-BtWRYY9u.webp`,import.meta.url).href,um=new URL(`barbarian_b_11-CMtz-UO_.webp`,import.meta.url).href,dm=new URL(`barbarian_b_12-BRfFqXYE.webp`,import.meta.url).href,fm=new URL(`bard_a_01-B-m-KtYa.webp`,import.meta.url).href,pm=new URL(`bard_a_02-DffuBxgi.webp`,import.meta.url).href,mm=new URL(`bard_a_03-D6hF7vCh.webp`,import.meta.url).href,hm=new URL(`bard_a_04-BdKCESGy.webp`,import.meta.url).href,gm=new URL(`bard_a_05-CWWh19Qh.webp`,import.meta.url).href,_m=new URL(`bard_a_06-8jv_gxL0.webp`,import.meta.url).href,vm=new URL(`bard_a_07-UboOF_UM.webp`,import.meta.url).href,ym=new URL(`bard_a_08-DqCVHRSo.webp`,import.meta.url).href,bm=new URL(`bard_a_09-BJ-FxttG.webp`,import.meta.url).href,xm=new URL(`bard_a_10-COmlMvAI.webp`,import.meta.url).href,Sm=new URL(`bard_a_11-DxdFqtsi.webp`,import.meta.url).href,Cm=new URL(`bard_a_12-C-35DOrQ.webp`,import.meta.url).href,wm=new URL(`bard_b_01-Czf_pMde.webp`,import.meta.url).href,Tm=new URL(`bard_b_02-CRdujHCB.webp`,import.meta.url).href,Em=new URL(`bard_b_03-BJQJ6zXn.webp`,import.meta.url).href,eh=new URL(`bard_b_04-CFjiIAA3.webp`,import.meta.url).href,th=new URL(`bard_b_05-BCfmfVX7.webp`,import.meta.url).href,nh=new URL(`bard_b_06-42v467Pq.webp`,import.meta.url).href,rh=new URL(`bard_b_07-nZhNSFP0.webp`,import.meta.url).href,ih=new URL(`bard_b_08-96z8xGaE.webp`,import.meta.url).href,ah=new URL(`bard_b_09-BG6eo2Nr.webp`,import.meta.url).href,oh=new URL(`bard_b_10-DXVr03Ds.webp`,import.meta.url).href,sh=new URL(`bard_b_11-DpVzQPd-.webp`,import.meta.url).href,ch=new URL(`bard_b_12-_Yy5tzId.webp`,import.meta.url).href,lh=new URL(`cleric_a_01-DjD89HWn.webp`,import.meta.url).href,uh=new URL(`cleric_a_02-BL9g6Y4G.webp`,import.meta.url).href,dh=new URL(`cleric_a_03-CRIlpdpQ.webp`,import.meta.url).href,fh=new URL(`cleric_a_04-C5MRiXhL.webp`,import.meta.url).href,ph=new URL(`cleric_a_05-YxIE6GUB.webp`,import.meta.url).href,mh=new URL(`cleric_a_06-EMh504GT.webp`,import.meta.url).href,hh=new URL(`cleric_a_07-HklvOK63.webp`,import.meta.url).href,gh=new URL(`cleric_a_08-kYRvwudn.webp`,import.meta.url).href,_h=new URL(`cleric_a_09-B4bIG6v0.webp`,import.meta.url).href,vh=new URL(`cleric_a_10-BjhmcolU.webp`,import.meta.url).href,yh=new URL(`cleric_a_11-DJIXXBTF.webp`,import.meta.url).href,bh=new URL(`cleric_a_12-kg_wviwz.webp`,import.meta.url).href,xh=new URL(`cleric_b_01-By62bjBY.webp`,import.meta.url).href,Sh=new URL(`cleric_b_02-B067FBZZ.webp`,import.meta.url).href,Ch=new URL(`cleric_b_03-B9o3xYv1.webp`,import.meta.url).href,wh=new URL(`cleric_b_04-Bzpru7Ga.webp`,import.meta.url).href,Th=new URL(`cleric_b_05-DKy8GzMG.webp`,import.meta.url).href,Eh=new URL(`cleric_b_06-CPd2_uel.webp`,import.meta.url).href,eg=new URL(`cleric_b_07-D07YvETf.webp`,import.meta.url).href,tg=new URL(`cleric_b_08-B1PYLBRU.webp`,import.meta.url).href,ng=new URL(`cleric_b_09-Cx3mTjKM.webp`,import.meta.url).href,rg=new URL(`cleric_b_10-DLlGeE8T.webp`,import.meta.url).href,ig=new URL(`cleric_b_11-DD2N84tD.webp`,import.meta.url).href,ag=new URL(`cleric_b_12-B12Xo5Jm.webp`,import.meta.url).href,og=new URL(`knight_a_01-C36Nrx3z.webp`,import.meta.url).href,sg=new URL(`knight_a_02-UaE-GyTE.webp`,import.meta.url).href,cg=new URL(`knight_a_03-BIbjL-uS.webp`,import.meta.url).href,lg=new URL(`knight_a_04-CdL5oBl0.webp`,import.meta.url).href,ug=new URL(`knight_a_05-C0UL8nKC.webp`,import.meta.url).href,dg=new URL(`knight_a_06-lWppaUXR.webp`,import.meta.url).href,fg=new URL(`knight_a_07-KME0a9JI.webp`,import.meta.url).href,pg=new URL(`knight_a_08-B_tyxv2d.webp`,import.meta.url).href,mg=new URL(`knight_a_09-BhPU1Znw.webp`,import.meta.url).href,hg=new URL(`knight_a_10-Brupilym.webp`,import.meta.url).href,gg=new URL(`knight_a_11-bqbSnDou.webp`,import.meta.url).href,_g=new URL(`knight_a_12-CpBWYROx.webp`,import.meta.url).href,vg=new URL(`knight_b_01-BMubc0xX.webp`,import.meta.url).href,yg=new URL(`knight_b_02-XSPWgqIp.webp`,import.meta.url).href,bg=new URL(`knight_b_03-C6qSnph5.webp`,import.meta.url).href,xg=new URL(`knight_b_04-BXyvzqsj.webp`,import.meta.url).href,Sg=new URL(`knight_b_05--_1FMXwN.webp`,import.meta.url).href,Cg=new URL(`knight_b_06-DePris4k.webp`,import.meta.url).href,wg=new URL(`knight_b_07-Dn0BNx0F.webp`,import.meta.url).href,Tg=new URL(`knight_b_08-h-KlIEXC.webp`,import.meta.url).href,Eg=new URL(`knight_b_09-C93H-GbH.webp`,import.meta.url).href,e_=new URL(`knight_b_10-xA2CJhtf.webp`,import.meta.url).href,t_=new URL(`knight_b_11-CeRGmArc.webp`,import.meta.url).href,n_=new URL(`knight_b_12-BqTPDls0.webp`,import.meta.url).href,r_=new URL(`mage_a_01-Zzaq1buS.webp`,import.meta.url).href,i_=new URL(`mage_a_02-CF2k99Wd.webp`,import.meta.url).href,a_=new URL(`mage_a_03-BYSn43tE.webp`,import.meta.url).href,o_=new URL(`mage_a_04-B0G4kDkP.webp`,import.meta.url).href,s_=new URL(`mage_a_05-Bsn1zZIE.webp`,import.meta.url).href,c_=new URL(`mage_a_06-D-F-hwa3.webp`,import.meta.url).href,l_=new URL(`mage_a_07-DPghaBMv.webp`,import.meta.url).href,u_=new URL(`mage_a_08-C8JZjN4A.webp`,import.meta.url).href,d_=new URL(`mage_a_09-ZxHujuXo.webp`,import.meta.url).href,f_=new URL(`mage_a_10-Bb-vt0-w.webp`,import.meta.url).href,p_=new URL(`mage_a_11-kTy8NbfP.webp`,import.meta.url).href,m_=new URL(`mage_a_12-BYDyeikn.webp`,import.meta.url).href,h_=new URL(`mage_b_01-Eex6UXNZ.webp`,import.meta.url).href,g_=new URL(`mage_b_02-BfBYAF7i.webp`,import.meta.url).href,__=new URL(`mage_b_03-D1v7hUp3.webp`,import.meta.url).href,v_=new URL(`mage_b_04-5KiM6FXd.webp`,import.meta.url).href,y_=new URL(`mage_b_05-CQ7W-PwH.webp`,import.meta.url).href,b_=new URL(`mage_b_06-8MiXbj2H.webp`,import.meta.url).href,x_=new URL(`mage_b_07-KnPDHLwd.webp`,import.meta.url).href,S_=new URL(`mage_b_08-DVE-kbrQ.webp`,import.meta.url).href,C_=new URL(`mage_b_09-BXalmifm.webp`,import.meta.url).href,w_=new URL(`mage_b_10-BJvhfTnk.webp`,import.meta.url).href,T_=new URL(`mage_b_11-DM4xHB83.webp`,import.meta.url).href,E_=new URL(`mage_b_12-DcJzhwbO.webp`,import.meta.url).href,e1=new URL(`paladin_a_01-KXj09CDf.webp`,import.meta.url).href,t1=new URL(`paladin_a_02-DwWDZYIx.webp`,import.meta.url).href,n1=new URL(`paladin_a_03-EwaBy4Sl.webp`,import.meta.url).href,r1=new URL(`paladin_a_04-1iGOLt9I.webp`,import.meta.url).href,i1=new URL(`paladin_a_05-B_53jdye.webp`,import.meta.url).href,a1=new URL(`paladin_a_06-Ct5y43Zw.webp`,import.meta.url).href,o1=new URL(`paladin_a_07-D0hGVl-m.webp`,import.meta.url).href,s1=new URL(`paladin_a_08-CBED22Lm.webp`,import.meta.url).href,c1=new URL(`paladin_a_09-BmIROADq.webp`,import.meta.url).href,l1=new URL(`paladin_a_10-1Iz8bt-D.webp`,import.meta.url).href,u1=new URL(`paladin_a_11-DGusUCth.webp`,import.meta.url).href,d1=new URL(`paladin_a_12-6WCgTYxg.webp`,import.meta.url).href,f1=new URL(`paladin_b_01-D_CAg-3B.webp`,import.meta.url).href,p1=new URL(`paladin_b_02-B-Mzj9U7.webp`,import.meta.url).href,m1=new URL(`paladin_b_03-BTkP5Rks.webp`,import.meta.url).href,h1=new URL(`paladin_b_04-CFTo2W2l.webp`,import.meta.url).href,U=new URL(`paladin_b_05-kd7K0ISc.webp`,import.meta.url).href,g1=new URL(`paladin_b_06-rCDqCoKr.webp`,import.meta.url).href,_1=new URL(`paladin_b_07-lkme1quf.webp`,import.meta.url).href,v1=new URL(`paladin_b_08-C_zbeQ9P.webp`,import.meta.url).href,y1=new URL(`paladin_b_09-4WTVXRJv.webp`,import.meta.url).href,b1=new URL(`paladin_b_10-UO9GrRqA.webp`,import.meta.url).href,x1=new URL(`paladin_b_11-DdNbdB-7.webp`,import.meta.url).href,S1=new URL(`paladin_b_12-DFmAGIEr.webp`,import.meta.url).href,C1=new URL(`ranger_a_01-B8GzVfHY.webp`,import.meta.url).href,w1=new URL(`ranger_a_02-BUk9vP1D.webp`,import.meta.url).href,T1=new URL(`ranger_a_03-CEpno-Kj.webp`,import.meta.url).href,E1=new URL(`ranger_a_04-6c-jp6wE.webp`,import.meta.url).href,e0=new URL(`ranger_a_05-Dkp87UJW.webp`,import.meta.url).href,t0=new URL(`ranger_a_06-D8N0aqFR.webp`,import.meta.url).href,n0=new URL(`ranger_a_07-BmEKqk2b.webp`,import.meta.url).href,r0=new URL(`ranger_a_08-D1UTsgHI.webp`,import.meta.url).href,i0=new URL(`ranger_a_09-BGOUhwet.webp`,import.meta.url).href,a0=new URL(`ranger_a_10-kv5OglVS.webp`,import.meta.url).href,o0=new URL(`ranger_a_11-Bxvwx0Ly.webp`,import.meta.url).href,s0=new URL(`ranger_a_12-1RCxVOfY.webp`,import.meta.url).href,c0=new URL(`ranger_b_01-DUsbvgmn.webp`,import.meta.url).href,l0=new URL(`ranger_b_02-s8_sPzNV.webp`,import.meta.url).href,u0=new URL(`ranger_b_03-DxE-aCJw.webp`,import.meta.url).href,d0=new URL(`ranger_b_04-CEgpk7Lk.webp`,import.meta.url).href,f0=new URL(`ranger_b_05-0xgAvKOR.webp`,import.meta.url).href,p0=new URL(`ranger_b_06-BX4RKIob.webp`,import.meta.url).href,m0=new URL(`ranger_b_07-CjnUbFMM.webp`,import.meta.url).href,h0=new URL(`ranger_b_08-D4K1Fkcq.webp`,import.meta.url).href,g0=new URL(`ranger_b_09-B3n40rVo.webp`,import.meta.url).href,_0=new URL(`ranger_b_10-DVtGJX0k.webp`,import.meta.url).href,v0=new URL(`ranger_b_11-CLcUnBIK.webp`,import.meta.url).href,y0=new URL(`ranger_b_12-DHTqjrXt.webp`,import.meta.url).href,b0=new URL(`rogue_a_01-DiTzwXyR.webp`,import.meta.url).href,x0=new URL(`rogue_a_02-D5tSqjrk.webp`,import.meta.url).href,S0=new URL(`rogue_a_03-BA1ifOcd.webp`,import.meta.url).href,C0=new URL(`rogue_a_04-Pt3bZwJ8.webp`,import.meta.url).href,w0=new URL(`rogue_a_05-bdo-mPCy.webp`,import.meta.url).href,T0=new URL(`rogue_a_06-C6y67m4K.webp`,import.meta.url).href,E0=new URL(`rogue_a_07-p7vwHxgK.webp`,import.meta.url).href,ev=new URL(`rogue_a_08-B8OAniSx.webp`,import.meta.url).href,tv=new URL(`rogue_a_09-DyP8n61f.webp`,import.meta.url).href,nv=new URL(`rogue_a_10-1zN5s8UB.webp`,import.meta.url).href,W=new URL(`rogue_a_11-BlSow3eL.webp`,import.meta.url).href,rv=new URL(`rogue_a_12-Bd79ew8X.webp`,import.meta.url).href,iv=new URL(`rogue_b_01-DzLAa2Bd.webp`,import.meta.url).href,av=new URL(`rogue_b_02-D-IlafYn.webp`,import.meta.url).href,ov=new URL(`rogue_b_03-DFnUV42U.webp`,import.meta.url).href,sv=new URL(`rogue_b_04-DtMEmcMI.webp`,import.meta.url).href,cv=new URL(`rogue_b_05-QAgh1LHm.webp`,import.meta.url).href,lv=new URL(`rogue_b_06-9SW45Q6w.webp`,import.meta.url).href,uv=new URL(`rogue_b_07-Dx0bRFsZ.webp`,import.meta.url).href,dv=new URL(`rogue_b_08-DzqRiY7-.webp`,import.meta.url).href,fv=new URL(`rogue_b_09-C3mt9I3R.webp`,import.meta.url).href,pv=new URL(`rogue_b_10-CQCwjO0l.webp`,import.meta.url).href,mv=new URL(`rogue_b_11-B32lTXuQ.webp`,import.meta.url).href,hv=new URL(`rogue_b_12-D4rgaKRL.webp`,import.meta.url).href,gv=new URL(`special_a_01-DMvRJidR.webp`,import.meta.url).href,_v=new URL(`special_a_02-BOM571zg.webp`,import.meta.url).href,vv=new URL(`special_a_03-ClCsK30n.webp`,import.meta.url).href,yv=new URL(`special_a_04-CoWoPY0f.webp`,import.meta.url).href,bv=new URL(`special_a_05-CIZRHMLg.webp`,import.meta.url).href,xv=new URL(`special_a_06-49cxFp8Q.webp`,import.meta.url).href,Sv=new URL(`special_a_07-Bvm2V2nh.webp`,import.meta.url).href,Cv=new URL(`special_a_08-CEyqi4PI.webp`,import.meta.url).href,wv=new URL(`special_a_09-CJ52Kk0l.webp`,import.meta.url).href,Tv=new URL(`special_a_10-D-4d8tBt.webp`,import.meta.url).href,Ev=new URL(`special_a_11-CJ9CszvM.webp`,import.meta.url).href,ey=new URL(`special_a_12-CcYSJxxi.webp`,import.meta.url).href,ty=new URL(`special_b_01-BoL5qVl8.webp`,import.meta.url).href,ny=new URL(`special_b_02-Dbz-shcQ.webp`,import.meta.url).href,ry=new URL(`special_b_03-DAZ8fdvo.webp`,import.meta.url).href,iy=new URL(`special_b_04-EpBTiFNZ.webp`,import.meta.url).href,ay=new URL(`special_b_05-DTl0XDkw.webp`,import.meta.url).href,oy=new URL(`special_b_06-CjDpNuvq.webp`,import.meta.url).href,sy=new URL(`special_b_07-D9a1ISEs.webp`,import.meta.url).href,cy=new URL(`special_b_08-By5wQknC.webp`,import.meta.url).href,ly=new URL(`special_b_09-CO8hxal5.webp`,import.meta.url).href,uy=new URL(`special_b_10-BrskhY3Y.webp`,import.meta.url).href,dy=new URL(`special_b_11-DR9vxtwK.webp`,import.meta.url).href,fy=new URL(`special_b_12-sHBOo2IW.webp`,import.meta.url).href,py=new URL(`arcane_memo-vrCEXGeQ.webp`,import.meta.url).href,my=new URL(`chain_lightning-BZwv_5w7.webp`,import.meta.url).href,hy=new URL(`fireball-QuD6C5J9.webp`,import.meta.url).href,gy=new URL(`ice_shard-CVG51exF.webp`,import.meta.url).href,_y=new URL(`meteor-hwrqpkDg.webp`,import.meta.url).href,vy=new URL(`paper_cut-DFtsImTQ.webp`,import.meta.url).href,yy=new URL(`poison_cloud-C-zJyUJo.webp`,import.meta.url).href,by=new URL(`throwing_stars-ZZcEtQ2P.webp`,import.meta.url).href,xy=new URL(`arcane_memo_evo_impact-BJLwk_tz.webp`,import.meta.url).href,Sy=new URL(`arcane_memo_evo_proj-4yk8dj5s.webp`,import.meta.url).href,Cy=new URL(`chain_lightning_evo_impact-D4DPlv1x.webp`,import.meta.url).href,wy=new URL(`chain_lightning_evo_proj-Dpin3wPf.webp`,import.meta.url).href,G=new URL(`combo_chain_jump-kIb45Cj3.webp`,import.meta.url).href,K=new URL(`combo_shatter-BcPhRREW.webp`,import.meta.url).href,q=new URL(`crit_burst-BiHfA3sF.webp`,import.meta.url).href,J=new URL(`dodge_whoosh-CFljnQhy.webp`,import.meta.url).href,Y=new URL(`fireball_evo_impact-DyJTQKuA.webp`,import.meta.url).href,Ty=new URL(`fireball_evo_proj-Xono22DB.webp`,import.meta.url).href,Ey=new URL(`heal_sparkle-5X6Ym8QG.webp`,import.meta.url).href,e2=new URL(`hit_spark-C-55AzZ5.webp`,import.meta.url).href,t2=new URL(`ice_shard_evo_impact-Dn7xCvOq.webp`,import.meta.url).href,n2=new URL(`ice_shard_evo_proj-B3rEj65I.webp`,import.meta.url).href,r2=new URL(`ko_puff-tPU57LOR.webp`,import.meta.url).href,i2=new URL(`meteor_evo_impact-abghjyTr.webp`,import.meta.url).href,a2=new URL(`meteor_evo_proj-C5ve7bio.webp`,import.meta.url).href,o2=new URL(`paper_cut_evo_impact-BjVDz9DF.webp`,import.meta.url).href,s2=new URL(`paper_cut_evo_proj-8LFTgMLx.webp`,import.meta.url).href,c2=new URL(`poison_cloud_evo_impact-Q8TpTfmO.webp`,import.meta.url).href,l2=new URL(`poison_cloud_evo_proj-B_De5A0u.webp`,import.meta.url).href,u2=new URL(`shield_bubble-ftRsn4Df.webp`,import.meta.url).href,d2=new URL(`status_bleed-B3CCqesp.webp`,import.meta.url).href,f2=new URL(`status_burn-cmdhadSB.webp`,import.meta.url).href,p2=new URL(`status_freeze-CMiwFJW9.webp`,import.meta.url).href,m2=new URL(`status_poison-CYg-19fF.webp`,import.meta.url).href,h2=new URL(`status_shock-BQoTeh-q.webp`,import.meta.url).href,g2=new URL(`status_weaken-CKy-FajV.webp`,import.meta.url).href,_2=new URL(`throwing_stars_evo_impact-QCD778fb.webp`,import.meta.url).href,v2=new URL(`throwing_stars_evo_proj-Do4oHagt.webp`,import.meta.url).href,y2=new URL(`board-0--kp2fd4z.webp`,import.meta.url).href,b2=new URL(`board-1-DAb6Z3nO.webp`,import.meta.url).href,x2=new URL(`board-10-CMxlAfSn.webp`,import.meta.url).href,S2=new URL(`board-11-H6Yi1MF3.webp`,import.meta.url).href,C2=new URL(`board-12-DnnuLPTT.webp`,import.meta.url).href,w2=`data:image/webp;base64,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`,T2=new URL(`board-14-HxDxEGHU.webp`,import.meta.url).href,E2=new URL(`board-15-fvYsxxCm.webp`,import.meta.url).href,e4=new URL(`board-2-DW0exAS7.webp`,import.meta.url).href,t4=new URL(`board-3-bjO8vwYF.webp`,import.meta.url).href,n4=new URL(`board-4-CGfvFnTP.webp`,import.meta.url).href,r4=new URL(`board-5-BmMvgfWm.webp`,import.meta.url).href,i4=new URL(`board-6-CIp_SIFr.webp`,import.meta.url).href,a4=new URL(`board-7-BrQetbjK.webp`,import.meta.url).href,o4=`data:image/webp;base64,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`,s4=`data:image/webp;base64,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`,c4=new URL(`traps-0-DmpZOrML.webp`,import.meta.url).href,l4=new URL(`traps-1-BCfOADRy.webp`,import.meta.url).href,u4=`data:image/webp;base64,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`,d4=new URL(`traps-2-DXBK2q2j.webp`,import.meta.url).href,f4=new URL(`traps-3-DtxFevhS.webp`,import.meta.url).href,p4=new URL(`traps-4-BWZqfGx4.webp`,import.meta.url).href,m4=new URL(`traps-5-BSA4-kec.webp`,import.meta.url).href,h4=new URL(`traps-6-CW5SjZfp.webp`,import.meta.url).href,g4=new URL(`traps-7-COfMbvlw.webp`,import.meta.url).href,_4=new URL(`traps-8-Bmt6jZvk.webp`,import.meta.url).href,v4=new URL(`traps-9-D6bstNRC.webp`,import.meta.url).href,y4=new URL(`goblin_grunt_a_01-B-28flyj.webp`,import.meta.url).href,b4=new URL(`goblin_grunt_a_02-izdP96EX.webp`,import.meta.url).href,x4=new URL(`goblin_grunt_a_03-vUGdD4Hl.webp`,import.meta.url).href,S4=new URL(`goblin_grunt_a_04-qRVm8ECW.webp`,import.meta.url).href,C4=new URL(`goblin_grunt_a_05-Bwe9-Fyu.webp`,import.meta.url).href,w4=new URL(`goblin_grunt_a_06-CSUrHF5m.webp`,import.meta.url).href,T4=new URL(`goblin_grunt_a_07-BML2RH1r.webp`,import.meta.url).href,E4=new URL(`goblin_grunt_a_08-D6IuI1XI.webp`,import.meta.url).href,e3=new URL(`goblin_grunt_a_09-C6BcFaM1.webp`,import.meta.url).href,t3=new URL(`goblin_grunt_a_10-CoZiY6--.webp`,import.meta.url).href,n3=new URL(`goblin_grunt_a_11-DmGyaOip.webp`,import.meta.url).href,r3=new URL(`goblin_grunt_a_12-DwvK2NVw.webp`,import.meta.url).href,i3=new URL(`goblin_grunt_b_01-4sfgnQTP.webp`,import.meta.url).href,a3=new URL(`goblin_grunt_b_02-Cj4zUPqG.webp`,import.meta.url).href,o3=new URL(`goblin_grunt_b_03-C3oRf-Z4.webp`,import.meta.url).href,s3=new URL(`goblin_grunt_b_04-CO0fuA7N.webp`,import.meta.url).href,c3=new URL(`goblin_grunt_b_05-CdVkvitG.webp`,import.meta.url).href,l3=new URL(`goblin_grunt_b_06-bIcYPtXZ.webp`,import.meta.url).href,u3=new URL(`goblin_grunt_b_07-LH5arycc.webp`,import.meta.url).href,X=new URL(`goblin_grunt_b_08-D0kEO_Vp.webp`,import.meta.url).href,d3=new URL(`goblin_grunt_b_09-CokD0VjK.webp`,import.meta.url).href,f3=new URL(`goblin_grunt_b_10-C5gFDWlt.webp`,import.meta.url).href,p3=new URL(`goblin_grunt_b_11-BeRHO-Ul.webp`,import.meta.url).href,m3=new URL(`goblin_grunt_b_12-CBjRBgMM.webp`,import.meta.url).href,h3=new URL(`goblin_shaman_a_01-dE1gNXhH.webp`,import.meta.url).href,g3=new URL(`goblin_shaman_a_02-CFDyzca7.webp`,import.meta.url).href,_3=new URL(`goblin_shaman_a_03-B7SVj3Lt.webp`,import.meta.url).href,v3=new URL(`goblin_shaman_a_04-B9YK1Zus.webp`,import.meta.url).href,y3=new URL(`goblin_shaman_a_05-ByX_k3D3.webp`,import.meta.url).href,b3=new URL(`goblin_shaman_a_06-CCB97owJ.webp`,import.meta.url).href,x3=new URL(`goblin_shaman_a_07-BZBhgnOZ.webp`,import.meta.url).href,S3=new URL(`goblin_shaman_a_08-CF56fYDI.webp`,import.meta.url).href,C3=new URL(`goblin_shaman_a_09-C4uRILrH.webp`,import.meta.url).href,w3=new URL(`goblin_shaman_a_10-CBjy5hkp.webp`,import.meta.url).href,T3=new URL(`goblin_shaman_a_11-BLJnxorZ.webp`,import.meta.url).href,E3=new URL(`goblin_shaman_a_12-ByO2G3Bq.webp`,import.meta.url).href,e6=new URL(`goblin_shaman_b_01-CI4Elj5J.webp`,import.meta.url).href,t6=new URL(`goblin_shaman_b_02-AEZJSXgO.webp`,import.meta.url).href,n6=new URL(`goblin_shaman_b_03-mv9qGofS.webp`,import.meta.url).href,r6=new URL(`goblin_shaman_b_04-CqbYqD3O.webp`,import.meta.url).href,i6=new URL(`goblin_shaman_b_05-BovI7AyH.webp`,import.meta.url).href,a6=new URL(`goblin_shaman_b_06-BxbWPiVS.webp`,import.meta.url).href,o6=new URL(`goblin_shaman_b_07-Cg1p3oXI.webp`,import.meta.url).href,s6=new URL(`goblin_shaman_b_08-cYL1p5Lr.webp`,import.meta.url).href,c6=new URL(`goblin_shaman_b_09-DkgZBFCH.webp`,import.meta.url).href,l6=new URL(`goblin_shaman_b_10-B2-KPNos.webp`,import.meta.url).href,Z=new URL(`goblin_shaman_b_11-Q6n90iiB.webp`,import.meta.url).href,u6=new URL(`goblin_shaman_b_12-DL3CDcq4.webp`,import.meta.url).href,d6=new URL(`imp_marketing_a_01-DfZE3PyE.webp`,import.meta.url).href,f6=new URL(`imp_marketing_a_02-BYTtryC8.webp`,import.meta.url).href,p6=new URL(`imp_marketing_a_03-YaFB97wt.webp`,import.meta.url).href,m6=new URL(`imp_marketing_a_04-KJAKvw1g.webp`,import.meta.url).href,h6=new URL(`imp_marketing_a_05-CbAXPYLO.webp`,import.meta.url).href,g6=new URL(`imp_marketing_a_06-GOlmVTNF.webp`,import.meta.url).href,_6=new URL(`imp_marketing_a_07-BKfMrP8a.webp`,import.meta.url).href,v6=new URL(`imp_marketing_a_08-CtnTsePS.webp`,import.meta.url).href,y6=new URL(`imp_marketing_a_09-DrdaeXYJ.webp`,import.meta.url).href,b6=new URL(`imp_marketing_a_10-CFf5QGhB.webp`,import.meta.url).href,x6=new URL(`imp_marketing_a_11-D6ZelOI1.webp`,import.meta.url).href,S6=new URL(`imp_marketing_a_12-D0qtYVvR.webp`,import.meta.url).href,Q=new URL(`imp_marketing_b_01-CP3nQ-Q1.webp`,import.meta.url).href,C6=new URL(`imp_marketing_b_02-B_oRshHp.webp`,import.meta.url).href,w6=new URL(`imp_marketing_b_03-BZ01ChiZ.webp`,import.meta.url).href,T6=new URL(`imp_marketing_b_04-CulsijvK.webp`,import.meta.url).href,E6=new URL(`imp_marketing_b_05-BLapfVPr.webp`,import.meta.url).href,eb=new URL(`imp_marketing_b_06-DheGUNGv.webp`,import.meta.url).href,tb=new URL(`imp_marketing_b_07-C1DGd6nY.webp`,import.meta.url).href,nb=new URL(`imp_marketing_b_08-CbLnjcTu.webp`,import.meta.url).href,rb=new URL(`imp_marketing_b_09-AD7DpZia.webp`,import.meta.url).href,ib=new URL(`imp_marketing_b_10-BJq8Qbn5.webp`,import.meta.url).href,ab=new URL(`imp_marketing_b_11-B0X_VOin.webp`,import.meta.url).href,ob=new URL(`imp_marketing_b_12-BNfE0sk0.webp`,import.meta.url).href,sb=new URL(`mimic_accountant_a_01-BPQfuSsb.webp`,import.meta.url).href,cb=new URL(`mimic_accountant_a_02-G5sPs-_c.webp`,import.meta.url).href,lb=new URL(`mimic_accountant_a_03-EQKowoCa.webp`,import.meta.url).href,ub=new URL(`mimic_accountant_a_04-DqQXi09h.webp`,import.meta.url).href,db=new URL(`mimic_accountant_a_05-Dt9uSIW-.webp`,import.meta.url).href,fb=new URL(`mimic_accountant_a_06-DvqMrCW5.webp`,import.meta.url).href,pb=new URL(`mimic_accountant_a_07-CzbgJKoP.webp`,import.meta.url).href,mb=new URL(`mimic_accountant_a_08-luhmkIbK.webp`,import.meta.url).href,hb=new URL(`mimic_accountant_a_09-BBxXMACF.webp`,import.meta.url).href,gb=new URL(`mimic_accountant_a_10-8hlCiYpa.webp`,import.meta.url).href,_b=new URL(`mimic_accountant_a_11-CpnqtLzp.webp`,import.meta.url).href,vb=new URL(`mimic_accountant_a_12-BjpwweYc.webp`,import.meta.url).href,yb=new URL(`mimic_accountant_b_01-6Xgv7NEk.webp`,import.meta.url).href,bb=new URL(`mimic_accountant_b_02-Cuhz651X.webp`,import.meta.url).href,xb=new URL(`mimic_accountant_b_03-C61CLp-c.webp`,import.meta.url).href,Sb=new URL(`mimic_accountant_b_04-Cp0Z_Dto.webp`,import.meta.url).href,Cb=new URL(`mimic_accountant_b_05-BlcPbTTl.webp`,import.meta.url).href,wb=new URL(`mimic_accountant_b_06-CGPb1tPz.webp`,import.meta.url).href,Tb=new URL(`mimic_accountant_b_07-ZYtmPLeF.webp`,import.meta.url).href,Eb=new URL(`mimic_accountant_b_08-ByhMXofQ.webp`,import.meta.url).href,e8=new URL(`mimic_accountant_b_09-CpAVLz6v.webp`,import.meta.url).href,t8=new URL(`mimic_accountant_b_10-BtL9U8cF.webp`,import.meta.url).href,n8=new URL(`mimic_accountant_b_11-BtEKpDmT.webp`,import.meta.url).href,r8=new URL(`mimic_accountant_b_12-DOhxOBPD.webp`,import.meta.url).href,i8=new URL(`office_staff_a_01-XJRd5AOO.webp`,import.meta.url).href,a8=new URL(`office_staff_a_02-YfvmyJ2G.webp`,import.meta.url).href,o8=new URL(`office_staff_a_03-DC1usnaA.webp`,import.meta.url).href,s8=new URL(`office_staff_a_04-DmLdUqWQ.webp`,import.meta.url).href,c8=new URL(`office_staff_a_05-0MDSPUt-.webp`,import.meta.url).href,l8=new URL(`office_staff_a_06-CKGcTf57.webp`,import.meta.url).href,u8=new URL(`office_staff_a_07-BUaApqho.webp`,import.meta.url).href,d8=new URL(`office_staff_a_08-B_DWeKA7.webp`,import.meta.url).href,f8=new URL(`office_staff_a_09-CC9c-rzL.webp`,import.meta.url).href,p8=new URL(`office_staff_a_10-tVc6zx8q.webp`,import.meta.url).href,m8=new URL(`office_staff_a_11-vYOeWavU.webp`,import.meta.url).href,h8=new URL(`office_staff_a_12-8L2Ag7ht.webp`,import.meta.url).href,g8=new URL(`office_staff_b_01-CvykNuZa.webp`,import.meta.url).href,_8=new URL(`office_staff_b_02-B4sOueQd.webp`,import.meta.url).href,v8=new URL(`office_staff_b_03-CQrFTO02.webp`,import.meta.url).href,y8=new URL(`office_staff_b_04-rPgtMbcZ.webp`,import.meta.url).href,b8=new URL(`office_staff_b_05-B3EoNKos.webp`,import.meta.url).href,x8=new URL(`office_staff_b_06-DZILL06l.webp`,import.meta.url).href,S8=new URL(`office_staff_b_07-BHRJHOXK.webp`,import.meta.url).href,C8=new URL(`office_staff_b_08-zObpHGuP.webp`,import.meta.url).href,w8=new URL(`office_staff_b_09-BeXAWeoz.webp`,import.meta.url).href,T8=new URL(`office_staff_b_10-Bo9nNYET.webp`,import.meta.url).href,E8=new URL(`office_staff_b_11-CQSzCZH5.webp`,import.meta.url).href,ex=new URL(`office_staff_b_12-B6PLKTwg.webp`,import.meta.url).href,tx=new URL(`ogre_bouncer_a_01-C7qWSWoB.webp`,import.meta.url).href,nx=new URL(`ogre_bouncer_a_02-DkfOoQtA.webp`,import.meta.url).href,rx=new URL(`ogre_bouncer_a_03-t56vn3kA.webp`,import.meta.url).href,ix=new URL(`ogre_bouncer_a_04-BCWrRJIl.webp`,import.meta.url).href,ax=new URL(`ogre_bouncer_a_05-DpWeU5z8.webp`,import.meta.url).href,ox=new URL(`ogre_bouncer_a_06-BE5xThWb.webp`,import.meta.url).href,sx=new URL(`ogre_bouncer_a_07-DS4esdIc.webp`,import.meta.url).href,cx=new URL(`ogre_bouncer_a_08-BIC6rG7y.webp`,import.meta.url).href,lx=new URL(`ogre_bouncer_a_09-B4dzEwq5.webp`,import.meta.url).href,ux=new URL(`ogre_bouncer_a_10-CbAbUXEu.webp`,import.meta.url).href,dx=new URL(`ogre_bouncer_a_11-D4PnjilA.webp`,import.meta.url).href,fx=new URL(`ogre_bouncer_a_12-v6nlgwWJ.webp`,import.meta.url).href,px=new URL(`ogre_bouncer_b_01-MAqyr9uS.webp`,import.meta.url).href,mx=new URL(`ogre_bouncer_b_02-DT9_sToH.webp`,import.meta.url).href,hx=new URL(`ogre_bouncer_b_03-D6yJ9xSw.webp`,import.meta.url).href,gx=new URL(`ogre_bouncer_b_04-B4z0JUzE.webp`,import.meta.url).href,_x=new URL(`ogre_bouncer_b_05-Dgi8C-1l.webp`,import.meta.url).href,vx=new URL(`ogre_bouncer_b_06-CyhMLoVK.webp`,import.meta.url).href,yx=new URL(`ogre_bouncer_b_07-D1L62oCO.webp`,import.meta.url).href,bx=new URL(`ogre_bouncer_b_08-PF4rhdRH.webp`,import.meta.url).href,xx=new URL(`ogre_bouncer_b_09-KSsYQ3mE.webp`,import.meta.url).href,Sx=new URL(`ogre_bouncer_b_10-jsNpgET0.webp`,import.meta.url).href,Cx=new URL(`ogre_bouncer_b_11-CDajnYKT.webp`,import.meta.url).href,wx=new URL(`ogre_bouncer_b_12-CmKrwFji.webp`,import.meta.url).href,Tx=new URL(`skeleton_clerk_a_01-E3JZ4oKx.webp`,import.meta.url).href,Ex=new URL(`skeleton_clerk_a_02-CqvJOGPo.webp`,import.meta.url).href,e5=new URL(`skeleton_clerk_a_03-QDZZ8Ii1.webp`,import.meta.url).href,t5=new URL(`skeleton_clerk_a_04-wzO5bhVZ.webp`,import.meta.url).href,n5=new URL(`skeleton_clerk_a_05-NF6Ke0bP.webp`,import.meta.url).href,r5=new URL(`skeleton_clerk_a_06-CM-yJpBg.webp`,import.meta.url).href,i5=new URL(`skeleton_clerk_a_07-q3yv-wjc.webp`,import.meta.url).href,a5=new URL(`skeleton_clerk_a_08-DmsDA5R8.webp`,import.meta.url).href,o5=new URL(`skeleton_clerk_a_09-C5InBsEj.webp`,import.meta.url).href,s5=new URL(`skeleton_clerk_a_10-3l13A93n.webp`,import.meta.url).href,c5=new URL(`skeleton_clerk_a_11-GYpTnmnj.webp`,import.meta.url).href,l5=new URL(`skeleton_clerk_a_12-CwVF94wG.webp`,import.meta.url).href,u5=new URL(`skeleton_clerk_b_01-Dxx48txg.webp`,import.meta.url).href,d5=new URL(`skeleton_clerk_b_02-CVQZm4P0.webp`,import.meta.url).href,f5=new URL(`skeleton_clerk_b_03-YX9qhGFH.webp`,import.meta.url).href,p5=new URL(`skeleton_clerk_b_04-Davnj-xh.webp`,import.meta.url).href,m5=new URL(`skeleton_clerk_b_05-CN_1_-3-.webp`,import.meta.url).href,h5=new URL(`skeleton_clerk_b_06-DCWUyaNd.webp`,import.meta.url).href,g5=new URL(`skeleton_clerk_b_07-CJ1hLJm6.webp`,import.meta.url).href,_5=new URL(`skeleton_clerk_b_08-CCQMDU8m.webp`,import.meta.url).href,v5=new URL(`skeleton_clerk_b_09-1-PI-90Q.webp`,import.meta.url).href,y5=new URL(`skeleton_clerk_b_10-BqNoa5rI.webp`,import.meta.url).href,b5=new URL(`skeleton_clerk_b_11-Dal2yu_Z.webp`,import.meta.url).href,x5=new URL(`skeleton_clerk_b_12-C2nto-oU.webp`,import.meta.url).href,S5=new URL(`slime_intern_a_01-DGF5FgDG.webp`,import.meta.url).href,C5=new URL(`slime_intern_a_02-EyDHo7yT.webp`,import.meta.url).href,w5=new URL(`slime_intern_a_03-Dybxc6-O.webp`,import.meta.url).href,T5=new URL(`slime_intern_a_04-DgKVigdg.webp`,import.meta.url).href,E5=new URL(`slime_intern_a_05-LWWY21DE.webp`,import.meta.url).href,e7=new URL(`slime_intern_a_06-YpU_3d_V.webp`,import.meta.url).href,t7=new URL(`slime_intern_a_07-DRH-UzDl.webp`,import.meta.url).href,n7=new URL(`slime_intern_a_08-DE5LO963.webp`,import.meta.url).href,r7=new URL(`slime_intern_a_09-ZIt0lrnP.webp`,import.meta.url).href,i7=new URL(`slime_intern_a_10-BGk21nr0.webp`,import.meta.url).href,a7=new URL(`slime_intern_a_11-C7oi_5eS.webp`,import.meta.url).href,o7=new URL(`slime_intern_a_12-lLP46hHJ.webp`,import.meta.url).href,s7=new URL(`slime_intern_b_01-CQViyyJ3.webp`,import.meta.url).href,c7=new URL(`slime_intern_b_02-CAszRCAu.webp`,import.meta.url).href,l7=new URL(`slime_intern_b_03-DLh-Xqtp.webp`,import.meta.url).href,u7=new URL(`slime_intern_b_04-9I1SwLb8.webp`,import.meta.url).href,d7=new URL(`slime_intern_b_05-_aO9nCZj.webp`,import.meta.url).href,f7=new URL(`slime_intern_b_06-D_xyeL4a.webp`,import.meta.url).href,p7=new URL(`slime_intern_b_07-ftKrT6_y.webp`,import.meta.url).href,m7=new URL(`slime_intern_b_08-mwgi8WrJ.webp`,import.meta.url).href,h7=new URL(`slime_intern_b_09-D64PHkTG.webp`,import.meta.url).href,g7=new URL(`slime_intern_b_10-DQuCFobd.webp`,import.meta.url).href,_7=new URL(`slime_intern_b_11-BX_R5U5M.webp`,import.meta.url).href,v7=new URL(`slime_intern_b_12-DGo2yVg1.webp`,import.meta.url).href,y7=new URL(`spider_hr_a_01-BnZ0l9v9.webp`,import.meta.url).href,b7=new URL(`spider_hr_a_02-Cjd0PxlG.webp`,import.meta.url).href,x7=new URL(`spider_hr_a_03-CRca9SSj.webp`,import.meta.url).href,S7=new URL(`spider_hr_a_04-DeMIA_YC.webp`,import.meta.url).href,C7=new URL(`spider_hr_a_05-DtM-aFQc.webp`,import.meta.url).href,w7=new URL(`spider_hr_a_06-Bu12kUDK.webp`,import.meta.url).href,T7=new URL(`spider_hr_a_07-D9dsWQ0O.webp`,import.meta.url).href,E7=new URL(`spider_hr_a_08-45yUZVwE.webp`,import.meta.url).href,e9=new URL(`spider_hr_a_09-BLkyOjqu.webp`,import.meta.url).href,t9=new URL(`spider_hr_a_10-OM4w7MMs.webp`,import.meta.url).href,n9=new URL(`spider_hr_a_11-CAALujJp.webp`,import.meta.url).href,r9=new URL(`spider_hr_a_12-B5qei98J.webp`,import.meta.url).href,i9=new URL(`spider_hr_b_01-D8UiyvE-.webp`,import.meta.url).href,a9=new URL(`spider_hr_b_02-D8rOxByW.webp`,import.meta.url).href,o9=new URL(`spider_hr_b_03-BYMedXF1.webp`,import.meta.url).href,s9=new URL(`spider_hr_b_04-CBaqjfSu.webp`,import.meta.url).href,c9=new URL(`spider_hr_b_05-ule3NWhQ.webp`,import.meta.url).href,l9=new URL(`spider_hr_b_06-SII2IsID.webp`,import.meta.url).href,u9=new URL(`spider_hr_b_07-MytIxQkd.webp`,import.meta.url).href,d9=new URL(`spider_hr_b_08-CDJdsgp1.webp`,import.meta.url).href,f9=new URL(`spider_hr_b_09-B9FN7K5E.webp`,import.meta.url).href,p9=new URL(`spider_hr_b_10-C1Y1P00Y.webp`,import.meta.url).href,m9=new URL(`spider_hr_b_11-NwKzto14.webp`,import.meta.url).href,h9=new URL(`spider_hr_b_12-B7uD-28w.webp`,import.meta.url).href,g9=new URL(`v03-adventurers-8cwWZ_JS.webp`,import.meta.url).href,_9=new URL(`v03-branches-CNnNK7gA.webp`,import.meta.url).href,v9=new URL(`v03-doctrines-By_ofapu.webp`,import.meta.url).href,y9=new URL(`v03-effects-BqZqVf5U.webp`,import.meta.url).href,b9=new URL(`v03-employees-BLXNqb_n.webp`,import.meta.url).href,x9=new URL(`v03-gear-2djLOyN3.webp`,import.meta.url).href,S9=new URL(`v03-incidents-BqFIFrUB.webp`,import.meta.url).href,C9=new URL(`v03-oddities-CZ_e4W20.webp`,import.meta.url).href,w9=new URL(`v03-poses-a-qTumezci.webp`,import.meta.url).href,T9=new URL(`v03-poses-b-4NCUrGDx.webp`,import.meta.url).href,E9=new URL(`v03-poses-c-DkHUKK17.webp`,import.meta.url).href,eS=new URL(`v03-rooms-Dqh7wd_r.webp`,import.meta.url).href,tS=new URL(`board-atlas-DIXW2Byw.webp`,import.meta.url).href,nS=e((e=>{var t=Symbol.for(`react.transitional.element`);function n(e,n,r){var i=null;if(r!==void 0&&(i=``+r),n.key!==void 0&&(i=``+n.key),`key`in n)for(var a in r={},n)a!==`key`&&(r[a]=n[a]);else r=n;return n=r.ref,{$$typeof:t,type:e,key:i,ref:n===void 0?null:n,props:r}}e.Fragment=Symbol.for(`react.fragment`),e.jsx=n,e.jsxs=n})),$=e(((e,t)=>{t.exports=nS()}))(),rS=Object.assign({"./assets/v03-adventurers.webp":g9,"./assets/v03-branches.webp":_9,"./assets/v03-doctrines.webp":v9,"./assets/v03-effects.webp":y9,"./assets/v03-employees.webp":b9,"./assets/v03-gear.webp":x9,"./assets/v03-incidents.webp":S9,"./assets/v03-oddities.webp":C9,"./assets/v03-poses-a.webp":w9,"./assets/v03-poses-b.webp":T9,"./assets/v03-poses-c.webp":E9,"./assets/v03-rooms.webp":eS});function iS({sheet:e,index:t,className:n=``,style:r={}}){let i=rS[`./assets/v03-${e}.webp`],a=(Math.trunc(t)%36+36)%36,o=i?a:a%16,s=i?6:4;return $.jsx(`span`,{"aria-hidden":`true`,className:`atlas-art ${n}`,style:{backgroundImage:`url("${i??tS}")`,backgroundSize:`${s*100}% ${s*100}%`,backgroundPosition:`${o%s*100/(s-1)}% ${Math.floor(o/s)*100/(s-1)}%`,...r}})}var aS={WARRIOR:[`poses-a`,0],MAGE:[`poses-a`,1],PALADIN:[`poses-a`,2],GOBLIN_GUARD:[`poses-a`,3],SPIDER:[`poses-a`,4],MIMIC:[`poses-a`,5],GOBLIN_KING:[`poses-b`,0],TRAP:[`poses-b`,1],SKELETON_CLERK:[`poses-b`,2],SLIME_ARCHIVIST:[`poses-b`,3],WARDEN:[`poses-b`,4],GARGOYLE:[`poses-b`,5],GHOST:[`poses-c`,0],ROGUE:[`poses-c`,1],CLERIC:[`poses-c`,2],RANGER:[`poses-c`,3]},oS=[`anticipate`,`attack`,`recover`,`hit`,`celebrate`,`defeat`];function sS(e,t){let n=aS[e.toUpperCase()],r=oS.indexOf(t);return n&&r>=0&&function(e){return!!rS[`./assets/v03-${e}.webp`]}(n[0])?{sheet:n[0],index:n[1]*6+r}:void 0}var cS=Object.assign({"../art/adventurers/barbarian.webp":cl,"../art/adventurers/bard.webp":ll,"../art/adventurers/champion_archmage.webp":ul,"../art/adventurers/champion_bard.webp":dl,"../art/adventurers/champion_paladin.webp":fl,"../art/adventurers/cleric.webp":pl,"../art/adventurers/knight.webp":ml,"../art/adventurers/mage.webp":hl,"../art/adventurers/paladin.webp":gl,"../art/adventurers/ranger.webp":_l,"../art/adventurers/rogue.webp":vl,"../art/backgrounds/battle_basement.webp":yl,"../art/backgrounds/battle_crypt.webp":bl,"../art/backgrounds/battle_vault.webp":xl,"../art/backgrounds/bg_blacksmith.webp":Sl,"../art/backgrounds/bg_company.webp":Cl,"../art/backgrounds/bg_tavern.webp":wl,"../art/icons/gear-armor-0.webp":Tl,"../art/icons/gear-armor-1.webp":El,"../art/icons/gear-armor-10.webp":eu,"../art/icons/gear-armor-11.webp":tu,"../art/icons/gear-armor-12.webp":nu,"../art/icons/gear-armor-13.webp":z,"../art/icons/gear-armor-14.webp":B,"../art/icons/gear-armor-15.webp":ru,"../art/icons/gear-armor-16.webp":iu,"../art/icons/gear-armor-17.webp":au,"../art/icons/gear-armor-18.webp":ou,"../art/icons/gear-armor-19.webp":su,"../art/icons/gear-armor-2.webp":cu,"../art/icons/gear-armor-3.webp":lu,"../art/icons/gear-armor-4.webp":uu,"../art/icons/gear-armor-5.webp":du,"../art/icons/gear-armor-6.webp":fu,"../art/icons/gear-armor-7.webp":`data:image/webp;base64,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`,"../art/icons/gear-armor-8.webp":pu,"../art/icons/gear-armor-9.webp":mu,"../art/icons/gear-trinkets-0.webp":hu,"../art/icons/gear-trinkets-1.webp":gu,"../art/icons/gear-trinkets-10.webp":_u,"../art/icons/gear-trinkets-11.webp":vu,"../art/icons/gear-trinkets-12.webp":yu,"../art/icons/gear-trinkets-13.webp":`data:image/webp;base64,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`,"../art/icons/gear-trinkets-14.webp":bu,"../art/icons/gear-trinkets-15.webp":xu,"../art/icons/gear-trinkets-16.webp":Su,"../art/icons/gear-trinkets-17.webp":Cu,"../art/icons/gear-trinkets-18.webp":wu,"../art/icons/gear-trinkets-19.webp":Tu,"../art/icons/gear-trinkets-2.webp":Eu,"../art/icons/gear-trinkets-3.webp":ed,"../art/icons/gear-trinkets-4.webp":td,"../art/icons/gear-trinkets-5.webp":nd,"../art/icons/gear-trinkets-6.webp":rd,"../art/icons/gear-trinkets-7.webp":id,"../art/icons/gear-trinkets-8.webp":ad,"../art/icons/gear-trinkets-9.webp":od,"../art/icons/gear-weapons-0.webp":sd,"../art/icons/gear-weapons-1.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-10.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-11.webp":cd,"../art/icons/gear-weapons-12.webp":ld,"../art/icons/gear-weapons-13.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-14.webp":ud,"../art/icons/gear-weapons-15.webp":dd,"../art/icons/gear-weapons-16.webp":fd,"../art/icons/gear-weapons-17.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-18.webp":`data:image/webp;base64,UklGRvAPAABXRUJQVlA4WAoAAAAQAAAAfwAAfwAAQUxQSNgGAAABCYVt2zaw3ZWk/f/h3Qsi+j8B+Lm1A/JkkNyzE/HAxKpVRRKpDRiAvlVr72MljU4zW5Fd81ka6HuPGQrSNmBa/8p3BESE2rQNmPQph5DQQ8bvrY1XlGzSJv3/dddCxARMgCXs/w9Jkj7ff0RmZWnsaT/Tdvd4bdu2vWefeLJt27bRGLdRbpWzMiv+30NGRs3MRhz3eSJiAppjLVdd9V8QVGnizfd3qDJ63/WGc1Z1BXa+8/pNrQqTn/DGZGstqrLgzY9t1TePo4oSV79vs+Ply+eqKuHmtwwQ4o5+q5rM/euRQOOGSVRFir0PQCI0Lzp/OriK2L0tC0DQtmmrguDhA4vqoLFrjupVrD8AAShky1bMq3rYviV2CAjhr64cuM+FbUki55+tUDFyej8h8lX/y7BcLcH3eeBiArgj1gep3PBaokABEKFyglc/JQpErhmoGvlply4IAaKzXjHivFcRRdEGrpTgx21u1VGR/moRg2+iHSjcH1CFBD/mhnaNfOec16BCzaGBWlSeyR2oV0mSDS2jq8nvqVUJR+s9Vp66pRUSuP1KiaX21atDOtM3EJfW26iOENmCCkg5PT2VIRrLezLldoBANPpRRYT49BUZRW0EsTFIRTr85O8pKpIf0/6KMDNfcytwNyaNioBfHUspLoFFSKvB4eieQIKKgC2qwjS/FmWWbEykGvTTf9ZMcRsEmp/FPmvqy3TKBSQknBw9TCX+8GASuXsX/nBbFYShPwfju0Ppg2+kAkN7v21pKcZw8X36rdKT/zOZWuTY7oJx/9pVlL+8eCKxQdgUd+/KNbUqmN0IAiSFYtayawZcfiFesk2RPDqdZ81tvhKVnuwbgunqDiyDYd/auildCbALePGGQXM3T375PFQ2UgSIdA9zBylq7C7yBfdbHvFF91m5eHJZFzN33DEWEFKeYefNtQxGXv+iR2yoZ633PDhPHFmQo7shEBJSvOBRyxytwjef5JZR/7JxBAkTzcRQBAlhJLbcJLTB9/n2eSQIc+x2nDDVCsbEAqarL9hxsaWBD7xmvhYAiW8er3nTjAAruouxbSD2r7mcEq595QntGgEUe779idrO/UgSoqsBAya5akXq8hEff0GrFgCc/uZtm/b/nbs5omUr+ijhED+DDWDibd9/8taFtIByolAkZPGaC1EpvX8kjUYhsjA6cFk7oYhFbgzMjaSXBlPK7/3SJIAc20odVIhORYWp8aHbz1DW3371p5vBhigZsRRbyfSBIyfGarGkFGp9CUYygFEX0WmH1vHbh+Z6QKWkYL/oNWuEEDkGFTDy6SNDE4MgSlgiwoqEtijuHAuL2QN7TjdBxNKRiHD+A5540/kEqRhEAUbZ0L/+8KcGKFK2gQh91z38ETsSQKKogWBM0j4zcnCkn0zIvTc89sEbG7QsSSzV4MSjdxw/WQNFnGx/3CN29ZAtShKBJVpEhcmjB4faIKJH4l2vHiDLJBBIYBUhKsweOzjSThCREg7xuZ9VW4m4O4UtWmOHj5xtgCJlHOL6X13VDhJLtDoMtE+fOD7WANmUseQvP6uZIrpbBsgRZAcPjjZBRMo5yZ79eYsupjMHEKDZH5+ogSIlbfaMJpbobnIN0QaTjU0gStvhyJ4QKSgwDthBAlA8//6I0jbzf2XJltqzM83+gckWtmP6RJeYwl8nk6yQDc2pM9NTk2HwV0eDAV5AeWf+7YdT2wUsZifOTc6cOqNFvecPea/pRSUlesdvSxHdreYdew/ONmsNmB3eM4MNvPaSsrLmz2xKTFfjMPv3P+8/1gMIXN8GIF55ZWnxnb87o6ji/r/e2QRhE7L122MSwC+6ilBO8OrrWykYnBNOH52XZAMO+78WoqX28q9siiolefsbMwFIAaTI4eE+8i1+djbYCu2N717rcgoMNJzTaSDcdho5B/55RxoBsfvxgyUlhs6kVp7AWjxQUwQQhIMGA71rL6KkxekxYRCAjJsXxEVBQsb6aySDzYWXUF4zJygo7KT3FIBZfp/1IAgkA5fXSgv5bBEkpbuWnyRtvPwdL73IkoD6+Vf1usRo4wIgHvCKi0LWfvFaFgUdtfMGKfEQX/bqVgAEBkwkAAvQwFhK+xsqM8UNL0jAGAsMYKSAoyGkIa1T7q6tzeZk5BCEoxAgI6SslcpWuQFTByayJCSeHE8GaraQFeTFuXMT4+n5MqXviQMnzz93bujo8F3suLw3sbN2u7lw9tR8bC/WqcJsbH927vjJkUMHRm/aufYKFptzrbnT4/PUexaoRPnckTMj4zMwcsGqLev6FiYnpptJD5V6ZtogDI2Lk7nZJoDA1SHAgDCdAlPVAsz/nQZWUDgg8ggAAHApAJ0BKoAAgAA+SSKNRSKiIRNNjUAoBISxAGqe7R6v9m816tf2ffWZP8tHmDnKeYB+sHSy8wH7LftH7yP+g9SPoFfzD/GdZV6AH65+m1+4HwYft1+33wEfyX+y/+zOD/5h+FH6jeNne/4VvX3thx+edPE396f0/CD8Q/6T1AvxD+W/6DfKwBfmn9J4kPrnyzngDUBP49/Zv+p7KP8//6v9F54vo7/v/5T4Bf5d/Rv+V/evaq9j37h+xj+uZaqRvfF9igdI8jbjBXlQ4UzPXl0RTE/b9jRkmRS0mshjdSRN5S5Ih4qm/ynsnRaMdfRz8rK6ppUiGTccnahN+BqCr2N1xSfWCNnJj8e3jQquSftk+0RT09BjR7AaR50efT0hexFX+3/dVcwYmSCz8fhznFbE5dh8WFa9ikhFbsBaE6EqMSdun9qM7cuOcNtEdCIqyKHGgAAA/v5HgBD+2Cl9ymJLca3IOuCITtRlh1/ydl0A8cAHICp88b3AvimvSmzsQAdWylJ80b8qBK004EHCaFVllDsCZRzYbk2wQlUW/UQLk9Bc05pOpACVcABqAvw9/ijyof7MVi+gF5+w1w87uHTZK7fxIyxTUiboRr6XdJ4cF1kcySmqmJs7YrzFxzcmOMq+F7EWKpAhyCgEoYckJgK0KJjNK1/yiytAlfigZ643+fzx0/TDK7sdhba1uC/4K/eORefIn71TF5eGvH9bnY9E3JnLoB59fJQ0CGmsE7qG+9M9iik62+8dsYO8Xgb4F7+XGgeBThy9b9b1kgLM2r3x6ujwj9DljUuxiDzKjNNQRo26URXP/gzceVvaIu3Gj6teskmc7+b6htM0fHQtQCtls7op4bklF0XlhA8X/dV3NhY69RefhcqJExZy1ZC6EEM68U2nvgdgdxeClLRNV86wNcJM16twbaVbObE7JOm4Vd/I+2xCLpR2wmmuzngukkMVdQfove5fv95P5nWtVW2YsuKVBObTSM1423gFPr8bn/i4/EBz/L+2F7PEDt6UVc5wF84UTgUFlGNZiu/5E9D7O+BO/PN6oPP84ATxObDvp3USNqk5p98ju4c1I+99jHYtgWDg7DB8Slw8KdCnhvWU62fvE4lI/mfwG/Zk0TdQwKwFGxESstsAruSLTRbTzKM7vLFDlPzfOBxauFqJBn86l64zZgD31OcqiupoA/drQwVUF3Izg//g7yPTKoucf128jKeXgqdykSA6Rzv9JbwZ4igxx2D1QgRrKs2wI9IkFuhKXAwAbRD9MYJUZBFlSVuA8Fe0wr3jZdGXb7eY8ZJxMy2iilwVj6fpkuJWDJLnI4oajYIgUcr6TjHFqV3W5NE8atg0CzpjAkcZ/5/tyJ1PVetrJCQjKknzPfxITeWO0x7P5x7TbxCSKRkMG2uDdMsihYD6vcB0GeY1cHDKDk51OCOflKtwKqaCk8C4LKHKS9J/Bcude5ciaCVu4srgEBT2H1RRPw4jzh/rMwCXpaeaf0LlX2/+aR/wnfnsf/N9hEP0FJdzSv6IkkOTGfvwL9FVOTNMXAoaRIi6IBrSTWYDzgJc9hxoyeKjdd4853+bNbsIFKSrH7Seey9Dbhzqv6l0ljp/MRUQiJ1dJywjQuw7doPsN2LU4JmJOfUmDXLg3c2w/lZBBT1u7NQrA28COXgvAX1SwW4Qv+DbmpjqJ8lZ6c1y/RYn/T5jPZMA4XvmMnViS5ASSS7a0LN4UQkbaiGAE/M7EqkbQbZDG7oVEhRVeqkJnM2szBW3kGjYEtepAkepbNH8QYBgeoeIJDBLlfP5luuF4ZmRsJfj7vBl219Ql/Vvs0AhNIt9FPGEwjPbypFrEAZV6/rrTidfhwXXd5iChFkSe3bD5Lpb5/asVqkozO1xfyRoUqeHX5ScsfWBf6DjJ4HiCnE/0+0ut2nBdccMhKtzZfQAuM30SEviRewPVsPZ9bh7BuBlCmSDCLGynUyJuNb6L7eravu23ygniM3E9V6ivmYOjtIE46y6oXjyb5Nouimjg6S3YgkCHmnAjSoVmvLgOqUzaS/+JZ1+viSBG93AowAqm61CTv2vogCwIIp9/CP/LcORlyknMD5r2y+vYetjfiyJRTusf/z/ufxA1zfQeo33z/ionvhuuZl8MWTHWvtv/i5OB1TGvfA1QoS3SDgAJ1IJK2tFor5fuI/6uYtLHjG4VQ9Q2uL2uO4WCBz3l+XG4NVjCrcJkhyO/ETf8jnWeEk3Jp5j9DSjYf8OGi3QBRKGeywFPxwbm9i3BWWXMCGdz7XsFaTCQGf21ioj5/kkKtDzuHypBIX+PX0EmbDRClctDFf52mMITez4aWz5oa3wp0H3keOPgXn3306vgQqCnLSNqbC+B/AfpMOlOyJx6vYFsln7had8N/V5J6LYRsjKh3nw4+JXKmsTGzLkS/wZPKdj6ZNXebMfYnXSaY4Va78KFEVWDGYTHZxvdTZJqemQDl290XE9hmpwZzT2DGV0Es98DJYxdadDQVY/B63gImmfB7/X4wnyVVQgPOksVjl1koLlwfKMw2W9vb5zQQrDPF0fZesdsOrbDSKlQXe2Qbc2hBsJ1ftrSVowhzCbdkwO/ZZenk9X1pOTZuoRoFLftz4t6Sp+IYLKLSfE4VxpH1ADDdSXryhwX1MBmNMYJeLSPzRsV1So7CzIFoRrq1Pc37PvPzqhiURvMOqA7Y+acdv11ilXARjX6l6EzKS4emY/WGPN8G3R1ro4VdMKdwXYt62gBmQV+qz2riTJN70+FaEZHhlsrPY++Jz+OP3D2JLNQZe2e3ac92jZu0jnxxeT+hksmFXy/10tg6mH3xyg9wAyvtLw8q1sTCRnfvhyP4SKmzQX6BNWYwpBLdR80cW2MPDUFp2fc9NOS082CH9cSDk0zxBeU/SRQ6OJy5J4QwmZtAXJdPGH5cGrT5Du22j3NzdpU/RXaRxZIvTiJ1ZDeAcrhHIkDmVXMILDrHcNB5IgexLidJX74PerF94f5QA9RsAJjarYxdm3D9wOV5XHWcoC6gx8yzWQNEZ0xvUuJPNcdGxfWIagAAAAAAA=`,"../art/icons/gear-weapons-19.webp":pd,"../art/icons/gear-weapons-2.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-3.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-4.webp":md,"../art/icons/gear-weapons-5.webp":hd,"../art/icons/gear-weapons-6.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-7.webp":gd,"../art/icons/gear-weapons-8.webp":`data:image/webp;base64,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`,"../art/icons/gear-weapons-9.webp":`data:image/webp;base64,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`,"../art/icons/ranks-0.webp":_d,"../art/icons/ranks-1.webp":vd,"../art/icons/ranks-10.webp":yd,"../art/icons/ranks-11.webp":bd,"../art/icons/ranks-2.webp":xd,"../art/icons/ranks-3.webp":Sd,"../art/icons/ranks-4.webp":Cd,"../art/icons/ranks-5.webp":wd,"../art/icons/ranks-6.webp":Td,"../art/icons/ranks-7.webp":Ed,"../art/icons/ranks-8.webp":ef,"../art/icons/ranks-9.webp":tf,"../art/icons/ui-0.webp":nf,"../art/icons/ui-1.webp":rf,"../art/icons/ui-10.webp":af,"../art/icons/ui-11.webp":of,"../art/icons/ui-12.webp":sf,"../art/icons/ui-13.webp":cf,"../art/icons/ui-14.webp":lf,"../art/icons/ui-15.webp":uf,"../art/icons/ui-2.webp":df,"../art/icons/ui-3.webp":`data:image/webp;base64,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`,"../art/icons/ui-4.webp":ff,"../art/icons/ui-5.webp":pf,"../art/icons/ui-6.webp":mf,"../art/icons/ui-7.webp":hf,"../art/icons/ui-8.webp":gf,"../art/icons/ui-9.webp":_f,"../art/monsters/goblin_grunt.webp":vf,"../art/monsters/goblin_shaman.webp":yf,"../art/monsters/imp_marketing.webp":bf,"../art/monsters/mimic_accountant.webp":xf,"../art/monsters/ogre_bouncer.webp":Sf,"../art/monsters/skeleton_clerk.webp":Cf,"../art/monsters/slime_intern.webp":wf,"../art/monsters/spider_hr.webp":Tf,"../art/v05/adventurers/barbarian_2.webp":Ef,"../art/v05/adventurers/bard_2.webp":ep,"../art/v05/adventurers/cleric_2.webp":tp,"../art/v05/adventurers/knight_2.webp":np,"../art/v05/adventurers/mage_2.webp":rp,"../art/v05/adventurers/paladin_2.webp":ip,"../art/v05/adventurers/ranger_2.webp":ap,"../art/v05/adventurers/rogue_2.webp":op,"../art/v05/backgrounds/boss_final.webp":sp,"../art/v05/backgrounds/boss_mid.webp":cp,"../art/v05/backgrounds/boss_mini.webp":lp,"../art/v05/backgrounds/company_map.webp":up,"../art/v05/boards/basement.webp":dp,"../art/v05/boards/crypt.webp":fp,"../art/v05/boards/foundry.webp":V,"../art/v05/boards/sewer.webp":H,"../art/v05/boards/tower.webp":pp,"../art/v05/boards/vault.webp":mp,"../art/v05/characters/barbarian_a_01.webp":hp,"../art/v05/characters/barbarian_a_02.webp":gp,"../art/v05/characters/barbarian_a_03.webp":_p,"../art/v05/characters/barbarian_a_04.webp":vp,"../art/v05/characters/barbarian_a_05.webp":yp,"../art/v05/characters/barbarian_a_06.webp":bp,"../art/v05/characters/barbarian_a_07.webp":xp,"../art/v05/characters/barbarian_a_08.webp":Sp,"../art/v05/characters/barbarian_a_09.webp":Cp,"../art/v05/characters/barbarian_a_10.webp":wp,"../art/v05/characters/barbarian_a_11.webp":Tp,"../art/v05/characters/barbarian_a_12.webp":Ep,"../art/v05/characters/barbarian_b_01.webp":em,"../art/v05/characters/barbarian_b_02.webp":tm,"../art/v05/characters/barbarian_b_03.webp":nm,"../art/v05/characters/barbarian_b_04.webp":rm,"../art/v05/characters/barbarian_b_05.webp":im,"../art/v05/characters/barbarian_b_06.webp":am,"../art/v05/characters/barbarian_b_07.webp":om,"../art/v05/characters/barbarian_b_08.webp":sm,"../art/v05/characters/barbarian_b_09.webp":cm,"../art/v05/characters/barbarian_b_10.webp":lm,"../art/v05/characters/barbarian_b_11.webp":um,"../art/v05/characters/barbarian_b_12.webp":dm,"../art/v05/characters/bard_a_01.webp":fm,"../art/v05/characters/bard_a_02.webp":pm,"../art/v05/characters/bard_a_03.webp":mm,"../art/v05/characters/bard_a_04.webp":hm,"../art/v05/characters/bard_a_05.webp":gm,"../art/v05/characters/bard_a_06.webp":_m,"../art/v05/characters/bard_a_07.webp":vm,"../art/v05/characters/bard_a_08.webp":ym,"../art/v05/characters/bard_a_09.webp":bm,"../art/v05/characters/bard_a_10.webp":xm,"../art/v05/characters/bard_a_11.webp":Sm,"../art/v05/characters/bard_a_12.webp":Cm,"../art/v05/characters/bard_b_01.webp":wm,"../art/v05/characters/bard_b_02.webp":Tm,"../art/v05/characters/bard_b_03.webp":Em,"../art/v05/characters/bard_b_04.webp":eh,"../art/v05/characters/bard_b_05.webp":th,"../art/v05/characters/bard_b_06.webp":nh,"../art/v05/characters/bard_b_07.webp":rh,"../art/v05/characters/bard_b_08.webp":ih,"../art/v05/characters/bard_b_09.webp":ah,"../art/v05/characters/bard_b_10.webp":oh,"../art/v05/characters/bard_b_11.webp":sh,"../art/v05/characters/bard_b_12.webp":ch,"../art/v05/characters/cleric_a_01.webp":lh,"../art/v05/characters/cleric_a_02.webp":uh,"../art/v05/characters/cleric_a_03.webp":dh,"../art/v05/characters/cleric_a_04.webp":fh,"../art/v05/characters/cleric_a_05.webp":ph,"../art/v05/characters/cleric_a_06.webp":mh,"../art/v05/characters/cleric_a_07.webp":hh,"../art/v05/characters/cleric_a_08.webp":gh,"../art/v05/characters/cleric_a_09.webp":_h,"../art/v05/characters/cleric_a_10.webp":vh,"../art/v05/characters/cleric_a_11.webp":yh,"../art/v05/characters/cleric_a_12.webp":bh,"../art/v05/characters/cleric_b_01.webp":xh,"../art/v05/characters/cleric_b_02.webp":Sh,"../art/v05/characters/cleric_b_03.webp":Ch,"../art/v05/characters/cleric_b_04.webp":wh,"../art/v05/characters/cleric_b_05.webp":Th,"../art/v05/characters/cleric_b_06.webp":Eh,"../art/v05/characters/cleric_b_07.webp":eg,"../art/v05/characters/cleric_b_08.webp":tg,"../art/v05/characters/cleric_b_09.webp":ng,"../art/v05/characters/cleric_b_10.webp":rg,"../art/v05/characters/cleric_b_11.webp":ig,"../art/v05/characters/cleric_b_12.webp":ag,"../art/v05/characters/knight_a_01.webp":og,"../art/v05/characters/knight_a_02.webp":sg,"../art/v05/characters/knight_a_03.webp":cg,"../art/v05/characters/knight_a_04.webp":lg,"../art/v05/characters/knight_a_05.webp":ug,"../art/v05/characters/knight_a_06.webp":dg,"../art/v05/characters/knight_a_07.webp":fg,"../art/v05/characters/knight_a_08.webp":pg,"../art/v05/characters/knight_a_09.webp":mg,"../art/v05/characters/knight_a_10.webp":hg,"../art/v05/characters/knight_a_11.webp":gg,"../art/v05/characters/knight_a_12.webp":_g,"../art/v05/characters/knight_b_01.webp":vg,"../art/v05/characters/knight_b_02.webp":yg,"../art/v05/characters/knight_b_03.webp":bg,"../art/v05/characters/knight_b_04.webp":xg,"../art/v05/characters/knight_b_05.webp":Sg,"../art/v05/characters/knight_b_06.webp":Cg,"../art/v05/characters/knight_b_07.webp":wg,"../art/v05/characters/knight_b_08.webp":Tg,"../art/v05/characters/knight_b_09.webp":Eg,"../art/v05/characters/knight_b_10.webp":e_,"../art/v05/characters/knight_b_11.webp":t_,"../art/v05/characters/knight_b_12.webp":n_,"../art/v05/characters/mage_a_01.webp":r_,"../art/v05/characters/mage_a_02.webp":i_,"../art/v05/characters/mage_a_03.webp":a_,"../art/v05/characters/mage_a_04.webp":o_,"../art/v05/characters/mage_a_05.webp":s_,"../art/v05/characters/mage_a_06.webp":c_,"../art/v05/characters/mage_a_07.webp":l_,"../art/v05/characters/mage_a_08.webp":u_,"../art/v05/characters/mage_a_09.webp":d_,"../art/v05/characters/mage_a_10.webp":f_,"../art/v05/characters/mage_a_11.webp":p_,"../art/v05/characters/mage_a_12.webp":m_,"../art/v05/characters/mage_b_01.webp":h_,"../art/v05/characters/mage_b_02.webp":g_,"../art/v05/characters/mage_b_03.webp":__,"../art/v05/characters/mage_b_04.webp":v_,"../art/v05/characters/mage_b_05.webp":y_,"../art/v05/characters/mage_b_06.webp":b_,"../art/v05/characters/mage_b_07.webp":x_,"../art/v05/characters/mage_b_08.webp":S_,"../art/v05/characters/mage_b_09.webp":C_,"../art/v05/characters/mage_b_10.webp":w_,"../art/v05/characters/mage_b_11.webp":T_,"../art/v05/characters/mage_b_12.webp":E_,"../art/v05/characters/paladin_a_01.webp":e1,"../art/v05/characters/paladin_a_02.webp":t1,"../art/v05/characters/paladin_a_03.webp":n1,"../art/v05/characters/paladin_a_04.webp":r1,"../art/v05/characters/paladin_a_05.webp":i1,"../art/v05/characters/paladin_a_06.webp":a1,"../art/v05/characters/paladin_a_07.webp":o1,"../art/v05/characters/paladin_a_08.webp":s1,"../art/v05/characters/paladin_a_09.webp":c1,"../art/v05/characters/paladin_a_10.webp":l1,"../art/v05/characters/paladin_a_11.webp":u1,"../art/v05/characters/paladin_a_12.webp":d1,"../art/v05/characters/paladin_b_01.webp":f1,"../art/v05/characters/paladin_b_02.webp":p1,"../art/v05/characters/paladin_b_03.webp":m1,"../art/v05/characters/paladin_b_04.webp":h1,"../art/v05/characters/paladin_b_05.webp":U,"../art/v05/characters/paladin_b_06.webp":g1,"../art/v05/characters/paladin_b_07.webp":_1,"../art/v05/characters/paladin_b_08.webp":v1,"../art/v05/characters/paladin_b_09.webp":y1,"../art/v05/characters/paladin_b_10.webp":b1,"../art/v05/characters/paladin_b_11.webp":x1,"../art/v05/characters/paladin_b_12.webp":S1,"../art/v05/characters/ranger_a_01.webp":C1,"../art/v05/characters/ranger_a_02.webp":w1,"../art/v05/characters/ranger_a_03.webp":T1,"../art/v05/characters/ranger_a_04.webp":E1,"../art/v05/characters/ranger_a_05.webp":e0,"../art/v05/characters/ranger_a_06.webp":t0,"../art/v05/characters/ranger_a_07.webp":n0,"../art/v05/characters/ranger_a_08.webp":r0,"../art/v05/characters/ranger_a_09.webp":i0,"../art/v05/characters/ranger_a_10.webp":a0,"../art/v05/characters/ranger_a_11.webp":o0,"../art/v05/characters/ranger_a_12.webp":s0,"../art/v05/characters/ranger_b_01.webp":c0,"../art/v05/characters/ranger_b_02.webp":l0,"../art/v05/characters/ranger_b_03.webp":u0,"../art/v05/characters/ranger_b_04.webp":d0,"../art/v05/characters/ranger_b_05.webp":f0,"../art/v05/characters/ranger_b_06.webp":p0,"../art/v05/characters/ranger_b_07.webp":m0,"../art/v05/characters/ranger_b_08.webp":h0,"../art/v05/characters/ranger_b_09.webp":g0,"../art/v05/characters/ranger_b_10.webp":_0,"../art/v05/characters/ranger_b_11.webp":v0,"../art/v05/characters/ranger_b_12.webp":y0,"../art/v05/characters/rogue_a_01.webp":b0,"../art/v05/characters/rogue_a_02.webp":x0,"../art/v05/characters/rogue_a_03.webp":S0,"../art/v05/characters/rogue_a_04.webp":C0,"../art/v05/characters/rogue_a_05.webp":w0,"../art/v05/characters/rogue_a_06.webp":T0,"../art/v05/characters/rogue_a_07.webp":E0,"../art/v05/characters/rogue_a_08.webp":ev,"../art/v05/characters/rogue_a_09.webp":tv,"../art/v05/characters/rogue_a_10.webp":nv,"../art/v05/characters/rogue_a_11.webp":W,"../art/v05/characters/rogue_a_12.webp":rv,"../art/v05/characters/rogue_b_01.webp":iv,"../art/v05/characters/rogue_b_02.webp":av,"../art/v05/characters/rogue_b_03.webp":ov,"../art/v05/characters/rogue_b_04.webp":sv,"../art/v05/characters/rogue_b_05.webp":cv,"../art/v05/characters/rogue_b_06.webp":lv,"../art/v05/characters/rogue_b_07.webp":uv,"../art/v05/characters/rogue_b_08.webp":dv,"../art/v05/characters/rogue_b_09.webp":fv,"../art/v05/characters/rogue_b_10.webp":pv,"../art/v05/characters/rogue_b_11.webp":mv,"../art/v05/characters/rogue_b_12.webp":hv,"../art/v05/characters/special_a_01.webp":gv,"../art/v05/characters/special_a_02.webp":_v,"../art/v05/characters/special_a_03.webp":vv,"../art/v05/characters/special_a_04.webp":yv,"../art/v05/characters/special_a_05.webp":bv,"../art/v05/characters/special_a_06.webp":xv,"../art/v05/characters/special_a_07.webp":Sv,"../art/v05/characters/special_a_08.webp":Cv,"../art/v05/characters/special_a_09.webp":wv,"../art/v05/characters/special_a_10.webp":Tv,"../art/v05/characters/special_a_11.webp":Ev,"../art/v05/characters/special_a_12.webp":ey,"../art/v05/characters/special_b_01.webp":ty,"../art/v05/characters/special_b_02.webp":ny,"../art/v05/characters/special_b_03.webp":ry,"../art/v05/characters/special_b_04.webp":iy,"../art/v05/characters/special_b_05.webp":ay,"../art/v05/characters/special_b_06.webp":oy,"../art/v05/characters/special_b_07.webp":sy,"../art/v05/characters/special_b_08.webp":cy,"../art/v05/characters/special_b_09.webp":ly,"../art/v05/characters/special_b_10.webp":uy,"../art/v05/characters/special_b_11.webp":dy,"../art/v05/characters/special_b_12.webp":fy,"../art/v05/effects/arcane_memo.webp":py,"../art/v05/effects/chain_lightning.webp":my,"../art/v05/effects/fireball.webp":hy,"../art/v05/effects/ice_shard.webp":gy,"../art/v05/effects/meteor.webp":_y,"../art/v05/effects/paper_cut.webp":vy,"../art/v05/effects/poison_cloud.webp":yy,"../art/v05/effects/throwing_stars.webp":by,"../art/v05/fx/arcane_memo_evo_impact.webp":xy,"../art/v05/fx/arcane_memo_evo_proj.webp":Sy,"../art/v05/fx/chain_lightning_evo_impact.webp":Cy,"../art/v05/fx/chain_lightning_evo_proj.webp":wy,"../art/v05/fx/combo_chain_jump.webp":G,"../art/v05/fx/combo_shatter.webp":K,"../art/v05/fx/crit_burst.webp":q,"../art/v05/fx/dodge_whoosh.webp":J,"../art/v05/fx/fireball_evo_impact.webp":Y,"../art/v05/fx/fireball_evo_proj.webp":Ty,"../art/v05/fx/heal_sparkle.webp":Ey,"../art/v05/fx/hit_spark.webp":e2,"../art/v05/fx/ice_shard_evo_impact.webp":t2,"../art/v05/fx/ice_shard_evo_proj.webp":n2,"../art/v05/fx/ko_puff.webp":r2,"../art/v05/fx/meteor_evo_impact.webp":i2,"../art/v05/fx/meteor_evo_proj.webp":a2,"../art/v05/fx/paper_cut_evo_impact.webp":o2,"../art/v05/fx/paper_cut_evo_proj.webp":s2,"../art/v05/fx/poison_cloud_evo_impact.webp":c2,"../art/v05/fx/poison_cloud_evo_proj.webp":l2,"../art/v05/fx/shield_bubble.webp":u2,"../art/v05/fx/status_bleed.webp":d2,"../art/v05/fx/status_burn.webp":f2,"../art/v05/fx/status_freeze.webp":p2,"../art/v05/fx/status_poison.webp":m2,"../art/v05/fx/status_shock.webp":h2,"../art/v05/fx/status_weaken.webp":g2,"../art/v05/fx/throwing_stars_evo_impact.webp":_2,"../art/v05/fx/throwing_stars_evo_proj.webp":v2,"../art/v05/icons/board-0.webp":y2,"../art/v05/icons/board-1.webp":b2,"../art/v05/icons/board-10.webp":x2,"../art/v05/icons/board-11.webp":S2,"../art/v05/icons/board-12.webp":C2,"../art/v05/icons/board-13.webp":w2,"../art/v05/icons/board-14.webp":T2,"../art/v05/icons/board-15.webp":E2,"../art/v05/icons/board-2.webp":e4,"../art/v05/icons/board-3.webp":t4,"../art/v05/icons/board-4.webp":n4,"../art/v05/icons/board-5.webp":r4,"../art/v05/icons/board-6.webp":i4,"../art/v05/icons/board-7.webp":a4,"../art/v05/icons/board-8.webp":o4,"../art/v05/icons/board-9.webp":s4,"../art/v05/icons/traps-0.webp":c4,"../art/v05/icons/traps-1.webp":l4,"../art/v05/icons/traps-10.webp":u4,"../art/v05/icons/traps-2.webp":d4,"../art/v05/icons/traps-3.webp":f4,"../art/v05/icons/traps-4.webp":p4,"../art/v05/icons/traps-5.webp":m4,"../art/v05/icons/traps-6.webp":h4,"../art/v05/icons/traps-7.webp":g4,"../art/v05/icons/traps-8.webp":_4,"../art/v05/icons/traps-9.webp":v4,"../art/v05/monsters/goblin_grunt_a_01.webp":y4,"../art/v05/monsters/goblin_grunt_a_02.webp":b4,"../art/v05/monsters/goblin_grunt_a_03.webp":x4,"../art/v05/monsters/goblin_grunt_a_04.webp":S4,"../art/v05/monsters/goblin_grunt_a_05.webp":C4,"../art/v05/monsters/goblin_grunt_a_06.webp":w4,"../art/v05/monsters/goblin_grunt_a_07.webp":T4,"../art/v05/monsters/goblin_grunt_a_08.webp":E4,"../art/v05/monsters/goblin_grunt_a_09.webp":e3,"../art/v05/monsters/goblin_grunt_a_10.webp":t3,"../art/v05/monsters/goblin_grunt_a_11.webp":n3,"../art/v05/monsters/goblin_grunt_a_12.webp":r3,"../art/v05/monsters/goblin_grunt_b_01.webp":i3,"../art/v05/monsters/goblin_grunt_b_02.webp":a3,"../art/v05/monsters/goblin_grunt_b_03.webp":o3,"../art/v05/monsters/goblin_grunt_b_04.webp":s3,"../art/v05/monsters/goblin_grunt_b_05.webp":c3,"../art/v05/monsters/goblin_grunt_b_06.webp":l3,"../art/v05/monsters/goblin_grunt_b_07.webp":u3,"../art/v05/monsters/goblin_grunt_b_08.webp":X,"../art/v05/monsters/goblin_grunt_b_09.webp":d3,"../art/v05/monsters/goblin_grunt_b_10.webp":f3,"../art/v05/monsters/goblin_grunt_b_11.webp":p3,"../art/v05/monsters/goblin_grunt_b_12.webp":m3,"../art/v05/monsters/goblin_shaman_a_01.webp":h3,"../art/v05/monsters/goblin_shaman_a_02.webp":g3,"../art/v05/monsters/goblin_shaman_a_03.webp":_3,"../art/v05/monsters/goblin_shaman_a_04.webp":v3,"../art/v05/monsters/goblin_shaman_a_05.webp":y3,"../art/v05/monsters/goblin_shaman_a_06.webp":b3,"../art/v05/monsters/goblin_shaman_a_07.webp":x3,"../art/v05/monsters/goblin_shaman_a_08.webp":S3,"../art/v05/monsters/goblin_shaman_a_09.webp":C3,"../art/v05/monsters/goblin_shaman_a_10.webp":w3,"../art/v05/monsters/goblin_shaman_a_11.webp":T3,"../art/v05/monsters/goblin_shaman_a_12.webp":E3,"../art/v05/monsters/goblin_shaman_b_01.webp":e6,"../art/v05/monsters/goblin_shaman_b_02.webp":t6,"../art/v05/monsters/goblin_shaman_b_03.webp":n6,"../art/v05/monsters/goblin_shaman_b_04.webp":r6,"../art/v05/monsters/goblin_shaman_b_05.webp":i6,"../art/v05/monsters/goblin_shaman_b_06.webp":a6,"../art/v05/monsters/goblin_shaman_b_07.webp":o6,"../art/v05/monsters/goblin_shaman_b_08.webp":s6,"../art/v05/monsters/goblin_shaman_b_09.webp":c6,"../art/v05/monsters/goblin_shaman_b_10.webp":l6,"../art/v05/monsters/goblin_shaman_b_11.webp":Z,"../art/v05/monsters/goblin_shaman_b_12.webp":u6,"../art/v05/monsters/imp_marketing_a_01.webp":d6,"../art/v05/monsters/imp_marketing_a_02.webp":f6,"../art/v05/monsters/imp_marketing_a_03.webp":p6,"../art/v05/monsters/imp_marketing_a_04.webp":m6,"../art/v05/monsters/imp_marketing_a_05.webp":h6,"../art/v05/monsters/imp_marketing_a_06.webp":g6,"../art/v05/monsters/imp_marketing_a_07.webp":_6,"../art/v05/monsters/imp_marketing_a_08.webp":v6,"../art/v05/monsters/imp_marketing_a_09.webp":y6,"../art/v05/monsters/imp_marketing_a_10.webp":b6,"../art/v05/monsters/imp_marketing_a_11.webp":x6,"../art/v05/monsters/imp_marketing_a_12.webp":S6,"../art/v05/monsters/imp_marketing_b_01.webp":Q,"../art/v05/monsters/imp_marketing_b_02.webp":C6,"../art/v05/monsters/imp_marketing_b_03.webp":w6,"../art/v05/monsters/imp_marketing_b_04.webp":T6,"../art/v05/monsters/imp_marketing_b_05.webp":E6,"../art/v05/monsters/imp_marketing_b_06.webp":eb,"../art/v05/monsters/imp_marketing_b_07.webp":tb,"../art/v05/monsters/imp_marketing_b_08.webp":nb,"../art/v05/monsters/imp_marketing_b_09.webp":rb,"../art/v05/monsters/imp_marketing_b_10.webp":ib,"../art/v05/monsters/imp_marketing_b_11.webp":ab,"../art/v05/monsters/imp_marketing_b_12.webp":ob,"../art/v05/monsters/mimic_accountant_a_01.webp":sb,"../art/v05/monsters/mimic_accountant_a_02.webp":cb,"../art/v05/monsters/mimic_accountant_a_03.webp":lb,"../art/v05/monsters/mimic_accountant_a_04.webp":ub,"../art/v05/monsters/mimic_accountant_a_05.webp":db,"../art/v05/monsters/mimic_accountant_a_06.webp":fb,"../art/v05/monsters/mimic_accountant_a_07.webp":pb,"../art/v05/monsters/mimic_accountant_a_08.webp":mb,"../art/v05/monsters/mimic_accountant_a_09.webp":hb,"../art/v05/monsters/mimic_accountant_a_10.webp":gb,"../art/v05/monsters/mimic_accountant_a_11.webp":_b,"../art/v05/monsters/mimic_accountant_a_12.webp":vb,"../art/v05/monsters/mimic_accountant_b_01.webp":yb,"../art/v05/monsters/mimic_accountant_b_02.webp":bb,"../art/v05/monsters/mimic_accountant_b_03.webp":xb,"../art/v05/monsters/mimic_accountant_b_04.webp":Sb,"../art/v05/monsters/mimic_accountant_b_05.webp":Cb,"../art/v05/monsters/mimic_accountant_b_06.webp":wb,"../art/v05/monsters/mimic_accountant_b_07.webp":Tb,"../art/v05/monsters/mimic_accountant_b_08.webp":Eb,"../art/v05/monsters/mimic_accountant_b_09.webp":e8,"../art/v05/monsters/mimic_accountant_b_10.webp":t8,"../art/v05/monsters/mimic_accountant_b_11.webp":n8,"../art/v05/monsters/mimic_accountant_b_12.webp":r8,"../art/v05/monsters/office_staff_a_01.webp":i8,"../art/v05/monsters/office_staff_a_02.webp":a8,"../art/v05/monsters/office_staff_a_03.webp":o8,"../art/v05/monsters/office_staff_a_04.webp":s8,"../art/v05/monsters/office_staff_a_05.webp":c8,"../art/v05/monsters/office_staff_a_06.webp":l8,"../art/v05/monsters/office_staff_a_07.webp":u8,"../art/v05/monsters/office_staff_a_08.webp":d8,"../art/v05/monsters/office_staff_a_09.webp":f8,"../art/v05/monsters/office_staff_a_10.webp":p8,"../art/v05/monsters/office_staff_a_11.webp":m8,"../art/v05/monsters/office_staff_a_12.webp":h8,"../art/v05/monsters/office_staff_b_01.webp":g8,"../art/v05/monsters/office_staff_b_02.webp":_8,"../art/v05/monsters/office_staff_b_03.webp":v8,"../art/v05/monsters/office_staff_b_04.webp":y8,"../art/v05/monsters/office_staff_b_05.webp":b8,"../art/v05/monsters/office_staff_b_06.webp":x8,"../art/v05/monsters/office_staff_b_07.webp":S8,"../art/v05/monsters/office_staff_b_08.webp":C8,"../art/v05/monsters/office_staff_b_09.webp":w8,"../art/v05/monsters/office_staff_b_10.webp":T8,"../art/v05/monsters/office_staff_b_11.webp":E8,"../art/v05/monsters/office_staff_b_12.webp":ex,"../art/v05/monsters/ogre_bouncer_a_01.webp":tx,"../art/v05/monsters/ogre_bouncer_a_02.webp":nx,"../art/v05/monsters/ogre_bouncer_a_03.webp":rx,"../art/v05/monsters/ogre_bouncer_a_04.webp":ix,"../art/v05/monsters/ogre_bouncer_a_05.webp":ax,"../art/v05/monsters/ogre_bouncer_a_06.webp":ox,"../art/v05/monsters/ogre_bouncer_a_07.webp":sx,"../art/v05/monsters/ogre_bouncer_a_08.webp":cx,"../art/v05/monsters/ogre_bouncer_a_09.webp":lx,"../art/v05/monsters/ogre_bouncer_a_10.webp":ux,"../art/v05/monsters/ogre_bouncer_a_11.webp":dx,"../art/v05/monsters/ogre_bouncer_a_12.webp":fx,"../art/v05/monsters/ogre_bouncer_b_01.webp":px,"../art/v05/monsters/ogre_bouncer_b_02.webp":mx,"../art/v05/monsters/ogre_bouncer_b_03.webp":hx,"../art/v05/monsters/ogre_bouncer_b_04.webp":gx,"../art/v05/monsters/ogre_bouncer_b_05.webp":_x,"../art/v05/monsters/ogre_bouncer_b_06.webp":vx,"../art/v05/monsters/ogre_bouncer_b_07.webp":yx,"../art/v05/monsters/ogre_bouncer_b_08.webp":bx,"../art/v05/monsters/ogre_bouncer_b_09.webp":xx,"../art/v05/monsters/ogre_bouncer_b_10.webp":Sx,"../art/v05/monsters/ogre_bouncer_b_11.webp":Cx,"../art/v05/monsters/ogre_bouncer_b_12.webp":wx,"../art/v05/monsters/skeleton_clerk_a_01.webp":Tx,"../art/v05/monsters/skeleton_clerk_a_02.webp":Ex,"../art/v05/monsters/skeleton_clerk_a_03.webp":e5,"../art/v05/monsters/skeleton_clerk_a_04.webp":t5,"../art/v05/monsters/skeleton_clerk_a_05.webp":n5,"../art/v05/monsters/skeleton_clerk_a_06.webp":r5,"../art/v05/monsters/skeleton_clerk_a_07.webp":i5,"../art/v05/monsters/skeleton_clerk_a_08.webp":a5,"../art/v05/monsters/skeleton_clerk_a_09.webp":o5,"../art/v05/monsters/skeleton_clerk_a_10.webp":s5,"../art/v05/monsters/skeleton_clerk_a_11.webp":c5,"../art/v05/monsters/skeleton_clerk_a_12.webp":l5,"../art/v05/monsters/skeleton_clerk_b_01.webp":u5,"../art/v05/monsters/skeleton_clerk_b_02.webp":d5,"../art/v05/monsters/skeleton_clerk_b_03.webp":f5,"../art/v05/monsters/skeleton_clerk_b_04.webp":p5,"../art/v05/monsters/skeleton_clerk_b_05.webp":m5,"../art/v05/monsters/skeleton_clerk_b_06.webp":h5,"../art/v05/monsters/skeleton_clerk_b_07.webp":g5,"../art/v05/monsters/skeleton_clerk_b_08.webp":_5,"../art/v05/monsters/skeleton_clerk_b_09.webp":v5,"../art/v05/monsters/skeleton_clerk_b_10.webp":y5,"../art/v05/monsters/skeleton_clerk_b_11.webp":b5,"../art/v05/monsters/skeleton_clerk_b_12.webp":x5,"../art/v05/monsters/slime_intern_a_01.webp":S5,"../art/v05/monsters/slime_intern_a_02.webp":C5,"../art/v05/monsters/slime_intern_a_03.webp":w5,"../art/v05/monsters/slime_intern_a_04.webp":T5,"../art/v05/monsters/slime_intern_a_05.webp":E5,"../art/v05/monsters/slime_intern_a_06.webp":e7,"../art/v05/monsters/slime_intern_a_07.webp":t7,"../art/v05/monsters/slime_intern_a_08.webp":n7,"../art/v05/monsters/slime_intern_a_09.webp":r7,"../art/v05/monsters/slime_intern_a_10.webp":i7,"../art/v05/monsters/slime_intern_a_11.webp":a7,"../art/v05/monsters/slime_intern_a_12.webp":o7,"../art/v05/monsters/slime_intern_b_01.webp":s7,"../art/v05/monsters/slime_intern_b_02.webp":c7,"../art/v05/monsters/slime_intern_b_03.webp":l7,"../art/v05/monsters/slime_intern_b_04.webp":u7,"../art/v05/monsters/slime_intern_b_05.webp":d7,"../art/v05/monsters/slime_intern_b_06.webp":f7,"../art/v05/monsters/slime_intern_b_07.webp":p7,"../art/v05/monsters/slime_intern_b_08.webp":m7,"../art/v05/monsters/slime_intern_b_09.webp":h7,"../art/v05/monsters/slime_intern_b_10.webp":g7,"../art/v05/monsters/slime_intern_b_11.webp":_7,"../art/v05/monsters/slime_intern_b_12.webp":v7,"../art/v05/monsters/spider_hr_a_01.webp":y7,"../art/v05/monsters/spider_hr_a_02.webp":b7,"../art/v05/monsters/spider_hr_a_03.webp":x7,"../art/v05/monsters/spider_hr_a_04.webp":S7,"../art/v05/monsters/spider_hr_a_05.webp":C7,"../art/v05/monsters/spider_hr_a_06.webp":w7,"../art/v05/monsters/spider_hr_a_07.webp":T7,"../art/v05/monsters/spider_hr_a_08.webp":E7,"../art/v05/monsters/spider_hr_a_09.webp":e9,"../art/v05/monsters/spider_hr_a_10.webp":t9,"../art/v05/monsters/spider_hr_a_11.webp":n9,"../art/v05/monsters/spider_hr_a_12.webp":r9,"../art/v05/monsters/spider_hr_b_01.webp":i9,"../art/v05/monsters/spider_hr_b_02.webp":a9,"../art/v05/monsters/spider_hr_b_03.webp":o9,"../art/v05/monsters/spider_hr_b_04.webp":s9,"../art/v05/monsters/spider_hr_b_05.webp":c9,"../art/v05/monsters/spider_hr_b_06.webp":l9,"../art/v05/monsters/spider_hr_b_07.webp":u9,"../art/v05/monsters/spider_hr_b_08.webp":d9,"../art/v05/monsters/spider_hr_b_09.webp":f9,"../art/v05/monsters/spider_hr_b_10.webp":p9,"../art/v05/monsters/spider_hr_b_11.webp":m9,"../art/v05/monsters/spider_hr_b_12.webp":h9}),lS=(e,t)=>cS[`../art/${e}/${t}.webp`],uS={goblin_grunt:sS(`GOBLIN_GUARD`,`recover`),slime_intern:sS(`SLIME_ARCHIVIST`,`recover`),goblin_shaman:sS(`GOBLIN_KING`,`anticipate`),skeleton_clerk:sS(`SKELETON_CLERK`,`recover`),mimic_accountant:sS(`MIMIC`,`recover`),imp_marketing:sS(`GARGOYLE`,`recover`),ogre_bouncer:sS(`WARDEN`,`recover`),spider_hr:sS(`SPIDER`,`recover`)},dS={knight:sS(`WARRIOR`,`recover`),mage:sS(`MAGE`,`recover`),cleric:sS(`CLERIC`,`recover`),rogue:sS(`ROGUE`,`recover`),ranger:sS(`RANGER`,`recover`),barbarian:{sheet:`adventurers`,index:3},bard:{sheet:`adventurers`,index:10},paladin:sS(`PALADIN`,`recover`),champion_paladin:sS(`PALADIN`,`anticipate`),champion_archmage:sS(`MAGE`,`anticipate`),champion_bard:{sheet:`adventurers`,index:11}};function fS({kind:e,id:t,className:n=``,style:r}){let i=lS(e===`monster`?`monsters`:`adventurers`,t);if(i)return $.jsx(`img`,{src:i,alt:``,"aria-hidden":`true`,className:`v4-sprite ${n}`,style:r,draggable:!1});let a=(e===`monster`?uS:dS)[t]??{sheet:`employees`,index:0};return $.jsx(iS,{...a,className:`v4-sprite v4-sprite-atlas ${n}`,style:r})}function pS({defId:e,rarity:t,className:n=``}){let r=fn(e),i=lS(`icons`,`${r.icon.sheet}-${r.icon.cell}`),a=[...e].reduce((e,t)=>e*31+t.charCodeAt(0)>>>0,7)%36;return $.jsx(`span`,{className:`v4-gear-icon rarity-${t} ${n}`,children:i?$.jsx(`img`,{src:i,alt:``,"aria-hidden":`true`,draggable:!1}):$.jsx(iS,{sheet:`gear`,index:a})})}function mS({id:e,children:t}){let n=lS(`backgrounds`,e);return n?$.jsxs(`div`,{className:`v4-scene-banner`,children:[$.jsx(`img`,{src:n,alt:``,"aria-hidden":`true`,draggable:!1}),t]}):null}function hS({id:e}){let t=lS(`backgrounds`,e);return t?$.jsx(`img`,{className:`v4-bg-img`,src:t,alt:``,"aria-hidden":`true`,draggable:!1}):$.jsx(`div`,{className:`v4-bg-fallback v4-bg-${e}`,"aria-hidden":`true`})}var gS=[`gold`,`soul`,`might`,`grit`,`hustle`,`luck`,`sorcery`,`crew`,`tavern`,`blacksmith`,`floor`,`card`,`chest`,`promotion`,`lock`,`speed`],_S={gold:`🪙`,soul:`👻`,might:`💪`,grit:`🛡️`,hustle:`👟`,luck:`🍀`,sorcery:`📖`,crew:`👺`,tavern:`🍺`,blacksmith:`⚒️`,floor:`🪜`,card:`🃏`,chest:`🧰`,promotion:`💼`,lock:`🔒`,speed:`⏩`};function vS({name:e,className:t=``}){let n=lS(`icons`,`ui-${gS.indexOf(e)}`);return n?$.jsx(`img`,{className:`v4-ui-icon ${t}`,src:n,alt:``,"aria-hidden":`true`,draggable:!1}):$.jsx(`span`,{className:`v4-ui-icon v4-ui-emoji ${t}`,"aria-hidden":`true`,children:_S[e]})}function yS({rank:e}){let t=lS(`icons`,`ranks-${e-1}`);return t?$.jsx(`img`,{className:`v4-rank-badge`,src:t,alt:``,"aria-hidden":`true`}):$.jsx(`span`,{className:`v4-rank-badge v4-rank-fallback`,"aria-hidden":`true`,children:e})}var bS={throwing_stars_evo_proj:{name:`Hazard Pay Stars`,kind:`projectile`,fps:null,loop:!1,skillId:`throwing_stars`,evolved:!0,statusId:null,combo:null,element:`physical`,anchor:`center`,frames:2,parts:[`body`,`trail`]},throwing_stars_evo_impact:{name:`Hazard Pay Stars Impact`,kind:`impact`,fps:12,loop:!1,skillId:`throwing_stars`,evolved:!0,statusId:null,combo:null,element:`physical`,anchor:`center`,frames:4},fireball_evo_proj:{name:`Inferno`,kind:`projectile`,fps:null,loop:!1,skillId:`fireball`,evolved:!0,statusId:null,combo:null,element:`fire`,anchor:`center`,frames:2,parts:[`body`,`trail`]},fireball_evo_impact:{name:`Inferno Impact`,kind:`impact`,fps:12,loop:!1,skillId:`fireball`,evolved:!0,statusId:null,combo:null,element:`fire`,anchor:`center`,frames:4},chain_lightning_evo_proj:{name:`Storm Front`,kind:`projectile`,fps:null,loop:!1,skillId:`chain_lightning`,evolved:!0,statusId:null,combo:null,element:`shock`,anchor:`center`,frames:2,parts:[`body`,`trail`]},chain_lightning_evo_impact:{name:`Storm Front Impact`,kind:`impact`,fps:12,loop:!1,skillId:`chain_lightning`,evolved:!0,statusId:null,combo:null,element:`shock`,anchor:`center`,frames:4},ice_shard_evo_proj:{name:`Glacier`,kind:`projectile`,fps:null,loop:!1,skillId:`ice_shard`,evolved:!0,statusId:null,combo:null,element:`ice`,anchor:`center`,frames:2,parts:[`body`,`trail`]},ice_shard_evo_impact:{name:`Glacier Impact`,kind:`impact`,fps:12,loop:!1,skillId:`ice_shard`,evolved:!0,statusId:null,combo:null,element:`ice`,anchor:`center`,frames:4},poison_cloud_evo_proj:{name:`Toxic Workplace`,kind:`projectile`,fps:null,loop:!1,skillId:`poison_cloud`,evolved:!0,statusId:null,combo:null,element:`poison`,anchor:`center`,frames:2,parts:[`body`,`trail`]},poison_cloud_evo_impact:{name:`Toxic Workplace Impact`,kind:`impact`,fps:12,loop:!1,skillId:`poison_cloud`,evolved:!0,statusId:null,combo:null,element:`poison`,anchor:`center`,frames:4},meteor_evo_proj:{name:`Extinction Event`,kind:`projectile`,fps:null,loop:!1,skillId:`meteor`,evolved:!0,statusId:null,combo:null,element:`fire`,anchor:`center`,frames:2,parts:[`body`,`trail`]},meteor_evo_impact:{name:`Extinction Event Impact`,kind:`impact`,fps:12,loop:!1,skillId:`meteor`,evolved:!0,statusId:null,combo:null,element:`fire`,anchor:`center`,frames:4},paper_cut_evo_proj:{name:`Thousand Cuts`,kind:`projectile`,fps:null,loop:!1,skillId:`paper_cut`,evolved:!0,statusId:null,combo:null,element:`physical`,anchor:`center`,frames:2,parts:[`body`,`trail`]},paper_cut_evo_impact:{name:`Thousand Cuts Impact`,kind:`impact`,fps:12,loop:!1,skillId:`paper_cut`,evolved:!0,statusId:null,combo:null,element:`physical`,anchor:`center`,frames:4},arcane_memo_evo_proj:{name:`Mandatory Reading`,kind:`projectile`,fps:null,loop:!1,skillId:`arcane_memo`,evolved:!0,statusId:null,combo:null,element:`magic`,anchor:`center`,frames:2,parts:[`body`,`trail`]},arcane_memo_evo_impact:{name:`Mandatory Reading Impact`,kind:`impact`,fps:12,loop:!1,skillId:`arcane_memo`,evolved:!0,statusId:null,combo:null,element:`magic`,anchor:`center`,frames:4},combo_shatter:{name:`Combo Shatter`,kind:`impact`,fps:12,loop:!1,skillId:null,evolved:!1,statusId:null,combo:`shatter`,element:`ice`,anchor:`center`,frames:4},combo_chain_jump:{name:`Combo Chain Jump`,kind:`impact`,fps:12,loop:!1,skillId:null,evolved:!1,statusId:null,combo:`chain_jump`,element:`shock`,anchor:`center`,frames:4},hit_spark:{name:`Hit Spark`,kind:`impact`,fps:12,loop:!1,skillId:null,evolved:!1,statusId:null,combo:null,element:`physical`,anchor:`center`,frames:4},crit_burst:{name:`Critical Burst`,kind:`impact`,fps:12,loop:!1,skillId:null,evolved:!1,statusId:null,combo:null,element:`physical`,anchor:`center`,frames:4},heal_sparkle:{name:`Heal Sparkle`,kind:`impact`,fps:12,loop:!1,skillId:null,evolved:!1,statusId:null,combo:null,element:`magic`,anchor:`center`,frames:4},shield_bubble:{name:`Shield Bubble`,kind:`loop`,fps:8,loop:!0,skillId:null,evolved:!1,statusId:null,combo:null,element:`magic`,anchor:`torso`,frames:4},ko_puff:{name:`KO Puff`,kind:`impact`,fps:12,loop:!1,skillId:null,evolved:!1,statusId:null,combo:null,element:`physical`,anchor:`center`,frames:4},dodge_whoosh:{name:`Dodge Whoosh`,kind:`impact`,fps:12,loop:!1,skillId:null,evolved:!1,statusId:null,combo:null,element:`physical`,anchor:`center`,frames:4},status_burn:{name:`Burn`,kind:`loop`,fps:8,loop:!0,skillId:null,evolved:!1,statusId:`burn`,combo:null,element:`fire`,anchor:`torso`,frames:4},status_freeze:{name:`Freeze`,kind:`loop`,fps:8,loop:!0,skillId:null,evolved:!1,statusId:`freeze`,combo:null,element:`ice`,anchor:`torso`,frames:4},status_shock:{name:`Shock`,kind:`loop`,fps:8,loop:!0,skillId:null,evolved:!1,statusId:`shock`,combo:null,element:`shock`,anchor:`torso`,frames:4},status_poison:{name:`Poison`,kind:`loop`,fps:8,loop:!0,skillId:null,evolved:!1,statusId:`poison`,combo:null,element:`poison`,anchor:`torso`,frames:4},status_bleed:{name:`Bleed`,kind:`loop`,fps:8,loop:!0,skillId:null,evolved:!1,statusId:`bleed`,combo:null,element:`physical`,anchor:`torso`,frames:4},status_weaken:{name:`Weaken`,kind:`loop`,fps:8,loop:!0,skillId:null,evolved:!1,statusId:null,combo:null,element:`magic`,anchor:`torso`,frames:4}},xS=Object.keys(bS),SS=[`hit_spark`,`crit_burst`,`heal_sparkle`,`shield_bubble`,`ko_puff`,`dodge_whoosh`],CS=e=>xS.find(t=>e(bS[t],t)),wS={evolvedProjectile:e=>CS(t=>t.kind===`projectile`&&t.evolved&&t.skillId===e),evolvedImpact:e=>CS(t=>t.kind===`impact`&&t.evolved&&t.skillId===e),statusLoop:e=>CS((t,n)=>t.kind===`loop`&&(t.statusId===e||n===`status_${e}`)),combo:e=>CS(t=>t.combo===e),generic:e=>SS.includes(e)&&bS[e]?e:void 0},TS=Object.assign({"../art/v05/adventurers/barbarian_2.webp":Ef,"../art/v05/adventurers/bard_2.webp":ep,"../art/v05/adventurers/cleric_2.webp":tp,"../art/v05/adventurers/knight_2.webp":np,"../art/v05/adventurers/mage_2.webp":rp,"../art/v05/adventurers/paladin_2.webp":ip,"../art/v05/adventurers/ranger_2.webp":ap,"../art/v05/adventurers/rogue_2.webp":op,"../art/v05/backgrounds/boss_final.webp":sp,"../art/v05/backgrounds/boss_mid.webp":cp,"../art/v05/backgrounds/boss_mini.webp":lp,"../art/v05/backgrounds/company_map.webp":up,"../art/v05/boards/basement.webp":dp,"../art/v05/boards/crypt.webp":fp,"../art/v05/boards/foundry.webp":V,"../art/v05/boards/sewer.webp":H,"../art/v05/boards/tower.webp":pp,"../art/v05/boards/vault.webp":mp,"../art/v05/characters/barbarian_a_01.webp":hp,"../art/v05/characters/barbarian_a_02.webp":gp,"../art/v05/characters/barbarian_a_03.webp":_p,"../art/v05/characters/barbarian_a_04.webp":vp,"../art/v05/characters/barbarian_a_05.webp":yp,"../art/v05/characters/barbarian_a_06.webp":bp,"../art/v05/characters/barbarian_a_07.webp":xp,"../art/v05/characters/barbarian_a_08.webp":Sp,"../art/v05/characters/barbarian_a_09.webp":Cp,"../art/v05/characters/barbarian_a_10.webp":wp,"../art/v05/characters/barbarian_a_11.webp":Tp,"../art/v05/characters/barbarian_a_12.webp":Ep,"../art/v05/characters/barbarian_b_01.webp":em,"../art/v05/characters/barbarian_b_02.webp":tm,"../art/v05/characters/barbarian_b_03.webp":nm,"../art/v05/characters/barbarian_b_04.webp":rm,"../art/v05/characters/barbarian_b_05.webp":im,"../art/v05/characters/barbarian_b_06.webp":am,"../art/v05/characters/barbarian_b_07.webp":om,"../art/v05/characters/barbarian_b_08.webp":sm,"../art/v05/characters/barbarian_b_09.webp":cm,"../art/v05/characters/barbarian_b_10.webp":lm,"../art/v05/characters/barbarian_b_11.webp":um,"../art/v05/characters/barbarian_b_12.webp":dm,"../art/v05/characters/bard_a_01.webp":fm,"../art/v05/characters/bard_a_02.webp":pm,"../art/v05/characters/bard_a_03.webp":mm,"../art/v05/characters/bard_a_04.webp":hm,"../art/v05/characters/bard_a_05.webp":gm,"../art/v05/characters/bard_a_06.webp":_m,"../art/v05/characters/bard_a_07.webp":vm,"../art/v05/characters/bard_a_08.webp":ym,"../art/v05/characters/bard_a_09.webp":bm,"../art/v05/characters/bard_a_10.webp":xm,"../art/v05/characters/bard_a_11.webp":Sm,"../art/v05/characters/bard_a_12.webp":Cm,"../art/v05/characters/bard_b_01.webp":wm,"../art/v05/characters/bard_b_02.webp":Tm,"../art/v05/characters/bard_b_03.webp":Em,"../art/v05/characters/bard_b_04.webp":eh,"../art/v05/characters/bard_b_05.webp":th,"../art/v05/characters/bard_b_06.webp":nh,"../art/v05/characters/bard_b_07.webp":rh,"../art/v05/characters/bard_b_08.webp":ih,"../art/v05/characters/bard_b_09.webp":ah,"../art/v05/characters/bard_b_10.webp":oh,"../art/v05/characters/bard_b_11.webp":sh,"../art/v05/characters/bard_b_12.webp":ch,"../art/v05/characters/cleric_a_01.webp":lh,"../art/v05/characters/cleric_a_02.webp":uh,"../art/v05/characters/cleric_a_03.webp":dh,"../art/v05/characters/cleric_a_04.webp":fh,"../art/v05/characters/cleric_a_05.webp":ph,"../art/v05/characters/cleric_a_06.webp":mh,"../art/v05/characters/cleric_a_07.webp":hh,"../art/v05/characters/cleric_a_08.webp":gh,"../art/v05/characters/cleric_a_09.webp":_h,"../art/v05/characters/cleric_a_10.webp":vh,"../art/v05/characters/cleric_a_11.webp":yh,"../art/v05/characters/cleric_a_12.webp":bh,"../art/v05/characters/cleric_b_01.webp":xh,"../art/v05/characters/cleric_b_02.webp":Sh,"../art/v05/characters/cleric_b_03.webp":Ch,"../art/v05/characters/cleric_b_04.webp":wh,"../art/v05/characters/cleric_b_05.webp":Th,"../art/v05/characters/cleric_b_06.webp":Eh,"../art/v05/characters/cleric_b_07.webp":eg,"../art/v05/characters/cleric_b_08.webp":tg,"../art/v05/characters/cleric_b_09.webp":ng,"../art/v05/characters/cleric_b_10.webp":rg,"../art/v05/characters/cleric_b_11.webp":ig,"../art/v05/characters/cleric_b_12.webp":ag,"../art/v05/characters/knight_a_01.webp":og,"../art/v05/characters/knight_a_02.webp":sg,"../art/v05/characters/knight_a_03.webp":cg,"../art/v05/characters/knight_a_04.webp":lg,"../art/v05/characters/knight_a_05.webp":ug,"../art/v05/characters/knight_a_06.webp":dg,"../art/v05/characters/knight_a_07.webp":fg,"../art/v05/characters/knight_a_08.webp":pg,"../art/v05/characters/knight_a_09.webp":mg,"../art/v05/characters/knight_a_10.webp":hg,"../art/v05/characters/knight_a_11.webp":gg,"../art/v05/characters/knight_a_12.webp":_g,"../art/v05/characters/knight_b_01.webp":vg,"../art/v05/characters/knight_b_02.webp":yg,"../art/v05/characters/knight_b_03.webp":bg,"../art/v05/characters/knight_b_04.webp":xg,"../art/v05/characters/knight_b_05.webp":Sg,"../art/v05/characters/knight_b_06.webp":Cg,"../art/v05/characters/knight_b_07.webp":wg,"../art/v05/characters/knight_b_08.webp":Tg,"../art/v05/characters/knight_b_09.webp":Eg,"../art/v05/characters/knight_b_10.webp":e_,"../art/v05/characters/knight_b_11.webp":t_,"../art/v05/characters/knight_b_12.webp":n_,"../art/v05/characters/mage_a_01.webp":r_,"../art/v05/characters/mage_a_02.webp":i_,"../art/v05/characters/mage_a_03.webp":a_,"../art/v05/characters/mage_a_04.webp":o_,"../art/v05/characters/mage_a_05.webp":s_,"../art/v05/characters/mage_a_06.webp":c_,"../art/v05/characters/mage_a_07.webp":l_,"../art/v05/characters/mage_a_08.webp":u_,"../art/v05/characters/mage_a_09.webp":d_,"../art/v05/characters/mage_a_10.webp":f_,"../art/v05/characters/mage_a_11.webp":p_,"../art/v05/characters/mage_a_12.webp":m_,"../art/v05/characters/mage_b_01.webp":h_,"../art/v05/characters/mage_b_02.webp":g_,"../art/v05/characters/mage_b_03.webp":__,"../art/v05/characters/mage_b_04.webp":v_,"../art/v05/characters/mage_b_05.webp":y_,"../art/v05/characters/mage_b_06.webp":b_,"../art/v05/characters/mage_b_07.webp":x_,"../art/v05/characters/mage_b_08.webp":S_,"../art/v05/characters/mage_b_09.webp":C_,"../art/v05/characters/mage_b_10.webp":w_,"../art/v05/characters/mage_b_11.webp":T_,"../art/v05/characters/mage_b_12.webp":E_,"../art/v05/characters/paladin_a_01.webp":e1,"../art/v05/characters/paladin_a_02.webp":t1,"../art/v05/characters/paladin_a_03.webp":n1,"../art/v05/characters/paladin_a_04.webp":r1,"../art/v05/characters/paladin_a_05.webp":i1,"../art/v05/characters/paladin_a_06.webp":a1,"../art/v05/characters/paladin_a_07.webp":o1,"../art/v05/characters/paladin_a_08.webp":s1,"../art/v05/characters/paladin_a_09.webp":c1,"../art/v05/characters/paladin_a_10.webp":l1,"../art/v05/characters/paladin_a_11.webp":u1,"../art/v05/characters/paladin_a_12.webp":d1,"../art/v05/characters/paladin_b_01.webp":f1,"../art/v05/characters/paladin_b_02.webp":p1,"../art/v05/characters/paladin_b_03.webp":m1,"../art/v05/characters/paladin_b_04.webp":h1,"../art/v05/characters/paladin_b_05.webp":U,"../art/v05/characters/paladin_b_06.webp":g1,"../art/v05/characters/paladin_b_07.webp":_1,"../art/v05/characters/paladin_b_08.webp":v1,"../art/v05/characters/paladin_b_09.webp":y1,"../art/v05/characters/paladin_b_10.webp":b1,"../art/v05/characters/paladin_b_11.webp":x1,"../art/v05/characters/paladin_b_12.webp":S1,"../art/v05/characters/ranger_a_01.webp":C1,"../art/v05/characters/ranger_a_02.webp":w1,"../art/v05/characters/ranger_a_03.webp":T1,"../art/v05/characters/ranger_a_04.webp":E1,"../art/v05/characters/ranger_a_05.webp":e0,"../art/v05/characters/ranger_a_06.webp":t0,"../art/v05/characters/ranger_a_07.webp":n0,"../art/v05/characters/ranger_a_08.webp":r0,"../art/v05/characters/ranger_a_09.webp":i0,"../art/v05/characters/ranger_a_10.webp":a0,"../art/v05/characters/ranger_a_11.webp":o0,"../art/v05/characters/ranger_a_12.webp":s0,"../art/v05/characters/ranger_b_01.webp":c0,"../art/v05/characters/ranger_b_02.webp":l0,"../art/v05/characters/ranger_b_03.webp":u0,"../art/v05/characters/ranger_b_04.webp":d0,"../art/v05/characters/ranger_b_05.webp":f0,"../art/v05/characters/ranger_b_06.webp":p0,"../art/v05/characters/ranger_b_07.webp":m0,"../art/v05/characters/ranger_b_08.webp":h0,"../art/v05/characters/ranger_b_09.webp":g0,"../art/v05/characters/ranger_b_10.webp":_0,"../art/v05/characters/ranger_b_11.webp":v0,"../art/v05/characters/ranger_b_12.webp":y0,"../art/v05/characters/rogue_a_01.webp":b0,"../art/v05/characters/rogue_a_02.webp":x0,"../art/v05/characters/rogue_a_03.webp":S0,"../art/v05/characters/rogue_a_04.webp":C0,"../art/v05/characters/rogue_a_05.webp":w0,"../art/v05/characters/rogue_a_06.webp":T0,"../art/v05/characters/rogue_a_07.webp":E0,"../art/v05/characters/rogue_a_08.webp":ev,"../art/v05/characters/rogue_a_09.webp":tv,"../art/v05/characters/rogue_a_10.webp":nv,"../art/v05/characters/rogue_a_11.webp":W,"../art/v05/characters/rogue_a_12.webp":rv,"../art/v05/characters/rogue_b_01.webp":iv,"../art/v05/characters/rogue_b_02.webp":av,"../art/v05/characters/rogue_b_03.webp":ov,"../art/v05/characters/rogue_b_04.webp":sv,"../art/v05/characters/rogue_b_05.webp":cv,"../art/v05/characters/rogue_b_06.webp":lv,"../art/v05/characters/rogue_b_07.webp":uv,"../art/v05/characters/rogue_b_08.webp":dv,"../art/v05/characters/rogue_b_09.webp":fv,"../art/v05/characters/rogue_b_10.webp":pv,"../art/v05/characters/rogue_b_11.webp":mv,"../art/v05/characters/rogue_b_12.webp":hv,"../art/v05/characters/special_a_01.webp":gv,"../art/v05/characters/special_a_02.webp":_v,"../art/v05/characters/special_a_03.webp":vv,"../art/v05/characters/special_a_04.webp":yv,"../art/v05/characters/special_a_05.webp":bv,"../art/v05/characters/special_a_06.webp":xv,"../art/v05/characters/special_a_07.webp":Sv,"../art/v05/characters/special_a_08.webp":Cv,"../art/v05/characters/special_a_09.webp":wv,"../art/v05/characters/special_a_10.webp":Tv,"../art/v05/characters/special_a_11.webp":Ev,"../art/v05/characters/special_a_12.webp":ey,"../art/v05/characters/special_b_01.webp":ty,"../art/v05/characters/special_b_02.webp":ny,"../art/v05/characters/special_b_03.webp":ry,"../art/v05/characters/special_b_04.webp":iy,"../art/v05/characters/special_b_05.webp":ay,"../art/v05/characters/special_b_06.webp":oy,"../art/v05/characters/special_b_07.webp":sy,"../art/v05/characters/special_b_08.webp":cy,"../art/v05/characters/special_b_09.webp":ly,"../art/v05/characters/special_b_10.webp":uy,"../art/v05/characters/special_b_11.webp":dy,"../art/v05/characters/special_b_12.webp":fy,"../art/v05/effects/arcane_memo.webp":py,"../art/v05/effects/chain_lightning.webp":my,"../art/v05/effects/fireball.webp":hy,"../art/v05/effects/ice_shard.webp":gy,"../art/v05/effects/meteor.webp":_y,"../art/v05/effects/paper_cut.webp":vy,"../art/v05/effects/poison_cloud.webp":yy,"../art/v05/effects/throwing_stars.webp":by,"../art/v05/fx/arcane_memo_evo_impact.webp":xy,"../art/v05/fx/arcane_memo_evo_proj.webp":Sy,"../art/v05/fx/chain_lightning_evo_impact.webp":Cy,"../art/v05/fx/chain_lightning_evo_proj.webp":wy,"../art/v05/fx/combo_chain_jump.webp":G,"../art/v05/fx/combo_shatter.webp":K,"../art/v05/fx/crit_burst.webp":q,"../art/v05/fx/dodge_whoosh.webp":J,"../art/v05/fx/fireball_evo_impact.webp":Y,"../art/v05/fx/fireball_evo_proj.webp":Ty,"../art/v05/fx/heal_sparkle.webp":Ey,"../art/v05/fx/hit_spark.webp":e2,"../art/v05/fx/ice_shard_evo_impact.webp":t2,"../art/v05/fx/ice_shard_evo_proj.webp":n2,"../art/v05/fx/ko_puff.webp":r2,"../art/v05/fx/meteor_evo_impact.webp":i2,"../art/v05/fx/meteor_evo_proj.webp":a2,"../art/v05/fx/paper_cut_evo_impact.webp":o2,"../art/v05/fx/paper_cut_evo_proj.webp":s2,"../art/v05/fx/poison_cloud_evo_impact.webp":c2,"../art/v05/fx/poison_cloud_evo_proj.webp":l2,"../art/v05/fx/shield_bubble.webp":u2,"../art/v05/fx/status_bleed.webp":d2,"../art/v05/fx/status_burn.webp":f2,"../art/v05/fx/status_freeze.webp":p2,"../art/v05/fx/status_poison.webp":m2,"../art/v05/fx/status_shock.webp":h2,"../art/v05/fx/status_weaken.webp":g2,"../art/v05/fx/throwing_stars_evo_impact.webp":_2,"../art/v05/fx/throwing_stars_evo_proj.webp":v2,"../art/v05/icons/board-0.webp":y2,"../art/v05/icons/board-1.webp":b2,"../art/v05/icons/board-10.webp":x2,"../art/v05/icons/board-11.webp":S2,"../art/v05/icons/board-12.webp":C2,"../art/v05/icons/board-13.webp":w2,"../art/v05/icons/board-14.webp":T2,"../art/v05/icons/board-15.webp":E2,"../art/v05/icons/board-2.webp":e4,"../art/v05/icons/board-3.webp":t4,"../art/v05/icons/board-4.webp":n4,"../art/v05/icons/board-5.webp":r4,"../art/v05/icons/board-6.webp":i4,"../art/v05/icons/board-7.webp":a4,"../art/v05/icons/board-8.webp":o4,"../art/v05/icons/board-9.webp":s4,"../art/v05/icons/traps-0.webp":c4,"../art/v05/icons/traps-1.webp":l4,"../art/v05/icons/traps-10.webp":u4,"../art/v05/icons/traps-2.webp":d4,"../art/v05/icons/traps-3.webp":f4,"../art/v05/icons/traps-4.webp":p4,"../art/v05/icons/traps-5.webp":m4,"../art/v05/icons/traps-6.webp":h4,"../art/v05/icons/traps-7.webp":g4,"../art/v05/icons/traps-8.webp":_4,"../art/v05/icons/traps-9.webp":v4,"../art/v05/monsters/goblin_grunt_a_01.webp":y4,"../art/v05/monsters/goblin_grunt_a_02.webp":b4,"../art/v05/monsters/goblin_grunt_a_03.webp":x4,"../art/v05/monsters/goblin_grunt_a_04.webp":S4,"../art/v05/monsters/goblin_grunt_a_05.webp":C4,"../art/v05/monsters/goblin_grunt_a_06.webp":w4,"../art/v05/monsters/goblin_grunt_a_07.webp":T4,"../art/v05/monsters/goblin_grunt_a_08.webp":E4,"../art/v05/monsters/goblin_grunt_a_09.webp":e3,"../art/v05/monsters/goblin_grunt_a_10.webp":t3,"../art/v05/monsters/goblin_grunt_a_11.webp":n3,"../art/v05/monsters/goblin_grunt_a_12.webp":r3,"../art/v05/monsters/goblin_grunt_b_01.webp":i3,"../art/v05/monsters/goblin_grunt_b_02.webp":a3,"../art/v05/monsters/goblin_grunt_b_03.webp":o3,"../art/v05/monsters/goblin_grunt_b_04.webp":s3,"../art/v05/monsters/goblin_grunt_b_05.webp":c3,"../art/v05/monsters/goblin_grunt_b_06.webp":l3,"../art/v05/monsters/goblin_grunt_b_07.webp":u3,"../art/v05/monsters/goblin_grunt_b_08.webp":X,"../art/v05/monsters/goblin_grunt_b_09.webp":d3,"../art/v05/monsters/goblin_grunt_b_10.webp":f3,"../art/v05/monsters/goblin_grunt_b_11.webp":p3,"../art/v05/monsters/goblin_grunt_b_12.webp":m3,"../art/v05/monsters/goblin_shaman_a_01.webp":h3,"../art/v05/monsters/goblin_shaman_a_02.webp":g3,"../art/v05/monsters/goblin_shaman_a_03.webp":_3,"../art/v05/monsters/goblin_shaman_a_04.webp":v3,"../art/v05/monsters/goblin_shaman_a_05.webp":y3,"../art/v05/monsters/goblin_shaman_a_06.webp":b3,"../art/v05/monsters/goblin_shaman_a_07.webp":x3,"../art/v05/monsters/goblin_shaman_a_08.webp":S3,"../art/v05/monsters/goblin_shaman_a_09.webp":C3,"../art/v05/monsters/goblin_shaman_a_10.webp":w3,"../art/v05/monsters/goblin_shaman_a_11.webp":T3,"../art/v05/monsters/goblin_shaman_a_12.webp":E3,"../art/v05/monsters/goblin_shaman_b_01.webp":e6,"../art/v05/monsters/goblin_shaman_b_02.webp":t6,"../art/v05/monsters/goblin_shaman_b_03.webp":n6,"../art/v05/monsters/goblin_shaman_b_04.webp":r6,"../art/v05/monsters/goblin_shaman_b_05.webp":i6,"../art/v05/monsters/goblin_shaman_b_06.webp":a6,"../art/v05/monsters/goblin_shaman_b_07.webp":o6,"../art/v05/monsters/goblin_shaman_b_08.webp":s6,"../art/v05/monsters/goblin_shaman_b_09.webp":c6,"../art/v05/monsters/goblin_shaman_b_10.webp":l6,"../art/v05/monsters/goblin_shaman_b_11.webp":Z,"../art/v05/monsters/goblin_shaman_b_12.webp":u6,"../art/v05/monsters/imp_marketing_a_01.webp":d6,"../art/v05/monsters/imp_marketing_a_02.webp":f6,"../art/v05/monsters/imp_marketing_a_03.webp":p6,"../art/v05/monsters/imp_marketing_a_04.webp":m6,"../art/v05/monsters/imp_marketing_a_05.webp":h6,"../art/v05/monsters/imp_marketing_a_06.webp":g6,"../art/v05/monsters/imp_marketing_a_07.webp":_6,"../art/v05/monsters/imp_marketing_a_08.webp":v6,"../art/v05/monsters/imp_marketing_a_09.webp":y6,"../art/v05/monsters/imp_marketing_a_10.webp":b6,"../art/v05/monsters/imp_marketing_a_11.webp":x6,"../art/v05/monsters/imp_marketing_a_12.webp":S6,"../art/v05/monsters/imp_marketing_b_01.webp":Q,"../art/v05/monsters/imp_marketing_b_02.webp":C6,"../art/v05/monsters/imp_marketing_b_03.webp":w6,"../art/v05/monsters/imp_marketing_b_04.webp":T6,"../art/v05/monsters/imp_marketing_b_05.webp":E6,"../art/v05/monsters/imp_marketing_b_06.webp":eb,"../art/v05/monsters/imp_marketing_b_07.webp":tb,"../art/v05/monsters/imp_marketing_b_08.webp":nb,"../art/v05/monsters/imp_marketing_b_09.webp":rb,"../art/v05/monsters/imp_marketing_b_10.webp":ib,"../art/v05/monsters/imp_marketing_b_11.webp":ab,"../art/v05/monsters/imp_marketing_b_12.webp":ob,"../art/v05/monsters/mimic_accountant_a_01.webp":sb,"../art/v05/monsters/mimic_accountant_a_02.webp":cb,"../art/v05/monsters/mimic_accountant_a_03.webp":lb,"../art/v05/monsters/mimic_accountant_a_04.webp":ub,"../art/v05/monsters/mimic_accountant_a_05.webp":db,"../art/v05/monsters/mimic_accountant_a_06.webp":fb,"../art/v05/monsters/mimic_accountant_a_07.webp":pb,"../art/v05/monsters/mimic_accountant_a_08.webp":mb,"../art/v05/monsters/mimic_accountant_a_09.webp":hb,"../art/v05/monsters/mimic_accountant_a_10.webp":gb,"../art/v05/monsters/mimic_accountant_a_11.webp":_b,"../art/v05/monsters/mimic_accountant_a_12.webp":vb,"../art/v05/monsters/mimic_accountant_b_01.webp":yb,"../art/v05/monsters/mimic_accountant_b_02.webp":bb,"../art/v05/monsters/mimic_accountant_b_03.webp":xb,"../art/v05/monsters/mimic_accountant_b_04.webp":Sb,"../art/v05/monsters/mimic_accountant_b_05.webp":Cb,"../art/v05/monsters/mimic_accountant_b_06.webp":wb,"../art/v05/monsters/mimic_accountant_b_07.webp":Tb,"../art/v05/monsters/mimic_accountant_b_08.webp":Eb,"../art/v05/monsters/mimic_accountant_b_09.webp":e8,"../art/v05/monsters/mimic_accountant_b_10.webp":t8,"../art/v05/monsters/mimic_accountant_b_11.webp":n8,"../art/v05/monsters/mimic_accountant_b_12.webp":r8,"../art/v05/monsters/office_staff_a_01.webp":i8,"../art/v05/monsters/office_staff_a_02.webp":a8,"../art/v05/monsters/office_staff_a_03.webp":o8,"../art/v05/monsters/office_staff_a_04.webp":s8,"../art/v05/monsters/office_staff_a_05.webp":c8,"../art/v05/monsters/office_staff_a_06.webp":l8,"../art/v05/monsters/office_staff_a_07.webp":u8,"../art/v05/monsters/office_staff_a_08.webp":d8,"../art/v05/monsters/office_staff_a_09.webp":f8,"../art/v05/monsters/office_staff_a_10.webp":p8,"../art/v05/monsters/office_staff_a_11.webp":m8,"../art/v05/monsters/office_staff_a_12.webp":h8,"../art/v05/monsters/office_staff_b_01.webp":g8,"../art/v05/monsters/office_staff_b_02.webp":_8,"../art/v05/monsters/office_staff_b_03.webp":v8,"../art/v05/monsters/office_staff_b_04.webp":y8,"../art/v05/monsters/office_staff_b_05.webp":b8,"../art/v05/monsters/office_staff_b_06.webp":x8,"../art/v05/monsters/office_staff_b_07.webp":S8,"../art/v05/monsters/office_staff_b_08.webp":C8,"../art/v05/monsters/office_staff_b_09.webp":w8,"../art/v05/monsters/office_staff_b_10.webp":T8,"../art/v05/monsters/office_staff_b_11.webp":E8,"../art/v05/monsters/office_staff_b_12.webp":ex,"../art/v05/monsters/ogre_bouncer_a_01.webp":tx,"../art/v05/monsters/ogre_bouncer_a_02.webp":nx,"../art/v05/monsters/ogre_bouncer_a_03.webp":rx,"../art/v05/monsters/ogre_bouncer_a_04.webp":ix,"../art/v05/monsters/ogre_bouncer_a_05.webp":ax,"../art/v05/monsters/ogre_bouncer_a_06.webp":ox,"../art/v05/monsters/ogre_bouncer_a_07.webp":sx,"../art/v05/monsters/ogre_bouncer_a_08.webp":cx,"../art/v05/monsters/ogre_bouncer_a_09.webp":lx,"../art/v05/monsters/ogre_bouncer_a_10.webp":ux,"../art/v05/monsters/ogre_bouncer_a_11.webp":dx,"../art/v05/monsters/ogre_bouncer_a_12.webp":fx,"../art/v05/monsters/ogre_bouncer_b_01.webp":px,"../art/v05/monsters/ogre_bouncer_b_02.webp":mx,"../art/v05/monsters/ogre_bouncer_b_03.webp":hx,"../art/v05/monsters/ogre_bouncer_b_04.webp":gx,"../art/v05/monsters/ogre_bouncer_b_05.webp":_x,"../art/v05/monsters/ogre_bouncer_b_06.webp":vx,"../art/v05/monsters/ogre_bouncer_b_07.webp":yx,"../art/v05/monsters/ogre_bouncer_b_08.webp":bx,"../art/v05/monsters/ogre_bouncer_b_09.webp":xx,"../art/v05/monsters/ogre_bouncer_b_10.webp":Sx,"../art/v05/monsters/ogre_bouncer_b_11.webp":Cx,"../art/v05/monsters/ogre_bouncer_b_12.webp":wx,"../art/v05/monsters/skeleton_clerk_a_01.webp":Tx,"../art/v05/monsters/skeleton_clerk_a_02.webp":Ex,"../art/v05/monsters/skeleton_clerk_a_03.webp":e5,"../art/v05/monsters/skeleton_clerk_a_04.webp":t5,"../art/v05/monsters/skeleton_clerk_a_05.webp":n5,"../art/v05/monsters/skeleton_clerk_a_06.webp":r5,"../art/v05/monsters/skeleton_clerk_a_07.webp":i5,"../art/v05/monsters/skeleton_clerk_a_08.webp":a5,"../art/v05/monsters/skeleton_clerk_a_09.webp":o5,"../art/v05/monsters/skeleton_clerk_a_10.webp":s5,"../art/v05/monsters/skeleton_clerk_a_11.webp":c5,"../art/v05/monsters/skeleton_clerk_a_12.webp":l5,"../art/v05/monsters/skeleton_clerk_b_01.webp":u5,"../art/v05/monsters/skeleton_clerk_b_02.webp":d5,"../art/v05/monsters/skeleton_clerk_b_03.webp":f5,"../art/v05/monsters/skeleton_clerk_b_04.webp":p5,"../art/v05/monsters/skeleton_clerk_b_05.webp":m5,"../art/v05/monsters/skeleton_clerk_b_06.webp":h5,"../art/v05/monsters/skeleton_clerk_b_07.webp":g5,"../art/v05/monsters/skeleton_clerk_b_08.webp":_5,"../art/v05/monsters/skeleton_clerk_b_09.webp":v5,"../art/v05/monsters/skeleton_clerk_b_10.webp":y5,"../art/v05/monsters/skeleton_clerk_b_11.webp":b5,"../art/v05/monsters/skeleton_clerk_b_12.webp":x5,"../art/v05/monsters/slime_intern_a_01.webp":S5,"../art/v05/monsters/slime_intern_a_02.webp":C5,"../art/v05/monsters/slime_intern_a_03.webp":w5,"../art/v05/monsters/slime_intern_a_04.webp":T5,"../art/v05/monsters/slime_intern_a_05.webp":E5,"../art/v05/monsters/slime_intern_a_06.webp":e7,"../art/v05/monsters/slime_intern_a_07.webp":t7,"../art/v05/monsters/slime_intern_a_08.webp":n7,"../art/v05/monsters/slime_intern_a_09.webp":r7,"../art/v05/monsters/slime_intern_a_10.webp":i7,"../art/v05/monsters/slime_intern_a_11.webp":a7,"../art/v05/monsters/slime_intern_a_12.webp":o7,"../art/v05/monsters/slime_intern_b_01.webp":s7,"../art/v05/monsters/slime_intern_b_02.webp":c7,"../art/v05/monsters/slime_intern_b_03.webp":l7,"../art/v05/monsters/slime_intern_b_04.webp":u7,"../art/v05/monsters/slime_intern_b_05.webp":d7,"../art/v05/monsters/slime_intern_b_06.webp":f7,"../art/v05/monsters/slime_intern_b_07.webp":p7,"../art/v05/monsters/slime_intern_b_08.webp":m7,"../art/v05/monsters/slime_intern_b_09.webp":h7,"../art/v05/monsters/slime_intern_b_10.webp":g7,"../art/v05/monsters/slime_intern_b_11.webp":_7,"../art/v05/monsters/slime_intern_b_12.webp":v7,"../art/v05/monsters/spider_hr_a_01.webp":y7,"../art/v05/monsters/spider_hr_a_02.webp":b7,"../art/v05/monsters/spider_hr_a_03.webp":x7,"../art/v05/monsters/spider_hr_a_04.webp":S7,"../art/v05/monsters/spider_hr_a_05.webp":C7,"../art/v05/monsters/spider_hr_a_06.webp":w7,"../art/v05/monsters/spider_hr_a_07.webp":T7,"../art/v05/monsters/spider_hr_a_08.webp":E7,"../art/v05/monsters/spider_hr_a_09.webp":e9,"../art/v05/monsters/spider_hr_a_10.webp":t9,"../art/v05/monsters/spider_hr_a_11.webp":n9,"../art/v05/monsters/spider_hr_a_12.webp":r9,"../art/v05/monsters/spider_hr_b_01.webp":i9,"../art/v05/monsters/spider_hr_b_02.webp":a9,"../art/v05/monsters/spider_hr_b_03.webp":o9,"../art/v05/monsters/spider_hr_b_04.webp":s9,"../art/v05/monsters/spider_hr_b_05.webp":c9,"../art/v05/monsters/spider_hr_b_06.webp":l9,"../art/v05/monsters/spider_hr_b_07.webp":u9,"../art/v05/monsters/spider_hr_b_08.webp":d9,"../art/v05/monsters/spider_hr_b_09.webp":f9,"../art/v05/monsters/spider_hr_b_10.webp":p9,"../art/v05/monsters/spider_hr_b_11.webp":m9,"../art/v05/monsters/spider_hr_b_12.webp":h9}),ES=(e,t)=>TS[`../art/v05/${e}/${t}.webp`],eC={start:0,minion_room:1,trap:2,vault:3,campfire:4,shrine:5,build:6,card_shrine:7,memo:8,corridor:9,mini:10,mid:11,final:12,die:13,alarm:14,sack:15},tC={start:`🚪`,minion_room:`🛡️`,trap:`⚠️`,vault:`💰`,campfire:`🔥`,shrine:`⛩️`,build:`🔨`,card_shrine:`🃏`,memo:`✉️`,corridor:`▫️`,mini:`👹`,mid:`👺`,final:`💀`,die:`🎲`,alarm:`🔔`,sack:`💰`},nC={spikes:0,fire_jet:1,ice_floor:2,lightning_rod:3,poison_gas:4,net:5},rC={spikes:`📌`,fire_jet:`🔥`,ice_floor:`🧊`,lightning_rod:`⚡`,poison_gas:`☠️`,net:`🕸️`},iC={burn:6,freeze:7,shock:8,poison:9,bleed:10},aC={burn:`🔥`,freeze:`❄️`,shock:`⚡`,poison:`🧪`,bleed:`🩸`},oC={throwing_stars:`✴️`,fireball:`🔥`,chain_lightning:`⚡`,ice_shard:`🧊`,poison_cloud:`☁️`,meteor:`☄️`,paper_cut:`📄`,arcane_memo:`📜`},sC=e=>e.replace(/_/g,` `),cC=e=>ES(`characters`,e),lC=e=>ES(`monsters`,e),uC=e=>ES(`adventurers`,e),dC=e=>ES(`fx`,e),fC=e=>ES(`effects`,e),pC=e=>eC[e]===void 0?void 0:ES(`icons`,`board-${eC[e]}`),mC=e=>nC[e]===void 0?void 0:ES(`icons`,`traps-${nC[e]}`),hC=e=>iC[e]===void 0?void 0:ES(`icons`,`traps-${iC[e]}`),gC=e=>ES(`boards`,e),_C=e=>ES(`backgrounds`,`boss_${e}`);function vC({look:e,classId:t,pose:n=`idle`,className:r=``,style:i}){let a=e?cC(e):void 0;if(a)return $.jsx(`div`,{className:`v5-char v5-char-${n} ${r}`,"data-pose":n,"data-look":e,"aria-hidden":`true`,style:{width:`100%`,aspectRatio:`1`,backgroundImage:`url("${a}")`,backgroundRepeat:`no-repeat`,backgroundSize:`200% 100%`,backgroundPosition:n===`action`?`100% 0%`:`0% 0%`,...i}});let o=e?uC(e):void 0;return $.jsx(`div`,{className:`v5-char v5-char-fallback ${r}`,"data-pose":n,"data-look":e??t,"aria-hidden":`true`,style:{width:`100%`,aspectRatio:`1`,...i},children:o?$.jsx(`img`,{className:`v4-sprite`,src:o,alt:``,draggable:!1}):$.jsx(fS,{kind:`adventurer`,id:t})})}function yC({url:e,look:t,pose:n,kind:r,className:i,style:a}){return $.jsx(`div`,{className:`${r} ${r}-${n} ${i}`,"data-pose":n,"data-look":t,"aria-hidden":`true`,style:{width:`100%`,aspectRatio:`1`,backgroundImage:`url("${e}")`,backgroundRepeat:`no-repeat`,backgroundSize:`200% 100%`,backgroundPosition:n===`action`?`100% 0%`:`0% 0%`,...a}})}function bC({look:e,type:t,pose:n=`idle`,className:r=``,style:i}){let a=e?lC(e):void 0;return a?$.jsx(yC,{url:a,look:e,pose:n,kind:`v5-mon`,className:r,style:i}):$.jsx(`div`,{className:`v5-mon v5-mon-fallback ${r}`,"data-pose":n,"data-look":e??t,"aria-hidden":`true`,style:{width:`100%`,aspectRatio:`1`,...i},children:$.jsx(fS,{kind:`monster`,id:t})})}var xC=new Map(lr.map(e=>[e.id,e.role]));function SC({look:e,pose:t=`idle`,className:n=``,style:r}){let i=lC(e);if(i)return $.jsx(yC,{url:i,look:e,pose:t,kind:`v5-staff`,className:n,style:r});let a=xC.get(e)??`Office staff`;return $.jsx(`span`,{className:`v5-staff v5-staff-fallback ${n}`,"data-pose":t,"data-look":e,role:`img`,"aria-label":a,title:a,style:r,children:`💼`})}var CC=new Set,wC=[];function TC(e){if(typeof Image>`u`)return 0;let t=0;for(let n of e){let e=cC(n);if(!e||CC.has(e))continue;CC.add(e);let r=new Image;r.decoding=`async`,r.src=e,wC.push(r),wC.length>64&&wC.shift(),t+=1}return t}function EC({url:e,fallback:t,name:n,kind:r,className:i=``,style:a}){return e?$.jsx(`img`,{className:`v5-icon v5-icon-${r} ${i}`,src:e,alt:``,"aria-hidden":`true`,draggable:!1,loading:`lazy`,style:a}):$.jsx(`span`,{className:`v5-icon v5-icon-fallback v5-icon-${r} ${i}`,role:`img`,"aria-label":sC(n),title:sC(n),style:a,children:t})}function ew({skill:e,className:t=``,style:n}){return $.jsx(EC,{url:fC(e),fallback:oC[e]??`✨`,name:e,kind:`effect`,className:t,style:n})}function tw({id:e,className:t=``,style:n}){return $.jsx(EC,{url:pC(e),fallback:tC[e]??`▫️`,name:e,kind:`tile`,className:t,style:n})}function nw({trap:e,className:t=``,style:n}){return $.jsx(EC,{url:mC(e),fallback:rC[e]??`⚠️`,name:e,kind:`trap`,className:t,style:n})}function rw({status:e,className:t=``,style:n}){return $.jsx(EC,{url:hC(e),fallback:aC[e]??`•`,name:e,kind:`status`,className:t,style:n})}var iw=`@keyframes v5fx-frames{from{background-position-x:0%}to{background-position-x:100%}}
@keyframes v5fx-fade{0%,75%{opacity:1}100%{opacity:0}}
.v5-fx{position:relative;pointer-events:none;background-repeat:no-repeat}
.v5-fx-layer{position:absolute;inset:0;background-repeat:no-repeat;background-size:200% 100%}
.v5-fx-body{background-position:0% 0%}
.v5-fx-trail{background-position:100% 0%;transform:translateX(var(--fx-trail-offset,-45%))}`,aw=`v5-fx-keyframes`;function ow({id:e,className:t=``,style:n,play:r,durationMs:i,flip:a=!1}){let o=bS[e],s=dC(e);if(!o||!s)return null;let c={width:`100%`,aspectRatio:`1`,...a?{transform:`scaleX(-1)`}:{},...n},l=$.jsx(`style`,{href:aw,precedence:`default`,children:iw});if(o.kind===`projectile`){let n={backgroundImage:`url("${s}")`};return $.jsxs(`div`,{className:`v5-fx v5-fx-projectile ${t}`,"data-fx":e,"aria-hidden":`true`,style:c,children:[l,$.jsx(`div`,{className:`v5-fx-layer v5-fx-trail`,style:n}),$.jsx(`div`,{className:`v5-fx-layer v5-fx-body`,style:n})]})}let u=Math.max(1,o.frames),d=r??(o.loop?`loop`:`once`),f=Math.max(16,Math.round(i??u*1e3/(o.fps||12))),p=u>1?`v5fx-frames ${f}ms steps(${u}, jump-none) 0ms ${d===`loop`?`infinite`:`1 both`}`:``,m=d===`once`?`v5fx-fade ${f}ms linear 0ms 1 both`:``;return $.jsx(`div`,{className:`v5-fx v5-fx-${o.kind} ${t}`,"data-fx":e,"data-play":d,"aria-hidden":`true`,style:{backgroundImage:`url("${s}")`,backgroundSize:`${u*100}% 100%`,backgroundPosition:`0% 0%`,animation:[p,m].filter(Boolean).join(`, `)||void 0,...c},children:l})}function sw({roles:e,staffKey:t,line:n,fallbackLine:r,className:i=``}){let a=fr(e,t);return n=n??function(e,t){let n=_r[e];if(n?.length)return n[Math.floor(he(t,`staff-quip`).nextFloat()*n.length)]}(a.id,t)??r,$.jsxs(`div`,{className:`v5-staffcam ${i}`,children:[$.jsx(`span`,{className:`v5-staff-art`,children:$.jsx(SC,{look:a.id})}),$.jsxs(`span`,{className:`v5-staff-copy`,children:[$.jsx(`small`,{children:a.role}),n&&$.jsx(`q`,{children:n})]})]})}var cw=950,lw=e=>Math.max(320,Math.round(cw/e));function uw(e){let t=[];for(let n of e){let e=n.kind===`action`||n.kind===`start`||n.kind===`end`||t.length===0,r=t[t.length-1];e||!r||r.events[0].kind===`end`?t.push({events:[n]}):r.events.push(n)}return t}var dw=null,fw=!0,pw=e=>{fw=e};function mw(){if(!fw||typeof window>`u`)return null;let e=window.AudioContext??window.webkitAudioContext;return e?((dw??=new e).state===`suspended`&&dw.resume(),dw):null}function hw(e,t,n,r,i,a,o){let s=e.createOscillator(),c=e.createGain();s.type=i,s.frequency.setValueAtTime(t,e.currentTime+n),o&&s.frequency.exponentialRampToValueAtTime(o,e.currentTime+n+r),c.gain.setValueAtTime(1e-4,e.currentTime+n),c.gain.exponentialRampToValueAtTime(a,e.currentTime+n+.01),c.gain.exponentialRampToValueAtTime(1e-4,e.currentTime+n+r),s.connect(c).connect(e.destination),s.start(e.currentTime+n),s.stop(e.currentTime+n+r+.02)}function gw(e,t,n,r=0){let i=e.createBuffer(1,Math.floor(e.sampleRate*t),e.sampleRate),a=i.getChannelData(0);for(let e=0;e<a.length;e++)a[e]=(Math.random()*2-1)*(1-e/a.length);let o=e.createBufferSource(),s=e.createGain(),c=e.createBiquadFilter();c.type=`lowpass`,c.frequency.value=1800,s.gain.value=n,o.buffer=i,o.connect(c).connect(s).connect(e.destination),o.start(e.currentTime+r)}function _w(e){let t=mw();if(t)switch(e){case`tap`:hw(t,660,0,.05,`triangle`,.08);break;case`card`:hw(t,520,0,.08,`triangle`,.1),hw(t,780,.06,.1,`triangle`,.1);break;case`hit`:gw(t,.08,.25),hw(t,180,0,.08,`square`,.06,90);break;case`crit`:gw(t,.12,.35),hw(t,880,0,.12,`sawtooth`,.08,440);break;case`ko`:hw(t,300,0,.25,`triangle`,.12,80),gw(t,.2,.15,.05);break;case`heal`:hw(t,523,0,.12,`sine`,.1),hw(t,784,.08,.15,`sine`,.1);break;case`miss`:hw(t,900,0,.08,`sine`,.05,1400);break;case`coin`:hw(t,988,0,.06,`square`,.06),hw(t,1319,.06,.12,`square`,.06);break;case`level`:[523,659,784,1047].forEach((e,n)=>hw(t,e,n*.06,.12,`triangle`,.09));break;case`rankup`:[392,523,659,784,1047,1319].forEach((e,n)=>hw(t,e,n*.09,.3,`triangle`,.11));break;case`win`:[523,659,784].forEach((e,n)=>hw(t,e,n*.1,.25,`triangle`,.1));break;case`lose`:[392,330,262].forEach((e,n)=>hw(t,e,n*.14,.3,`sine`,.1))}}var vw=!0,yw=e=>{vw=e};function bw(e=12){vw&&typeof navigator<`u`&&`vibrate`in navigator&&navigator.vibrate(e)}function xw(e,t,n){let r=n>2&&t%2==1,i=n>2?Math.floor(t/2):t;return{back:r,bottom:r?19:4,inset:1+i*(n>2?21:24)+(r?11:0)}}function Sw(e,t,n){let r=xw(e,t,n);return{x:e===`crew`?r.inset+15:100-r.inset-15,y:100-r.bottom-(r.back?22:24)}}var Cw=[`burn`,`freeze`,`shock`,`poison`,`bleed`],ww={stun:`Stunned!`,stunned:`Stunned!`,frozen:`Frozen!`,weaken:`ATK ↓`,execute:`Laid off!`,shatter:`SHATTER!`,glacier:`Glacier!`,revive:`Back up!`};function Tw({battle:e,speed:t,onDone:n,theme:r=`basement`,bossGate:i,evolved:a}){let o=l.useMemo(()=>uw(e.events),[e]),[s,c]=l.useState(0),[u,d]=l.useState([]),[f,p]=l.useState([]),[m,h]=l.useState([]),[g,_]=l.useState(null),[v,y]=l.useState(null),b=l.useRef(!1),x=l.useMemo(()=>new Map(e.units.map((e,t)=>[e.id,t])),[e]),S=l.useMemo(()=>({crew:e.units.filter(e=>e.side===`crew`).length,enemy:e.units.filter(e=>e.side===`enemy`).length}),[e]),w=lw(t);l.useEffect(()=>{c(0),d([]),p([]),h([]),_(null),b.current=!1},[e]),l.useEffect(()=>{if(s>=o.length-1){let e=window.setTimeout(()=>{b.current||(b.current=!0,n())},900);return()=>window.clearTimeout(e)}let e=window.setTimeout(()=>c(e=>e+1),w);return()=>window.clearTimeout(e)},[s,o.length,w,n]),l.useEffect(()=>{let t=o[s];if(!t)return;let n=[],r=[],i=[],c=(e,t,n,r=0)=>{t&&!i.some(n=>n.unit===e&&n.fx===t)&&i.push({key:`${n}:${t}`,unit:e,fx:t,delay:r})},l=Math.min(650,Math.max(260,w*.8)),u=0,f=null,m=!1,g=t.events[0]?.kind===`action`?t.events[0]:void 0,v=g?.actor?x.get(g.actor):void 0,b=new Set;for(let i of t.events){let t=i.target?x.get(i.target):void 0;if(t===void 0)continue;let o=`${s}:${i.i}`,d=C.includes(i.special)?i.special:void 0;if(i.kind===`damage`&&v!==void 0&&i.actor===g?.actor&&t!==v){if(d)b.has(`${d}:${t}`)||(b.add(`${d}:${t}`),r.push({key:o,from:v,to:t,skill:d,kind:`skill`,evolved:!!a?.has(d)})),a?.has(d)&&c(t,wS.evolvedImpact(d),o,l*.85),d===`chain_lightning`&&u++>0&&c(t,wS.combo(`chain_jump`),o,l*.85);else if(!r.some(e=>e.to===t&&!e.skill)){let n=e.units[v],i=n.side===`enemy`?ue[n.kind]?.attack===`magic`||n.kind===`ranger`:ce[n.kind]?.attack===`magic`;r.push({key:o,from:v,to:t,kind:i?n.kind===`ranger`?`arrow`:`orb`:`slash`})}}if(i.kind===`damage`)n.push({key:o,unit:t,text:`−${R(i.amount??0)}`,kind:i.crit?`crit`:`damage`}),i.crit&&(m=!0),f=i.crit?`crit`:f??`hit`,[`burn`,`poison`,`bleed`].includes(i.special??``)||c(t,wS.generic(i.crit?`crit_burst`:`hit_spark`),o,i.actor===g?.actor&&t!==v?l*.8:0);else if(i.kind===`heal`)n.push({key:o,unit:t,text:`+${R(i.amount??0)}`,kind:`heal`}),f??=`heal`,c(t,wS.generic(`heal_sparkle`),o);else if(i.kind===`shield`)c(t,wS.generic(`shield_bubble`),o);else if(i.kind===`miss`)n.push({key:o,unit:t,text:`Dodged!`,kind:`miss`}),f??=`miss`,c(t,wS.generic(`dodge_whoosh`),o);else if(i.kind===`status`&&i.special&&i.special!==`haste_party`){let e=Cw.includes(i.special)?i.special:void 0;n.push({key:o,unit:t,text:e?``:ww[i.special]??``,kind:`status`,status:e}),c(t,e?wS.statusLoop(e):i.special===`weaken`?wS.statusLoop(`weaken`):i.special===`shatter`?wS.combo(`shatter`):i.special===`frozen`?wS.statusLoop(`freeze`):void 0,o)}else i.kind===`ko`&&(f=`ko`,c(t,wS.generic(`ko_puff`),o,120))}f&&(_w(f),f===`crit`||f===`ko`)&&bw(f===`ko`?25:14),(m||v!==void 0&&e.units[v].kind===`ogre_bouncer`&&t.events.some(e=>e.kind===`damage`))&&y(`s${s}`);let S=g?.special;S&&v!==void 0&&_({key:`b${s}`,text:Ew(e,v,S)}),n.length&&d(e=>[...e,...n.filter(e=>e.text||e.status)]),r.length&&p(e=>[...e,...r]),i.length&&h(e=>[...e,...i].slice(-24))},[s,o,x,e]),l.useEffect(()=>{if(!g)return;let e=window.setTimeout(()=>_(null),800);return()=>window.clearTimeout(e)},[g]),l.useEffect(()=>{if(!v)return;let e=window.setTimeout(()=>y(null),360);return()=>window.clearTimeout(e)},[v]);let T=o[s],E=T?.events.at(-1)?.hp??e.events[0].hp,ee=T?.events[0]?.kind===`action`?T.events[0].actor:void 0,te=new Set(T?.events.filter(e=>e.kind===`damage`&&(e.amount??0)>0).map(e=>e.target)),D=new Set(T?.events.filter(e=>e.kind===`damage`&&e.crit).map(e=>e.target)),ne=new Set(T?.events.filter(e=>e.kind===`heal`).map(e=>e.target)),O=T?.events.find(e=>e.kind===`damage`||e.kind===`heal`||e.kind===`ko`||e.kind===`status`)?.text??T?.events[0]?.text??``,k=i?_C(i):void 0,re={"--beat":`${w}ms`,"--fx":`650ms`};return $.jsxs(`section`,{className:`v4-battle`,"aria-label":`Auto battle`,children:[$.jsxs(`div`,{className:`v4-arena v5-arena ${v?`v5-shake`:``}`,"data-speed":t,style:re,children:[k?$.jsx(`img`,{className:`v4-bg-img`,src:k,alt:``,"aria-hidden":`true`,draggable:!1}):$.jsx(hS,{id:`battle_${r}`}),e.units.map((e,t)=>{let n=(E[t]??0)>0,r=ee===e.id,i=e.side===`enemy`?ue[e.kind]?.attack===`magic`||e.kind===`ranger`:ce[e.kind]?.attack===`magic`,a=[`v4-fighter`,`v4-${e.side}`,xw(e.side,e.slot,S[e.side]).back?`v5-back`:`v5-front`,e.boss?`v4-boss`:``,n?``:`v4-ko v5-ko`,r?i?`v5-cast`:`v5-lunge`:``,te.has(e.id)?D.has(e.id)?`v5-hit v5-crit-hit`:`v5-hit`:``,ne.has(e.id)?`v5-healed`:``].filter(Boolean).join(` `);return $.jsxs(`div`,{"data-fighter":e.id,"data-kind":e.kind,className:a,style:{...function(e,t,n){let r=xw(e,t,n),i=r.back?10+t:30+t,a=n<=2?`clamp(96px, 30%, 136px)`:n===3?`clamp(84px, 26%, 120px)`:`clamp(76px, 23%, 108px)`;return e===`crew`?{bottom:`${r.bottom}%`,left:`${r.inset}%`,zIndex:i,width:a}:{bottom:`${r.bottom}%`,right:`${r.inset}%`,zIndex:i,width:a}}(e.side,e.slot,S[e.side]),"--idle-delay":`${t*173%900}ms`},children:[$.jsxs(`div`,{className:`v4-fighter-body`,children:[$.jsx(`div`,{className:`v5-breathe`,children:e.side===`enemy`&&e.look?$.jsx(vC,{look:e.look,classId:ue[e.kind]?e.kind:`knight`,pose:r&&n?`action`:`idle`}):e.side===`crew`?$.jsx(bC,{look:e.look,type:e.kind,pose:r&&n?`action`:`idle`}):$.jsx(fS,{kind:`adventurer`,id:e.kind})}),ne.has(e.id)&&$.jsxs(`span`,{className:`v5-heal-sparkles`,"aria-hidden":`true`,children:[$.jsx(`i`,{}),$.jsx(`i`,{}),$.jsx(`i`,{})]}),!n&&e.side===`enemy`&&$.jsx(`span`,{className:`v5-soul`,"aria-label":`${e.name}'s soul, collected`,children:$.jsx(vS,{name:`soul`})})]},r||te.has(e.id)||ne.has(e.id)?`b${s}`:`idle`),$.jsx(`div`,{className:`v4-hpbar`,"aria-label":`${e.name} HP`,children:$.jsx(`i`,{style:{width:`${Math.max(0,Math.min(100,(E[t]??0)/e.maxHp*100))}%`}})}),$.jsx(`span`,{className:`v4-fighter-name`,children:e.name}),u.filter(e=>e.unit===t).map(e=>$.jsx(`span`,{className:`v4-float v4-float-${e.kind}`,style:{animationDuration:`650ms`},onAnimationEnd:()=>d(t=>t.filter(t=>t.key!==e.key)),children:e.status?$.jsx(rw,{status:e.status}):e.text},e.key))]},e.id)}),f.map(t=>{let n=e.units[t.from],r=e.units[t.to],i=Sw(n.side,n.slot,S[n.side]),a=Sw(r.side,r.slot,S[r.side]),o={"--x0":`${i.x}%`,"--y0":`${i.y}%`,"--x1":`${a.x}%`,"--y1":`${a.y}%`,"--flip":n.side===`enemy`?`-1`:`1`,animationDuration:`${Math.min(650,Math.max(260,w*.8))}ms`};return $.jsx(`span`,{className:`v5-shot v5-shot-${t.kind}`,"data-from":n.kind,style:o,"aria-hidden":`true`,onAnimationEnd:()=>p(e=>e.filter(e=>e.key!==t.key)),children:t.skill?t.evolved&&wS.evolvedProjectile(t.skill)?$.jsx(ow,{id:wS.evolvedProjectile(t.skill),flip:n.side===`enemy`}):$.jsx(ew,{skill:t.skill}):$.jsx(`i`,{})},t.key)}),m.map(t=>{let n=e.units[t.unit],r=Sw(n.side,n.slot,S[n.side]);return $.jsx(`span`,{className:`v5-impact`,style:{left:`${r.x}%`,top:`${r.y}%`,animationDuration:`650ms`,animationDelay:`${Math.round(t.delay)}ms`},onAnimationEnd:e=>{e.target===e.currentTarget&&h(e=>e.filter(e=>e.key!==t.key))},children:$.jsx(ow,{id:t.fx,play:`once`,durationMs:420,style:{animationDelay:`${Math.round(t.delay)}ms`}})},t.key)}),g&&$.jsx(`div`,{className:`v4-special-banner`,style:{animationDuration:`800ms`},children:g.text},g.key)]}),$.jsx(`p`,{className:`v4-battle-caption`,"aria-live":`polite`,children:O}),$.jsx(`div`,{className:`v4-battle-progress`,children:$.jsx(`i`,{style:{width:`${s/Math.max(1,o.length-1)*100}%`}})})]})}function Ew(e,t,n){if(C.includes(n))return wn(n).name;let r=e.units[t];return r.side===`crew`&&ce[r.kind]?pn(r.kind).specialName:ue[r.kind]?mn(r.kind).specialName:`Special!`}var eT=[],tT=1,nT=!1,rT=()=>typeof window<`u`&&typeof window.history?.pushState==`function`;function iT(){!nT&&eT.length&&rT()&&(window.history.pushState({da:!0},``),nT=!0)}var aT={push(e){let t=tT++;return eT.push({id:t,run:e}),iT(),t},remove(e){let t=eT.findIndex(t=>t.id===e);t>=0&&eT.splice(t,1)},pop(){let e=eT.pop();return e?(e.run(),!0):!1}};rT()&&window.addEventListener(`popstate`,()=>{nT=!1,aT.pop(),iT()});function oT(e,t){let n=l.useRef(t);n.current=t,l.useEffect(()=>{if(!e)return;let t=aT.push(()=>n.current());return()=>aT.remove(t)},[e])}var sT=0,cT=new Set,lT=()=>cT.forEach(e=>e());function uT({kind:e,title:t,meta:n=[],stamp:r,children:i,className:a=``}){return $.jsxs(`section`,{className:`v6-sheet ${a}`,"data-kind":e,children:[$.jsxs(`header`,{className:`v6-sheet-head`,children:[$.jsx(`h3`,{className:`v6-sheet-title`,children:t}),r]}),n.length>0&&$.jsx(`dl`,{className:`v6-sheet-meta`,children:n.map(([e,t])=>$.jsxs(`div`,{children:[$.jsx(`dt`,{children:e}),$.jsx(`dd`,{children:t})]},e))}),$.jsx(`div`,{className:`v6-sheet-body`,children:i})]})}function dT({text:e,tone:t}){return $.jsx(`span`,{className:`v6-stamp`,"data-tone":t,"aria-label":e,children:e})}function fT({rows:e}){return $.jsx(`table`,{className:`v6-ledger`,children:$.jsx(`tbody`,{children:e.map((e,t)=>$.jsxs(`tr`,{"data-tone":e.tone,children:[$.jsx(`th`,{scope:`row`,children:e.label}),$.jsx(`td`,{children:e.value})]},t))})})}function pT({open:e,onClose:t,title:n,children:r,wide:i=!1}){return oT(e,t),l.useEffect(()=>{if(e)return sT+=1,lT(),()=>{--sT,lT()}},[e]),l.useEffect(()=>{if(!e||typeof window>`u`)return;let n=e=>{e.key===`Escape`&&t()};return window.addEventListener(`keydown`,n),()=>window.removeEventListener(`keydown`,n)},[e,t]),e?$.jsx(`div`,{className:`v6-drawer-scrim`,onClick:t,children:$.jsxs(`div`,{className:`v6-drawer ${i?`wide`:``}`,role:`dialog`,"aria-modal":`true`,"aria-label":typeof n==`string`?n:void 0,onClick:e=>e.stopPropagation(),children:[$.jsxs(`header`,{className:`v6-drawer-head`,children:[$.jsx(`span`,{className:`v6-drawer-grip`,"aria-hidden":`true`}),$.jsx(`h2`,{children:n}),$.jsx(`button`,{type:`button`,className:`v6-drawer-x`,"aria-label":`Close`,onClick:t,children:`✕`})]}),$.jsx(`div`,{className:`v6-drawer-body`,children:r})]})}):null}var mT=[`raids`,`forks`,`alarm`,`stations`,`traps`,`cards`,`loot`,`managers`,`promotion`,`blacksmith`,`autopilot`,`tavern`,`crew`,`forge`,`treasury`],hT=[`intro`,`stations`,`roll`,`tiles`,`alarm`,`fork`,`outcome`],gT=[`forks`,`cards`,`blacksmith`,`managers`,`soul_tuning`,`treasury`],_T=[`Overtime`,`Shatter`,`Ticket Booth`,`Loot sack`,`Fortify`,`Replay`,`Boss alarm`,`Station`,`Evolve`,`Theft`,`Bones`,`Gems`,`Supervisor`],vT={pageTitle:32,pageBody:420,pageExample:160,coach:110,explainerTitle:32,explainerBody:220,glossary:110},yT=[{id:`raids`,title:`Raids and the Board`,body:`One party of adventurers raids at a time. Each turn they roll a die and walk that far around your floor plan, and the tile they land on happens to them: rooms start fights, traps hurt, campfires heal. Every lap past the Ticket Booth pays you. You win when every hero is down; they win by beating your final boss. Win 5, 6, 8, then 10 raids to clear a dungeon. Repeat customers are the business model.`,example:`A party rolls a 3 and lands on Surprise Floor Spikes: every hero loses 9% of their max HP. Nobody files a complaint in time.`},{id:`forks`,title:`Forks`,body:`Some corridors split. When the party reaches a fork, the move pauses and you choose the corridor; they walk the rest of their roll that way. Herd them into traps and staffed rooms, and away from campfires and the vault. Auto-path chooses for you. Free will is not included in the admission price.`,example:`A roll of 5 stops at a fork after 2 steps. Take the shortcut and the last 3 steps end in a staffed minion room.`},{id:`alarm`,title:`Boss Alarm and Bosses`,body:`The boss alarm counts turns. On set turns (8, 16 and 24 in the first dungeon) it rings and pulls the party into your mini-boss, then the mid-boss, then the final boss at the Dungeon Heart. Down every hero at any boss and you win. If they get past the mini- or mid-boss, the raid goes on and your crew picks a card. If they beat the final boss, they win. An unstaffed boss room is waved through.`,example:`Turn 8: the alarm rings and the party is marched into the mini-boss room. Attendance is mandatory.`},{id:`stations`,title:`Stations and Rooms`,body:`A station is a post your monsters guard: a minion room on the board or one of the three boss rooms. A minion room holds 1 monster, 2 from room level 5 and 3 from level 15; boss rooms gain seats as you rank up. Each monster holds one post at a time. An unstaffed room is just a room. Between rolls you can restaff the dungeon being raided, but knocked-out monsters stay out until the raid ends.`,example:`Move your goblin into the room two tiles past the Ticket Booth. Every party that lands there now has a meeting with a goblin.`},{id:`traps`,title:`Traps and Building`,body:`A trap hits every standing hero for a share of their max HP when the party lands on it. Some add burn, freeze, shock or poison; a net holds the party for a turn. Spend gold to upgrade rooms and traps or to turn an empty corridor into a trap. Upgrades last for every later raid. A Build Permit tile offers a free upgrade or Fortify mid-raid. Capital expenditure, but pointier.`,example:`Upgrade Surprise Floor Spikes from level 1 to 6 and each landing takes 13% of every hero’s max HP instead of 9%.`},{id:`cards`,title:`Cards, Skills and Evolutions`,body:`When the party lands on a Card Shrine, or gets past your mini- or mid-boss, you pick one of three: a card (a crew-wide perk such as lifesteal or thorns) or a skill your stationed monsters cast in fights. Picking a skill again levels it up; at level 5 it evolves into a stronger form. Cards and skills last for this raid only. The training budget resets at the end of every raid.`,example:`Pick Fireball three times and it hits 50% harder than at level 1. Two more picks and it evolves into Inferno.`},{id:`loot`,title:`Loot, Souls and Theft`,body:`Every hero your crew downs drops all their gear and their soul, and you keep both whatever happens. Win the raid and you also take the prize pot, their loot sack with interest and their pocket money. Lose and each survivor still hands over one item at the door, you get a small consolation, and they steal 15% of your gold (capped) plus your best unlocked, unworn item. Lock what you love.`,example:`They win while you hold 1,000 gold: they leave with 150 of it and your best spare sword. Lock the sword next time.`},{id:`managers`,title:`Managers and Passive Income`,body:`Clear a dungeon and you can hire its manager. A managed dungeon earns gold, souls and a trickle of gems every hour, and its stationed monsters earn XP, even while you are away (up to 8 hours, 12 from rank 4). Tap Collect to bank it. Room and trap levels and staff raise the income; supervisor levels multiply it. Middle management, finally useful.`,example:`Hire dungeon 1’s manager, come back after lunch and tap Collect: three hours of gold and souls, filed and banked.`},{id:`promotion`,title:`Promotion and Reviews`,body:`Your rank is your job title. Spend gold on the five core attributes; each is capped at 10 × your rank. To promote, raise every core attribute to the cap and pass your performance review by winning enough raids in total (1, then 3, 6, 10…). Each promotion raises the caps, pays 20 gems and unlocks things: soul tuning at rank 2, the Blacksmith at rank 3. The ladder has no top you will enjoy.`,example:`As a Dungeon Intern, raise all five attributes to 10 and win 1 raid. File the paperwork. Congratulations, Shift Supervisor.`},{id:`blacksmith`,title:`The Blacksmith`,body:`Opens at rank 3 on the Gear tab. Upgrade gear with bones and gold, up to level 100. Merge three copies of the same item and rarity into one of the next rarity; Auto-merge does every eligible stack at once, highest rarity first. Reforge rerolls an item’s bonus stat for bones. Salvage scraps a spare item for bones. Locked and worn items are never merged or salvaged. Absurd merges wait for rank 9.`,example:`Three common Discount Wooden Swords merge into one uncommon one, at the highest level of the three.`},{id:`autopilot`,title:`Autopilot`,body:`Autopilot plays the dull parts. Off: you roll and choose everything. Auto-roll: it rolls; you choose forks, cards, builds and memos. Auto-path: it also herds the party at forks. Auto-continue: it does all of that, takes the picks and starts the next raid by itself. Change it any time on the raid screen. Delegation is a leadership skill.`,example:`Set Auto-continue, put the phone down, and the dungeon keeps taking meetings without you.`},{id:`tavern`,title:`The Tavern`,body:`The Tavern lists monsters looking for work. Hiring is free until you employ 5 monsters; each hire after that costs more. A new hire reports to the first open post in your newest dungeon, or the break room if there is none. The candidates change after every raid, and better monster types join the pool as your rank rises. Every position is entry level. Forever.`,example:`Your sixth monster costs 30 gold. The seventh costs more. That is how hiring works everywhere, apparently.`},{id:`crew`,title:`Crew and Gear`,body:`The Crew tab holds every personnel file. Each monster has a type, a level and three gear slots: weapon, armor and trinket. Monsters earn XP from raids they fight in and from managed dungeons. Open a file to change gear or move the monster to another post. Auto-equip hands out the best gear, frontier dungeon first; pin Keep my loadout to protect a hand-built set.`,example:`Tap Auto-equip best gear: your Dungeon Heart crew gets the sharpest swords before the break room gets anything.`},{id:`forge`,title:`Bones and the Forge`,body:`Bones are the everyday forge currency. You earn them automatically on the board: every step the party takes, plus more when a trap hits them, a battle is fought or a hero goes down. They are banked the moment you earn them, so you keep them win or lose. Spend bones at the Blacksmith to upgrade, reforge and salvage gear. Rare and better items carry one bonus stat, called an affix.`,example:`In dungeon 1, a party walking 6 tiles earns you 12 bones before anyone is even hurt.`},{id:`treasury`,title:`Gems and the Treasury`,body:`Gems are the rare currency. You earn them from first clears, champion raids, promotions and, slowly, managers. The Treasury sells chests of gear: a Supply Crate for gold, a Rare Chest for 40 gems (at least one rare item) and a Legendary Chest for 120 gems (at least one epic, and a legendary by the 10th chest at the latest). Chest items suit your newest dungeon.`,example:`Clear dungeon 1 for 30 gems, get promoted for 20 more, and buy a Rare Chest: three items, one of them rare or better.`}],bT={intro:`This Incident Report is today’s raiding party. Your job: they leave poorer, or not at all.`,stations:`Your monsters guard the rooms on this floor plan. Tap a room to see who is on shift.`,roll:`Tap Roll. The party walks that many tiles, and whatever they land on happens to them.`,tiles:`Traps hurt them, campfires heal them, staffed rooms start fights. The board does the paperwork.`,alarm:`The boss alarm counts turns. When it rings, the party is dragged to your next boss.`,fork:`A fork. Tap a corridor to herd them toward traps and staffed rooms, away from the campfire.`,outcome:`Raid filed. Downed heroes paid in gear and souls; winners take a cut. Same time next raid.`},xT={forks:{title:`Forks: You Choose`,body:`The party stopped at a fork. Tap a corridor and they walk the rest of their roll that way. Steer them into traps and staffed rooms. Auto-path can do this for you, minus the satisfaction.`},cards:{title:`Card Shrine`,body:`Pick one of three: a perk for your whole crew or a skill your monsters cast in fights. Picking a skill again levels it; level 5 evolves it. All of it resets when the raid ends.`},blacksmith:{title:`The Blacksmith Is Open`,body:`Rank 3 opens the Blacksmith on the Gear tab: upgrade gear with bones and gold, merge three copies into a rarer one, reforge bonus stats, salvage spares. Auto-merge does the tedious part.`},managers:{title:`Dungeon Cleared`,body:`This dungeon is cleared and the next one is open. Hire its manager to earn gold, souls and gems every hour, even offline, then tap Collect. Level the supervisor to multiply it.`},soul_tuning:{title:`Soul Tuning`,body:`Rank 2 lets you spend souls on fine-tuning: permanent boosts to one stat at a time, such as attack, HP or crit, for your whole crew. Souls come from downed heroes. Ethically sourced, mostly.`},treasury:{title:`A Chest Is Affordable`,body:`You can afford a chest in the Treasury. Supply Crates cost gold; Rare and Legendary Chests cost gems and guarantee better rarities. Items suit your newest dungeon. Spending is encouraged.`}},ST={Overtime:`From a battle’s 60th action, damage is ×1.5 and healing ×0.5. Nobody gets paid extra.`,Shatter:`Ice Shard hitting a burning hero ends the burn and deals 50% bonus damage. A frank exchange of views.`,"Ticket Booth":`The start tile. Every lap the party passes it, they pay you a ticket fee in gold.`,"Loot sack":`Gold the heroes grab from your vault. Beat them and you get it back with 50% interest.`,Fortify:`A build option: your next boss room’s crew fights 25% stronger for the rest of the raid.`,Replay:`Raiding a dungeon you already cleared. Easier parties, still paid, still counts for your review.`,"Boss alarm":`A turn counter. When it rings, the party is pulled into your next boss room, ready or not.`,Station:`A post your monsters guard: a minion room or a boss room. One post per monster.`,Evolve:`A raid skill picked up to level 5 becomes its stronger evolved form until the raid ends.`,Theft:`If heroes win, they take 15% of your gold (capped) and your best unlocked, unworn item.`,Bones:`Common currency earned on every board move, trap hit, battle and downed hero. Spent at the Forge.`,Gems:`Rare currency from first clears, champion wins, promotions and managers. Buys chests of gear.`,Supervisor:`A dungeon’s manager. Level them up with gold to multiply that dungeon’s gold and soul income.`},CT=e=>typeof e==`object`&&!!e&&!Array.isArray(e),wT=(e,t)=>typeof e==`string`&&e.trim().length>0&&e.length<=t,TT=function(e){let t=[],n={pages:yT.map(e=>({...e})),coach:{...bT},explainers:{...xT},glossary:{...ST}};if(e===void 0)return{...n,problems:t};if(!CT(e))return{...n,problems:[`handbook.json must be an object`]};let r=(n,r)=>{let i=e[n];if(i===void 0)return[];if(!Array.isArray(i))return t.push(`${n} must be an array`),[];let a=new Set;return i.filter(e=>{let i=CT(e)?e.id:void 0;return typeof i!=`string`||!r.includes(i)?(t.push(`${n}: unknown id ${JSON.stringify(i)}`),!1):a.has(i)?(t.push(`${n}: duplicate id "${i}"`),!1):(a.add(i),!0)})};for(let e of r(`pages`,mT))wT(e.title,vT.pageTitle)&&wT(e.body,vT.pageBody)&&wT(e.example,vT.pageExample)?n.pages=n.pages.map(t=>t.id===e.id?{id:t.id,title:e.title,body:e.body,example:e.example}:t):t.push(`pages.${String(e.id)}: title ≤ ${vT.pageTitle}, body ≤ ${vT.pageBody} and example ≤ ${vT.pageExample} chars, all non-empty`);for(let e of r(`coach`,hT))wT(e.line,vT.coach)?n.coach[e.id]=e.line:t.push(`coach.${String(e.id)}: line must be 1–${vT.coach} chars`);for(let e of r(`explainers`,gT))wT(e.title,vT.explainerTitle)&&wT(e.body,vT.explainerBody)?n.explainers[e.id]={title:e.title,body:e.body}:t.push(`explainers.${String(e.id)}: title ≤ ${vT.explainerTitle} and body ≤ ${vT.explainerBody} chars, non-empty`);if(e.glossary!==void 0){if(!CT(e.glossary))t.push(`glossary must be an object`);else for(let[r,i]of Object.entries(e.glossary)){let e=_T.find(e=>e.toLowerCase()===r.toLowerCase());e?wT(i,vT.glossary)?n.glossary[e]=i:t.push(`glossary.${r}: must be 1–${vT.glossary} chars`):t.push(`glossary: unknown term "${r}"`)}}return{...n,problems:t}}(function(e){if(typeof e==`string`)try{return JSON.parse(e)}catch{return null}}(Object.assign({})[`../../content/handbook.json`]));TT.problems.length;var ET=TT.pages,eE=TT.coach,tE=TT.explainers;TT.glossary,TT.problems;var nE=e=>ET.find(t=>t.id===e)??yT.find(t=>t.id===e),rE=e=>e.seen??[];function iE(e,t){return rE(e).includes(t)}function aE(e,t){return iE(e,t)?e:{...e,seen:[...rE(e),t]}}function oE(e){let t=rE(e).filter(e=>e!==`orientation`&&!e.startsWith(`coach:`));return{...e,seen:t.includes(`orientation-requested`)?t:[...t,`orientation-requested`]}}function sE(e,t=!1){return iE(e,`orientation`)?!1:e.counters.raids<=1||t||iE(e,`orientation-requested`)}var cE=e=>(e.seen??[]).some(e=>e.startsWith(`coach:`));function lE(e,t=!1){if(!sE(e,t))return null;let n=t=>!iE(e,`coach:${t}`),r=e.raid;if(!r){let t=e.counters.raids<=1?e.counters.raids===1:cE(e);return e.lastOutcome&&t&&n(`outcome`)?`outcome`:null}return r.stage===`fork`?n(`fork`)?`fork`:null:r.stage===`roll`?r.turn===0&&n(`intro`)?`intro`:r.turn===0&&n(`stations`)?`stations`:r.turn<=1&&n(`roll`)?`roll`:r.log.some(e=>e.roll!==null)&&n(`tiles`)?`tiles`:r.turn>=2&&n(`alarm`)?`alarm`:null:null}function uE(e,t,n={}){if(iE(e,t)||sE(e))return!1;switch(t){case`forks`:return e.raid?.stage===`fork`;case`cards`:return e.raid?.stage===`pick`;case`blacksmith`:return e.rank>=fe.blacksmith;case`soul_tuning`:return e.rank>=fe.soulTuning;case`managers`:return e.dungeons.some(e=>e.cleared);case`treasury`:return!!n.chestAffordable;default:return!1}}function dE(e,t,n={}){return t.find(t=>uE(e,t,n))??null}function fE({company:e,act:t,forced:n=!1}){let r=lE(e,n);if(!r)return null;let i=r===`outcome`;return $.jsxs(`aside`,{className:`v6h-coach`,role:`status`,"aria-live":`polite`,"aria-label":`Orientation`,"data-step":r,children:[$.jsx(sw,{roles:[`executive assistant`],staffKey:`coach`,line:eE[r],className:`v6h-coach-cameo`}),$.jsxs(`div`,{className:`v6h-coach-actions`,children:[$.jsxs(`small`,{className:`v6h-coach-count`,"aria-label":`Step ${hT.indexOf(r)+1} of ${hT.length}`,children:[hT.indexOf(r)+1,`/`,hT.length]}),$.jsx(`button`,{type:`button`,className:`v6h-btn primary`,onClick:()=>t(e=>i?function(e,t){return t.reduce(aE,e)}(e,[`coach:outcome`,`orientation`]):aE(e,`coach:${r}`)),children:i?`Done`:`Next`}),!i&&$.jsx(`button`,{type:`button`,className:`v6h-btn ghost`,onClick:()=>t(e=>aE(e,`orientation`)),children:`Skip tour`})]})]})}var pE={forks:`forks`,cards:`cards`,blacksmith:`blacksmith`,managers:`managers`,soul_tuning:`promotion`,treasury:`treasury`},mE=e=>`§${ET.findIndex(t=>t.id===e)+1}`;function hE({page:e}){return $.jsxs(uT,{kind:`memo`,title:e.title,meta:[[`Section`,mE(e.id)],[`Dept.`,`Onboarding`]],className:`v6h-page`,children:[$.jsx(`p`,{className:`v6h-page-body`,children:e.body}),$.jsxs(`p`,{className:`v6h-example`,children:[$.jsx(`b`,{className:`v6-label`,children:`Example`}),` `,e.example]})]})}function gE({topic:e,className:t=``}){let[n,r]=l.useState(null),i=nE(e);return $.jsxs($.Fragment,{children:[$.jsx(`button`,{type:`button`,className:`v6h-help ${t}`,"aria-label":`Help: ${i.title}`,"aria-haspopup":`dialog`,onClick:()=>r(`page`),children:`?`}),$.jsxs(pT,{open:n===`page`,onClose:()=>r(null),title:`Employee Handbook`,children:[$.jsx(hE,{page:i}),$.jsx(`button`,{type:`button`,className:`v6h-link`,onClick:()=>r(`book`),children:`Open the full Handbook ›`})]}),$.jsx(_E,{open:n===`book`,onClose:()=>r(null),initial:e})]})}function _E({open:e,onClose:t,initial:n,onReplayOrientation:r}){let[i,a]=l.useState(n??null);l.useEffect(()=>{e&&a(n??null)},[e,n]);let o=i?nE(i):null;return $.jsx(pT,{open:e,onClose:t,title:`Employee Handbook`,wide:!0,children:o?$.jsxs($.Fragment,{children:[$.jsx(`button`,{type:`button`,className:`v6h-link back`,onClick:()=>a(null),children:`‹ Contents`}),$.jsx(hE,{page:o})]}):$.jsxs($.Fragment,{children:[$.jsx(`p`,{className:`v6h-fineprint`,children:`Required reading. Nobody reads it. Be the exception.`}),$.jsx(`ol`,{className:`v6h-index`,children:ET.map((e,t)=>$.jsx(`li`,{children:$.jsxs(`button`,{type:`button`,onClick:()=>a(e.id),children:[$.jsxs(`span`,{className:`v6h-index-no`,children:[`§`,t+1]}),$.jsx(`span`,{className:`v6h-index-title`,children:e.title}),$.jsx(`span`,{"aria-hidden":`true`,children:`›`})]})},e.id))}),r&&$.jsx(`button`,{type:`button`,className:`v6h-btn`,onClick:()=>{r(),t()},children:`Replay orientation`})]})})}function vE({id:e,company:t,act:n,when:r=!0}){let[i,a]=l.useState(!1),o=r&&!iE(t,e),s=tE[e],c=()=>n(t=>aE(t,e));return $.jsxs($.Fragment,{children:[$.jsx(pT,{open:o&&!i,onClose:c,title:s.title,children:$.jsxs(`div`,{className:`v6h-explainer`,children:[$.jsx(dT,{text:`New policy`,tone:`certified`}),$.jsx(`p`,{children:s.body}),$.jsxs(`div`,{className:`v6h-row`,children:[$.jsx(`button`,{type:`button`,className:`v6h-btn primary`,onClick:c,children:`Got it`}),$.jsx(`button`,{type:`button`,className:`v6h-link`,onClick:()=>a(!0),children:`Read the Handbook page ›`})]})]})}),$.jsx(_E,{open:o&&i,onClose:()=>{a(!1),c()},initial:pE[e]})]})}function yE({company:e,act:t,onStart:n}){return e.counters.raids>1&&!iE(e,`orientation-offer`)&&!iE(e,`orientation`)&&!cE(e)?$.jsxs(`section`,{className:`v6h-offer`,"aria-label":`Orientation available`,children:[$.jsx(`span`,{className:`v6-label`,children:`Orientation available`}),$.jsx(sw,{roles:[`executive assistant`],staffKey:`coach`,line:`We have a new two-minute guided raid. Attendance optional, for once.`}),$.jsxs(`div`,{className:`v6h-row`,children:[$.jsx(`button`,{type:`button`,className:`v6h-btn primary`,onClick:()=>{t(e=>oE(aE(e,`orientation-offer`))),n?.()},children:`Take the 2-minute orientation`}),$.jsx(`button`,{type:`button`,className:`v6h-btn`,onClick:()=>t(e=>aE(e,`orientation-offer`)),children:`No thanks`})]})]}):null}var bE=46,xE={mini:`Mini-boss`,mid:`Mid-boss`,final:`Final boss`},SE={mini:0,mid:1,final:2};function CE({company:e,d:t,token:n,reach:r,forkOptions:i=[],onChoose:a,onTile:o,onBossRoom:s,monsterHp:c={},gatesDone:u,follow:d=!0,spotlight:f,promoted:p}){let m=vo(t),h=l.useRef(null),[g,_]=l.useState({w:360,h:420});l.useLayoutEffect(()=>{let e=h.current;if(!e)return;let t=()=>_({w:e.clientWidth,h:e.clientHeight});t();let n=typeof ResizeObserver<`u`?new ResizeObserver(t):null;return n?.observe(e),()=>n?.disconnect()},[]);let v=Math.max(280,g.w),y=v*co,b=e=>{let t=m.pos[e]??m.pos[0];return{x:t.x*v,y:t.y*v}},x=n?b(n.at):{x:v/2,y:y/2},S=f==null?p?b(p.tile):x:b(f),C=d?Math.min(0,Math.max(g.h-y-(f==null?0:g.h*.6),(f==null?g.h/2:g.h*.28)-S.y)):0,w=gC(t.theme),T=m.chords.map(e=>e.y*v).sort((e,t)=>e-t),E=T.length===2?[[.11*v,T[0]],[T[0],T[1]],[T[1],y-.11*v]]:[[0,y/3],[y/3,2*y/3],[2*y/3,y]],ee=[{gate:`final`,band:E[0]},{gate:`mid`,band:E[1]},{gate:`mini`,band:E[2]}];return $.jsx(`div`,{className:`v5-board-viewport`,ref:h,children:$.jsxs(`div`,{className:`v5-board v5-plan`,style:{width:v,height:y,transform:`translateY(${C}px)`},children:[w?$.jsx(`img`,{className:`v5-plan-bg`,src:w,alt:``,"aria-hidden":`true`,draggable:!1}):$.jsx(`div`,{className:`v5-plan-bg v5-plan-fallback`}),ee.map(({gate:n,band:r})=>{let i=t.bosses[n],a=u!==void 0&&u>SE[n],o=u===SE[n],l=_C(n);return $.jsxs(s?`button`:`div`,{...s?{type:`button`,onClick:()=>s(n),"aria-label":`Staff the ${xE[n]} room`}:{},className:`v5-plan-room ${a?`done`:``} ${o?`next`:``} ${s?`tappable`:``}`,style:{left:v*.24,width:v*.52,top:(r[0]+r[1])/2-v*.14,height:v*.28},children:[l&&$.jsx(`img`,{src:l,alt:``,"aria-hidden":`true`,draggable:!1}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:Sn.board.bosses[n]}),$.jsxs(`small`,{children:[xE[n],` · `,i.length?``:`unstaffed`,a?` · cleared`:o?` · next`:``]}),$.jsx(`i`,{className:`v6-room-crew`,children:i.map(t=>{let n=e.monsters.find(e=>e.uid===t);return n?$.jsx(bC,{look:n.look,type:n.type,className:(c[t]??1)<=0?`down`:``},t):null})})]})]},n)}),$.jsx(`svg`,{className:`v5-plan-paths`,width:v,height:y,"aria-hidden":`true`,children:m.links.flatMap((e,t)=>e.map(e=>{let n=b(t),r=b(e);return $.jsx(`line`,{x1:n.x,y1:n.y,x2:r.x,y2:r.y,className:m.chords.some(n=>n.nodes.includes(e)||n.nodes.includes(t))?`shortcut`:``},`${t}-${e}`)}))}),t.tiles.map((e,s)=>{let u=b(s),d=e.kind===`minion_room`?t.rooms[String(s)]??[]:[],m=d.filter(e=>(c[e]??1)>0).length,h=r?.get(s),g=i.includes(s),_=!!o&&(e.kind===`minion_room`||e.kind===`trap`||e.kind===`corridor`),v=e.kind===`trap`?En(e.trap??`spikes`).name:Tn(e.kind).name,y=g?()=>a?.(s):_?()=>o({tile:s}):void 0;return l.createElement(y?`button`:`div`,{...y?{type:`button`,onClick:y,"aria-label":g?`Send them this way: ${v}`:`Manage ${v}`}:{title:v},className:`v5-node v5-tile-${e.kind} ${h?`reach`:``} ${g?`fork-option`:``} ${_?`manageable`:``} ${n?.at===s?`here`:``} ${f===s?`v61-spotlight`:``} ${p?.tile===s?`v61-promoted`:``}`,key:p?.tile===s?`p${p.key}`:s,style:{left:u.x-bE/2,top:u.y-bE/2,width:bE,height:bE}},e.kind===`trap`?$.jsx(nw,{trap:e.trap??`spikes`}):$.jsx(tw,{id:e.kind}),(e.kind===`trap`||e.kind===`minion_room`)&&e.level>1&&$.jsx(`span`,{className:`v5-tile-level`,children:e.level}),e.kind===`minion_room`&&$.jsxs(`span`,{className:`v5-tile-staff ${!d.length||!m?`empty`:``}`,children:[m,`/`,d.length]}),h&&$.jsx(`span`,{className:`v5-tile-step`,children:h}))}),p&&(()=>{let e=b(p.tile),t=Math.max(72-e.x,Math.min(0,v-72-e.x));return $.jsxs(`div`,{className:`v61-promo`,style:{left:e.x,top:e.y,"--shift":`${t}px`},"aria-live":`polite`,children:[Array.from({length:18},(e,t)=>$.jsx(`i`,{style:{"--a":`${t*20}deg`,"--d":`${40+t%3*18}px`,"--c":[`var(--gold6)`,`var(--hot)`,`var(--crimson)`,`#fff3c4`][t%4]}},t)),$.jsx(`b`,{children:p.label})]},p.key)})(),n&&$.jsxs(`div`,{className:`v5-token ${n.hopping?`hop`:``}`,style:{transform:`translate(${x.x-29}px, ${x.y-46}px)`},children:[$.jsx(vC,{look:n.look,classId:n.classId,pose:`idle`}),$.jsx(`span`,{className:`v5-token-count`,children:n.count})]})]})})}var wE={mini:`Mini-boss room`,mid:`Mid-boss room`,final:`Dungeon Heart`},TE=(e,t)=>{let n=_s(e,t);return Math.round(n.hp/4+Math.max(n.atk,n.mag)+n.def+n.res)};function EE({company:e,act:t,n,target:r,onClose:i}){if(!r)return null;let a=L(e,n);if(`gate`in r)return $.jsxs(pT,{open:!0,onClose:i,title:wE[r.gate],children:[$.jsx(`p`,{className:`v4-muted`,children:`Boss rooms fight every raid when the alarm pulls the party in. Put your strongest here.`}),$.jsx(tD,{company:e,act:t,n,post:{kind:`boss`,gate:r.gate},onDone:i})]});let o=a.tiles[r.tile];if(!o)return null;if(o.kind===`minion_room`){let a=we(`minion_room`,o.level,n);return $.jsxs(pT,{open:!0,onClose:i,title:`Minion room · Lv ${o.level}`,children:[$.jsxs(`div`,{className:`v6-manage-row`,children:[$.jsx(tw,{id:`minion_room`}),$.jsxs(`span`,{children:[$.jsxs(`b`,{children:[N(o.level),` guard slot`,N(o.level)>1?`s`:``]}),$.jsxs(`small`,{children:[`+`,4*(o.level-1),`% monster stats here · more slots at Lv 5 and 15`]})]}),$.jsxs(`button`,{type:`button`,className:`v4-buy`,disabled:e.gold<a,onClick:()=>t(e=>rs(e,n,r.tile),`level`),children:[`Lv `,o.level+1,` `,$.jsx(vS,{name:`gold`}),R(a)]})]}),$.jsx(tD,{company:e,act:t,n,post:{kind:`room`,tile:r.tile},onDone:i})]})}if(o.kind===`trap`){let a=o.trap??`spikes`,s=we(`trap`,o.level,n);return $.jsxs(pT,{open:!0,onClose:i,title:`${En(a).name} · Lv ${o.level}`,children:[$.jsxs(`div`,{className:`v6-manage-row`,children:[$.jsx(nw,{trap:a}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:En(a).description}),$.jsxs(`small`,{children:[`Hits each hero for `,et(a,o.level).toFixed(1),`% of max HP → `,et(a,o.level+1).toFixed(1),`% at Lv `,o.level+1]})]})]}),$.jsxs(`button`,{type:`button`,className:`v4-buy`,disabled:e.gold<s,onClick:()=>t(e=>rs(e,n,r.tile),`level`),children:[`Upgrade to Lv `,o.level+1,` · `,$.jsx(vS,{name:`gold`}),R(s)]})]})}if(o.kind===`corridor`){let o=Te(n,is(a));return $.jsxs(pT,{open:!0,onClose:i,title:`Empty corridor`,children:[$.jsxs(`p`,{className:`v4-muted`,children:[`Build a trap here. Every trap built raises the price of the next. Cost: `,$.jsx(vS,{name:`gold`}),R(o)]}),$.jsx(`div`,{className:`v5-options`,children:S.map(a=>$.jsxs(`button`,{type:`button`,className:`v5-option`,disabled:e.gold<o,onClick:()=>{t(e=>as(e,n,r.tile,a),`level`),i()},children:[$.jsx(nw,{trap:a}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:En(a).name}),$.jsx(`small`,{children:En(a).description})]})]},a))})]})}return $.jsx(pT,{open:!0,onClose:i,title:Tn(o.kind).name,children:$.jsx(`p`,{children:Tn(o.kind).description})})}function eD(e,t){let n=So(e,t);return n?n.post.kind===`boss`?`D${n.n} ${wE[n.post.gate]}`:`D${n.n} room ${n.post.tile}`:`Break room`}function tD({company:e,act:t,n,post:r,onDone:i}){let a=L(e,n),o=r.kind===`boss`?a.bosses[r.gate]:a.rooms[String(r.tile)]??[],s=Co(a,r,e.rank),[c,u]=l.useState(o),[d,f]=l.useState(!1),p=e.raid?.dungeon===n?e.raid.monsterHp:{},m=e.raid?.dungeon===n&&e.raid.stage===`battle`,h=l.useMemo(()=>e.monsters.map(t=>({m:t,power:TE(e,t),here:o.includes(t.uid),free:!So(e,t.uid),down:(p[t.uid]??1)<=0})).sort((e,t)=>Number(t.here)-Number(e.here)||Number(t.free)-Number(e.free)||t.power-e.power),[e,o,p]),g=h.filter(e=>d||e.here||e.free||c.includes(e.m.uid)),_=h.length-g.length,v=e=>u(t=>t.includes(e)?t.filter(t=>t!==e):t.length<s?[...t,e]:t);return $.jsxs(`div`,{className:`v6-staff-picker`,children:[$.jsxs(`div`,{className:`v6-picker-head`,children:[$.jsxs(`span`,{className:`v6-label`,children:[c.length,`/`,s,` assigned`]}),$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>u(e=>{let t=[...e];for(let e of h)t.length<s&&!t.includes(e.m.uid)&&(e.free||e.here)&&!e.down&&t.push(e.m.uid);return t}),disabled:c.length>=s,children:`Fill with best available`})]}),m&&$.jsx(`p`,{className:`v5-warning`,children:`Stations are locked during a fight. Change them after the battle.`}),$.jsx(`div`,{className:`v5-roster`,children:g.map(({m:t,power:n,here:r,free:i,down:a})=>{let o=c.includes(t.uid);return $.jsxs(`button`,{type:`button`,className:`v5-roster-row ${o?`on`:``} ${a?`down`:``}`,"aria-pressed":o,disabled:a&&!o,onClick:()=>v(t.uid),children:[$.jsx(`span`,{className:`v5-portrait`,children:$.jsx(bC,{look:t.look,type:t.type})}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:t.name??pn(t.type).name}),` `,$.jsxs(`small`,{children:[pn(t.type).name,` · Lv `,t.level]}),$.jsx(`br`,{}),$.jsx(`small`,{children:a?`Knocked out this raid`:o?r?`On duty here`:i?`Assigning from the break room`:`Move from ${eD(e,t.uid)}`:i?`Break room · available`:`On ${eD(e,t.uid)}`})]}),$.jsxs(`small`,{className:`v5-roster-stats`,children:[`PWR `,R(n)]})]},t.uid)})}),_>0&&$.jsxs(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>f(!0),children:[`Show `,_,` monster`,_===1?``:`s`,` on other posts`]}),!h.some(e=>e.free)&&!d&&$.jsx(`p`,{className:`v4-muted`,children:`Everyone is posted somewhere. Hire more at the Tavern (Hire tab), or show monsters on other posts to move them.`}),$.jsx(`button`,{type:`button`,className:`v4-primary`,disabled:m,onClick:()=>{t(e=>ns(e,n,r,c),`tap`),i()},children:`Save assignments`})]})}var nD={hp:`HP`,atk:`attack`,def:`defence`,mag:`magic`,res:`resistance`,spd:`speed`,crit:`crit chance`,critdmg:`crit damage`,dodge:`dodge`,goldfind:`gold find`},rD={hp:`HP`,atk:`ATK`,def:`DEF`,mag:`MAG`,res:`RES`,spd:`SPD`,crit:`CRIT`,critdmg:`C.DMG`,dodge:`DODGE`,goldfind:`GOLD`},iD={tank:`Tank`,bruiser:`Bruiser`,caster:`Caster`,support:`Support`};function aD(e){let t=e.value;switch(e.type){case`stat_pct`:return e.stat===`crit`||e.stat===`dodge`?`+${t} ${nD[e.stat]}`:`+${t}% ${nD[e.stat??`atk`]}`;case`heal_after_wave`:return`Heal ${t}% HP after each wave`;case`revive_once`:return`Revive one fallen monster at ${t}% HP`;case`lifesteal`:return`Heal for ${t}% of damage dealt`;case`thorns`:return`Reflect ${t}% of damage taken`;case`gold_pct`:return`+${t}% gold this shift`;case`souls_pct`:return`+${t}% souls this shift`;case`double_strike_chance`:return`${t}% chance to strike twice`;case`shield_start`:return`Start each wave with a ${t}% HP shield`;case`execute_below`:return`Knock out adventurers below ${t}% HP`}}function oD(e){return Object.entries(re[e]).map(([e,t])=>e===`crit`||e===`critdmg`||e===`dodge`?`+${t} ${nD[e]}`:e===`goldfind`?`+${t}% gold find`:`×${(1+t/100).toFixed(2)} ${nD[e]}`).join(` · `)+` per level`}var sD={mini:`Mini-boss`,mid:`Mid-boss`,final:`Final boss`},cD=e=>[`basement`,`crypt`,`vault`].includes(e)?e:e===`sewer`?`basement`:e===`foundry`?`crypt`:`vault`,lD=[{id:`off`,label:`Off`,hint:`You roll and choose every move.`},{id:`roll`,label:`Auto-roll`,hint:`Rolls for you; you pick forks and cards.`},{id:`path`,label:`Auto-path`,hint:`Rolls and herds the party at forks; you pick cards.`},{id:`continue`,label:`Auto-continue`,hint:`Plays on by itself: rolls, forks, picks and the next raid.`}],uD=e=>({off:0,roll:1,path:2,continue:3})[e],dD=e=>e?`${e.turn}:${e.move??`-`}:${e.kind}`:``;function fD(e,t){let n=L(e,t.dungeon),r=vo(n),i=e=>{let i=e,a=0;for(let e=0;e<5;e++){let e=n.tiles[i];e.kind===`trap`&&(a+=2),e.kind===`minion_room`&&(a+=(n.rooms[String(i)]??[]).filter(e=>(t.monsterHp[e]??1)>0).length*2),(e.kind===`campfire`||e.kind===`shrine`||e.kind===`vault`)&&(a-=2),i=r.links[i]?.[0]??i}return a},a=t.fork?.options??[];return a.reduce((e,t)=>i(t)>i(e)?t:e,a[0]??0)}function pD({company:e,act:t,speed:n,onSpeed:r,autopilot:i,onAutopilot:a,onHQ:o=()=>{}}){let s=e.raid,c=L(e,s.dungeon),u=vo(c),[d,f]=l.useState(s.pos),[p,m]=l.useState({kind:`settled`}),[h,g]=l.useState(null),[_,v]=l.useState(s.turn===0),[y,b]=l.useState(null),[x,S]=l.useState(0),[C,w]=l.useState(null);l.useEffect(()=>{if(!C)return;let e=window.setTimeout(()=>w(null),Math.max(1600,2600/n));return()=>window.clearTimeout(e)},[C,n]),l.useEffect(()=>{S(0)},[s.turn]);let T=l.useCallback(e=>{let n=s.build?.[e];if(n){if(n.kind!==`fortify`){let e=c.tiles[n.tile];w({tile:n.tile,label:n.kind===`add_trap`?`New trap`:`Level ${(e&&`level`in e?e.level:1)+1}`,key:Date.now()})}t(t=>t.raid?.stage===`build`?bc(t,e):t,`level`)}},[s.build,c,t]),E=l.useSyncExternalStore(e=>(cT.add(e),()=>cT.delete(e)),()=>sT>0,()=>!1),ee=l.useRef(dD(s.log.at(-1))),te=l.useRef(s.turn),D=p.kind===`settled`,ne=l.useRef(n);ne.current=n;let O=uD(i);l.useEffect(()=>{TC(s.heroes.map(e=>e.look))},[s.heroes]),l.useEffect(()=>{let e=s.log.at(-1),t=dD(e);if(e&&t!==ee.current){if(ee.current=t,e.path?.length){let t=e.path;e.roll&&te.current!==e.turn?(te.current=e.turn,m({kind:`dice`,value:e.roll}),_w(`card`),window.setTimeout(()=>m(e=>e.kind===`dice`?{kind:`hop`,path:t,step:0}:e),Math.max(650,Math.round(1150/ne.current)))):m({kind:`hop`,path:t,step:0})}else f(s.pos),g({key:t,text:e.text,kind:e.kind}),e.kind===`boss`&&(_w(`crit`),bw(30)),m({kind:`pause`})}},[s.log,s.pos]);let k=Math.max(110,Math.round(260/n));l.useEffect(()=>{if(p.kind!==`hop`)return;if(p.step>=p.path.length){let e=s.log.at(-1);m(s.stage===`roll`||s.stage===`fork`?{kind:`settled`}:{kind:`pause`}),e&&(g({key:dD(e),text:e.text,kind:e.kind}),e.lap&&_w(`coin`),s.stage===`battle`&&_w(`crit`));return}let e=window.setTimeout(()=>{f(p.path[p.step]),_w(`tap`),m({...p,step:p.step+1})},k);return()=>window.clearTimeout(e)},[p,k,s.log,s.stage]),l.useEffect(()=>{if(p.kind!==`pause`)return;let e=window.setTimeout(()=>m({kind:`settled`}),Math.max(550,Math.round(1100/n)));return()=>window.clearTimeout(e)},[p,n]),l.useEffect(()=>{if(!h)return;let e=window.setTimeout(()=>g(null),Math.max(1400,2600/n));return()=>window.clearTimeout(e)},[h,n]);let re=l.useCallback(()=>{v(!1),t(e=>e.raid?.stage===`roll`?dc(e):e)},[t]),ie=l.useCallback(e=>t(t=>t.raid?.stage===`fork`?function(e,t){let n=ec(e,`fork`),r=n.fork??ws(`There is no fork to choose.`);return r.options.includes(t)||ws(`That corridor is not an option.`),fc(e,{...n,stage:`roll`,fork:null},r.die,r.steps,t)}(t,e):t,`tap`),[t]);l.useEffect(()=>{if(O===0||!D||_||E||C)return;let r=Math.max(450,1e3/n),i=null;if(s.stage===`roll`&&O>=1)i=re;else if(s.stage===`fork`&&O>=2)i=()=>ie(fD(e,s));else if(O>=3&&s.stage===`pick`&&s.offer?.length){let e=s.offer.find(gc)??s.offer[0];i=()=>t(t=>vc(t,e),`card`)}else O>=3&&s.stage===`build`&&s.build?.length?i=()=>T(0):O>=3&&s.stage===`memo`&&(i=()=>t(e=>xc(e,0),`card`));if(!i)return;let a=window.setTimeout(i,r);return()=>window.clearTimeout(a)},[O,D,_,E,C,T,s.stage,s.turn,s.moves,re,ie,n,t,e,s]);let ae=l.useCallback(()=>t(e=>e.raid?.stage===`battle`?uc(e):e,`tap`),[t]),oe=yo(c),se=s.gatesDone<3?oe[s.gatesDone]:null,ce=se!==null&&s.turn+1>=se,le=D&&s.stage===`roll`&&!s.netted&&!ce?mo(u,s.pos):new Map,ue=D&&s.stage===`fork`?s.fork?.options??[]:[],de=c.tiles[d];return $.jsxs(`div`,{className:`v5-raid`,children:[$.jsxs(`div`,{className:`v6-raid-top`,children:[$.jsx(`button`,{type:`button`,className:`v4-secondary v6-hq`,onClick:o,children:`‹ HQ`}),$.jsxs(`span`,{className:`v6-label`,children:[s.info.champion?`Champion raid`:s.replay?`Replay raid`:`Raid ${s.raidNo}`,` · Dungeon `,s.dungeon]}),$.jsxs(`span`,{className:`v6-raid-wallet`,children:[$.jsx(vS,{name:`gold`}),R(e.gold),` `,$.jsx(vS,{name:`soul`}),R(e.souls)]})]}),$.jsx(hD,{r:s}),$.jsx(gD,{r:s,gates:oe}),$.jsxs(`div`,{className:`v5-board-wrap`,children:[$.jsxs(`p`,{className:`v5-here`,children:[$.jsx(`b`,{children:`Here`}),` `,de?de.kind===`trap`?En(de.trap??`spikes`).name:Tn(de.kind).name:`—`,$.jsxs(`span`,{children:[$.jsx(`b`,{children:`Ahead`}),` `,se===null?`The Dungeon Heart`:`${Sn.board.bosses[[`mini`,`mid`,`final`][s.gatesDone]]} in ${Math.max(0,se-s.turn)} turn${se-s.turn===1?``:`s`}`]})]}),$.jsx(CE,{company:e,d:c,token:{at:d,look:(s.heroes.find(e=>e.hp>0)??s.heroes[0]).look,classId:(s.heroes.find(e=>e.hp>0)??s.heroes[0]).classId,count:nc(s).length,hopping:p.kind===`hop`},reach:le,forkOptions:ue,onChoose:ie,monsterHp:s.monsterHp,gatesDone:s.gatesDone,spotlight:D&&s.stage===`build`&&O<3?yD(s.build?.[x]):null,promoted:C,onTile:D&&(s.stage===`roll`||s.stage===`fork`)?b:void 0,onBossRoom:D&&(s.stage===`roll`||s.stage===`fork`)?e=>b({gate:e}):void 0}),p.kind===`dice`&&$.jsxs(`div`,{className:`v5-dice-stage`,"aria-live":`polite`,children:[$.jsx(mD,{value:p.value,rolling:!0,big:!0}),$.jsx(`b`,{className:`v5-dice-result`,children:p.value},p.value)]}),ue.length>0&&$.jsxs(`div`,{className:`v5-fork-bar`,role:`group`,"aria-label":`Choose a corridor`,children:[$.jsx(`small`,{children:`The corridor forks — herd them:`}),ue.map(e=>{let t=c.tiles[e],n=u.chords.some(t=>t.nodes[0]===e);return $.jsxs(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>ie(e),children:[n?`Shortcut`:`Outer corridor`,` `,$.jsxs(`small`,{children:[`→ `,t.kind===`trap`?En(t.trap??`spikes`).name:Tn(t.kind).name]})]},e)})]})]}),$.jsx(`p`,{className:`v6-ticker ${h?`fresh`:``} v6-ticker-${h?.kind??s.log.at(-1)?.kind??`start`}`,role:`status`,"aria-live":`polite`,children:s.log.at(-1)?.text??s.info.intro},h?.key??`idle`),$.jsx(fE,{company:e,act:t}),$.jsx(vE,{id:`forks`,company:e,act:t,when:uE(e,`forks`)}),$.jsx(vE,{id:`cards`,company:e,act:t,when:uE(e,`cards`)}),$.jsxs(`div`,{className:`v5-autopilot`,role:`group`,"aria-label":`Autopilot`,children:[$.jsxs(`small`,{children:[`Autopilot `,$.jsx(gE,{topic:`autopilot`})]}),lD.map(e=>$.jsx(`button`,{type:`button`,"aria-pressed":i===e.id,onClick:()=>a(e.id),children:e.label},e.id)),$.jsx(`p`,{children:lD.find(e=>e.id===i).hint})]}),$.jsxs(`div`,{className:`v5-raid-controls`,children:[$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>{window.confirm(`Leave this raid? It counts as a loss; the party leaves with its loot (minus one item each), but nothing is stolen.`)&&t(Tc)},children:`Leave`}),$.jsxs(`button`,{type:`button`,className:`v5-roll ${p.kind===`dice`?`rolling`:``}`,disabled:!D||s.stage!==`roll`,onClick:re,"aria-label":`Roll the die`,children:[$.jsx(mD,{value:p.kind===`dice`?p.value:s.log.at(-1)?.roll??1,rolling:!1}),$.jsx(`span`,{children:ce?`Boss!`:`Roll dice`})]}),$.jsx(`div`,{className:`v4-speed`,role:`group`,"aria-label":`Speed`,children:[1,2,4].map(e=>$.jsxs(`button`,{type:`button`,"aria-pressed":n===e,onClick:()=>r(e),children:[e,`×`]},e))})]}),_&&s.turn===0&&$.jsx(_D,{r:s,onGo:()=>{v(!1),_w(`card`)}}),D&&s.stage===`battle`&&s.battle&&$.jsxs(`div`,{className:`v5-overlay v5-battle-overlay`,children:[$.jsxs(`header`,{className:`v5-battle-head`,children:[$.jsx(`b`,{children:s.context?.kind===`boss`?Sn.board.bosses[s.context.gate]:Tn(`minion_room`).name}),$.jsx(`span`,{children:s.info.name})]}),$.jsx(Tw,{battle:s.battle,speed:n,onDone:ae,theme:cD(c.theme),bossGate:s.context?.kind===`boss`?s.context.gate:void 0,evolved:new Set(Object.entries(s.skills).filter(([,e])=>e>=5).map(([e])=>e))}),$.jsxs(`div`,{className:`v4-battle-controls`,children:[$.jsx(`div`,{className:`v4-speed`,role:`group`,"aria-label":`Battle speed`,children:[1,2,4].map(e=>$.jsxs(`button`,{type:`button`,"aria-pressed":n===e,onClick:()=>r(e),children:[e,`×`]},e))}),$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:ae,children:`Skip ›`})]})]}),$.jsx(EE,{company:e,act:t,n:s.dungeon,target:y,onClose:()=>b(null)}),D&&s.stage===`pick`&&O<3&&$.jsx(vD,{r:s,act:t}),D&&s.stage===`build`&&O<3&&$.jsx(CD,{company:e,r:s,pick:x,onPick:S,onTake:T}),D&&s.stage===`memo`&&O<3&&$.jsx(TD,{r:s,act:t})]})}function mD({value:e,rolling:t,big:n=!1}){let r={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};return $.jsx(`span`,{className:`v5-die ${n?`big`:``} ${t?`tumble`:``}`,"aria-hidden":`true`,children:Array.from({length:9},(t,n)=>$.jsx(`i`,{className:r[e]?.includes(n)?`on`:``},n))})}function hD({r:e}){let[t,n]=l.useState(!1);return $.jsxs(`section`,{className:`v5-party v6-party`,"aria-label":`Raiding party`,children:[$.jsxs(`button`,{type:`button`,className:`v5-party-name v6-party-open`,onClick:()=>n(!0),children:[$.jsx(`b`,{children:e.info.name}),$.jsx(`small`,{children:`Party file ›`})]}),$.jsxs(pT,{open:t,onClose:()=>n(!1),title:e.info.name,children:[$.jsxs(`p`,{children:[$.jsx(`b`,{children:`Purpose of visit:`}),` `,e.info.goal]}),e.heroes.map(e=>$.jsxs(`div`,{className:`v6-hero-row ${e.hp<=0?`down`:``}`,children:[$.jsx(`span`,{className:`v5-portrait`,children:$.jsx(vC,{look:e.look,classId:e.classId,pose:`idle`})}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:e.name}),$.jsxs(`small`,{children:[`Lv `,e.level,` `,P.adventurers.classes.find(t=>t.id===e.classId)?.name??e.classId,` · `,e.hp<=0?`down (soul collected)`:`${Math.round(e.hp)}/${e.maxHp} HP`]}),$.jsxs(`small`,{children:[`Carrying `,e.gear.length,` item`,e.gear.length===1?``:`s`,e.pending.length?` · arriving with ${e.pending.join(`, `)}`:``]})]})]},e.id)),$.jsxs(`p`,{className:`v4-muted`,children:[`Loot sack: `,R(e.sack),` gold. Win and you take it back with 50% interest. Every hero you down drops everything they carry.`]})]}),$.jsx(`div`,{className:`v5-party-heroes`,children:e.heroes.map(e=>$.jsxs(`div`,{className:`v5-hero-chip ${e.hp<=0?`down`:``}`,children:[$.jsxs(`div`,{className:`v5-hero-portrait`,children:[$.jsx(vC,{look:e.look,classId:e.classId,pose:`idle`}),e.hp<=0&&$.jsx(`span`,{className:`v5-soul small`,"aria-label":`Soul collected`,children:$.jsx(vS,{name:`soul`})})]}),$.jsx(`span`,{className:`v5-hero-name`,children:e.name}),$.jsx(`div`,{className:`v4-hpbar`,children:$.jsx(`i`,{style:{width:`${Math.max(0,Math.min(100,e.hp/e.maxHp*100))}%`}})}),$.jsx(`span`,{className:`v5-hero-status`,children:e.pending.map(e=>$.jsx(rw,{status:e},e))})]},e.id))}),$.jsxs(`div`,{className:`v5-party-meta`,children:[$.jsxs(`span`,{title:`Loot sack`,children:[$.jsx(tw,{id:`sack`}),` `,R(e.sack)]}),$.jsxs(`span`,{title:`Laps`,children:[`Lap `,e.laps+1]}),Object.entries(e.skills).map(([e,t])=>$.jsxs(`span`,{className:`v5-skill-chip`,title:wn(e).name,children:[$.jsx(ew,{skill:e}),` `,t]},e))]})]})}function gD({r:e,gates:t}){let n=t[2],r=Math.min(100,e.turn/n*100);return $.jsxs(`div`,{className:`v5-alarm`,"aria-label":`Boss alarm: turn ${e.turn} of ${n}`,children:[$.jsx(tw,{id:`alarm`,className:`v5-alarm-bell`}),$.jsxs(`div`,{className:`v5-alarm-track`,children:[$.jsx(`i`,{style:{width:`${r}%`}}),[`mini`,`mid`,`final`].map((r,i)=>$.jsx(`span`,{className:`v5-alarm-gate ${e.gatesDone>i?`done`:``}`,style:{left:`${t[i]/n*100}%`},title:`${sD[r]} at turn ${t[i]}`,children:$.jsx(tw,{id:r})},r))]}),$.jsxs(`small`,{children:[e.turn,`/`,n]})]})}function _D({r:e,onGo:t}){let n=e.info.champion?`Extreme`:e.heroes.length>=4?`High`:e.heroes.length>=2?`Moderate`:`Unusual`;return $.jsxs(`div`,{className:`v5-overlay v5-intro`,role:`dialog`,"aria-label":`Incident report: a raiding party arrives`,children:[$.jsxs(uT,{kind:`report`,title:`Incident Report`,stamp:$.jsx(dT,{text:e.info.champion?`Priority`:`Filed`,tone:e.info.champion?`void`:`pending`}),meta:[[`Case`,`DA-${e.dungeon}-${e.raidNo}`],[`Filed by`,`Front Desk`],[`Party`,e.info.name],[`Threat`,n]],children:[$.jsxs(`p`,{children:[$.jsx(`b`,{children:`Purpose of visit:`}),` `,e.info.goal]}),$.jsx(`div`,{className:`v5-intro-heroes`,children:e.heroes.map((e,t)=>$.jsxs(`figure`,{style:{animationDelay:`${t*120}ms`},children:[$.jsx(vC,{look:e.look,classId:e.classId,pose:`action`}),$.jsxs(`figcaption`,{children:[$.jsx(`b`,{children:e.name}),$.jsxs(`small`,{children:[`Lv `,e.level,` `,P.adventurers.classes.find(t=>t.id===e.classId)?.name??e.classId]}),$.jsx(`q`,{children:e.line})]})]},e.id))}),$.jsxs(`blockquote`,{children:[`“`,e.info.intro,`”`]})]}),$.jsx(`button`,{type:`button`,className:`v4-primary v4-big`,onClick:t,children:`Open the doors`})]})}function vD({r:e,act:t}){return $.jsx(`div`,{className:`v5-overlay v5-sheet-overlay`,children:$.jsxs(`div`,{className:`v5-sheet`,children:[$.jsx(`h3`,{children:`Card shrine — teach your monsters a trick`}),$.jsx(`div`,{className:`v4-cards`,children:(e.offer??[]).flatMap((n,r)=>{if(gc(n)){let i=_c(n),a=e.skills[i]??0,o=wn(i),s=a+1>=5;return[$.jsxs(`button`,{type:`button`,className:`v4-card v5-skill-card ${s?`evolve`:``}`,style:{animationDelay:`${r*90}ms`},onClick:()=>t(e=>vc(e,n),`card`),children:[$.jsx(ew,{skill:i,className:`v5-card-art`}),$.jsx(`span`,{className:`v4-card-rarity`,children:a?s?`Evolve!`:`Lv ${a} → ${a+1}`:`New skill`}),$.jsx(`strong`,{children:s?o.evolvedName:o.name}),$.jsx(`small`,{children:s?o.evolvedFlavor:o.flavor})]},n)]}let i=P.cards.find(e=>e.id===n);return i?[$.jsxs(`button`,{type:`button`,className:`v4-card rarity-card-${i.rarity}`,style:{animationDelay:`${r*90}ms`},onClick:()=>t(e=>vc(e,n),`card`),children:[$.jsx(`span`,{className:`v4-card-rarity`,children:i.rarity}),$.jsx(`strong`,{children:i.name}),$.jsx(`span`,{className:`v4-card-effect`,children:aD(i.effect)}),$.jsx(`small`,{children:i.flavor})]},n)]:[]})})]})})}var yD=e=>e&&e.kind!==`fortify`?e.tile:null;function bD(e,t,n){let r=new Map([[t,0]]),i=[t];for(;i.length;){let t=i.shift();if(t===n)return r.get(t);for(let n of e[t]??[])r.has(n)||(r.set(n,r.get(t)+1),i.push(n))}return null}function xD(e,t,n){let r=bD(e,t,n),i=bD(e,n,t);return r===0?`right where the party stands`:r!==null&&(i===null||r<=i)?`${r} tile${r===1?``:`s`} ahead of the party`:i===null?`on the floor plan`:`${i} tile${i===1?``:`s`} behind the party`}function SD(e,t,n,r){let i=L(e,t);if(n.kind===`fortify`)return{title:`Fortify the ${sD[n.gate]} room`,where:`Boss room`,detail:`Everyone stationed there fights with +25% stats for the rest of this raid.`};let a=xD(vo(i).links,r,n.tile);if(n.kind===`add_trap`){let e=En(n.trap);return{title:`New trap: ${e.name}`,where:`Empty corridor, ${a}`,detail:`${e.description} Heroes who land on it get hurt, and it earns bones every time it fires.`}}let o=i.tiles[n.tile];if(o?.kind===`trap`)return{title:`Upgrade ${En(o.trap??`spikes`).name}: Lv ${o.level} → ${o.level+1}`,where:`Your trap, ${a}`,detail:`Hits harder every time a hero lands on it, and raises supervisor income.`};let s=o&&`level`in o?o.level:1,c=N(s+1)>N(s);return{title:`Expand minion room: Lv ${s} → ${s+1}`,where:`Minion room, ${a}`,detail:c?`Unlocks another staff desk in this room: post one more monster here.`:`Raises supervisor income. Lv 5 and Lv 15 each add a staff desk.`}}function CD({company:e,r:t,pick:n,onPick:r,onTake:i}){let a=t.build??[],o=L(e,t.dungeon).tiles;return $.jsxs(`div`,{className:`v61-build`,role:`dialog`,"aria-label":`Build site: one free job`,children:[$.jsxs(`header`,{children:[$.jsx(tw,{id:`build`}),$.jsxs(`div`,{children:[$.jsx(`span`,{className:`v6-label`,children:`Build site`}),$.jsx(`b`,{children:`The contractors offer one free job`}),$.jsx(`small`,{children:`Tap an option to see it on the floor plan, then sign off.`})]})]}),$.jsx(`div`,{className:`v61-build-options`,role:`radiogroup`,children:a.map((i,a)=>{let s=SD(e,t.dungeon,i,t.pos);return $.jsxs(`button`,{type:`button`,role:`radio`,"aria-checked":n===a,className:`v61-build-option ${n===a?`on`:``}`,onClick:()=>r(a),children:[i.kind===`add_trap`?$.jsx(nw,{trap:i.trap}):i.kind===`fortify`?$.jsx(tw,{id:i.gate}):$.jsx(tw,{id:o[i.tile]?.kind??`build`}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:s.title}),$.jsx(`small`,{className:`v61-where`,children:s.where}),$.jsx(`small`,{children:s.detail})]})]},a)})}),$.jsx(`button`,{type:`button`,className:`v4-primary v61-signoff`,disabled:!a[n],onClick:()=>i(n),children:`Sign off on this job`})]})}var wD={gold_gain:`Gain gold`,gold_loss:`Lose gold`,party_heal:`Heroes heal`,party_damage:`Heroes take damage`,party_buff:`Heroes get stronger`,monster_heal:`Monsters heal`,trap_upgrade:`Traps level up`,card_draw:`Draw a card`,soul_gain:`Gain souls`,nothing:`Nothing happens`};function TD({r:e,act:t}){let n=Sn.memos.find(t=>t.id===e.memo)??Sn.memos[0];return $.jsx(`div`,{className:`v5-overlay v5-sheet-overlay`,children:$.jsxs(`div`,{className:`v5-sheet v5-memo`,children:[$.jsx(sw,{roles:[`mailroom`,`courier`],staffKey:`memo:${e.turn}`,fallbackLine:`Memo for management. Sign here, please.`,className:`compact`}),$.jsx(`h3`,{children:n.title}),$.jsx(`p`,{children:n.text}),$.jsx(`div`,{className:`v5-options`,children:n.choices.map((e,n)=>$.jsxs(`button`,{type:`button`,className:`v5-option`,onClick:()=>t(e=>xc(e,n),`card`),children:[$.jsx(`b`,{children:e.label}),$.jsxs(`small`,{children:[wD[e.effect],e.effect!==`nothing`&&e.effect!==`card_draw`?` (${e.value})`:``]})]},n))})]})})}function ED(e=5e3){let[t,n]=l.useState(()=>Date.now());return l.useEffect(()=>{let t=window.setInterval(()=>n(Date.now()),e);return()=>window.clearInterval(t)},[e]),t}var eO=(e,t)=>{let n=L(e,t);return j(n.n,Cn(n.theme).name)};function tO({company:e,act:t,focus:n,onFocus:r}){let i=e.dungeons.filter(e=>!e.cleared).at(-1)??e.dungeons.at(-1),[a,o]=l.useState(n??i.n);l.useEffect(()=>{n&&o(n)},[n]);let s=L(e,e.dungeons.some(e=>e.n===a)?a:i.n),[c,u]=l.useState(null),[d,f]=l.useState(!1),[p,m]=l.useState(!1),h=ED(),g=ge(s.n),_=s.cleared?g:Math.min(g,s.raidsWon+1),v=l.useMemo(()=>s.cleared?null:ba(`${e.seed}:d${s.n}`,s.n,_,g).info,[e.seed,s.n,s.cleared,_,g]),y=xo(s).length,b=cs(e,s,h),x=e.dungeons.findIndex(e=>e.n===s.n),S=t=>{let n=e.dungeons[x+t];n&&(_w(`tap`),o(n.n),r?.(n.n))};return $.jsxs(`div`,{className:`v6-home`,children:[$.jsx(yE,{company:e,act:t}),$.jsx(vE,{id:`managers`,company:e,act:t,when:uE(e,`managers`)}),$.jsxs(`header`,{className:`v6-home-head`,children:[$.jsxs(`div`,{children:[$.jsxs(`span`,{className:`v6-label`,children:[`Dungeon `,s.n,` · `,s.cleared?`Cleared · ${s.raidsWon} raids repelled`:`Raid ${_} of ${g}`]}),$.jsx(`h1`,{children:eO(e,s.n)})]}),$.jsxs(`div`,{className:`v6-home-nav`,children:[$.jsx(`button`,{type:`button`,className:`v4-secondary`,"aria-label":`Previous dungeon`,disabled:x<=0,onClick:()=>S(-1),children:`‹`}),$.jsx(`button`,{type:`button`,className:`v4-secondary`,"aria-label":`Next dungeon`,disabled:x>=e.dungeons.length-1,onClick:()=>S(1),children:`›`}),$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>f(!0),children:`All`})]})]}),$.jsxs(`div`,{className:`v6-home-chips`,children:[v&&$.jsxs(`div`,{className:`v6-chip`,children:[$.jsx(`span`,{className:`v6-label`,children:`Next party`}),v.name]}),$.jsxs(`button`,{type:`button`,className:`v6-chip`,onClick:()=>m(!0),children:[$.jsx(`span`,{className:`v6-label`,children:s.manager?`Supervisor Lv ${s.manager.level}`:s.cleared?`Hire a supervisor`:`Supervisor`}),s.manager?$.jsxs($.Fragment,{children:[`Collect `,$.jsx(vS,{name:`gold`}),R(b.gold),` `,$.jsx(vS,{name:`soul`}),R(b.souls),b.items>0?` · ${b.items} gear`:``]}):s.cleared?$.jsxs($.Fragment,{children:[`From `,$.jsx(vS,{name:`gold`}),R(tt(s.n))]}):`Clear the dungeon to hire`]})]}),$.jsxs(`div`,{className:`v6-home-plan`,children:[$.jsx(CE,{company:e,d:s,follow:!1,onTile:e.raid?.dungeon===s.n?void 0:u,onBossRoom:e.raid?.dungeon===s.n?void 0:e=>u({gate:e})}),$.jsx(`p`,{className:`v6-plan-hint`,children:`Tap a room, trap or boss room to staff or upgrade it`}),$.jsxs(`button`,{type:`button`,className:`v6-play`,disabled:!y||!!e.raid,onClick:()=>t(e=>ac(e,s.n),`card`),children:[$.jsx(`b`,{children:e.raid?`Raid in progress`:s.cleared?`Replay raid`:`Open for raids`}),$.jsx(`small`,{children:y?e.raid?`Use Return above`:v?v.name:`Random party at top difficulty`:`Station monsters first — tap a boss room`})]})]}),$.jsx(EE,{company:e,act:t,n:s.n,target:c,onClose:()=>u(null)}),$.jsxs(pT,{open:p,onClose:()=>m(!1),title:`${eO(e,s.n)} · Supervisor`,children:[!s.cleared&&$.jsxs(`p`,{className:`v4-muted`,children:[`Clear this dungeon (`,s.raidsWon,`/`,g,` raids) to hire a supervisor who runs it while you're away: gold, souls and a trickle of gems every hour.`]}),s.cleared&&!s.manager&&$.jsxs($.Fragment,{children:[$.jsxs(`p`,{children:[`Hire `,$.jsx(`b`,{children:Cn(s.theme).managerName}),`, `,Cn(s.theme).managerTitle,`. “`,Cn(s.theme).managerLine,`”`]}),$.jsxs(`button`,{type:`button`,className:`v4-primary`,disabled:e.gold<tt(s.n),onClick:()=>t(e=>os(e,s.n,Date.now()),`coin`),children:[`Hire · `,$.jsx(vS,{name:`gold`}),R(tt(s.n))]})]}),s.manager&&$.jsxs($.Fragment,{children:[$.jsxs(`p`,{children:[$.jsx(`b`,{children:Cn(s.theme).managerName}),` · Lv `,s.manager.level,` supervisor · income ×`,st(s.manager.level).toFixed(2)]}),$.jsxs(`button`,{type:`button`,className:`v4-primary`,disabled:b.gold<=0&&b.souls<=0&&s.lastClaim<=h,onClick:()=>t(e=>ls(e,s.n,Date.now(),ti),`coin`),children:[`Collect `,$.jsx(vS,{name:`gold`}),R(b.gold),` `,$.jsx(vS,{name:`soul`}),R(b.souls),b.items>0?` · ${b.items} gear`:``]}),$.jsxs(`button`,{type:`button`,className:`v4-buy`,disabled:e.gold<ot(s.n,s.manager.level),onClick:()=>t(e=>ss(ls(e,s.n,Date.now(),ti),s.n),`level`),children:[`Promote to Lv `,s.manager.level+1,` (×`,st(s.manager.level+1).toFixed(2),`) · `,$.jsx(vS,{name:`gold`}),R(ot(s.n,s.manager.level))]}),$.jsxs(`p`,{className:`v4-muted`,children:[`Every level adds 25% income; every 10th level doubles it. Earnings bank for up to `,e.rank>=4?12:8,` hours.`]})]})]}),$.jsx(pT,{open:d,onClose:()=>f(!1),title:`Dungeon portfolio`,children:[...e.dungeons].reverse().map(t=>{let n=cs(e,t,h);return $.jsxs(`button`,{type:`button`,className:`v6-portfolio-row ${t.n===s.n?`on`:``}`,onClick:()=>{o(t.n),r?.(t.n),f(!1)},children:[$.jsxs(`span`,{className:`v5-dungeon-num`,children:[`#`,t.n]}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:eO(e,t.n)}),$.jsxs(`small`,{children:[t.cleared?`Cleared · ${t.manager?`supervisor Lv ${t.manager.level}`:`no supervisor`}`:`${t.raidsWon}/${ge(t.n)} raids`,` · `,xo(t).length,` on staff`]})]}),t.manager&&n.gold>0&&$.jsxs(`small`,{className:`v6-portfolio-income`,children:[$.jsx(vS,{name:`gold`}),R(n.gold)]})]},t.n)})})]})}var nO=e=>j(e.n,Cn(e.theme).name);function rO({company:e,act:t,speed:n,onSpeed:r,autopilot:i=`off`,onAutopilot:a=()=>{},showRaid:o=!0,onRaidOpen:s=()=>{}}){let[c,u]=l.useState(void 0);return e.raid&&o?$.jsx(pD,{company:e,act:t,speed:n,onSpeed:r,autopilot:i,onAutopilot:a,onHQ:()=>s(!1)}):e.lastOutcome?$.jsx(iO,{company:e,act:t,autopilot:i,onAutopilot:a,openStations:e=>{t(Ec),u(e)}}):$.jsx(tO,{company:e,act:t,focus:c,onFocus:u})}function iO({company:e,act:t,openStations:n,autopilot:r,onAutopilot:i}){let a=e.lastOutcome,o=L(e,a.dungeon),s=a.newDungeon??a.dungeon,c=xo(L(e,s)).length>0,[u,d]=l.useState(r===`continue`&&c?4:0);l.useEffect(()=>{if(r!==`continue`||!c){d(0);return}if(u<=0)return;let e=window.setTimeout(()=>{u===1&&t(e=>e.lastOutcome?ac(Ec(e),s):e,`card`),d(u-1)},1e3);return()=>window.clearTimeout(e)},[r,u,c,s,t]);let f=a.bones??0,p=a.gems??0,m=[...a.won?[{label:`Raid pot, loot sack & hero purses`,value:`+${R(a.gold)} gold`,tone:`gain`}]:a.gold>0?[{label:`Consolation (heroes downed)`,value:`+${R(a.gold)} gold`,tone:`gain`}]:[],...a.stolenGold?[{label:`Theft`,value:`−${R(a.stolenGold)} gold`,tone:`loss`}]:[],...a.stolenItem?[{label:`Treasure stolen`,value:`${a.stolenItem.rarity} item`,tone:`loss`}]:[],...a.souls?[{label:`Souls collected`,value:`+${R(a.souls)}`,tone:`gain`}]:[],...f?[{label:`Bones (board actions)`,value:`+${R(f)}`,tone:`gain`}]:[],...p?[{label:`Gems`,value:`+${p}`,tone:`gain`}]:[],{label:`Staff training (XP)`,value:`+${R(a.xp)}`},...a.items.length?[{label:`Assets acquired`,value:`${a.items.length} item${a.items.length===1?``:`s`}`}]:[],...a.issued?[{label:`Issued to crew (auto-equip)`,value:`${a.issued} change${a.issued===1?``:`s`}`}]:[]];return $.jsxs(`div`,{className:`v4-screen v5-outcome ${a.won?`won`:`lost`}`,children:[$.jsxs(uT,{kind:`statement`,title:`Quarterly Statement`,meta:[[`Account`,nO(o)],[`Re`,a.partyName]],stamp:$.jsx(dT,{text:a.won?`Approved`:a.abandoned?`Void`:`Written off`,tone:a.won?`approved`:`void`}),children:[$.jsx(`p`,{className:`v6-outcome-headline`,children:a.won?`Raid repelled.`:a.abandoned?`Raid abandoned.`:`The heroes got away with it.`}),$.jsxs(`blockquote`,{children:[`“`,a.line,`”`]}),$.jsx(fT,{rows:m}),a.items.length>0&&$.jsx(`div`,{className:`v5-loot-pour`,"aria-label":`Gear acquired`,children:a.items.map((e,t)=>$.jsx(`span`,{style:{animationDelay:`${t*110}ms`},children:$.jsx(pS,{defId:e.defId,rarity:e.rarity})},t))}),a.cleared&&$.jsxs(`p`,{className:`v4-unlock`,children:[`Dungeon cleared. `,a.newDungeon?`${nO(L(e,a.newDungeon))} is now open, and `:``,`you can hire a supervisor to run `,nO(o),` for passive income.`]})]}),a.won&&a.items.length>0&&$.jsx(sw,{roles:[`appraiser`],staffKey:`appraiser`,line:`${a.items.length} piece${a.items.length===1?``:`s`} of gear logged into the vault.`,className:`compact`}),!a.won&&!a.abandoned&&$.jsx(sw,{roles:[`security`],staffKey:`stations`,fallbackLine:`In my defence, they had a very convincing clipboard.`,className:`compact`}),$.jsx(fE,{company:e,act:t}),u>0&&$.jsxs(`p`,{className:`v5-autonext`,children:[`Auto-continue: next raid in `,u,`… `,$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>i(`path`),children:`Stop`})]}),r===`continue`&&!c&&$.jsx(`p`,{className:`v5-warning`,children:`Auto-continue paused: staff the new dungeon first.`}),$.jsxs(`div`,{className:`v5-outcome-actions`,children:[$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>t(Ec,`tap`),children:`Back to the dungeon`}),c?$.jsx(`button`,{type:`button`,className:`v4-primary`,onClick:()=>t(e=>ac(Ec(e),s),`card`),children:a.newDungeon?`Next dungeon`:`Next raid`}):$.jsx(`button`,{type:`button`,className:`v4-primary`,onClick:()=>n(s),children:`Staff the new dungeon`})]})]})}var aO=new Set([`crit`,`critdmg`,`dodge`,`goldfind`]),oO=(e,t)=>aO.has(e)?`${Math.round(t*10)/10}%`:R(Math.round(t)),sO=e=>Object.entries(Ei(e)).map(([e,t])=>`${rD[e]} +${oO(e,t)}`).join(` · `),cO=e=>e.name??pn(e.type).name;function lO(e,t){let n=So(e,t);if(!n)return`Break room`;let r=L(e,n.n),i=n.post.kind===`boss`?{mini:`Mini-boss room`,mid:`Mid-boss room`,final:`Dungeon Heart`}[n.post.gate]:`Minion room ${n.post.tile}`;return`${j(r.n,Cn(r.theme).name)} · ${i}`}var uO=e=>P.adventurers.personalities.find(t=>t.id===e)?.name??``;function dO({company:e,monster:t,onOpen:n}){let r=ce[t.type],i=t.level>=pe(e.rank),a=So(e,t.uid);return $.jsxs(`button`,{type:`button`,className:`v4-monster-card v61-row ${a?``:`idle`}`,onClick:n,children:[$.jsx(`span`,{className:`v5-portrait`,children:$.jsx(bC,{look:t.look,type:t.type})}),$.jsxs(`span`,{className:`v4-monster-copy`,children:[$.jsxs(`strong`,{children:[cO(t),` `,$.jsx(`small`,{className:`v5-type-tag`,children:pn(t.type).name})]}),$.jsxs(`small`,{children:[iD[r.role],` · Lv `,t.level,i?` (max)`:``,` · `,$.jsx(`span`,{className:a?`v61-duty`:`v61-break`,children:lO(e,t.uid)})]}),$.jsx(`span`,{className:`v4-meter thin`,children:$.jsx(`i`,{style:{width:`${i?100:t.xp/ei(t.level)*100}%`}})})]}),$.jsxs(`span`,{className:`v61-pwr`,children:[$.jsx(`small`,{children:`PWR`}),$.jsx(`b`,{children:R(TE(e,t))})]})]})}function fO({company:e,act:t,monster:n,onNotice:r}){let[i,a]=l.useState(null),[o,s]=l.useState(null),c=So(e,n.uid),u=_s(e,n),d=ce[n.type],f=mi(e),p=t=>{let n=e.inventory.find(e=>e.uid===t);return D[n.rarity]*(1+.1*(n.level-1))};return $.jsxs(`div`,{className:`v61-file`,children:[$.jsxs(`div`,{className:`v61-file-head`,children:[$.jsx(`span`,{className:`v5-portrait big`,children:$.jsx(bC,{look:n.look,type:n.type})}),$.jsxs(`div`,{children:[$.jsxs(`span`,{className:`v6-label`,children:[pn(n.type).name,` · `,iD[d.role],n.personality?` · ${uO(n.personality)}`:``]}),o===null?$.jsxs(`h3`,{className:`v61-name`,children:[cO(n),` `,$.jsx(`button`,{type:`button`,className:`v61-link`,onClick:()=>s(cO(n)),children:`Rename`})]}):$.jsxs(`form`,{className:`v61-rename`,onSubmit:e=>{e.preventDefault();try{t(e=>hi(e,n.uid,o),`tap`),r(`Name-change form filed: ${f} gold.`),s(null)}catch(e){r(e.message)}},children:[$.jsx(`input`,{"aria-label":`New name`,value:o,maxLength:24,autoFocus:!0,onChange:e=>s(e.target.value)}),$.jsxs(`button`,{type:`submit`,className:`v4-primary`,disabled:!o.trim()||e.gold<f,children:[`File · `,$.jsx(vS,{name:`gold`}),R(f)]}),$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>s(null),children:`Cancel`})]}),$.jsxs(`p`,{className:`v4-muted`,children:[`Lv `,n.level,` / `,pe(e.rank),` · `,R(n.xp),` / `,R(ei(n.level)),` XP`]})]})]}),$.jsx(`p`,{className:`v4-muted`,children:pn(n.type).description}),$.jsx(`h4`,{className:`v6-label`,children:`Performance review`}),$.jsx(`dl`,{className:`v61-stats`,children:[`hp`,`atk`,`mag`,`def`,`res`,`spd`,`crit`,`critdmg`,`dodge`,`goldfind`].map(e=>$.jsxs(`div`,{children:[$.jsx(`dt`,{title:nD[e],children:rD[e]}),$.jsx(`dd`,{children:oO(e,u[e])})]},e))}),$.jsxs(`p`,{className:`v4-muted small`,children:[`Attacks with `,d.attack===`magic`?`magic (MAG vs RES)`:`weapons (ATK vs DEF)`,d.taunt?` · draws enemy attacks`:``,`. Includes gear, training and rank bonuses.`]}),$.jsx(`h4`,{className:`v6-label`,children:`Posting`}),$.jsx(`p`,{className:c?`v61-duty`:`v61-break`,children:lO(e,n.uid)}),!c&&$.jsx(`p`,{className:`v4-muted small`,children:`In the break room: hired but not posted anywhere, so not fighting and not earning. Tap a room on Home to post them.`}),$.jsxs(`div`,{className:`v4-detail-actions`,children:[$.jsx(`button`,{type:`button`,className:`v4-secondary`,disabled:!c||e.raid?.dungeon===c.n&&e.raid.stage===`battle`,onClick:()=>t(e=>function(e,t){let n=So(e,t);return n?(es(e,n.n)&&ho(ts),{...e,dungeons:e.dungeons.map(e=>wo(e,[t]))}):e}(e,n.uid),`tap`),children:`Send to break room`}),$.jsxs(`label`,{className:`v4-toggle`,children:[$.jsx(`input`,{type:`checkbox`,checked:!!n.keepLoadout,onChange:e=>{let r=e.target.checked;t(e=>({...e,monsters:e.monsters.map(e=>e.uid===n.uid?{...e,keepLoadout:r}:e)}))}}),` Keep my loadout (auto-equip skips them)`]})]}),$.jsx(`h4`,{className:`v6-label`,children:`Equipment`}),$.jsx(`div`,{className:`v4-gear-slots`,children:h.map(t=>{let r=n.gear[t],o=r&&e.inventory.find(e=>e.uid===r);return $.jsxs(`button`,{type:`button`,className:`v4-gear-slot ${i===t?`selected`:``}`,onClick:()=>a(i===t?null:t),children:[o?$.jsx(pS,{defId:o.defId,rarity:o.rarity}):$.jsx(`i`,{className:`v4-empty-slot`}),$.jsxs(`span`,{children:[$.jsx(`small`,{children:t}),$.jsx(`b`,{children:o?fn(o.defId).name:`Empty`}),o&&$.jsxs(`small`,{children:[`Lv `,o.level,` · `,sO(o)]})]})]},t)})}),i&&$.jsxs(`div`,{className:`v4-gear-picker`,role:`list`,children:[n.gear[i]&&$.jsx(`button`,{type:`button`,className:`v4-secondary`,onClick:()=>{t(e=>si(e,n.uid,i),`tap`),a(null)},children:`Unequip`}),(()=>{let o=t=>e.monsters.find(e=>Object.values(e.gear).includes(t)),s=e.inventory.filter(e=>fn(e.defId).slot===i&&e.uid!==n.gear[i]).sort((e,t)=>p(t.uid)-p(e.uid)),c=s.filter(e=>!o(e.uid)).slice(0,30),l=s.filter(e=>o(e.uid)).slice(0,30),u=e=>{let i=o(e.uid);return $.jsxs(`button`,{type:`button`,role:`listitem`,className:`v4-pick-item rarity-${e.rarity} ${i?`v5-worn`:``}`,onClick:()=>{t(t=>oi(t,n.uid,e.uid),`tap`),i&&r(`${fn(e.defId).name} moved from ${cO(i)} to ${cO(n)}.`),a(null)},children:[$.jsx(pS,{defId:e.defId,rarity:e.rarity}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:fn(e.defId).name}),$.jsxs(`small`,{children:[e.rarity,` · Lv `,e.level,` · `,sO(e)]})]}),i&&$.jsxs(`span`,{className:`v5-worn-by`,children:[$.jsx(`span`,{className:`v5-portrait tiny`,children:$.jsx(bC,{look:i.look,type:i.type})}),$.jsxs(`small`,{children:[`Take from `,cO(i)]})]})]},e.uid)};return $.jsxs($.Fragment,{children:[$.jsxs(`h4`,{className:`v5-pick-head`,children:[`Available `,$.jsx(`small`,{children:c.length})]}),c.length?c.map(u):$.jsxs(`p`,{className:`v4-muted`,children:[`No spare `,i,`s: everything is being worn.`]}),l.length>0&&$.jsxs($.Fragment,{children:[$.jsxs(`h4`,{className:`v5-pick-head`,children:[`Worn by other monsters `,$.jsx(`small`,{children:`equipping takes it off them`})]}),l.map(u)]})]})})()]})]})}function pO({company:e,act:t,onNotice:n=()=>{}}){let[r,i]=l.useState(null),[a,o]=l.useState(`all`),[s,c]=l.useState(`power`),u=e.monsters.find(e=>e.uid===r),d=t=>So(e,t.uid)?.n??0,f=e.monsters.filter(e=>d(e)>0).length,p=new Map;for(let t of e.monsters){let e=d(t);e&&p.set(e,(p.get(e)??0)+1)}let m=e.monsters.filter(e=>a===`all`||(a===`duty`?d(e)>0:a===`break`?d(e)===0:d(e)===Number(a.slice(1)))),h=new Map(m.map(t=>[t.uid,TE(e,t)]));m.sort((e,t)=>s===`power`?h.get(t.uid)-h.get(e.uid):s===`level`?t.level-e.level:cO(e).localeCompare(cO(t)));let g=[{id:`all`,label:`All ${e.monsters.length}`},{id:`duty`,label:`On duty ${f}`},{id:`break`,label:`Break room ${e.monsters.length-f}`},...[...p.keys()].sort((e,t)=>e-t).map(e=>({id:`d${e}`,label:`D${e} · ${p.get(e)}`}))];return $.jsxs(`div`,{className:`v4-screen v4-crew`,children:[$.jsxs(`div`,{className:`v6-crew-tools`,children:[$.jsx(`button`,{type:`button`,className:`v4-primary`,disabled:!!e.raid,onClick:()=>{let r=0;try{r=Ss(e).changes.length}catch{}t(e=>Ss(e).company,`level`),n(r?`Auto-equip: ${r} upgrade${r===1?``:`s`} issued.`:`Everyone already has their best gear.`)},children:e.raid?`Auto-equip paused during a raid`:`Auto-equip best gear`}),$.jsxs(`label`,{className:`v4-toggle`,children:[$.jsx(`input`,{type:`checkbox`,checked:e.prefs.autoEquip,onChange:e=>{let n=e.target.checked;t(e=>({...e,prefs:{...e.prefs,autoEquip:n}}))}}),` Auto-equip after each raid`]})]}),$.jsxs(`h3`,{className:`v4-section-title`,children:[`Personnel `,$.jsx(gE,{topic:`crew`})]}),$.jsx(`div`,{className:`v61-filters`,role:`radiogroup`,"aria-label":`Show`,children:g.map(e=>$.jsx(`button`,{type:`button`,role:`radio`,"aria-checked":a===e.id,className:`g6-chip ${a===e.id?`on`:``}`,onClick:()=>o(e.id),children:e.label},e.id))}),$.jsxs(`div`,{className:`v61-sort`,children:[$.jsx(`span`,{className:`v6-label`,children:`Sort`}),[`power`,`level`,`name`].map(e=>$.jsx(`button`,{type:`button`,"aria-pressed":s===e,className:`g6-chip ${s===e?`on`:``}`,onClick:()=>c(e),children:e===`power`?`Power`:e===`level`?`Level`:`Name`},e))]}),a===`break`&&$.jsxs(`p`,{className:`v61-note`,children:[`The `,$.jsx(`b`,{children:`break room`}),` is where hired monsters wait when they aren't posted to a dungeon. They don't fight, earn or gain supervisor XP there. Tap a room on Home to post them.`]}),$.jsx(`div`,{className:`v4-monster-list`,children:m.map(t=>$.jsx(dO,{company:e,monster:t,onOpen:()=>i(t.uid)},t.uid))}),!m.length&&$.jsx(`p`,{className:`v4-muted`,children:`Nobody here.`}),$.jsx(pT,{open:!!u,onClose:()=>i(null),title:`Personnel file`,wide:!0,children:u&&$.jsx(fO,{company:e,act:t,monster:u,onNotice:n},u.uid)})]})}function mO(e,t){for(let n=0;n<1e3;n++){let n=e.attributes[t]+1;if(n>nr(e.rank)||e.gold<tr(n,e.rank))break;e=br(e,t)}return e}function hO({company:e,act:t}){let n=nr(e.rank),r=f.reduce((t,r)=>t+Math.min(e.attributes[r],n)-Math.min(e.attributes[r],nr(e.rank-1)),0),i=mt(e.rank),a=rr(e.attributes,e.rank)&&e.counters.raidsWon>=i&&e.rank<12,[o,s]=l.useState(!1);return $.jsxs(`div`,{className:`v4-screen v4-company`,children:[$.jsxs(`button`,{type:`button`,className:`v6-handbook-row`,onClick:()=>s(!0),children:[$.jsx(`span`,{className:`v6-label`,children:`Employee Handbook`}),$.jsx(`b`,{children:`How everything works · replay the orientation`})]}),$.jsx(_E,{open:o,onClose:()=>s(!1),onReplayOrientation:()=>{t(oE),s(!1)}}),$.jsx(mS,{id:`bg_company`}),$.jsx(sw,{roles:[`payroll`],staffKey:`payroll`,fallbackLine:`Training invoices go through me. The first one’s on the house.`,className:`compact`}),$.jsxs(`section`,{className:`v4-rank-card`,children:[$.jsx(yS,{rank:e.rank}),$.jsxs(`div`,{className:`v4-rank-copy`,children:[$.jsxs(`small`,{children:[`Rank `,e.rank]}),$.jsx(`h2`,{children:hn(e.rank)}),$.jsx(`div`,{className:`v4-meter`,"aria-label":`${r} of 50 levels this rank`,children:$.jsx(`i`,{style:{width:`${r/50*100}%`}})}),$.jsxs(`p`,{children:[r,`/50 training levels · Review: `,i,` raids won `,e.counters.raidsWon>=i?`✓`:`(${e.counters.raidsWon} so far)`]})]}),$.jsx(`button`,{type:`button`,className:`v4-primary ${a?`v4-glow`:``}`,disabled:!a,onClick:()=>t(I,`rankup`),children:e.rank>=12?`Top of the ladder`:a?`Promote to ${hn(e.rank+1)}`:`Promotion`})]}),$.jsxs(`h3`,{className:`v4-section-title`,children:[`Company training `,$.jsx(`small`,{children:`applies to every monster`})]}),$.jsx(`ul`,{className:`v4-attr-list`,children:f.map(r=>{let i=e.attributes[r],a=i>=n,o=tr(i+1,e.rank),s=P.company.attributes.find(e=>e.id===r);return $.jsxs(`li`,{className:`v4-attr`,children:[$.jsx(vS,{name:r}),$.jsxs(`div`,{className:`v4-attr-copy`,children:[$.jsxs(`strong`,{children:[s?.name??r,` `,$.jsxs(`span`,{children:[`Lv `,i,`/`,n]})]}),$.jsx(`small`,{children:oD(r)}),$.jsx(`div`,{className:`v4-meter thin`,children:$.jsx(`i`,{style:{width:`${(i-nr(e.rank-1))/10*100}%`}})})]}),$.jsxs(`div`,{className:`v4-attr-buy`,children:[$.jsx(`button`,{type:`button`,className:`v4-buy`,disabled:a||e.gold<o,onClick:()=>t(e=>br(e,r),`coin`),children:a?`Capped`:o===0?`Free`:$.jsxs($.Fragment,{children:[$.jsx(vS,{name:`gold`}),` `,R(o)]})}),!a&&$.jsx(`button`,{type:`button`,className:`v4-buy-max`,disabled:e.gold<o,onClick:()=>t(e=>mO(e,r),`coin`),children:`Max`})]})]},r)})}),$.jsxs(`h3`,{className:`v4-section-title`,children:[`Soul fine-tuning `,$.jsx(`small`,{children:`permanent, one stat at a time`})]}),e.rank<fe.soulTuning?$.jsxs(`p`,{className:`v4-locked`,children:[$.jsx(vS,{name:`lock`}),` Unlocks at `,hn(fe.soulTuning),` (rank `,fe.soulTuning,`). Souls you collect now are saved.`]}):$.jsx(`ul`,{className:`v4-soul-list`,children:p.map(n=>{let r=e.soulLevels[n],i=ir(r+1),a=ie[n],o=xr(n),s=o!==null&&r>=o;return $.jsxs(`li`,{children:[$.jsxs(`span`,{children:[nD[n],` `,$.jsxs(`small`,{children:[`Lv `,r,o===null?``:`/${o}`,` · +`,a,n===`crit`||n===`critdmg`||n===`dodge`?``:`%`,` each`]})]}),$.jsx(`button`,{type:`button`,className:`v4-buy small`,disabled:s||e.souls<i,onClick:()=>t(e=>Sr(e,n),`heal`),children:s?`Capped`:$.jsxs($.Fragment,{children:[$.jsx(vS,{name:`soul`}),` `,R(i)]})})]},n)})})]})}var gO=new Set([`crit`,`critdmg`,`dodge`,`goldfind`]),_O=(e,t)=>gO.has(e)?t.toFixed(1):R(Math.round(t)),vO=new Set([`legendary`,`mythic`,`absurd`]),yO={supply:`Requisition form 1-A`,rare:`Requisition form 3-R`,legendary:`Executive form 9-L`},bO=e=>e.charAt(0).toUpperCase()+e.slice(1),xO=e=>e.guarantee?`At least 1 ${bO(e.guarantee)} or better.`:`No guarantee. It’s a crate.`,SO=(e,t)=>t.pity?Math.max(1,t.pity-(e.chestPity??0)):null,CO=[{id:`all`,label:`All`},{id:`weapon`,label:`Weapon`},{id:`armor`,label:`Armor`},{id:`trinket`,label:`Trinket`}],wO=[{id:`rarity`,label:`Rarity`},{id:`level`,label:`Level`},{id:`newest`,label:`Newest`}],TO=e=>e.name??pn(e.type).name,EO=e=>e.rank>=fe.blacksmith,ek=()=>`Opens at ${hn(fe.blacksmith)} (rank ${fe.blacksmith})`,tk=e=>({"--rc":`var(--r-${e})`}),nk=e=>ui(e);function rk(e){let t=new Map;for(let n of e.monsters)for(let e of Object.values(n.gear))e&&t.set(e,n);return t}function ik(e){let t=e.dungeons.filter(e=>!e.cleared).at(-1)??e.dungeons.at(-1),n=t?[t,...e.dungeons.filter(e=>e!==t).sort((e,t)=>t.n-e.n)]:[],r=[];for(let e of n){let t=Object.keys(e.rooms).map(Number).sort((e,t)=>e-t).flatMap(t=>e.rooms[String(t)]??[]);for(let n of[...e.bosses.final,...e.bosses.mid,...e.bosses.mini,...t])r.includes(n)||r.push(n)}for(let t of[...e.monsters].sort((e,t)=>t.level-e.level))r.includes(t.uid)||r.push(t.uid);return r}function ak(e){return Object.entries(Ei(e)).filter(e=>typeof e[1]==`number`)}function ok(e){let t=new Map;for(let n of e){let e=`${fn(n.defId).name} ${n.from}→${n.to}`;t.set(e,(t.get(e)??0)+1)}return[...t].map(([e,t])=>t>1?`${e} ×${t}`:e).join(`, `)}function sk(){return $.jsx(`i`,{className:`g6-glyph g6-bone`,"aria-hidden":`true`})}function ck(){return $.jsx(`i`,{className:`g6-glyph g6-gem`,"aria-hidden":`true`})}function lk(){return $.jsx(`i`,{className:`g6-glyph g6-lock`,"aria-hidden":`true`})}function uk({id:e,opening:t=!1}){return $.jsxs(`span`,{className:`g6-chest ${t?`opening`:``}`,"data-chest":e,"aria-hidden":`true`,children:[$.jsx(`span`,{className:`g6-chest-lid`,children:$.jsx(`i`,{})}),$.jsxs(`span`,{className:`g6-chest-body`,children:[$.jsx(`i`,{className:`g6-chest-band l`}),$.jsx(`i`,{className:`g6-chest-band r`}),$.jsx(`i`,{className:`g6-chest-plate`})]})]})}function dk({bones:e,gold:t,gems:n}){return $.jsxs(`span`,{className:`g6-cost`,children:[e!==void 0&&$.jsxs(`span`,{children:[$.jsx(sk,{}),R(e)]}),t!==void 0&&$.jsxs(`span`,{children:[$.jsx(vS,{name:`gold`}),R(t)]}),n!==void 0&&$.jsxs(`span`,{children:[$.jsx(ck,{}),R(n)]})]})}function fk({company:e,item:t,owner:n,act:r,onClose:i}){let a=fn(t.defId),o=EO(e),s=nk(t),c=t.level>=100,l=o?c?`Already at max level`:e.bones<s.bones?`Need ${R(s.bones-e.bones)} more bones`:e.gold<s.gold?`Need ${R(s.gold-e.gold)} more gold`:null:ek(),u=ak(t),d=c?[]:ak(Ti({...t,level:t.level+1})),f=new Map(d),p=ta(t),m=o?t.rarity===`common`?`Commons hold no affix`:e.bones<p?`Need ${R(p-e.bones)} more bones`:null:ek(),h=ra(t),g=o?t.locked?`Unlock it first`:n?`Worn by ${TO(n)}`:null:ek(),_=t.locked?`Unlock it first`:n?`Worn by ${TO(n)}`:null,v=di(e,t.uid),y=te[te.indexOf(t.rarity)+1],b=v.length>=2&&!!y,x=o?y===`absurd`&&e.rank<fe.absurdMerge?`Absurd merges open at rank ${fe.absurdMerge}`:null:ek();return $.jsxs(`div`,{className:`g6-item`,"data-rarity":t.rarity,style:tk(t.rarity),children:[$.jsxs(`header`,{className:`g6-item-head`,children:[$.jsx(pS,{defId:t.defId,rarity:t.rarity,className:`big`}),$.jsxs(`div`,{children:[$.jsxs(`span`,{className:`g6-rarity`,children:[t.rarity,` · `,a.slot]}),$.jsx(`h3`,{className:`g6-item-name`,children:a.name}),$.jsxs(`span`,{className:`g6-item-level v6-num`,children:[`Lv `,t.level,`/`,100,t.locked?` · Locked`:``]})]})]}),a.description&&$.jsx(`p`,{className:`g6-dim`,children:a.description}),$.jsxs(`table`,{className:`g6-stats`,children:[$.jsx(`thead`,{children:$.jsxs(`tr`,{children:[$.jsx(`th`,{scope:`col`,children:`Stat`}),$.jsx(`th`,{scope:`col`,children:`Now`}),!c&&$.jsxs(`th`,{scope:`col`,children:[`Lv `,t.level+1]})]})}),$.jsx(`tbody`,{children:u.map(([e,n])=>$.jsxs(`tr`,{className:t.affix?.stat===e?`affix`:``,children:[$.jsx(`th`,{scope:`row`,children:rD[e]}),$.jsxs(`td`,{className:`v6-num`,children:[`+`,_O(e,n)]}),!c&&$.jsxs(`td`,{className:`v6-num g6-next`,children:[`+`,_O(e,f.get(e)??n)]})]},e))})]}),t.affix?$.jsxs(`p`,{className:`g6-affix`,children:[`Affix `,$.jsxs(`b`,{children:[`+`,_O(t.affix.stat,t.affix.value),` `,rD[t.affix.stat]]})]}):$.jsx(`p`,{className:`g6-dim`,children:`No affix. Uncommon and better drops may roll one.`}),$.jsx(`div`,{className:`g6-wearer-line`,children:n?$.jsxs($.Fragment,{children:[$.jsx(`span`,{className:`g6-mini`,children:$.jsx(bC,{look:n.look,type:n.type})}),`Worn by `,$.jsx(`b`,{children:TO(n)})]}):`In storage, not worn.`}),$.jsxs(`div`,{className:`g6-actions`,children:[$.jsxs(`button`,{type:`button`,className:`g6-btn primary`,disabled:!!l,onClick:()=>r(e=>li(e,t.uid),`level`),children:[$.jsx(`span`,{children:`Upgrade`}),$.jsx(dk,{bones:s.bones,gold:s.gold}),l&&$.jsx(`small`,{children:l})]}),$.jsxs(`button`,{type:`button`,className:`g6-btn`,disabled:!!m,onClick:()=>r(e=>na(e,t.uid),`rankup`),children:[$.jsx(`span`,{children:t.affix?`Reforge ${rD[t.affix.stat]}`:`Add affix`}),$.jsx(dk,{bones:p}),m&&$.jsx(`small`,{children:m})]}),b&&$.jsxs(`button`,{type:`button`,className:`g6-btn`,disabled:!!x,onClick:()=>r(e=>fi(e,t.uid),`rankup`),children:[$.jsxs(`span`,{children:[`Merge 3 → `,y]}),x&&$.jsx(`small`,{children:x})]}),$.jsx(`button`,{type:`button`,className:`g6-btn`,onClick:()=>r(e=>pi(e,t.uid),`tap`),children:$.jsx(`span`,{children:t.locked?`Unlock`:`Lock`})}),$.jsxs(`button`,{type:`button`,className:`g6-btn danger`,disabled:!!g,onClick:()=>{i(),r(e=>function(e,t){_i(e);let n=e.inventory.find(e=>e.uid===t)??gi(`No such item.`);return n.locked&&gi(`Unlock the item before salvaging it.`),yi(e,t)&&gi(`Unequip the item before salvaging it.`),{...e,bones:e.bones+ra(n),inventory:e.inventory.filter(e=>e.uid!==t)}}(e,t.uid),`coin`)},children:[$.jsx(`span`,{children:`Salvage`}),$.jsx(dk,{bones:h}),g&&$.jsx(`small`,{children:g})]}),$.jsxs(`button`,{type:`button`,className:`g6-btn danger`,disabled:!!_,onClick:()=>{i(),r(e=>function(e,t){let n=e.inventory.find(e=>e.uid===t)??F(`No such item.`);return n.locked&&F(`Unlock the item before selling it.`),ri(e,t)&&F(`Unequip the item before selling it.`),{...ii(e,[t]),gold:e.gold+ni(n)}}(e,t.uid),`coin`)},children:[$.jsx(`span`,{children:`Sell`}),$.jsx(dk,{gold:ni(t)}),_&&$.jsx(`small`,{children:_})]})]})]})}var pk=[{rarity:`common`,label:`Common`},{rarity:`uncommon`,label:`Uncommon & below`},{rarity:`rare`,label:`Rare & below`},{rarity:`epic`,label:`Epic & below`}];function mk({company:e,act:t,onNotice:n}){let[r,i]=l.useState(`common`),[a,o]=l.useState(null),s=ia(e,r),c=s.reduce((e,t)=>e+ni(t),0),u=s.reduce((e,t)=>e+ra(t),0),d=e.rank>=fe.blacksmith,f=e=>{o(null),e===`sell`?(t(e=>function(e,t){let n=ia(e,t),r=new Set(n.map(e=>e.uid)),i=n.reduce((e,t)=>e+ni(t),0);return{company:{...e,gold:e.gold+i,inventory:e.inventory.filter(e=>!r.has(e.uid))},count:n.length,gold:i}}(e,r).company,`coin`),n(`Liquidated ${s.length} item${s.length===1?``:`s`} for ${R(c)} gold.`)):(t(e=>function(e,t){_i(e);let n=ia(e,t),r=new Set(n.map(e=>e.uid)),i=n.reduce((e,t)=>e+ra(t),0);return{company:{...e,bones:e.bones+i,inventory:e.inventory.filter(e=>!r.has(e.uid))},count:n.length,bones:i}}(e,r).company,`coin`),n(`Salvaged ${s.length} item${s.length===1?``:`s`} for ${R(u)} bones.`))};return $.jsxs(`section`,{className:`g6-clear`,"aria-label":`Clear out spare gear`,children:[$.jsxs(`header`,{children:[$.jsx(`span`,{className:`v6-label`,children:`Clear-out sale`}),$.jsx(`small`,{children:`Spare gear only: never worn or locked items. Lock anything you want to keep.`})]}),$.jsx(`div`,{className:`g6-clear-tiers`,role:`radiogroup`,"aria-label":`Rarity to clear`,children:pk.map(e=>$.jsx(`button`,{type:`button`,role:`radio`,"aria-checked":r===e.rarity,className:`g6-chip rarity-${e.rarity} ${r===e.rarity?`on`:``}`,onClick:()=>{i(e.rarity),o(null)},children:e.label},e.rarity))}),a?$.jsxs(`div`,{className:`g6-clear-confirm`,children:[$.jsxs(`p`,{children:[a===`sell`?`Sell ${s.length} items for ${R(c)} gold?`:`Salvage ${s.length} items for ${R(u)} bones?`,` This can't be undone.`]}),$.jsxs(`button`,{type:`button`,className:`g6-btn danger`,onClick:()=>f(a),children:[`Yes, `,a,` them`]}),$.jsx(`button`,{type:`button`,className:`g6-btn`,onClick:()=>o(null),children:`Cancel`})]}):$.jsxs(`div`,{className:`g6-clear-actions`,children:[$.jsxs(`button`,{type:`button`,className:`g6-btn primary`,disabled:!s.length,onClick:()=>o(`sell`),children:[`Sell `,s.length,` · `,$.jsx(vS,{name:`gold`}),R(c)]}),$.jsx(`button`,{type:`button`,className:`g6-btn`,disabled:!s.length||!d,onClick:()=>o(`salvage`),children:d?$.jsxs($.Fragment,{children:[`Salvage `,s.length,` · `,$.jsx(`i`,{className:`g6-glyph g6-bone`,"aria-hidden":`true`}),R(u)]}):`Salvage opens at rank ${fe.blacksmith}`})]})]})}function hk({company:e,worn:t,onPick:n}){let[r,i]=l.useState(`all`),[a,o]=l.useState(`rarity`),s=new Map(e.inventory.map((e,t)=>[e.uid,t])),c=e.inventory.filter(e=>r===`all`||fn(e.defId).slot===r).sort((e,t)=>{let n=te.indexOf(t.rarity)-te.indexOf(e.rarity),r=t.level-e.level,i=s.get(t.uid)-s.get(e.uid);return a===`rarity`?n||r||i:a===`level`&&(r||n)||i});return $.jsxs(`section`,{className:`g6-inventory`,"aria-label":`Inventory`,children:[$.jsxs(`div`,{className:`g6-filters`,children:[$.jsx(`div`,{className:`g6-chips`,role:`group`,"aria-label":`Slot`,children:CO.map(e=>$.jsx(`button`,{type:`button`,className:`g6-chip`,"aria-pressed":r===e.id,onClick:()=>i(e.id),children:e.label},e.id))}),$.jsx(`div`,{className:`g6-chips`,role:`group`,"aria-label":`Sort`,children:wO.map(e=>$.jsx(`button`,{type:`button`,className:`g6-chip sort`,"aria-pressed":a===e.id,onClick:()=>o(e.id),children:e.label},e.id))})]}),$.jsxs(`p`,{className:`g6-dim g6-count v6-num`,children:[c.length,` of `,e.inventory.length,` item`,e.inventory.length===1?``:`s`]}),c.length?$.jsx(`div`,{className:`g6-grid`,role:`list`,children:c.map(e=>{let r=t.get(e.uid);return $.jsxs(`button`,{type:`button`,role:`listitem`,className:`g6-cell`,"data-rarity":e.rarity,style:tk(e.rarity),onClick:()=>n(e.uid),"aria-label":`${fn(e.defId).name}, ${e.rarity}, level ${e.level}${r?`, worn by ${TO(r)}`:``}${e.locked?`, locked`:``}`,children:[$.jsx(pS,{defId:e.defId,rarity:e.rarity}),$.jsx(`small`,{className:`g6-cell-lv v6-num`,children:e.level}),r&&$.jsx(`span`,{className:`g6-badge worn`,title:`Worn by ${TO(r)}`,children:$.jsx(bC,{look:r.look,type:r.type})}),e.locked&&$.jsx(`span`,{className:`g6-badge locked`,title:`Locked`,children:$.jsx(lk,{})}),e.affix&&$.jsx(`span`,{className:`g6-badge affix`,"aria-hidden":`true`})]},e.uid)})}):$.jsx(`p`,{className:`g6-empty`,children:e.inventory.length?`Nothing in this slot.`:`Storage is empty. Heroes drop gear when your crew downs them, and the Treasury sells chests.`})]})}function gk({company:e,worn:t,act:n,onPick:r}){if(!EO(e))return $.jsxs(`section`,{className:`g6-locked`,"aria-label":`Forge locked`,children:[$.jsx(lk,{}),$.jsx(`h3`,{children:`The Forge is closed`}),$.jsxs(`p`,{children:[ek(),`. Unlocks upgrading with bones, reforging affixes, salvaging gear for bones, merging three of a kind and Auto-merge.`]}),$.jsx(`p`,{className:`g6-dim`,children:`You can still equip, lock and sell gear, and open chests in the Treasury.`})]});let i=ik(e),a=e.inventory.filter(e=>t.has(e.uid)).sort((e,n)=>i.indexOf(t.get(e.uid).uid)-i.indexOf(t.get(n.uid).uid)||fn(e.defId).slot.localeCompare(fn(n.defId).slot));return $.jsxs(`section`,{className:`g6-forge`,"aria-label":`Forge`,children:[$.jsxs(`h3`,{className:`g6-h`,children:[`Upgrade worn gear `,$.jsx(`small`,{children:`front-line staff first`})]}),!a.length&&$.jsx(`p`,{className:`g6-empty`,children:`Nobody is wearing anything. Try Auto-equip best gear.`}),$.jsx(`ul`,{className:`g6-forge-list`,children:a.map(i=>{let a=t.get(i.uid),o=nk(i),s=i.level>=100,c=!s&&e.bones>=o.bones&&e.gold>=o.gold;return $.jsxs(`li`,{className:`g6-forge-row`,style:tk(i.rarity),children:[$.jsxs(`button`,{type:`button`,className:`g6-forge-item`,onClick:()=>r(i.uid),"aria-label":`${fn(i.defId).name} details`,children:[$.jsx(pS,{defId:i.defId,rarity:i.rarity}),$.jsxs(`span`,{className:`g6-forge-copy`,children:[$.jsx(`b`,{children:fn(i.defId).name}),$.jsxs(`small`,{children:[$.jsx(`span`,{className:`g6-mini`,children:$.jsx(bC,{look:a.look,type:a.type})}),TO(a),` · Lv `,i.level]})]})]}),$.jsx(`button`,{type:`button`,className:`g6-btn primary compact`,disabled:!c,onClick:()=>n(e=>li(e,i.uid),`level`),"aria-label":`Upgrade ${fn(i.defId).name}`,children:s?$.jsx(`span`,{children:`Max`}):$.jsxs($.Fragment,{children:[$.jsx(`span`,{children:`Upgrade`}),$.jsx(dk,{bones:o.bones,gold:o.gold})]})})]},i.uid)})})]})}function _k({company:e,onOpen:t}){return $.jsxs(`section`,{className:`g6-treasury`,"aria-label":`Treasury`,children:[$.jsxs(`h3`,{className:`g6-h`,children:[`Treasury `,$.jsx(`small`,{children:`chests of gear, paid in gold or gems`})]}),$.jsx(`div`,{className:`g6-chests`,children:Sa.map(n=>{let r=to(e,n.id),i=n.currency===`gold`?e.gold:e.gems,a=SO(e,n);return $.jsxs(`article`,{className:`g6-chest-card`,"data-chest":n.id,children:[$.jsx(uk,{id:n.id}),$.jsxs(`div`,{className:`g6-chest-copy`,children:[$.jsx(`span`,{className:`g6-rarity`,children:yO[n.id]}),$.jsx(`h4`,{children:n.name}),$.jsxs(`p`,{className:`v6-num`,children:[n.items,` items · `,xO(n)]}),a!==null&&$.jsxs(`p`,{className:`g6-pity v6-num`,children:[`Guaranteed Legendary within `,a,` chest`,a===1?``:`s`]})]}),$.jsxs(`button`,{type:`button`,className:`g6-btn primary`,disabled:i<r,onClick:()=>t(n.id),"aria-label":`Open ${n.name} for ${r} ${n.currency}`,children:[$.jsx(`span`,{children:`Open`}),n.currency===`gold`?$.jsx(dk,{gold:r}):$.jsx(dk,{gems:r}),i<r&&$.jsxs(`small`,{children:[`Need `,R(r-i),` more `,n.currency]})]})]},n.id)})})]})}function vk({chest:e,items:t,onEquip:n,onClose:r}){oT(!0,r);let i=Sa.find(t=>t.id===e)?.name??`Chest`;return $.jsx(`div`,{className:`g6-reveal`,role:`dialog`,"aria-modal":`true`,"aria-label":`${i} opened`,children:$.jsxs(`div`,{className:`g6-reveal-stage`,children:[$.jsx(`h2`,{className:`g6-reveal-title`,children:i}),$.jsx(uk,{id:e,opening:!0}),$.jsx(`ul`,{className:`g6-reveal-items`,children:t.map((e,t)=>$.jsxs(`li`,{className:`g6-reveal-item ${vO.has(e.rarity)?`burst`:``}`,"data-rarity":e.rarity,style:{...tk(e.rarity),animationDelay:`${900+t*180}ms`},children:[$.jsx(pS,{defId:e.defId,rarity:e.rarity,className:`big`}),$.jsx(`span`,{className:`g6-rarity`,children:e.rarity}),$.jsx(`b`,{children:fn(e.defId).name}),e.affix&&$.jsxs(`small`,{children:[`+`,_O(e.affix.stat,e.affix.value),` `,rD[e.affix.stat]]})]},e.uid))}),$.jsxs(`div`,{className:`g6-reveal-actions`,style:{animationDelay:`${900+t.length*180}ms`},children:[$.jsx(`button`,{type:`button`,className:`g6-btn primary`,onClick:n,children:$.jsx(`span`,{children:`Equip best`})}),$.jsx(`button`,{type:`button`,className:`g6-btn`,onClick:r,children:$.jsx(`span`,{children:`Done`})})]})]})})}function yk({company:e,act:t,onNotice:n=()=>{},initialTab:r=`inventory`,initialItem:i=null}){let[a,o]=l.useState(r),[s,c]=l.useState(i),[u,d]=l.useState(null),f=l.useRef(null),p=l.useMemo(()=>rk(e),[e]),m=e.inventory.find(e=>e.uid===s)??null;l.useEffect(()=>{let t=f.current;if(!t||(e.chestsOpened??0)<=t.opened)return;f.current=null;let n=Sa.find(e=>e.id===t.chest)?.items??0,r=e.inventory.filter(e=>!t.before.has(e.uid));d({chest:t.chest,items:r.length?r:e.inventory.slice(-n)})},[e]);let h=()=>{let r=0;try{r=Ss(e).changes.length}catch(e){n(e.message);return}r?(t(e=>Ss(e).company,`tap`),n(`Auto-equip: ${r} change${r===1?``:`s`}.`)):n(`Everyone already wears their best gear.`)};return $.jsxs(`div`,{className:`v4-screen g6-screen`,children:[$.jsxs(`header`,{className:`g6-head`,children:[$.jsxs(`div`,{className:`g6-balance`,"aria-label":`Forge and Treasury balances`,children:[$.jsxs(`span`,{className:`g6-res bones`,"aria-label":`Bones ${e.bones}`,children:[$.jsx(sk,{}),$.jsx(`b`,{className:`v6-num`,children:R(e.bones)}),$.jsx(`small`,{children:`Bones`})]}),$.jsxs(`span`,{className:`g6-res gems`,"aria-label":`Gems ${e.gems}`,children:[$.jsx(ck,{}),$.jsx(`b`,{className:`v6-num`,children:R(e.gems)}),$.jsx(`small`,{children:`Gems`})]})]}),$.jsxs(`div`,{className:`g6-head-actions`,children:[$.jsxs(`button`,{type:`button`,className:`g6-btn primary`,disabled:!!e.raid,onClick:h,children:[$.jsx(`span`,{children:`Auto-equip best gear`}),e.raid&&$.jsx(`small`,{children:`Paused during a raid`})]}),$.jsxs(`button`,{type:`button`,className:`g6-btn`,disabled:!EO(e),onClick:()=>{let r=[];try{r=ea(e).merges}catch(e){n(e.message);return}r.length?(t(e=>ea(e).company,`rankup`),n(`${r.length} merge${r.length===1?``:`s`}: ${ok(r)}.`)):n(`Nothing to merge: no unlocked, unworn sets of three.`)},children:[$.jsx(`span`,{children:`Auto-merge`}),!EO(e)&&$.jsx(`small`,{children:ek()})]})]})]}),$.jsx(`nav`,{className:`g6-tabs`,role:`tablist`,"aria-label":`Gear sections`,children:[{id:`inventory`,label:`Inventory`},{id:`forge`,label:`Forge`},{id:`treasury`,label:`Treasury`}].map(t=>$.jsxs(`button`,{type:`button`,role:`tab`,"aria-selected":a===t.id,className:`g6-tab`,onClick:()=>o(t.id),children:[t.label,t.id===`forge`&&!EO(e)&&$.jsx(lk,{})]},t.id))}),a===`inventory`&&$.jsx(mk,{company:e,act:t,onNotice:n}),a===`inventory`&&$.jsx(hk,{company:e,worn:p,onPick:c}),a===`forge`&&$.jsx(gk,{company:e,worn:p,act:t,onPick:c}),a===`treasury`&&$.jsx(_k,{company:e,onOpen:n=>{f.current||(f.current={chest:n,opened:e.chestsOpened??0,before:new Set(e.inventory.map(e=>e.uid))},t(e=>ao(e,n).company,`coin`))}}),$.jsx(pT,{open:!!m,onClose:()=>c(null),title:m?`Item file`:``,children:m&&$.jsx(fk,{company:e,item:m,owner:p.get(m.uid),act:t,onClose:()=>c(null)})}),u&&$.jsx(vk,{chest:u.chest,items:u.items,onEquip:()=>{h(),d(null)},onClose:()=>d(null)})]})}function bk({company:e,act:t}){let n=ar(e.monsters.length),r=P.floors.tavern,i=r.barkeepLines[e.tavern.refresh%r.barkeepLines.length];return $.jsxs(`div`,{className:`v4-screen v4-tavern`,children:[$.jsx(mS,{id:`bg_tavern`}),$.jsx(sw,{roles:[`hr recruiter`,`recruiter`],staffKey:`recruiter`,fallbackLine:`Every hire reports to the first open post. I do the paperwork.`,className:`compact`}),$.jsxs(`div`,{className:`v4-tavern-board`,children:[$.jsx(`h2`,{children:r.boardTitle}),$.jsxs(`p`,{children:[`“`,i,`”`]}),$.jsxs(`small`,{children:[e.monsters.length,` on staff · new hires report to the first open post · new faces after every raid`]})]}),$.jsx(`div`,{className:`v4-candidates`,children:e.tavern.candidates.map((r,i)=>{let a=pn(r),o=ce[r],s=wr(e)[i],c=P.adventurers.personalities.find(e=>e.id===s.personality);return $.jsxs(`article`,{"data-candidate":r,className:`v4-candidate`,children:[$.jsx(`span`,{className:`v5-portrait big`,children:$.jsx(bC,{look:s.look,type:r,pose:`action`})}),$.jsxs(`div`,{className:`v4-candidate-copy`,children:[$.jsxs(`strong`,{children:[s.name,` `,$.jsxs(`small`,{className:`v5-type-tag`,children:[`the `,a.name]})]}),$.jsxs(`small`,{children:[iD[o.role],` · `,o.attack===`magic`?`magic`:`physical`,c?` · ${c.name}: ${c.description}`:``]}),$.jsxs(`p`,{children:[$.jsxs(`b`,{children:[a.specialName,`:`]}),` `,a.specialFlavor]}),$.jsx(`q`,{children:a.hireLines[0]})]}),$.jsxs(`button`,{type:`button`,className:`v4-buy`,disabled:e.gold<n,onClick:()=>t(e=>Er(e,i),`coin`),children:[`Hire · `,n===0?`Free`:$.jsxs($.Fragment,{children:[$.jsx(vS,{name:`gold`}),` `,R(n)]})]})]},`${r}-${i}`)})})]})}var xk={home:`raids`,crew:`crew`,gear:`blacksmith`,hire:`tavern`,company:`promotion`};function Sk({onBack:e}){return oT(!0,e),null}function Ck({active:e,onBack:t}){return oT(e,t),null}var wk=[{id:`home`,label:`Home`,icon:`floor`},{id:`crew`,label:`Crew`,icon:`crew`},{id:`gear`,label:`Gear`,icon:`blacksmith`},{id:`hire`,label:`Hire`,icon:`tavern`},{id:`company`,label:`Company`,icon:`promotion`}];function Tk(e){let t=e.dungeons.filter(e=>!e.cleared).at(-1),n=Date.now(),r=Cs(e),i=f.find(t=>e.attributes[t]<nr(e.rank));return{home:e.dungeons.some(t=>cs(e,t,n).gold>0)||!!t&&xo(t).length<3,hire:e.gold>=ar(e.monsters.length),gear:r,company:rr(e.attributes,e.rank)&&e.counters.raidsWon>=mt(e.rank)||!!i&&e.gold>=tr(e.attributes[i]+1,e.rank)}}var Ek=`dungeon-architect:v04:settings`,eA=()=>`company-${Array.from(crypto.getRandomValues(new Uint32Array(2)),e=>e.toString(16)).join(``)}`;function tA(){if(typeof window>`u`)return{company:ds(`ssr`),error:null};let e=ol(window.localStorage);return e.status===`ok`?{company:e.company,error:null}:e.status===`error`?{company:ds(eA()),error:e.message}:{company:ds(eA()),error:null}}var nA=class extends l.Component{state={error:null};static getDerivedStateFromError(e){return{error:e}}backupAndReset=()=>{try{let e=window.localStorage.getItem(el);e&&window.localStorage.setItem(`${el}:backup-${Date.now()}`,e),window.localStorage.removeItem(el)}catch{}window.location.reload()};render(){return this.state.error?$.jsx(`main`,{className:`v4-app`,children:$.jsx(`div`,{className:`v4-content`,children:$.jsxs(`div`,{className:`v4-locked-card`,role:`alert`,children:[$.jsx(`h2`,{children:`The dungeon tripped over its own paperwork`}),$.jsxs(`p`,{children:[`Something went wrong: `,this.state.error.message]}),$.jsx(`p`,{children:`Your save is untouched. Try reloading first. If it keeps happening, back up the save and start a fresh company (the backup stays on this device).`}),$.jsx(`button`,{type:`button`,className:`v4-primary`,onClick:()=>window.location.reload(),children:`Reload`}),$.jsx(`button`,{type:`button`,className:`v4-secondary danger`,onClick:this.backupAndReset,children:`Back up save and start fresh`})]})})}):this.props.children}},rA=document.getElementById(`root`);if(!rA)throw Error(`Missing application root`);u.createRoot(rA).render($.jsx(l.StrictMode,{children:$.jsx(nA,{children:$.jsx(function(){let[{company:e,error:t},n]=l.useState(tA),[r,i]=l.useState(`home`),[a,o]=l.useState(!0),s=l.useRef(void 0);l.useEffect(()=>{let t=e.raid?.seed;t&&t!==s.current&&o(!0),s.current=t},[e.raid?.seed]);let[c,u]=l.useState(null),[d,f]=l.useState(null),[p,m]=l.useState([]),[h,g]=l.useState(!1),[_,v]=l.useState(()=>{try{return{sound:!0,haptics:!0,speed:1,autopilot:`off`,...JSON.parse(window.localStorage.getItem(Ek)??`{}`)}}catch{return{sound:!0,haptics:!0,speed:1,autopilot:`off`}}}),y=l.useRef(!!t);l.useEffect(()=>{pw(_.sound),yw(_.haptics);try{window.localStorage.setItem(Ek,JSON.stringify(_))}catch{}},[_]),l.useEffect(()=>{if(!y.current)try{sl(window.localStorage,e)}catch{u(`Progress could not be saved on this device.`)}},[e]),l.useEffect(()=>{if(!c)return;let e=window.setTimeout(()=>u(null),2600);return()=>window.clearTimeout(e)},[c]);let b=l.useCallback((e,t)=>{n(n=>{try{let r=e(n.company);r.rank>n.company.rank&&window.setTimeout(()=>f(r.rank),0);let i=r.monsters.filter(e=>(n.company.monsters.find(t=>t.uid===e.uid)?.level??e.level)<e.level),a=i.length>0;return a&&window.setTimeout(()=>m(e=>[...e,...i.slice(0,3).map(e=>({key:`${e.uid}:${e.level}:${Date.now()}`,uid:e.uid,level:e.level}))].slice(-3)),0),t&&_w(a?`level`:t),bw(8),{...n,company:r}}catch(e){return window.setTimeout(()=>u(e.message),0),_w(`miss`),n}})},[]),x=!!e.raid&&a,S=l.useMemo(()=>Tk(e),[e]),C=$.jsx(rO,{company:e,act:b,speed:_.speed,onSpeed:e=>v(t=>({...t,speed:e})),autopilot:_.autopilot,onAutopilot:e=>v(t=>({...t,autopilot:e})),showRaid:a,onRaidOpen:o});return x?$.jsxs(`main`,{className:`v4-app v6-raid-mode`,children:[$.jsx(`div`,{className:`v4-content v6-raid-content`,children:C}),c&&$.jsx(`div`,{className:`v4-toast`,role:`status`,children:c}),$.jsx(Sk,{onBack:()=>o(!1)})]}):$.jsxs(`main`,{className:`v4-app`,children:[$.jsxs(`header`,{className:`v4-header`,children:[$.jsxs(`button`,{type:`button`,className:`v4-header-rank v6-rank-button`,onClick:()=>{_w(`tap`),i(`company`)},"aria-label":`Company and rank`,children:[$.jsx(yS,{rank:e.rank}),$.jsxs(`span`,{children:[$.jsxs(`small`,{children:[`Rank `,e.rank]}),$.jsx(`b`,{children:hn(e.rank)})]})]}),$.jsxs(`div`,{className:`v4-wallet`,children:[$.jsxs(`span`,{"aria-label":`Gold ${e.gold}`,children:[$.jsx(vS,{name:`gold`}),R(e.gold)]}),$.jsxs(`span`,{"aria-label":`Souls ${e.souls}`,children:[$.jsx(vS,{name:`soul`}),R(e.souls)]}),$.jsxs(`span`,{"aria-label":`Bones ${e.bones}`,className:`v6-wallet-extra`,children:[$.jsx(`i`,{className:`g6-glyph g6-bone`,"aria-hidden":`true`}),R(e.bones)]}),$.jsxs(`span`,{"aria-label":`Gems ${e.gems}`,className:`v6-wallet-extra`,children:[$.jsx(`i`,{className:`g6-glyph g6-gem`,"aria-hidden":`true`}),R(e.gems)]})]}),$.jsx(gE,{topic:xk[r],className:`v4-icon-button`}),$.jsx(`button`,{type:`button`,className:`v4-icon-button`,"aria-label":`Settings`,onClick:()=>g(!0),children:`⚙`})]}),$.jsxs(`div`,{className:`v4-content`,children:[t&&$.jsxs(`div`,{className:`v4-banner`,role:`alert`,children:[`Your saved company couldn’t be read (`,t,`). It has not been changed. Playing here won’t save until you start a new company in Settings.`]}),e.raid&&!a&&$.jsxs(`button`,{type:`button`,className:`v6-raid-pill`,onClick:()=>{_w(`tap`),i(`home`),o(!0)},children:[`Raid in progress · `,$.jsx(`b`,{children:`Return`})]}),r===`home`&&C,r===`crew`&&$.jsx(pO,{company:e,act:b,onNotice:u}),r===`company`&&$.jsx(hO,{company:e,act:b}),r===`gear`&&$.jsx(yk,{company:e,act:b,onNotice:u}),r===`hire`&&$.jsx(bk,{company:e,act:b})]}),$.jsx(`nav`,{className:`v4-tabs`,"aria-label":`Main`,children:wk.map(e=>$.jsxs(`button`,{type:`button`,"aria-current":r===e.id?`page`:void 0,onClick:()=>{_w(`tap`),i(e.id)},children:[$.jsx(vS,{name:e.icon}),$.jsx(`span`,{children:e.label}),S[e.id]&&$.jsx(`i`,{className:`v4-tab-dot`,"aria-label":`Something to do`})]},e.id))}),$.jsx(Ck,{active:r!==`home`,onBack:()=>i(`home`)}),r===`company`&&$.jsx(vE,{id:`soul_tuning`,company:e,act:b,when:uE(e,`soul_tuning`)}),r===`gear`&&(()=>{let t=dE(e,[`blacksmith`,`treasury`],{chestAffordable:Sa.some(t=>(t.currency===`gold`?e.gold:e.gems)>=to(e,t.id))});return t?$.jsx(vE,{id:t,company:e,act:b}):null})(),c&&$.jsx(`div`,{className:`v4-toast`,role:`status`,children:c}),p.length>0&&$.jsx(`div`,{className:`v5-levelups`,"aria-live":`polite`,children:p.map(t=>{let n=e.monsters.find(e=>e.uid===t.uid);return n?$.jsxs(`div`,{className:`v5-levelup`,onAnimationEnd:()=>m(e=>e.filter(e=>e.key!==t.key)),children:[$.jsx(`span`,{className:`v5-portrait`,children:$.jsx(bC,{look:n.look,type:n.type,pose:`action`})}),$.jsxs(`span`,{children:[$.jsx(`b`,{children:n.name??pn(n.type).name}),$.jsxs(`small`,{children:[`reached level `,t.level,`!`]})]})]},t.key):null})}),d&&$.jsxs(`div`,{className:`v4-ceremony`,role:`dialog`,"aria-label":`Promotion`,children:[$.jsx(`div`,{className:`v4-confetti`,"aria-hidden":`true`,children:Array.from({length:24},(e,t)=>$.jsx(`i`,{style:{"--i":t}},t))}),$.jsx(yS,{rank:d}),$.jsxs(`div`,{className:`v5-applause`,children:[$.jsx(sw,{roles:[`executive assistant`],staffKey:`promo-a`,className:`compact`}),$.jsx(sw,{roles:[`pr executive`],staffKey:`promo-b`,className:`compact`})]}),$.jsx(`small`,{children:`Promotion`}),$.jsx(`h2`,{children:hn(d)}),$.jsx(`p`,{children:P.company.ranks.find(e=>e.rank===d)?.promotionSpeech}),d===fe.soulTuning&&$.jsx(`p`,{className:`v4-unlock`,children:`Unlocked: soul fine-tuning and +1 slot in every boss room!`}),d===fe.blacksmith&&$.jsx(`p`,{className:`v4-unlock`,children:`Unlocked: the Blacksmith — level up and merge your gear!`}),d===5&&$.jsx(`p`,{className:`v4-unlock`,children:`Unlocked: +1 boss-room slot and rarer tavern hires!`}),d===4&&$.jsx(`p`,{className:`v4-unlock`,children:`Unlocked: managers bank up to 12 hours of passive income!`}),$.jsx(`button`,{type:`button`,className:`v4-primary v4-big`,onClick:()=>f(null),children:`Back to work`})]}),h&&$.jsx(`div`,{className:`v4-sheet-backdrop`,onClick:()=>g(!1),children:$.jsxs(`div`,{className:`v4-sheet`,role:`dialog`,"aria-label":`Settings`,onClick:e=>e.stopPropagation(),children:[$.jsx(`h2`,{children:`Settings`}),$.jsxs(`label`,{className:`v4-toggle`,children:[$.jsx(`input`,{type:`checkbox`,checked:_.sound,onChange:e=>v(t=>({...t,sound:e.target.checked}))}),` Sound effects`]}),$.jsxs(`label`,{className:`v4-toggle`,children:[$.jsx(`input`,{type:`checkbox`,checked:_.haptics,onChange:e=>v(t=>({...t,haptics:e.target.checked}))}),` Vibration`]}),$.jsx(`p`,{className:`v4-muted`,children:`Dungeon Architect v0.5 · Raid Board prototype.`}),$.jsx(`button`,{type:`button`,className:`v4-secondary danger`,onClick:function(){if(window.confirm(`Start a brand-new company? Your current progress on this device will be replaced.`)){try{let e=window.localStorage.getItem(el);e&&window.localStorage.setItem(`${el}:backup`,e)}catch{}y.current=!1,n({company:ds(eA()),error:null}),g(!1),i(`home`)}},children:`Start a new company`}),$.jsx(`button`,{type:`button`,className:`v4-primary`,onClick:()=>g(!1),children:`Done`})]})})]})},{})})}));