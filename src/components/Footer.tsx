import {
  IconArrowUpRight,
  IconBrandGithub,
  IconBrandLinkedin,
  IconMail,
} from "@tabler/icons-react";
import { Link } from "react-router-dom";
import { Modal, ModalBody, ModalTrigger } from "./AnimatedCard";
import { EmailForm } from "./EmailForm";

const Footer = () => {
  return (
    <footer
      className='bg-midnight text-pearl flex flex-col items-center gap-[6vmin] py-[6vmax] px-[3vmax]'
      id='contact'
    >
      <h1 className='text-pearl text-3xl md:text-5xl font-bold text-center max-w-5xl headingStyle'>
        Let&apos;s build something{" "}
        <span className='text-secondary'>amazing</span> together. Connect with
        me.
      </h1>
      <p className='text-xl text-pearl/80 text-center'>
        Reach out to me today and let&apos;s discuss how I can help you achieve
        your goals
      </p>
      <Modal>
        <ModalTrigger className='text-midnight flex justify-center group/modal-btn'>
          <button
            type='button'
            className='inline-flex h-12 items-center justify-center gap-2 rounded-full bg-neon px-6 text-sm font-bold text-midnight hover:brightness-95 transition'
          >
            <span>Contact me now</span>
            <IconArrowUpRight stroke={2} />
          </button>
        </ModalTrigger>
        <ModalBody>
          <EmailForm />
        </ModalBody>
      </Modal>
      <div className='flex flex-col sm:flex-row items-center justify-between self-stretch gap-4 md:gap-0'>
        <p className='text-pearl text-lg'>Copyright &copy;{new Date().getFullYear()} Aniket Saha</p>
        <div className='flex items-center gap-2'>
          <Link
            aria-label='Email'
            to='mailto:sahaaniket720@gmail.com'
            className='rounded-2xl border p-2 border-pearl/30 hover:border-neon hover:text-neon transition-colors'
          >
            <IconMail stroke={2} className='w-8 h-8' />
          </Link>
          <Link
            to='https://github.com/rolex1xx8'
            target='_blank'
            referrerPolicy='no-referrer'
            className='rounded-2xl border p-2 border-pearl/30 hover:border-neon hover:text-neon transition-colors'
          >
            <IconBrandGithub stroke={2} className='w-8 h-8' />
          </Link>
          <Link
            to='https://www.linkedin.com/in/aniket-saha-536048210/'
            target='_blank'
            referrerPolicy='no-referrer'
            className='rounded-2xl border p-2 border-pearl/30 hover:border-neon hover:text-neon transition-colors'
          >
            <IconBrandLinkedin stroke={2} className='w-8 h-8' />
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
