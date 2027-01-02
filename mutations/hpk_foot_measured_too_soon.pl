s/    useRoom\(box, onRoom\);\n//; s/(const Foot = \(props: FootProps\): ReactNode => \{\n)/$1    useRoom(useRef<HTMLElement>(null), props.onRoom);\n/;
