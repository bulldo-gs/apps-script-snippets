if exists('g:loaded_bulldogs_snippets')
  finish
endif
let g:loaded_bulldogs_snippets = 1

let s:directory = expand('<sfile>:p:h:h') . '/snippets'

function! s:Names() abort
  let names = []
  for filename in readdir(s:directory)
    if filename =~# '\.gs$' && filereadable(s:directory . '/' . filename)
      call add(names, fnamemodify(filename, ':r'))
    endif
  endfor
  return sort(names)
endfunction

function! s:Complete(prefix, command, position) abort
  return filter(s:Names(), {_, name -> stridx(name, a:prefix) == 0})
endfunction

function! s:Insert(name) abort
  if index(s:Names(), a:name) < 0
    echoerr 'Unknown bulldo.gs snippet. Use Tab to see available names.'
    return
  endif
  let lines = readfile(s:directory . '/' . a:name . '.gs')
  if line('$') == 1 && empty(getline(1))
    call setline(1, lines)
  else
    let first = line('.') + 1
    call append(line('.'), lines)
    call cursor(first, 1)
  endif
endfunction

command! -nargs=1 -complete=customlist,<SID>Complete BulldogsSnippet call <SID>Insert(<q-args>)
